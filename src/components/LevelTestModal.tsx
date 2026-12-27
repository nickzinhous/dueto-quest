import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Headphones,
  History,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { CefrLevel, LevelTestRecord, PlayerId, RoomState } from '../types';
import {
  buildPlacementExam,
  evaluatePlacementExam,
  ExamEvaluation,
  LevelTestQuestion,
} from '../data/levelTest';
import {
  getDefaultRating,
  getRankInfo,
  getSkillLabel,
  getWeakestSkill,
  SkillKey,
} from '../utils/rating';
import { readableDialog, speakText, stopSpeaking } from '../utils/speech';
import { getTodayKey } from '../utils/srs';
import { playSfx, triggerRewardFx } from '../utils/gameFx';
import { UiLang } from '../utils/i18n';

interface LevelTestModalProps {
  room: RoomState;
  activePlayer: PlayerId;
  uiLang: UiLang;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
  onClose: () => void;
}

export const LevelTestModal: React.FC<LevelTestModalProps> = ({
  room,
  activePlayer,
  uiLang,
  onAction,
  onClose,
}) => {
  const isPt = uiLang === 'pt';
  const me = room.players[activePlayer];
  const lang = me.targetLang;
  const currentRating = getDefaultRating(me);
  const currentRank = getRankInfo(currentRating);
  const pastTests = me.levelTests || [];

  const [phase, setPhase] = useState<'intro' | 'exam' | 'result'>('intro');
  const [questions, setQuestions] = useState<LevelTestQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [evaluation, setEvaluation] = useState<ExamEvaluation | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeaking();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      stopSpeaking();
    };
  }, [onClose]);

  const currentQ = questions[idx];

  const startExam = () => {
    stopSpeaking();
    const fresh = buildPlacementExam(lang);
    setQuestions(fresh);
    setAnswers({});
    setIdx(0);
    setEvaluation(null);
    setShowReview(false);
    setPhase('exam');
    playSfx('click');
  };

  const finishExam = async () => {
    stopSpeaking();
    const res = evaluatePlacementExam(questions, answers);
    setEvaluation(res);
    setPhase('result');
    setSaving(true);
    const record: LevelTestRecord = {
      id: `lt_${Date.now()}`,
      dateKey: getTodayKey(),
      createdAt: new Date().toISOString(),
      lang,
      verifiedLevel: res.verifiedLevel,
      bandLabel: res.bandLabel,
      rating: res.rating,
      score: res.score,
      total: res.total,
      skillScores: res.skillScores,
    };
    try {
      await onAction('SAVE_LEVEL_TEST', {
        playerId: activePlayer,
        record,
        skillRatings: res.skillRatings,
      });
      triggerRewardFx(
        `${res.bandLabel} · ${res.rating} Rating! 🏆`,
        true,
        'victory'
      );
    } finally {
      setSaving(false);
    }
  };

  const resultRank = useMemo(
    () => (evaluation ? getRankInfo(evaluation.rating) : null),
    [evaluation]
  );

  const skillMeta = (skill: SkillKey) => {
    switch (skill) {
      case 'listening':
        return { label: 'Listening', color: 'var(--voice)' };
      case 'speaking':
        return { label: 'Speaking', color: 'var(--ca)' };
      case 'reading':
        return { label: isPt ? 'Leitura' : 'Reading', color: 'var(--sky)' };
      case 'vocab':
        return { label: isPt ? 'Vocabulário' : 'Vocabulary', color: 'var(--br)' };
      case 'grammar':
        return { label: isPt ? 'Gramática' : 'Grammar', color: 'var(--coop)' };
    }
  };

  return (
    <div className="modal-backdrop" onClick={() => { stopSpeaking(); onClose(); }}>
      <div
        className="modal-card quiz-modal-card"
        style={{ maxWidth: 720, width: '100%' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="row-between quiz-modal-header">
          <div className="row" style={{ gap: 8, minWidth: 0 }}>
            <Award size={18} color="var(--coop)" style={{ flexShrink: 0 }} />
            <strong style={{ fontSize: 16.5 }}>
              {isPt ? 'Exame de Nível (A1 → C1)' : 'CEFR Level Exam (A1 → C1)'}
            </strong>
          </div>
          <button
            className="btn btn-icon btn-ghost"
            onClick={() => { stopSpeaking(); onClose(); }}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="quiz-modal-body">

        {/* PHASE 1: INTRO */}
        {phase === 'intro' && (
          <div className="stack-md">
            <div
              className="card-subtle row-between"
              style={{
                flexWrap: 'wrap',
                gap: 12,
                borderColor: currentRank.tier.color,
              }}
            >
              <div className="stack-sm" style={{ gap: 3 }}>
                <span className="xs muted">
                  {isPt ? 'SEU RATING ATUAL' : 'CURRENT RATING'} · {me.name}
                </span>
                <strong style={{ fontSize: 22 }}>
                  {currentRating} pts · {isPt ? currentRank.tier.rankNamePt : currentRank.tier.rankNameEn}
                </strong>
                <span className="xs muted">
                  {me.verifiedBandLabel
                    ? isPt
                      ? `Último teste verificado: ${me.verifiedBandLabel}`
                      : `Last verified exam: ${me.verifiedBandLabel}`
                    : isPt
                      ? 'Faça seu primeiro teste para calibrar seu nível real!'
                      : 'Take your first placement exam to calibrate your true level!'}
                </span>
              </div>
              <span className={`pill ${lang === 'en-CA' ? 'pill-ca' : 'pill-br'}`}>
                {lang === 'en-CA' ? 'Canadian English' : 'Português (BR)'}
              </span>
            </div>

            <div className="grid-2">
              <div className="card-subtle stack-sm" style={{ gap: 4 }}>
                <strong className="small">
                  <Headphones size={14} style={{ verticalAlign: '-2px', marginRight: 5, color: 'var(--voice)' }} />
                  {isPt ? '4 habilidades reais' : '4 real skills'}
                </strong>
                <span className="xs muted">
                  {isPt
                    ? 'Listening com áudio sem legenda, Leitura, Gramática e Vocabulário.'
                    : 'Blind audio Listening, Reading comprehension, Grammar & Vocabulary.'}
                </span>
              </div>
              <div className="card-subtle stack-sm" style={{ gap: 4 }}>
                <strong className="small">
                  <Sparkles size={14} style={{ verticalAlign: '-2px', marginRight: 5, color: 'var(--coop)' }} />
                  {isPt ? '20 questões novas sempre' : '20 fresh questions every time'}
                </strong>
                <span className="xs muted">
                  {isPt
                    ? '4 por faixa (A1→C1). Exige ≥ 75% em cada faixa seguida para validar o nível!'
                    : '4 per band (A1→C1). Requires ≥ 75% in every consecutive tier to certify!'}
                </span>
              </div>
            </div>

            <button
              className="btn btn-gold"
              style={{ width: '100%', padding: '13px 18px', fontSize: 15 }}
              onClick={startExam}
            >
              <Play size={16} /> {isPt ? 'Começar Avaliação (~5 min)' : 'Start Level Exam (~5 min)'}
            </button>

            {pastTests.length > 0 && (
              <div className="stack-sm">
                <div className="row xs muted" style={{ gap: 6, fontWeight: 700 }}>
                  <History size={13} /> {isPt ? 'HISTÓRICO DE AVALIAÇÕES' : 'EXAM HISTORY'}
                </div>
                {pastTests.slice(0, 5).map((rec) => (
                  <div key={rec.id} className="card-subtle row-between" style={{ padding: '10px 12px' }}>
                    <div className="row-wrap" style={{ gap: 8 }}>
                      <span className="pill pill-coop">{rec.bandLabel}</span>
                      <strong className="small mono">{rec.rating} pts</strong>
                      <span className="xs muted">{rec.score}/{rec.total}</span>
                    </div>
                    <span className="xs muted mono">{rec.dateKey}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* PHASE 2: ACTIVE EXAM */}
        {phase === 'exam' && currentQ && (
          <div className="stack-md">
            <div className="stack-sm" style={{ gap: 6 }}>
              <div className="row-between xs muted">
                <span>
                  {isPt ? `Questão ${idx + 1} de ${questions.length}` : `Question ${idx + 1} of ${questions.length}`}
                </span>
                <span className="pill" style={{ color: skillMeta(currentQ.skill).color }}>
                  {skillMeta(currentQ.skill).label}
                </span>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill coop"
                  style={{ width: `${Math.round(((idx + 1) / questions.length) * 100)}%` }}
                />
              </div>
            </div>

            {/* Blind Listening Audio Box */}
            {currentQ.audioText && (
              <div
                className="card-subtle stack-sm"
                style={{
                  borderColor: 'var(--voice)',
                  background: 'var(--voice-soft)',
                  textAlign: 'center',
                  padding: '18px 14px',
                }}
              >
                <div className="xs" style={{ fontWeight: 700, color: 'var(--voice)' }}>
                  <Headphones size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                  {isPt ? 'OUÇA O ÁUDIO (SEM LEGENDA)' : 'LISTEN TO THE AUDIO (BLIND)'}
                </div>
                <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => speakText(currentQ.audioText!, lang, { rate: 1 })}
                  >
                    <Volume2 size={14} /> {isPt ? 'Ouvir (1.0x)' : 'Play (1.0x)'}
                  </button>
                  <button
                    className="btn btn-sm"
                    onClick={() => speakText(currentQ.audioText!, lang, { rate: 0.82 })}
                  >
                    <Volume2 size={14} /> {isPt ? 'Mais devagar (0.8x)' : 'Slower (0.8x)'}
                  </button>
                </div>
              </div>
            )}

            {/* Reading Passage Box */}
            {currentQ.passage && (
              <div
                className="card-subtle"
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 16.5,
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

            <div style={{ fontSize: 17, fontWeight: 700, lineHeight: 1.45, overflowWrap: 'anywhere' }}>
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
          </div>
        )}

        {/* PHASE 3: CALIBRATED RESULT */}
        {phase === 'result' && evaluation && resultRank && (
          <div className="stack-md">
            <div
              className="card-subtle stack-sm"
              style={{
                textAlign: 'center',
                padding: '22px 18px',
                borderColor: resultRank.tier.color,
              }}
            >
              <span
                className="pill"
                style={{
                  margin: '0 auto',
                  background: 'var(--coop-soft)',
                  color: resultRank.tier.color,
                  borderColor: resultRank.tier.color,
                  fontWeight: 800,
                }}
              >
                {isPt ? 'NÍVEL REAL VERIFICADO' : 'VERIFIED CEFR LEVEL'}
              </span>
              <div style={{ fontSize: 34, fontWeight: 800, fontFamily: 'var(--font-display)', lineHeight: 1.1 }}>
                {evaluation.bandLabel} · {evaluation.rating} pts
              </div>
              <div className="small muted">
                {isPt ? resultRank.tier.rankNamePt : resultRank.tier.rankNameEn} ·{' '}
                {evaluation.score}/{evaluation.total} {isPt ? 'acertos' : 'correct'}
              </div>
            </div>

            {/* 4 Skill Breakdown */}
            <div className="grid-2">
              {(['listening', 'reading', 'vocab', 'grammar'] as SkillKey[]).map((sk) => {
                const pct = evaluation.skillScores[sk];
                const sr = evaluation.skillRatings[sk];
                const isWeak = getWeakestSkill(evaluation.skillRatings) === sk;
                return (
                  <div
                    key={sk}
                    className="card-subtle stack-sm"
                    style={{
                      gap: 6,
                      borderColor: isWeak ? 'var(--coop)' : undefined,
                    }}
                  >
                    <div className="row-between xs">
                      <strong>{getSkillLabel(sk, isPt)}</strong>
                      <span className="mono">{sr} pts ({pct}%)</span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill coop"
                        style={{ width: `${Math.max(8, pct)}%`, background: skillMeta(sk).color }}
                      />
                    </div>
                    {isWeak && (
                      <span className="xs" style={{ color: 'var(--coop)', fontWeight: 700 }}>
                        {isPt ? '→ Novo foco prioritário nas suas fases' : '→ New priority focus in your next phases'}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Per-tier summary */}
            <div className="exam-tier-grid">
              {(['A1', 'A2', 'B1', 'B2', 'C1'] as CefrLevel[]).map((lvl) => {
                const t = evaluation.tierScores[lvl];
                const passed = t.total > 0 && t.correct / t.total >= 0.66;
                return (
                  <div
                    key={lvl}
                    className="card-subtle"
                    style={{
                      textAlign: 'center',
                      padding: '10px 6px',
                      borderColor: passed ? 'var(--success)' : undefined,
                    }}
                  >
                    <div className="xs" style={{ fontWeight: 800 }}>{lvl}</div>
                    <div className="mono xs muted">{t.correct}/{t.total}</div>
                  </div>
                );
              })}
            </div>

            {/* Optional answer review */}
            <div>
              <button
                className="btn btn-sm btn-ghost"
                onClick={() => setShowReview((v) => !v)}
              >
                {showReview ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                {isPt ? 'Ver gabarito e explicações' : 'Review answers & explanations'}
              </button>

              {showReview && (
                <div className="quiz-review-list" style={{ marginTop: 10 }}>
                  {questions.map((q, i) => {
                    const userAns = answers[q.id];
                    const ok = userAns === q.answerIndex;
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
                          <strong>#{i + 1} · {q.level} · {skillMeta(q.skill).label}</strong>
                          <span style={{ color: ok ? 'var(--success)' : 'var(--danger)', fontWeight: 700 }}>
                            {ok ? '✓' : '✕'}
                          </span>
                        </div>
                        {q.audioText && <div className="xs muted" style={{ fontStyle: 'italic', whiteSpace: 'pre-line' }}>{readableDialog(q.audioText)}</div>}
                        <div className="xs">{q.prompt}</div>
                        <div className="xs" style={{ color: 'var(--success)' }}>
                          ✓ {q.options[q.answerIndex]}
                        </div>
                        <div className="xs muted">{q.explanation}</div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
        </div>

        {/* STICKY MOBILE / CLEAN DESKTOP ACTION FOOTER */}
        {phase === 'exam' && currentQ && (
          <div className="quiz-modal-footer">
            <button
              className="btn btn-sm btn-ghost"
              disabled={idx === 0}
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
                disabled={answers[currentQ.id] === undefined}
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
                disabled={answers[currentQ.id] === undefined || saving}
                onClick={finishExam}
              >
                <CheckCircle2 size={15} /> {isPt ? 'Ver Meu Nível' : 'See My Level'}
              </button>
            )}
          </div>
        )}

        {phase === 'result' && evaluation && (
          <div className="quiz-modal-footer">
            <button className="btn btn-sm" onClick={startExam}>
              <RotateCcw size={14} /> {isPt ? 'Refazer' : 'Retake'}
            </button>
            <button className="btn btn-gold quiz-primary-next" onClick={onClose}>
              {isPt ? 'Usar novo Rating →' : 'Use new Rating →'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
