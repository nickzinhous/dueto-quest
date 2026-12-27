import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Crown,
  Headphones,
  Keyboard,
  Mic,
  Plus,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { CefrLevel, Flashcard, PlayerId, RoomState } from '../types';
import { getTodayKey } from '../utils/srs';
import { LevelTestQuestion } from '../data/levelTest';
import { generateMatchmadeSession, generateRankedMatch } from '../data/rankedEngine';
import {
  getDefaultRating,
  getRankInfo,
  getSkillLabel,
  MatchmakingAssignment,
  SkillKey,
} from '../utils/rating';
import { RankCrestSvg } from './RankCrestSvg';
import {
  evaluateSpeakingAudioWithGemini,
  hasGeminiKeyConfigured,
  LiveSpeechController,
  scorePronunciation,
  scorePronunciationBest,
  readableDialog,
  speakText,
  startLiveSpeechSession,
  stopSpeaking,
  WordMatch,
} from '../utils/speech';
import { playSfx, triggerRewardFx } from '../utils/gameFx';
import { UiLang } from '../utils/i18n';

export interface RankedTrialConfig {
  label: string;
  skill: SkillKey | 'overall';
  targetLevel: CefrLevel;
  count: number; // 6 for Auto-Matchmade Ranked, 10 for Rank Promotion Exam
  isPromotion: boolean;
  matchmaking?: MatchmakingAssignment;
}

interface SpeakingRecord {
  transcript: string;
  score: number;
  words: WordMatch[];
  attempts: number;
  passed: boolean;
  aiFeedback?: string;
  engine?: 'live' | 'gemini-audio' | 'typed';
}

interface RankedTrialModalProps {
  room: RoomState;
  activePlayer: PlayerId;
  uiLang: UiLang;
  config: RankedTrialConfig;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<any>;
  onClose: () => void;
}

export const RankedTrialModal: React.FC<RankedTrialModalProps> = ({
  room,
  activePlayer,
  uiLang,
  config,
  onAction,
  onClose,
}) => {
  const isPt = uiLang === 'pt';
  const me = room.players[activePlayer];
  const lang = me.targetLang;
  const ratingBefore = getDefaultRating(me);
  const geminiReady = hasGeminiKeyConfigured();

  const buildFreshBatch = () => {
    if (!config.isPromotion && config.matchmaking) {
      return generateMatchmadeSession(
        lang,
        config.matchmaking.primaryLevel,
        config.matchmaking.stretchLevel,
        config.matchmaking.stretchRatio,
        config.skill,
        config.count
      );
    }
    return generateRankedMatch(lang, config.targetLevel, config.skill, config.count);
  };

  const [questions, setQuestions] = useState<LevelTestQuestion[]>(buildFreshBatch);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [dictationMap, setDictationMap] = useState<Record<string, string>>({});
  const [showDictHint, setShowDictHint] = useState(false);
  const [speakingMap, setSpeakingMap] = useState<Record<string, SpeakingRecord>>({});

  // Enhanced Speech State: Live Streaming Captions + Gemini Multimodal Audio Judge!
  const [speechEngine, setSpeechEngine] = useState<'live' | 'ai'>(() =>
    geminiReady ? 'ai' : 'live'
  );
  const [micListening, setMicListening] = useState(false);
  const [liveCaption, setLiveCaption] = useState('');
  const [aiGrading, setAiGrading] = useState(false);
  const [recSec, setRecSec] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [noMicMode, setNoMicMode] = useState(false);
  const [typedFallback, setTypedFallback] = useState('');

  const liveCtrlRef = useRef<LiveSpeechController | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recTimerRef = useRef<number | null>(null);

  const [confirmExit, setConfirmExit] = useState(false);
  const [savedMistakeIds, setSavedMistakeIds] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<{
    correct: number;
    total: number;
    pct: number;
    passed: boolean;
    delta: number;
    newRating: number;
    skillDeltas: Partial<Record<SkillKey, number>>;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const stopAllMicCapture = () => {
    liveCtrlRef.current?.abort();
    liveCtrlRef.current = null;
    if (recTimerRef.current) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    setMicListening(false);
  };

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopAllMicCapture();
    };
  }, []);

  useEffect(() => {
    stopAllMicCapture();
    setMicError(null);
    setLiveCaption('');
    setNoMicMode(false);
    setTypedFallback('');
    setShowDictHint(false);
    setRecSec(0);
  }, [idx]);

  const currentQ = questions[idx];
  const isSpeakingQ = Boolean(currentQ && currentQ.skill === 'speaking' && currentQ.speakingTarget);
  const isDictationQ = Boolean(currentQ && currentQ.dictationTarget && currentQ.audioText);
  const currentSpRec = currentQ ? speakingMap[currentQ.id] : undefined;
  const requiredCorrect = Math.ceil(questions.length * 0.8);

  const isQuestionAnswered = (q: LevelTestQuestion) => {
    if (q.skill === 'speaking' && q.speakingTarget) {
      return Boolean(speakingMap[q.id]);
    }
    if (q.dictationTarget) {
      return Boolean((dictationMap[q.id] || '').trim().length >= 3);
    }
    return answers[q.id] !== undefined;
  };

  const isQuestionCorrect = (q: LevelTestQuestion) => {
    if (q.skill === 'speaking' && q.speakingTarget) {
      return Boolean(speakingMap[q.id]?.passed);
    }
    if (q.dictationTarget) {
      const typed = (dictationMap[q.id] || '').trim();
      if (!typed) return false;
      return scorePronunciation(q.dictationTarget, typed).score >= 80;
    }
    return answers[q.id] === q.answerIndex;
  };

  const answeredCount = questions.filter(isQuestionAnswered).length;

  const requestClose = () => {
    if (!result && answeredCount > 0 && !confirmExit) {
      setConfirmExit(true);
      return;
    }
    stopSpeaking();
    stopAllMicCapture();
    onClose();
  };

  // Keyboard shortcuts: Escape closes, 1-4 picks option, Enter/ArrowRight advances, R replays audio!
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        requestClose();
        return;
      }
      if (result || !currentQ || micListening || aiGrading) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (!isSpeakingQ && !isDictationQ) {
        const num = Number(e.key);
        if (num >= 1 && num <= currentQ.options.length) {
          playSfx('click');
          setAnswers((prev) => ({ ...prev, [currentQ.id]: num - 1 }));
          return;
        }
      }
      if ((e.key === 'r' || e.key === 'R') && (currentQ.audioText || currentQ.speakingTarget)) {
        speakText(currentQ.audioText || currentQ.speakingTarget!, lang);
        return;
      }
      if ((e.key === 'Enter' || e.key === 'ArrowRight') && isQuestionAnswered(currentQ) && idx < questions.length - 1) {
        e.preventDefault();
        stopSpeaking();
        setIdx((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && idx > 0) {
        e.preventDefault();
        stopSpeaking();
        setIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [result, answeredCount, confirmExit, currentQ, idx, micListening, aiGrading, answers, dictationMap, speakingMap]);

  const handleSaveMistakeToCards = async (q: LevelTestQuestion) => {
    const correctAns = q.speakingTarget || q.dictationTarget || q.options[q.answerIndex] || '';
    if (!correctAns) return;
    const card: Flashcard = {
      id: `ranked_err_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      lang,
      deck: 'Caderno de Erros',
      level: q.level,
      front: q.audioText || q.speakingTarget || q.prompt.slice(0, 90),
      back: correctAns,
      example: correctAns,
      exampleTranslation: q.explanation || q.speakingTranslation || '',
      note: `Erro na Ranqueada (${getSkillLabel(q.skill, isPt)} · ${q.level})`,
      createdBy: activePlayer,
      srs: { easeFactor: 2.5, interval: 0, repetitions: 0, dueDate: getTodayKey() },
    };
    await onAction('ADD_CARD', { targetPlayerId: activePlayer, card, authorId: activePlayer });
    setSavedMistakeIds((prev) => ({ ...prev, [q.id]: true }));
    playSfx('correct');
  };

  const handleRestart = () => {
    stopSpeaking();
    stopAllMicCapture();
    setQuestions(buildFreshBatch());
    setIdx(0);
    setAnswers({});
    setDictationMap({});
    setSpeakingMap({});
    setConfirmExit(false);
    setResult(null);
    playSfx('click');
  };

  const recordSpeakingScore = (
    qId: string,
    transcript: string,
    score: number,
    words: WordMatch[],
    engine: SpeakingRecord['engine'],
    aiFeedback?: string
  ) => {
    const passed = score >= 75;
    setSpeakingMap((prev) => {
      const old = prev[qId];
      const attempts = (old?.attempts || 0) + 1;
      if (old && old.score >= score) {
        return { ...prev, [qId]: { ...old, attempts } };
      }
      return {
        ...prev,
        [qId]: { transcript, score, words, attempts, passed, aiFeedback, engine },
      };
    });
    playSfx(passed ? 'correct' : 'wrong');
  };

  // ENGINE 1: Continuous Live Speech Recognition (real-time captions + 5 alternatives + smart fuzzy scorer!)
  const startLiveSpeech = () => {
    if (!currentQ?.speakingTarget) return;
    setMicError(null);
    setLiveCaption('');
    stopSpeaking();

    const ctrl = startLiveSpeechSession(lang, {
      onInterim: (live) => setLiveCaption(live),
      onComplete: (hypotheses) => {
        liveCtrlRef.current = null;
        setMicListening(false);
        if (!hypotheses.length) {
          setMicError(
            isPt
              ? 'Não ouvi nenhuma palavra. Fale um pouco mais perto do microfone e tente de novo!'
              : 'No speech detected. Speak closer to the mic and try again!'
          );
          return;
        }
        const best = scorePronunciationBest(currentQ.speakingTarget!, hypotheses);
        recordSpeakingScore(currentQ.id, best.transcript, best.score, best.words, 'live');
      },
      onError: (code) => {
        liveCtrlRef.current = null;
        setMicListening(false);
        setMicError(
          isPt
            ? `Microfone (${code}). Tente novamente, use IA Áudio Real ou o modo digitado.`
            : `Mic (${code}). Retry, switch to Gemini Real Audio, or use typed mode.`
        );
      },
    });

    if (!ctrl) {
      setMicError(
        isPt
          ? 'Voz ao vivo funciona no Chrome/Edge/Safari. Use IA Áudio Real ou modo digitado!'
          : 'Live Speech works in Chrome/Edge/Safari. Try Gemini Real Audio or typed mode!'
      );
      return;
    }
    liveCtrlRef.current = ctrl;
    setMicListening(true);
  };

  const stopLiveSpeech = () => {
    liveCtrlRef.current?.stopAndEvaluate();
  };

  // ENGINE 2: Gemini Multimodal REAL AUDIO Pronunciation Examiner!
  const startAiAudioRecord = async () => {
    if (!currentQ?.speakingTarget) return;
    setMicError(null);
    stopSpeaking();
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicError(isPt ? 'Gravação de áudio não suportada neste navegador.' : 'Audio recording not supported here.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      audioChunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (recTimerRef.current) {
          window.clearInterval(recTimerRef.current);
          recTimerRef.current = null;
        }
        setMicListening(false);
        const blob = new Blob(audioChunksRef.current, { type: mr.mimeType || 'audio/webm' });
        if (blob.size < 400) return;
        setAiGrading(true);
        try {
          const res = await evaluateSpeakingAudioWithGemini(blob, currentQ.speakingTarget!, lang);
          recordSpeakingScore(
            currentQ.id,
            res.transcript,
            res.score,
            res.words,
            'gemini-audio',
            res.feedback
          );
        } catch (err: any) {
          setMicError(err?.message || 'Erro ao avaliar áudio com IA.');
        } finally {
          setAiGrading(false);
        }
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setMicListening(true);
      setRecSec(0);
      recTimerRef.current = window.setInterval(() => setRecSec((s) => s + 1), 1000);
    } catch {
      setMicError(
        isPt
          ? 'Permissão do microfone bloqueada. Libere o microfone no navegador!'
          : 'Microphone permission blocked. Please allow mic access in your browser.'
      );
    }
  };

  const stopAiAudioRecord = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleTypedSpeakingCheck = () => {
    if (!currentQ?.speakingTarget || !typedFallback.trim()) return;
    const scored = scorePronunciation(currentQ.speakingTarget, typedFallback.trim());
    recordSpeakingScore(currentQ.id, typedFallback.trim(), scored.score, scored.words, 'typed');
  };

  const handleSubmit = async () => {
    stopSpeaking();
    stopAllMicCapture();
    setSubmitting(true);
    const questionResults = questions.map((q) => ({
      skill: q.skill,
      level: q.level,
      correct: isQuestionCorrect(q),
    }));
    const correct = questionResults.filter((r) => r.correct).length;
    const total = questions.length;
    const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
    const passed = total > 0 && correct / total >= 0.8;

    try {
      const updated = await onAction('SUBMIT_RANKED_TRIAL', {
        playerId: activePlayer,
        label: config.label,
        skill: config.skill,
        targetLevel: config.matchmaking?.effectiveEloLevel || config.targetLevel,
        correct,
        total,
        isPromotion: config.isPromotion,
        questionResults,
      });
      const latestPlayer = updated?.players?.[activePlayer];
      const latestEntry = latestPlayer?.ratingHistory?.[0];
      const newRating = latestPlayer?.rating ?? ratingBefore;
      const delta = typeof latestEntry?.delta === 'number' ? latestEntry.delta : newRating - ratingBefore;
      const skillDeltas = (latestEntry?.skillDeltas || {}) as Partial<Record<SkillKey, number>>;

      const missed = questions.filter((q) => !isQuestionCorrect(q)).map((q) => q.id);
      if (missed.length) await onAction('UPDATE_MISTAKES', { playerId: activePlayer, missed });
      setResult({ correct, total, pct, passed, delta, newRating, skillDeltas });

      if (passed) {
        triggerRewardFx(
          config.isPromotion
            ? `PROMOVIDO PARA ${config.targetLevel}! (+${Math.max(0, delta)} Rating) 👑`
            : `APROVADO! (${correct}/${total} · ${delta >= 0 ? `+${delta}` : delta} Rating)`,
          true,
          'victory'
        );
      } else {
        playSfx('wrong');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const newRankInfo = result ? getRankInfo(result.newRating) : getRankInfo(ratingBefore);

  return (
    <div className="modal-backdrop" onClick={requestClose}>
      <div
        className="modal-card quiz-modal-card"
        style={{
          maxWidth: 720,
          width: '100%',
          borderColor: config.isPromotion ? 'var(--coop)' : undefined,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="row-between quiz-modal-header">
          <div className="row" style={{ gap: 10, minWidth: 0 }}>
            <RankCrestSvg level={config.targetLevel} size={34} />
            <div style={{ minWidth: 0 }}>
              <strong style={{ fontSize: 16, display: 'block', lineHeight: 1.2 }}>
                {config.label}
              </strong>
              {config.matchmaking && (
                <span className="xs muted">
                  {isPt ? config.matchmaking.badgePt : config.matchmaking.badgeEn}
                </span>
              )}
            </div>
          </div>
          <button
            className="btn btn-icon btn-ghost"
            onClick={requestClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="quiz-modal-body">

        {/* Exit confirmation if mid-match */}
        {confirmExit && !result && (
          <div
            className="card-subtle row-between"
            style={{
              borderColor: 'var(--danger)',
              background: 'var(--danger-soft)',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <span className="xs" style={{ fontWeight: 700, color: 'var(--danger)' }}>
              {isPt ? 'Sair agora cancela a partida sem salvar.' : 'Leaving now cancels this match.'}
            </span>
            <div className="row" style={{ gap: 6 }}>
              <button className="btn btn-sm" onClick={() => setConfirmExit(false)}>
                {isPt ? 'Continuar jogando' : 'Keep playing'}
              </button>
              <button
                className="btn btn-sm"
                style={{ background: 'var(--danger)', color: '#fff', borderColor: 'var(--danger)' }}
                onClick={() => {
                  stopSpeaking();
                  stopAllMicCapture();
                  onClose();
                }}
              >
                {isPt ? 'Sair mesmo assim' : 'Leave anyway'}
              </button>
            </div>
          </div>
        )}

        {/* Strict rule banner */}
        {!result && (
          <div
            className="card-subtle row-between xs"
            style={{
              padding: '9px 12px',
              borderColor: 'var(--coop)',
              background: 'var(--coop-soft)',
              flexWrap: 'wrap',
              gap: 6,
            }}
          >
            <span style={{ fontWeight: 700, color: 'var(--coop)' }}>
              {config.isPromotion ? <Crown size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} /> : <ShieldAlert size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />}
              {isPt
                ? `Mínimo ${requiredCorrect}/${questions.length} (80%) · cada erro desconta daquela habilidade!`
                : `Min ${requiredCorrect}/${questions.length} (80%) · each miss penalizes that exact skill!`}
            </span>
            <span className="muted">
              {isPt ? 'Avaliação por habilidade' : 'Per-skill Elo'}
            </span>
          </div>
        )}

        {/* ACTIVE CHALLENGE */}
        {!result && currentQ && (
          <div key={currentQ.id} className="stack-md question-stage">
            <div className="stack-sm" style={{ gap: 6 }}>
              <div className="row-between xs muted">
                <span>
                  {isPt ? `Desafio ${idx + 1} de ${questions.length}` : `Challenge ${idx + 1} of ${questions.length}`}
                </span>
                <span className="pill" style={{ color: isSpeakingQ ? 'var(--ca)' : undefined }}>
                  {isSpeakingQ ? <Mic size={11} /> : null} {getSkillLabel(currentQ.skill, isPt)}
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill coop"
                  style={{ width: `${Math.round(((idx + 1) / questions.length) * 100)}%` }}
                />
              </div>
              <div className="row-wrap" style={{ gap: 5 }}>
                {questions.map((q, qi) => {
                  const done = isQuestionAnswered(q);
                  const active = qi === idx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      disabled={micListening || aiGrading}
                      onClick={() => {
                        stopSpeaking();
                        setIdx(qi);
                      }}
                      className="mono quiz-step-pill"
                      style={{
                        border: active ? '1.5px solid var(--coop)' : '1px solid var(--border-strong)',
                        background: active
                          ? 'var(--coop-soft)'
                          : done
                            ? 'var(--success-soft)'
                            : 'var(--surface-subtle)',
                        color: active ? 'var(--coop)' : done ? 'var(--success)' : 'var(--ink-soft)',
                      }}
                    >
                      {qi + 1}
                    </button>
                  );
                })}
                <span className="xs muted desktop-only" style={{ marginLeft: 'auto', fontSize: 11 }}>
                  {isPt ? 'Atalhos: 1–4 responder · Enter avançar' : 'Keys: 1–4 answer · Enter next'}
                </span>
              </div>
            </div>

            {/* LIVE MICROPHONE + GEMINI REAL AUDIO SPEAKING STAGE */}
            {isSpeakingQ && currentQ.speakingTarget ? (
              <div className="stack-md">
                <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <div style={{ fontSize: 15.5, fontWeight: 700, lineHeight: 1.4 }}>
                    {currentQ.prompt}
                  </div>
                  {!noMicMode && (
                    <div className="tabs">
                      <button
                        type="button"
                        className={`tab-btn ${speechEngine === 'live' ? 'active' : ''}`}
                        style={{ padding: '4px 10px', fontSize: 11.5 }}
                        onClick={() => {
                          stopAllMicCapture();
                          setSpeechEngine('live');
                        }}
                      >
                        <Mic size={11} style={{ verticalAlign: '-1px', marginRight: 3 }} />
                        {isPt ? 'Voz ao Vivo' : 'Live Voice'}
                      </button>
                      <button
                        type="button"
                        className={`tab-btn ${speechEngine === 'ai' ? 'active' : ''}`}
                        style={{ padding: '4px 10px', fontSize: 11.5 }}
                        onClick={() => {
                          stopAllMicCapture();
                          setSpeechEngine('ai');
                        }}
                        title={
                          geminiReady
                            ? 'Gemini ouve seu áudio real!'
                            : 'Configure sua chave grátis Gemini na aba IA Tutor'
                        }
                      >
                        <Sparkles size={11} style={{ verticalAlign: '-1px', marginRight: 3 }} />
                        {isPt ? 'IA Áudio Real' : 'Gemini Real Audio'}
                      </button>
                    </div>
                  )}
                </div>

                {!noMicMode ? (
                  <div
                    className="card-subtle stack-sm"
                    style={{
                      borderColor: speechEngine === 'ai' ? 'var(--voice)' : 'var(--ca)',
                      background: speechEngine === 'ai' ? 'var(--voice-soft)' : 'var(--ca-soft)',
                      padding: '18px 16px',
                    }}
                  >
                    <div
                      style={{
                        fontFamily: 'var(--font-serif)',
                        fontSize: 21,
                        lineHeight: 1.5,
                        fontWeight: 600,
                        color: 'var(--ink)',
                      }}
                    >
                      “{currentQ.speakingTarget}”
                    </div>
                    {currentQ.speakingTranslation && (
                      <div className="xs muted">{currentQ.speakingTranslation}</div>
                    )}
                    {currentQ.speakingTip && (
                      <div className="xs" style={{ color: 'var(--coop)', fontWeight: 600 }}>
                        💡 {currentQ.speakingTip}
                      </div>
                    )}

                    {/* Real-time live streaming caption preview with animated voice EQ! */}
                    {micListening && speechEngine === 'live' && (
                      <div
                        className="card-subtle small"
                        style={{
                          background: 'var(--surface)',
                          borderColor: 'var(--ca)',
                          padding: '10px 12px',
                        }}
                      >
                        <div className="row" style={{ gap: 8, color: 'var(--ca)', marginBottom: 4 }}>
                          <span className="mic-eq" aria-hidden="true">
                            <span /><span /><span /><span /><span />
                          </span>
                          <span className="xs" style={{ fontWeight: 700 }}>
                            {isPt ? 'OUVINDO AO VIVO (clique em Parar quando terminar):' : 'LISTENING LIVE (click Stop when done):'}
                          </span>
                        </div>
                        <span style={{ fontStyle: liveCaption ? 'normal' : 'italic', opacity: liveCaption ? 1 : 0.6 }}>
                          {liveCaption || (isPt ? 'Fale a frase com calma...' : 'Speak naturally...')}
                        </span>
                      </div>
                    )}

                    {micListening && speechEngine === 'ai' && (
                      <div className="row small" style={{ gap: 10, color: 'var(--voice)', fontWeight: 700 }}>
                        <span className="mic-eq" aria-hidden="true">
                          <span /><span /><span /><span /><span />
                        </span>
                        <span>
                          {isPt ? `Gravando áudio real... ${recSec}s (clique em Parar & Avaliar)` : `Recording real audio... ${recSec}s`}
                        </span>
                      </div>
                    )}

                    {aiGrading && (
                      <div className="small" style={{ color: 'var(--voice)', fontWeight: 700 }}>
                        ✨ {isPt ? 'Gemini está ouvindo sua pronúncia e ritmo...' : 'Gemini is listening to your pronunciation...'}
                      </div>
                    )}

                    <div className="row-wrap" style={{ paddingTop: 6, gap: 8 }}>
                      {!micListening ? (
                        <button
                          className={`btn ${speechEngine === 'ai' ? 'btn-primary' : 'btn-gold'}`}
                          disabled={aiGrading || (currentSpRec && currentSpRec.attempts >= 2)}
                          onClick={speechEngine === 'ai' ? startAiAudioRecord : startLiveSpeech}
                        >
                          {speechEngine === 'ai' ? <Sparkles size={15} /> : <Mic size={15} />}{' '}
                          {currentSpRec
                            ? isPt
                              ? `Tentar novamente (${currentSpRec.attempts}/2)`
                              : `Try again (${currentSpRec.attempts}/2)`
                            : speechEngine === 'ai'
                              ? isPt ? 'Gravar p/ IA Ouvir' : 'Record for AI Judge'
                              : isPt ? 'Falar no Microfone' : 'Speak into Mic'}
                        </button>
                      ) : (
                        <button
                          className="btn btn-ca"
                          onClick={speechEngine === 'ai' ? stopAiAudioRecord : stopLiveSpeech}
                        >
                          <Square size={14} /> {isPt ? 'Parar & Avaliar' : 'Stop & Grade'}
                        </button>
                      )}

                      <button
                        className="btn btn-sm"
                        disabled={micListening}
                        onClick={() => speakText(currentQ.speakingTarget!, lang, { rate: 0.95 })}
                      >
                        <Volume2 size={14} /> {isPt ? 'Ouvir ritmo' : 'Hear rhythm'}
                      </button>

                      <button
                        className="btn btn-sm btn-ghost"
                        disabled={micListening}
                        onClick={() => setNoMicMode(true)}
                      >
                        <Keyboard size={13} /> {isPt ? 'Sem microfone?' : 'No mic?'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="card-subtle stack-sm" style={{ borderColor: 'var(--voice)' }}>
                    <div className="row-between">
                      <span className="xs" style={{ fontWeight: 700, color: 'var(--voice)' }}>
                        {isPt ? 'MODO SEM MICROFONE — OUÇA E DIGITE A FRASE EXATA' : 'NO-MIC MODE — LISTEN & TYPE THE EXACT SENTENCE'}
                      </span>
                      <button className="btn btn-sm btn-ghost" onClick={() => setNoMicMode(false)}>
                        <Mic size={12} /> {isPt ? 'Voltar p/ Mic' : 'Back to Mic'}
                      </button>
                    </div>
                    <div className="row" style={{ gap: 8 }}>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => speakText(currentQ.speakingTarget!, lang, { rate: 0.95 })}
                      >
                        <Volume2 size={14} /> {isPt ? 'Ouvir frase (1.0x)' : 'Play (1.0x)'}
                      </button>
                      <button
                        className="btn btn-sm"
                        onClick={() => speakText(currentQ.speakingTarget!, lang, { rate: 0.78 })}
                      >
                        <Volume2 size={14} /> 0.8x
                      </button>
                    </div>
                    {currentQ.speakingTranslation && (
                      <div className="xs muted">{isPt ? 'Sentido:' : 'Meaning:'} {currentQ.speakingTranslation}</div>
                    )}
                    <div className="row" style={{ gap: 8 }}>
                      <input
                        className="input"
                        value={typedFallback}
                        onChange={(e) => setTypedFallback(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleTypedSpeakingCheck();
                        }}
                        placeholder={isPt ? 'Digite exatamente o que ouviu...' : 'Type exactly what you heard...'}
                      />
                      <button
                        className="btn btn-gold btn-sm"
                        disabled={!typedFallback.trim()}
                        onClick={handleTypedSpeakingCheck}
                      >
                        {isPt ? 'Avaliar' : 'Check'}
                      </button>
                    </div>
                  </div>
                )}

                {micError && (
                  <div className="xs" style={{ color: 'var(--danger)', fontWeight: 600 }}>
                    {micError}
                  </div>
                )}

                {currentSpRec && (
                  <div
                    className="card-subtle stack-sm"
                    style={{
                      borderColor: currentSpRec.passed ? 'var(--success)' : 'var(--danger)',
                      background: currentSpRec.passed ? 'var(--success-soft)' : 'var(--danger-soft)',
                    }}
                  >
                    <div className="row-between">
                      <strong className="small" style={{ color: currentSpRec.passed ? 'var(--success)' : 'var(--danger)' }}>
                        {currentSpRec.passed
                          ? isPt ? '✓ Pronúncia aprovada!' : '✓ Pronunciation passed!'
                          : isPt ? '✕ Abaixo de 75% — você pode tentar de novo!' : '✕ Below 75% — you can retry!'}
                      </strong>
                      <div className="row" style={{ gap: 6 }}>
                        {currentSpRec.engine === 'gemini-audio' && (
                          <span className="pill pill-voice">✨ Gemini Áudio</span>
                        )}
                        <span className="pill">{currentSpRec.score}%</span>
                      </div>
                    </div>
                    <div className="row-wrap" style={{ gap: 5 }}>
                      {currentSpRec.words.map((w, wi) => (
                        <span
                          key={wi}
                          className="pill"
                          style={{
                            padding: '2px 8px',
                            background: w.matched ? 'var(--success-soft)' : 'var(--danger-soft)',
                            color: w.matched ? 'var(--success)' : 'var(--danger)',
                            borderColor: 'transparent',
                          }}
                        >
                          {w.word}
                        </span>
                      ))}
                    </div>
                    <div className="xs muted">
                      {isPt ? 'Ouvido:' : 'Heard:'} “{currentSpRec.transcript}”
                    </div>
                    {currentSpRec.aiFeedback && (
                      <div className="xs" style={{ color: 'var(--ink)', fontWeight: 600 }}>
                        ✨ {currentSpRec.aiFeedback}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : isDictationQ && currentQ.dictationTarget && currentQ.audioText ? (
              /* REAL HEAR & TYPE AUDIO DICTATION STAGE */
              <div className="stack-md">
                <div
                  className="card-subtle stack-sm"
                  style={{
                    borderColor: 'var(--voice)',
                    background: 'var(--voice-soft)',
                    textAlign: 'center',
                    padding: '18px 16px',
                  }}
                >
                  <div className="xs" style={{ fontWeight: 700, color: 'var(--voice)' }}>
                    <Headphones size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                    {isPt ? 'DITADO — OUÇA E DIGITE EXATAMENTE O QUE OUVIU' : 'AUDIO DICTATION — HEAR & TYPE WHAT YOU HEARD'}
                  </div>
                  <div className="row-wrap" style={{ justifyContent: 'center', gap: 8 }}>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => speakText(currentQ.audioText!, lang, { rate: 1 })}
                    >
                      <Volume2 size={14} /> {isPt ? 'Ouvir (1.0x)' : 'Play (1.0x)'}
                    </button>
                    <button
                      className="btn btn-sm"
                      onClick={() => speakText(currentQ.audioText!, lang, { rate: 0.78 })}
                    >
                      <Volume2 size={14} /> {isPt ? 'Devagar (0.8x)' : 'Slow (0.8x)'}
                    </button>
                    {currentQ.dictationHint && (
                      <button
                        className="btn btn-sm btn-ghost"
                        onClick={() => setShowDictHint((v) => !v)}
                      >
                        {showDictHint ? (isPt ? 'Ocultar dica' : 'Hide hint') : (isPt ? 'Ver contexto' : 'Context hint')}
                      </button>
                    )}
                  </div>
                  {showDictHint && currentQ.dictationHint && (
                    <div className="xs muted" style={{ marginTop: 4 }}>
                      💡 {currentQ.dictationHint}
                    </div>
                  )}
                </div>

                <div style={{ fontSize: 16, fontWeight: 700, lineHeight: 1.4 }}>
                  {currentQ.prompt}
                </div>

                <textarea
                  className="textarea"
                  rows={3}
                  value={dictationMap[currentQ.id] || ''}
                  onChange={(e) =>
                    setDictationMap((prev) => ({ ...prev, [currentQ.id]: e.target.value }))
                  }
                  placeholder={
                    isPt
                      ? 'Digite aqui exatamente o que você ouviu no áudio...'
                      : 'Type exactly what you heard in the audio...'
                  }
                />
                <div className="xs muted">
                  {isPt
                    ? 'Acentos/pontuação e contrações ("I’m" = "I am") são aceitos de forma justa · exige ≥ 80% de precisão.'
                    : 'Punctuation and contractions ("I’m" = "I am") are handled fairly · requires ≥ 80% accuracy.'}
                </div>
              </div>
            ) : (
              /* STANDARD LISTENING / READING / GRAMMAR / VOCAB CHALLENGE */
              <>
                {currentQ.audioText && (
                  <div
                    className="card-subtle stack-sm"
                    style={{
                      borderColor: 'var(--voice)',
                      background: 'var(--voice-soft)',
                      textAlign: 'center',
                      padding: '16px 14px',
                    }}
                  >
                    <div className="xs" style={{ fontWeight: 700, color: 'var(--voice)' }}>
                      <Headphones size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                      {isPt ? 'OUÇA SEM LEGENDA' : 'BLIND LISTENING'}
                    </div>
                    <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => speakText(currentQ.audioText!, lang, { rate: 1 })}
                      >
                        <Volume2 size={14} /> 1.0x
                      </button>
                      <button
                        className="btn btn-sm"
                        onClick={() => speakText(currentQ.audioText!, lang, { rate: 0.82 })}
                      >
                        <Volume2 size={14} /> 0.8x
                      </button>
                    </div>
                  </div>
                )}

                {currentQ.passage && (
                  <div
                    className="card-subtle"
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 16,
                      lineHeight: 1.7,
                      borderLeft: '3px solid var(--sky)',
                      whiteSpace: 'pre-line',
                      maxHeight: 270,
                      overflowY: 'auto',
                      paddingRight: 14,
                    }}
                  >
                    <div className="xs muted" style={{ fontFamily: 'var(--font-sans)', marginBottom: 6, fontWeight: 700 }}>
                      <BookOpen size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                      {isPt ? 'LEIA O TEXTO COMPLETO' : 'READ THE FULL PASSAGE'}
                    </div>
                    {currentQ.passage}
                  </div>
                )}

                <div style={{ fontSize: 16.5, fontWeight: 700, lineHeight: 1.45, overflowWrap: 'anywhere' }}>
                  {currentQ.prompt}
                </div>

                <div className="stack-sm">
                  {currentQ.options.map((opt, optIdx) => {
                    const selected = answers[currentQ.id] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        className={`btn quiz-option-btn ${selected ? 'btn-primary' : ''}`}
                        style={{
                          width: '100%',
                          justifyContent: 'flex-start',
                          alignItems: 'flex-start',
                          textAlign: 'left',
                          padding: '12px 14px',
                          whiteSpace: 'normal',
                          overflowWrap: 'anywhere',
                          lineHeight: 1.45,
                        }}
                        onClick={() => {
                          playSfx('click');
                          setAnswers((prev) => ({ ...prev, [currentQ.id]: optIdx }));
                        }}
                      >
                        <span className="mono xs" style={{ opacity: 0.7, marginRight: 6, flexShrink: 0, marginTop: 2 }}>
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span style={{ flex: 1, minWidth: 0 }}>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* STRICT VERDICT SCREEN WITH PER-SKILL +/- BREAKDOWN */}
        {result && (
          <div className="stack-md">
            <div
              className="card-subtle stack-sm"
              style={{
                textAlign: 'center',
                padding: '20px 16px',
                borderColor: result.passed ? 'var(--success)' : 'var(--danger)',
                background: result.passed ? 'var(--success-soft)' : 'var(--danger-soft)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18 }}>
                <div className="crest-float">
                  <RankCrestSvg level={newRankInfo.tier.level} division={newRankInfo.division} size={62} />
                </div>
                <svg width="82" height="82" viewBox="0 0 84 84">
                  <circle cx="42" cy="42" r="34" fill="none" stroke="var(--border-strong)" strokeWidth="7" opacity="0.4" />
                  <circle
                    cx="42"
                    cy="42"
                    r="34"
                    fill="none"
                    stroke={result.passed ? 'var(--success)' : 'var(--danger)'}
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={`${Math.round((result.pct / 100) * 213.6)} 214`}
                    transform="rotate(-90 42 42)"
                    style={{ transition: 'stroke-dasharray 0.8s cubic-bezier(0.22, 1, 0.36, 1)' }}
                  />
                  <text
                    x="42"
                    y="45"
                    textAnchor="middle"
                    fill="var(--ink)"
                    fontSize="16"
                    fontWeight="800"
                    fontFamily="var(--font-mono)"
                  >
                    {result.pct}%
                  </text>
                </svg>
              </div>

              <div
                style={{
                  fontSize: 13.5,
                  fontWeight: 800,
                  letterSpacing: '0.06em',
                  color: result.passed ? 'var(--success)' : 'var(--danger)',
                }}
              >
                {result.passed ? (
                  <>
                    <CheckCircle2 size={15} style={{ verticalAlign: '-3px', marginRight: 5 }} />
                    {config.isPromotion
                      ? isPt
                        ? `PROMOVIDO PARA ${config.targetLevel}! MANDOU DEMAIS! 👑`
                        : `PROMOTED TO ${config.targetLevel}! YOU CRUSHED IT! 👑`
                      : isPt
                        ? 'MANDOU BEM DEMAIS — PARTIDA APROVADA! 🔥'
                        : 'NAILED IT — MATCH PASSED! 🔥'}
                  </>
                ) : (
                  <>
                    <AlertTriangle size={15} style={{ verticalAlign: '-3px', marginRight: 5 }} />
                    {isPt
                      ? 'QUASE LÁ — EXIGE 80%+ PARA PASSAR (PRÓXIMA É SUA!)'
                      : 'SO CLOSE — NEEDS 80%+ TO PASS (YOU GOT THE NEXT ONE!)'}
                  </>
                )}
              </div>

              <div style={{ fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-display)' }}>
                {result.correct}/{result.total} {isPt ? 'acertos' : 'correct'}
              </div>

              <div className="row" style={{ justifyContent: 'center', gap: 10 }}>
                <span
                  className={`pill ${result.delta > 0 ? 'pill-success' : result.delta === 0 ? 'pill-coop' : ''}`}
                  style={
                    result.delta < 0
                      ? { background: 'var(--danger-soft)', color: 'var(--danger)', borderColor: 'var(--danger)' }
                      : undefined
                  }
                >
                  {result.delta > 0 ? `+${result.delta}` : result.delta === 0 ? '+0 (Teto do rank)' : result.delta} Rating Geral
                </span>
                <span className="mono small" style={{ fontWeight: 700 }}>
                  → {result.newRating} ({isPt ? newRankInfo.divisionLabelPt : newRankInfo.divisionLabelEn})
                </span>
              </div>

              {Object.keys(result.skillDeltas).length > 0 && (
                <div className="row-wrap" style={{ justifyContent: 'center', gap: 6, marginTop: 6 }}>
                  {(Object.entries(result.skillDeltas) as [SkillKey, number][]).map(([sk, d]) => (
                    <span
                      key={sk}
                      className="pill"
                      style={{
                        fontSize: 11.5,
                        background:
                          d > 0 ? 'var(--success-soft)' : d < 0 ? 'var(--danger-soft)' : 'var(--surface-elevated)',
                        color: d > 0 ? 'var(--success)' : d < 0 ? 'var(--danger)' : 'var(--ink-muted)',
                        borderColor: d > 0 ? 'var(--success)' : d < 0 ? 'var(--danger)' : 'var(--border)',
                      }}
                    >
                      {getSkillLabel(sk, isPt)}: {d > 0 ? `+${d}` : d}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="quiz-review-list">
              {questions.map((q, i) => {
                const ok = isQuestionCorrect(q);
                return (
                  <div
                    key={q.id}
                    className="card-subtle stack-sm"
                    style={{
                      gap: 4,
                      padding: 12,
                      borderLeft: `3px solid ${ok ? 'var(--success)' : 'var(--danger)'}`,
                    }}
                  >
                    <div className="row-between xs">
                      <strong>#{i + 1} · {q.level} · {getSkillLabel(q.skill, isPt)}</strong>
                      <span style={{ color: ok ? 'var(--success)' : 'var(--danger)', fontWeight: 800 }}>
                        {ok ? '✓' : '✕'}
                      </span>
                    </div>
                    {q.audioText && <div className="xs muted" style={{ fontStyle: 'italic', whiteSpace: 'pre-line' }}>{readableDialog(q.audioText)}</div>}
                    {q.speakingTarget ? (
                      <>
                        <div className="xs">“{q.speakingTarget}”</div>
                        <div className="xs muted">
                          {isPt ? 'Sua fala:' : 'Your speech:'} {speakingMap[q.id]?.score ?? 0}% (“{speakingMap[q.id]?.transcript || '—'}”)
                        </div>
                        {speakingMap[q.id]?.aiFeedback && (
                          <div className="xs" style={{ color: 'var(--voice)' }}>✨ {speakingMap[q.id]?.aiFeedback}</div>
                        )}
                      </>
                    ) : q.dictationTarget ? (
                      <>
                        <div className="xs" style={{ color: 'var(--success)' }}>✓ “{q.dictationTarget}”</div>
                        <div className="xs muted">
                          {isPt ? 'Você digitou:' : 'You typed:'} “{dictationMap[q.id] || '—'}” (
                          {scorePronunciation(q.dictationTarget, dictationMap[q.id] || '').score}%)
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="xs">{q.prompt}</div>
                        <div className="xs" style={{ color: 'var(--success)' }}>✓ {q.options[q.answerIndex]}</div>
                        <div className="xs muted">{q.explanation}</div>
                      </>
                    )}
                    {!ok && (
                      <div>
                        <button
                          type="button"
                          className="btn btn-sm quiz-save-card-btn"
                          style={{ padding: '4px 10px', fontSize: 12 }}
                          disabled={Boolean(savedMistakeIds[q.id])}
                          onClick={() => handleSaveMistakeToCards(q)}
                        >
                          {savedMistakeIds[q.id] ? (
                            <>
                              <Check size={13} /> {isPt ? 'Salvo nos Cards' : 'Saved'}
                            </>
                          ) : (
                            <>
                              <Plus size={13} /> {isPt ? 'Salvar erro nos Cards' : 'Save to Cards'}
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        </div>

        {/* STICKY MOBILE / CLEAN DESKTOP ACTION FOOTER */}
        {!result && currentQ && (
          <div className="quiz-modal-footer">
            <button
              className="btn btn-sm btn-ghost"
              disabled={idx === 0 || micListening || aiGrading}
              onClick={() => {
                stopSpeaking();
                setIdx((i) => Math.max(0, i - 1));
              }}
            >
              ← {isPt ? 'Anterior' : 'Back'}
            </button>
            {idx < questions.length - 1 ? (
              <button
                className="btn btn-primary quiz-primary-next"
                disabled={!isQuestionAnswered(currentQ) || micListening || aiGrading}
                onClick={() => {
                  stopSpeaking();
                  setIdx((i) => i + 1);
                }}
              >
                {isPt ? 'Próxima' : 'Next'} <ArrowRight size={15} />
              </button>
            ) : (
              <button
                className="btn btn-gold quiz-primary-next"
                disabled={!isQuestionAnswered(currentQ) || submitting || micListening || aiGrading}
                onClick={handleSubmit}
              >
                <CheckCircle2 size={15} /> {isPt ? 'Avaliar Partida' : 'Grade Match'}
              </button>
            )}
          </div>
        )}

        {result && (
          <div className="quiz-modal-footer">
            <button className="btn btn-sm" onClick={handleRestart}>
              <RotateCcw size={14} /> {isPt ? 'Nova partida' : 'Play again'}
            </button>
            <button className="btn btn-primary quiz-primary-next" onClick={onClose}>
              {isPt ? 'Voltar à Arena' : 'Back to Arena'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
