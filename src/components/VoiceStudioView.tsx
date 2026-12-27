import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Dices,
  ExternalLink,
  Eye,
  EyeOff,
  Headphones,
  MessageSquarePlus,
  Mic,
  Pause,
  Play,
  Plus,
  Send,
  Sparkles,
  Square,
  Video,
  Volume2,
} from 'lucide-react';
import {
  CefrLevel,
  Flashcard,
  LangCode,
  ListeningEpisode,
  PlayerId,
  RoomState,
  VoiceFeedback,
  VoiceNote,
} from '../types';
import { SHADOWING_PROMPTS, VOICE_NOTE_PROMPTS } from '../data/challenges';
import { byLevel, levelOf } from '../utils/nextUp';
import { UiLang } from '../utils/i18n';
import { CURATED_VIDEO_RESOURCES, LISTENING_EPISODES } from '../data/listening';
import {
  evaluateSpeakingAudioWithGemini,
  getPreferredVoiceName,
  listVoicesForLang,
  LiveSpeechController,
  scorePronunciation,
  scorePronunciationBest,
  setPreferredVoiceName,
  speakText,
  startLiveSpeechSession,
  stopSpeaking,
  WordMatch,
} from '../utils/speech';
import { generateRankedMatch } from '../data/rankedEngine';
import { uploadAudioBlob } from '../utils/api';
import { timeAgo } from '../utils/progress';
import { getTodayKey } from '../utils/srs';
import { FLUENCY_432_PROMPTS, getDailyBundle } from '../utils/dailyRotation';
import { playSfx, triggerRewardFx } from '../utils/gameFx';

interface VoiceStudioViewProps {
  onTrain: () => void;
  uiLang?: UiLang;
  room: RoomState;
  activePlayer: PlayerId;
  initialEpisodeId?: string | null;
  initialSubTab?: 'listening' | 'fluency' | 'shadowing' | 'notes' | null;
  onClearInitialVoice?: () => void;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
}

function extractYoutubeId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /^([A-Za-z0-9_-]{11})$/,
  ];
  for (const rx of patterns) {
    const m = trimmed.match(rx);
    if (m) return m[1];
  }
  return null;
}

export const VoiceStudioView: React.FC<VoiceStudioViewProps> = ({
  room,
  activePlayer,
  initialEpisodeId,
  initialSubTab,
  onClearInitialVoice,
  onTrain,
  uiLang = 'pt',
  onAction,
}) => {
  const me = room.players[activePlayer];
  const pt = uiLang === 'pt';
  const friends = useMemo(
    () => Object.values(room.players).filter((p) => p.id !== activePlayer),
    [room.players, activePlayer]
  );
  const friendNamesLabel =
    friends.length === 0
      ? 'your friends'
      : friends.length === 1
        ? friends[0].name
        : friends.map((f) => f.name).join(', ');
  const completedListening = me.completedListeningIds || [];

  const [tab, setTab] = useState<'listening' | 'dictation' | 'fluency' | 'shadowing' | 'notes'>('listening');

  // Neural Voice Selector (fixes robotic PT-BR voices by letting you preview & pick Natural/Google voices!)
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>(() =>
    listVoicesForLang(me.targetLang)
  );
  const [selectedVoice, setSelectedVoice] = useState<string>(() =>
    getPreferredVoiceName(me.targetLang)
  );

  useEffect(() => {
    const refresh = () => {
      setAvailableVoices(listVoicesForLang(me.targetLang));
      setSelectedVoice(getPreferredVoiceName(me.targetLang));
    };
    refresh();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
      return () => window.speechSynthesis.removeEventListener?.('voiceschanged', refresh);
    }
  }, [me.targetLang]);

  // --- FREE MODE AUDIO DICTATION LAB (HEAR & TYPE!) ---
  const [dictLevel, setDictLevel] = useState<CefrLevel>(levelOf(me, 'listening'));
  const [dictItem, setDictItem] = useState(() => {
    const q = generateRankedMatch(me.targetLang, levelOf(me, 'listening'), 'listening', 6).find(
      (x) => x.dictationTarget
    );
    return {
      text: q?.dictationTarget || (me.targetLang === 'en-CA' ? 'Could I get a medium coffee to go, please?' : 'Bom dia! Eu queria um café com leite e dois pães de queijo, por favor.'),
      hint: q?.dictationHint || '',
      level: (q?.level || 'B1') as CefrLevel,
    };
  });
  const [dictInput, setDictInput] = useState('');
  const [dictShowHint, setDictShowHint] = useState(false);
  const [dictResult, setDictResult] = useState<{ score: number; words: WordMatch[] } | null>(null);

  const rollNextDictation = (lvl: CefrLevel = dictLevel, langCode: LangCode = me.targetLang) => {
    stopSpeaking();
    const qs = generateRankedMatch(langCode, lvl, 'listening', 6);
    const pickD = qs.find((x) => x.dictationTarget && x.dictationTarget !== dictItem.text) || qs.find((x) => x.dictationTarget);
    if (pickD?.dictationTarget) {
      setDictItem({ text: pickD.dictationTarget, hint: pickD.dictationHint || '', level: lvl });
    }
    setDictInput('');
    setDictResult(null);
    setDictShowHint(false);
  };

  useEffect(() => {
    const defLvl: CefrLevel = levelOf(me, 'listening');
    setDictLevel(defLvl);
    rollNextDictation(defLvl, me.targetLang);
  }, [me.targetLang]);

  // --- 4/3/2 SPEAKING FLUENCY STUDIO (Paul Nation's #1 B2→C1 Technique!) ---
  const dailyFluencyBundle = useMemo(() => getDailyBundle(me.targetLang), [me.targetLang]);
  const fluencyPool = useMemo(
    () => FLUENCY_432_PROMPTS.filter((f) => f.lang === me.targetLang),
    [me.targetLang]
  );
  const [fluencyPrompt, setFluencyPrompt] = useState(dailyFluencyBundle.dailyFluency);
  const [fluencyPreset, setFluencyPreset] = useState<'express' | 'classic'>('express');
  const roundDurations = fluencyPreset === 'express' ? [90, 60, 45] : [240, 180, 120];
  const [fRound, setFRound] = useState<0 | 1 | 2>(0);
  const [fSecs, setFSecs] = useState<number>(90);
  const [fRunning, setFRunning] = useState(false);
  const [fDone, setFDone] = useState(false);

  useEffect(() => {
    setFluencyPrompt(getDailyBundle(me.targetLang).dailyFluency);
    setFRound(0);
    setFRunning(false);
    setFDone(false);
    setFSecs(fluencyPreset === 'express' ? 90 : 240);
  }, [me.targetLang, fluencyPreset]);

  useEffect(() => {
    if (!fRunning) return;
    const id = window.setInterval(() => {
      setFSecs((prev) => {
        if (prev <= 1) {
          setFRunning(false);
          if (fRound < 2) {
            playSfx('correct');
            const nextR = (fRound + 1) as 0 | 1 | 2;
            setFRound(nextR);
            return roundDurations[nextR];
          } else {
            setFDone(true);
            onAction('LOG_STUDY_SESSION', {
              playerId: activePlayer,
              minutes: fluencyPreset === 'express' ? 10 : 15,
              note: `4/3/2 Fluency: ${fluencyPrompt.title}`,
            });
            triggerRewardFx('+45 XP · Fluência 4/3/2 Completa! 🔥', true, 'victory');
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [fRunning, fRound, fluencyPreset, activePlayer, onAction, fluencyPrompt.title]);

  // --- TAB 1: LISTENING & VIDEOS ---
  const [listenLang, setListenLang] = useState<LangCode>(me.targetLang);
  const episodesForLang = useMemo(
    () => {
      const mine = LISTENING_EPISODES.filter((e) => e.lang === listenLang);
      const done = new Set(me.completedListeningIds || []);
      return byLevel(mine, levelOf(me, 'listening')).sort((a, b) => Number(done.has(a.id)) - Number(done.has(b.id)));
    },
    [listenLang] // the order is fixed while the screen is open
  );
  const videosForLang = useMemo(
    () => CURATED_VIDEO_RESOURCES.filter((v) => v.lang === listenLang),
    [listenLang]
  );
  const [activeEpId, setActiveEpId] = useState<string>(episodesForLang[0]?.id || '');
  const activeEpisode: ListeningEpisode | undefined =
    episodesForLang.find((e) => e.id === activeEpId) || episodesForLang[0];

  const [openLibrary, setOpenLibrary] = useState(Boolean(initialEpisodeId));
  const [blindMode, setBlindMode] = useState(true);
  const [showListenTrans, setShowListenTrans] = useState(false);
  const [listenRate, setListenRate] = useState(1);
  const [playingLineIdx, setPlayingLineIdx] = useState<number | null>(null);
  const listenCancelRef = useRef(false);
  const [listenAnswers, setListenAnswers] = useState<Record<number, number>>({});
  const [listenQuizDone, setListenQuizDone] = useState(false);
  const [listenQuizResult, setListenQuizResult] = useState<{
    correct: number;
    total: number;
    passed: boolean;
  } | null>(null);

  // YouTube embed + vocab scratchpad
  const [ytInput, setYtInput] = useState('');
  const [ytId, setYtId] = useState<string | null>(null);
  const [vidWord, setVidWord] = useState('');
  const [vidMeaning, setVidMeaning] = useState('');
  const [vidBanner, setVidBanner] = useState<string | null>(null);

  useEffect(() => {
    setListenLang(me.targetLang);
  }, [me.targetLang]);

  useEffect(() => {
    if (initialSubTab) {
      setTab(initialSubTab);
    }
    if (initialEpisodeId) {
      const target = LISTENING_EPISODES.find((e) => e.id === initialEpisodeId);
      if (target) {
        setTab('listening');
        setOpenLibrary(true);
        setListenLang(target.lang);
        setActiveEpId(target.id);
        setListenAnswers({});
        setListenQuizDone(false);
      }
    }
    if (initialSubTab || initialEpisodeId) {
      onClearInitialVoice?.();
    }
  }, [initialEpisodeId, initialSubTab, onClearInitialVoice]);

  useEffect(() => {
    setActiveEpId(episodesForLang[0]?.id || '');
    setListenAnswers({});
    setListenQuizDone(false);
    listenCancelRef.current = true;
    stopSpeaking();
    setPlayingLineIdx(null);
  }, [listenLang]);

  useEffect(() => {
    return () => {
      listenCancelRef.current = true;
      stopSpeaking();
    };
  }, []);

  const playEpisodeFrom = (ep: ListeningEpisode, startIdx: number) => {
    listenCancelRef.current = false;
    const step = (idx: number) => {
      if (listenCancelRef.current || idx >= ep.lines.length) {
        setPlayingLineIdx(null);
        return;
      }
      setPlayingLineIdx(idx);
      const line = ep.lines[idx];
      speakText(line.text, ep.lang, {
        rate: listenRate,
        pitch: line.speaker === 'A' ? 0.96 : 1.12,
        onEnd: () => {
          if (!listenCancelRef.current) {
            window.setTimeout(() => step(idx + 1), 260);
          }
        },
      });
    };
    step(startIdx);
  };

  const stopEpisodeAudio = () => {
    listenCancelRef.current = true;
    stopSpeaking();
    setPlayingLineIdx(null);
  };

  const handleCompleteListening = async (ep: ListeningEpisode) => {
    setListenQuizDone(true);
    const total = ep.quiz.length;
    const correct = ep.quiz.filter((q, i) => listenAnswers[i] === q.answerIndex).length;
    const passed = total === 0 || correct / total >= 0.75;
    setListenQuizResult({ correct, total, passed });
    await onAction('COMPLETE_LISTENING', {
      playerId: activePlayer,
      episodeId: ep.id,
      episodeTitle: ep.title,
      episodeLevel: ep.level,
      xp: 30,
      correct,
      total: Math.max(1, total),
    });
    if (passed) {
      triggerRewardFx(`+30 XP · Listening (${correct}/${total})! 🎧`, true, 'victory');
    } else {
      triggerRewardFx(`+30 XP · Listening (${correct}/${total}) — Modo Livre`, false, 'correct');
    }
  };

  const handleSaveVideoVocab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vidWord.trim() || !vidMeaning.trim()) return;
    const card: Flashcard = {
      id: `vid_${Date.now()}`,
      lang: me.targetLang,
      deck: 'From Videos & Listening',
      level: 'B1',
      front: vidWord.trim(),
      back: vidMeaning.trim(),
      example: vidWord.trim(),
      exampleTranslation: vidMeaning.trim(),
      note: 'Captured while watching a video / listening',
      createdBy: activePlayer,
      srs: { easeFactor: 2.5, interval: 0, repetitions: 0, dueDate: getTodayKey() },
    };
    await onAction('ADD_CARD', {
      targetPlayerId: activePlayer,
      card,
      authorId: activePlayer,
    });
    setVidWord('');
    setVidMeaning('');
    setVidBanner(`Saved "${card.front}" to your Flashcards!`);
    setTimeout(() => setVidBanner(null), 3000);
  };

  // --- TAB 2: SHADOWING LAB ---
  const [shadowLang, setShadowLang] = useState<LangCode>(me.targetLang);
  const [shadowLevel, setShadowLevel] = useState<'ALL' | 'A1' | 'A2' | 'B1' | 'B2'>('ALL');
  const [selectedPromptIdx, setSelectedPromptIdx] = useState(0);
  const [customSentence, setCustomSentence] = useState('');
  const [useCustom, setUseCustom] = useState(false);
  const [listening, setListening] = useState(false);
  const [liveShadowCaption, setLiveShadowCaption] = useState('');
  const [aiShadowGrading, setAiShadowGrading] = useState(false);
  const [aiShadowRecording, setAiShadowRecording] = useState(false);
  const shadowCtrlRef = useRef<LiveSpeechController | null>(null);
  const shadowMrRef = useRef<MediaRecorder | null>(null);
  const shadowChunksRef = useRef<Blob[]>([]);
  const [lastAttempt, setLastAttempt] = useState<{
    transcript: string;
    score: number;
    words: WordMatch[];
    feedback?: string;
  } | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);

  useEffect(() => {
    setShadowLang(me.targetLang);
    setSelectedPromptIdx(0);
    setLastAttempt(null);
  }, [me.targetLang]);

  const promptsForLang = useMemo(
    () =>
      byLevel(
        SHADOWING_PROMPTS.filter((p) => p.lang === shadowLang && (shadowLevel === 'ALL' || p.level === shadowLevel)),
        levelOf(me, 'speaking')
      ),
    [shadowLang, shadowLevel]
  );
  const currentPrompt = promptsForLang[selectedPromptIdx % Math.max(1, promptsForLang.length)];
  const activeText = useCustom && customSentence.trim() ? customSentence.trim() : currentPrompt.text;

  const startPronunciationCheck = () => {
    setSpeechError(null);
    setLiveShadowCaption('');
    stopSpeaking();
    const ctrl = startLiveSpeechSession(shadowLang, {
      onInterim: (live) => setLiveShadowCaption(live),
      onComplete: async (hypotheses) => {
        shadowCtrlRef.current = null;
        setListening(false);
        if (!hypotheses.length) {
          setSpeechError('Nenhuma palavra captada. Fale um pouco mais perto do microfone!');
          return;
        }
        const best = scorePronunciationBest(activeText, hypotheses);
        setLastAttempt(best);
        await onAction('LOG_SHADOWING', {
          playerId: activePlayer,
          xp: best.score >= 70 ? 14 : 8,
        });
      },
      onError: (code) => {
        shadowCtrlRef.current = null;
        setListening(false);
        setSpeechError(`Erro no microfone (${code}). Verifique a permissão ou teste IA Áudio Real!`);
      },
    });
    if (!ctrl) {
      setSpeechError('Voz ao vivo funciona no Chrome/Edge/Safari. Você também pode usar IA Áudio Real!');
      return;
    }
    shadowCtrlRef.current = ctrl;
    setListening(true);
  };

  const stopPronunciationCheck = () => {
    shadowCtrlRef.current?.stopAndEvaluate();
  };

  const toggleAiShadowAudio = async () => {
    setSpeechError(null);
    if (aiShadowRecording) {
      if (shadowMrRef.current && shadowMrRef.current.state !== 'inactive') {
        shadowMrRef.current.stop();
      }
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setSpeechError('Gravação de áudio não suportada neste navegador.');
      return;
    }
    try {
      stopSpeaking();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      shadowChunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) shadowChunksRef.current.push(e.data);
      };
      mr.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        setAiShadowRecording(false);
        const blob = new Blob(shadowChunksRef.current, { type: mr.mimeType || 'audio/webm' });
        if (blob.size < 400) return;
        setAiShadowGrading(true);
        try {
          const res = await evaluateSpeakingAudioWithGemini(blob, activeText, shadowLang);
          setLastAttempt({
            transcript: res.transcript,
            score: res.score,
            words: res.words,
            feedback: res.feedback,
          });
          await onAction('LOG_SHADOWING', {
            playerId: activePlayer,
            xp: res.score >= 70 ? 16 : 10,
          });
        } catch (err: any) {
          setSpeechError(err?.message || 'Erro ao avaliar áudio com Gemini.');
        } finally {
          setAiShadowGrading(false);
        }
      };
      shadowMrRef.current = mr;
      mr.start();
      setAiShadowRecording(true);
    } catch {
      setSpeechError('Permissão de microfone negada no navegador.');
    }
  };

  // --- TAB 3: PARTNER VOICE NOTES ---
  const myNotePrompts = VOICE_NOTE_PROMPTS[me.targetLang];
  const [notePromptTitle, setNotePromptTitle] = useState(myNotePrompts[0].title);
  const [noteCaption, setNoteCaption] = useState('');
  const [recording, setRecording] = useState(false);
  const [recordSec, setRecordSec] = useState(0);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedPreviewUrl, setRecordedPreviewUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [sendingNote, setSendingNote] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  const [openFeedbackId, setOpenFeedbackId] = useState<string | null>(null);
  const [fbText, setFbText] = useState('');
  const [fbTip, setFbTip] = useState('');
  const [fbRating, setFbRating] = useState<VoiceFeedback['rating']>('clear');

  useEffect(() => {
    setNotePromptTitle(VOICE_NOTE_PROMPTS[me.targetLang][0].title);
  }, [me.targetLang]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (recordedPreviewUrl) URL.revokeObjectURL(recordedPreviewUrl);
    };
  }, [recordedPreviewUrl]);

  const startRecording = async () => {
    setMicError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicError('Audio recording is not supported in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
        setRecordedBlob(blob);
        if (recordedPreviewUrl) URL.revokeObjectURL(recordedPreviewUrl);
        setRecordedPreviewUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = mr;
      mr.start();
      setRecording(true);
      setRecordSec(0);
      timerRef.current = window.setInterval(() => {
        setRecordSec((s) => s + 1);
      }, 1000);
    } catch {
      setMicError('Could not access microphone. Please allow mic permission in your browser.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const handleSendVoiceNote = async () => {
    if (!recordedBlob) return;
    setSendingNote(true);
    try {
      const uploaded = await uploadAudioBlob(recordedBlob);
      const voiceNote: VoiceNote = {
        id: `vn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        authorId: activePlayer,
        lang: me.targetLang,
        promptTitle: notePromptTitle,
        audioUrl: uploaded.url,
        durationSec: Math.max(1, recordSec),
        transcript: noteCaption.trim() || undefined,
        createdAt: new Date().toISOString(),
        feedback: [],
      };
      await onAction('ADD_VOICE_NOTE', { voiceNote });
      setRecordedBlob(null);
      if (recordedPreviewUrl) URL.revokeObjectURL(recordedPreviewUrl);
      setRecordedPreviewUrl(null);
      setNoteCaption('');
      setRecordSec(0);
    } finally {
      setSendingNote(false);
    }
  };

  const handleSubmitFeedback = async (noteId: string) => {
    if (!fbText.trim()) return;
    const feedback: VoiceFeedback = {
      id: `fb_${Date.now()}`,
      authorId: activePlayer,
      text: fbText.trim(),
      tip: fbTip.trim() || undefined,
      rating: fbRating,
      createdAt: new Date().toISOString(),
    };
    await onAction('ADD_VOICE_FEEDBACK', { voiceNoteId: noteId, feedback });
    setOpenFeedbackId(null);
    setFbText('');
    setFbTip('');
    setFbRating('clear');
  };

  const formatTimer = (s: number) =>
    `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">{pt ? 'Voz & áudios' : 'Voice & audio'}</h1>
          <p className="page-subtitle">{pt ? 'Escute, fale e troque áudios com os amigos.' : 'Listen, speak, and swap voice notes with friends.'}</p>
        </div>

        <div className="tabs voice-sub-tabs">
          <button
            className={`tab-btn ${tab === 'listening' ? 'active' : ''}`}
            onClick={() => setTab('listening')}
          >
            <Headphones size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
            Listening
          </button>
          <button
            className={`tab-btn ${tab === 'dictation' ? 'active' : ''}`}
            onClick={() => setTab('dictation')}
          >
            Ditado
          </button>
          <button
            className={`tab-btn ${tab === 'fluency' ? 'active' : ''}`}
            onClick={() => setTab('fluency')}
          >
            <Sparkles size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
            Fala 4/3/2
          </button>
          <button
            className={`tab-btn ${tab === 'shadowing' ? 'active' : ''}`}
            onClick={() => setTab('shadowing')}
          >
            Pronúncia
          </button>
          <button
            className={`tab-btn ${tab === 'notes' ? 'active' : ''}`}
            onClick={() => setTab('notes')}
          >
            Áudios ({room.voiceNotes.length})
          </button>
        </div>
      </div>

      {/* NEURAL VOICE SELECTOR BAR (PT-BR & EN-CA) */}
      {availableVoices.length > 0 && (
        <div className="card-subtle row-between voice-picker-bar" style={{ padding: '10px 14px', flexWrap: 'wrap', gap: 10 }}>
          <div className="row xs" style={{ gap: 8 }}>
            <Volume2 size={15} color="var(--sky)" />
            <strong>Voz ({me.targetLang}):</strong>
          </div>
          <div className="row voice-picker-row" style={{ gap: 8, flex: 1, maxWidth: 420 }}>
            <select
              className="select"
              style={{ padding: '5px 10px', fontSize: 12.5 }}
              value={selectedVoice}
              onChange={(e) => {
                setSelectedVoice(e.target.value);
                setPreferredVoiceName(me.targetLang, e.target.value);
              }}
            >
              <option value="">Automática (melhor voz neural disponível)</option>
              {availableVoices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
            <button
              className="btn btn-sm"
              style={{ whiteSpace: 'nowrap' }}
              onClick={() =>
                speakText(
                  me.targetLang === 'pt-BR'
                    ? 'Olá! Tudo bem? Essa é a nova voz em português do Brasil.'
                    : 'Hey there! Ready for a fun Canadian English session today?',
                  me.targetLang
                )
              }
            >
              Testar voz
            </button>
          </div>
        </div>
      )}

      {/* TAB 1B: FREE MODE AUDIO DICTATION (HEAR & TYPE) */}
      {tab === 'dictation' && (
        <div className="card stack-md" style={{ maxWidth: 740, margin: '0 auto', width: '100%' }}>
          <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div>
              <strong style={{ fontSize: 18 }}>Ditado Real — Ouça e Digite</strong>
              <div className="xs muted">
                Treine ouvido + ortografia no Modo Livre (não mexe no Rating!).
              </div>
            </div>
            <span className="pill pill-coop">{pt ? 'Seu nível' : 'Your level'}: {dictLevel}</span>
          </div>

          <div
            className="card-subtle stack-sm"
            style={{ textAlign: 'center', padding: '20px 16px', borderColor: 'var(--voice)', background: 'var(--voice-soft)' }}
          >
            <div className="xs" style={{ fontWeight: 700, color: 'var(--voice)' }}>
              <Headphones size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              NÍVEL {dictItem.level} · OUÇA SEM LEGENDA E DIGITE ABAIXO
            </div>
            <div className="row-wrap" style={{ justifyContent: 'center', gap: 8 }}>
              <button className="btn btn-primary btn-sm" onClick={() => speakText(dictItem.text, me.targetLang, { rate: 1 })}>
                <Volume2 size={14} /> Ouvir (1.0x)
              </button>
              <button className="btn btn-sm" onClick={() => speakText(dictItem.text, me.targetLang, { rate: 0.78 })}>
                <Volume2 size={14} /> Mais devagar (0.8x)
              </button>
              {dictItem.hint && (
                <button className="btn btn-sm btn-ghost" onClick={() => setDictShowHint((v) => !v)}>
                  {dictShowHint ? 'Ocultar contexto' : 'Ver dica'}
                </button>
              )}
            </div>
            {dictShowHint && dictItem.hint && <div className="xs muted">💡 {dictItem.hint}</div>}
          </div>

          <textarea
            className="textarea"
            rows={3}
            value={dictInput}
            onChange={(e) => setDictInput(e.target.value)}
            placeholder="Digite exatamente o que você ouviu..."
          />

          <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
            <button
              className="btn btn-gold"
              disabled={!dictInput.trim()}
              onClick={async () => {
                const res = scorePronunciation(dictItem.text, dictInput);
                setDictResult(res);
                if (res.score >= 80) {
                  await onAction('LOG_SHADOWING', { playerId: activePlayer, xp: 14 });
                  triggerRewardFx(`+14 XP · Ditado ${res.score}%! ✍️`, true, 'correct');
                } else {
                  playSfx('wrong');
                }
              }}
            >
              <Check size={15} /> Corrigir Ditado
            </button>
            <button className="btn btn-sm" onClick={() => rollNextDictation(dictLevel)}>
              <Dices size={14} /> Próxima Frase →
            </button>
          </div>

          {dictResult && (
            <div
              className="card-subtle stack-sm"
              style={{
                borderColor: dictResult.score >= 80 ? 'var(--success)' : 'var(--coop)',
                background: dictResult.score >= 80 ? 'var(--success-soft)' : 'var(--coop-soft)',
              }}
            >
              <div className="row-between">
                <strong className="small">
                  {dictResult.score >= 80 ? '✓ Mandou bem demais!' : 'Quase lá — veja as palavras em vermelho:'}
                </strong>
                <span className="pill">{dictResult.score}%</span>
              </div>
              <div className="row-wrap" style={{ gap: 5 }}>
                {dictResult.words.map((w, i) => (
                  <span
                    key={i}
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
              <div className="xs muted">Frase original: “{dictItem.text}”</div>
            </div>
          )}
        </div>
      )}

      {/* TAB 1: LISTENING & VIDEOS STUDIO */}
      {tab === 'listening' && (
        <div className="stack-lg">
          <section className="next-up listen">
            <h2>{pt ? 'Aperte o play. O resto é com a gente.' : 'Press play. We’ll pick the rest.'}</h2>
            <p>{pt ? `Seis áudios curtos no seu nível de listening, ${levelOf(me, 'listening')}. Fofoca, eco, palavra roubada e um mentiroso para pegar.` : `Six short clips at your listening level, ${levelOf(me, 'listening')}. Gossip, echoes, a stolen word, and a liar to catch.`}</p>
            <button type="button" className="th-go" onClick={onTrain}><Play size={21} fill="currentColor" /> {pt ? 'Ouvir agora' : 'Listen now'}</button>
          </section>
          <details className="library" open={openLibrary} onToggle={(e) => setOpenLibrary(e.currentTarget.open)}>
          <summary>{pt ? 'Diálogos longos e vídeos' : 'Longer dialogues and videos'}</summary>
          <div className="stack-lg">
          <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div className="tabs">
              <button
                className={`tab-btn ${listenLang === 'en-CA' ? 'active' : ''}`}
                onClick={() => setListenLang('en-CA')}
              >
                Canadian English (A2→C1)
              </button>
              <button
                className={`tab-btn ${listenLang === 'pt-BR' ? 'active' : ''}`}
                onClick={() => setListenLang('pt-BR')}
              >
                Brazilian Portuguese (A1→C1)
              </button>
            </div>
            <span className="xs muted">
              {completedListening.length} episodes completed
            </span>
          </div>

          {/* 2-Speaker Podcast Listening Player */}
          {activeEpisode && (
            <div className="voice-grid">
              <div className="card stack-md">
                <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <div className="row-wrap">
                    <span className={`pill ${listenLang === 'en-CA' ? 'pill-ca' : 'pill-br'}`}>
                      {activeEpisode.level} · {activeEpisode.unitTag}
                    </span>
                    <span className="xs muted">{activeEpisode.durationLabel}</span>
                    {completedListening.includes(activeEpisode.id) && (
                      <span className="pill pill-success">
                        <CheckCircle2 size={12} /> Completed
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h2 style={{ margin: 0, fontSize: 20, letterSpacing: '-0.02em' }}>
                    {activeEpisode.title}
                  </h2>
                  <p className="small muted" style={{ margin: '4px 0 0' }}>
                    {activeEpisode.subtitle}
                  </p>
                </div>

                {/* Audio Controls */}
                <div className="card-subtle row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
                  <div className="row-wrap">
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() =>
                        playingLineIdx !== null
                          ? stopEpisodeAudio()
                          : playEpisodeFrom(activeEpisode, 0)
                      }
                    >
                      {playingLineIdx !== null ? <Pause size={14} /> : <Play size={14} />}
                      {playingLineIdx !== null ? 'Stop Audio' : 'Play Dialogue'}
                    </button>

                    <select
                      className="select"
                      style={{ width: 'auto', padding: '5px 10px', fontSize: 12.5 }}
                      value={listenRate}
                      onChange={(e) => setListenRate(Number(e.target.value))}
                    >
                      <option value={0.8}>0.8x Slow</option>
                      <option value={1}>1.0x Natural</option>
                      <option value={1.15}>1.15x Fast (B2/C1)</option>
                    </select>
                  </div>

                  <div className="row-wrap">
                    <button
                      className={`btn btn-sm ${!blindMode ? 'btn-primary' : ''}`}
                      onClick={() => setBlindMode((b) => !b)}
                    >
                      {blindMode ? <Eye size={13} /> : <EyeOff size={13} />}
                      {blindMode ? 'Show Transcript' : 'Hide (Blind Listening)'}
                    </button>
                    {!blindMode && (
                      <button
                        className="btn btn-sm"
                        onClick={() => setShowListenTrans((t) => !t)}
                      >
                        {showListenTrans ? 'Hide PT/EN' : 'Translations'}
                      </button>
                    )}
                  </div>
                </div>

                {/* Blind Listening Prompt or Full Dialogue Transcript */}
                {blindMode ? (
                  <div className="card-subtle stack-sm" style={{ textAlign: 'center', padding: '26px 18px' }}>
                    <Headphones size={26} style={{ margin: '0 auto', opacity: 0.6 }} />
                    <strong style={{ fontSize: 15 }}>Blind Listening Mode</strong>
                    <p className="xs muted" style={{ margin: 0, maxWidth: 420, marginInline: 'auto' }}>
                      Listen once without reading to train your real ear! Then answer the quiz below or click <strong>Show Transcript</strong> to check every line.
                    </p>
                  </div>
                ) : (
                  <div className="stack-sm">
                    {activeEpisode.lines.map((line, idx) => (
                      <div
                        key={idx}
                        className="card-subtle"
                        style={{
                          padding: '11px 13px',
                          borderColor: playingLineIdx === idx ? 'var(--ink)' : undefined,
                          background: playingLineIdx === idx ? 'var(--surface)' : undefined,
                        }}
                      >
                        <div className="row-between">
                          <span className="xs" style={{ fontWeight: 700 }}>
                            {line.speakerName}
                          </span>
                          <button
                            className="btn btn-icon btn-ghost"
                            onClick={() => playEpisodeFrom(activeEpisode, idx)}
                            title="Play from this line"
                            aria-label="Play from this line"
                          >
                            <Volume2 size={15} />
                          </button>
                        </div>
                        <div style={{ fontSize: 14.5, marginTop: 3 }}>{line.text}</div>
                        {showListenTrans && (
                          <div className="xs muted" style={{ marginTop: 4 }}>
                            {line.translation}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Key Expressions */}
                <div className="row-wrap">
                  {activeEpisode.keyPhrases.map((kp) => (
                    <button
                      key={kp.phrase}
                      className="btn btn-sm voice-phrase-btn"
                      style={{ fontSize: 12 }}
                      onClick={() => speakText(kp.phrase, activeEpisode.lang)}
                      title={kp.meaning}
                    >
                      <Volume2 size={14} style={{ flexShrink: 0 }} /> <span><strong>{kp.phrase}</strong> · {kp.meaning}</span>
                    </button>
                  ))}
                </div>

                {/* Listening Quiz */}
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }} className="stack-sm">
                  <strong style={{ fontSize: 14.5 }}>Listening Check (+30 XP · +10m Calendar)</strong>
                  {activeEpisode.quiz.map((q, qIdx) => (
                    <div key={qIdx} className="stack-sm">
                      <div className="small" style={{ fontWeight: 600 }}>{q.question}</div>
                      {q.options.map((opt, optIdx) => {
                        const sel = listenAnswers[qIdx] === optIdx;
                        const right = listenQuizDone && optIdx === q.answerIndex;
                        const wrong = listenQuizDone && sel && !right;
                        return (
                          <button
                            key={optIdx}
                            className={`btn btn-sm ${sel && !listenQuizDone ? 'btn-primary' : ''}`}
                            style={{
                              justifyContent: 'flex-start',
                              textAlign: 'left',
                              borderColor: right ? 'var(--success)' : wrong ? 'var(--danger)' : undefined,
                              background: right ? 'var(--success-soft)' : wrong ? 'var(--danger-soft)' : undefined,
                            }}
                            onClick={() =>
                              !listenQuizDone &&
                              setListenAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                            }
                          >
                            {opt}
                          </button>
                        );
                      })}
                      {listenQuizDone && <div className="xs muted">{q.explanation}</div>}
                    </div>
                  ))}
                  <div className="row-wrap" style={{ gap: 8 }}>
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={
                        listenQuizDone ||
                        Object.keys(listenAnswers).length < activeEpisode.quiz.length
                      }
                      onClick={() => handleCompleteListening(activeEpisode)}
                    >
                      {listenQuizDone
                        ? `Concluído (${listenQuizResult?.correct}/${listenQuizResult?.total}) · +30 XP`
                        : 'Conferir & Concluir (+30 XP)'}
                    </button>
                    {listenQuizDone && listenQuizResult && !listenQuizResult.passed && (
                      <button
                        className="btn btn-gold btn-sm"
                        onClick={() => {
                          setListenAnswers({});
                          setListenQuizDone(false);
                          setListenQuizResult(null);
                        }}
                      >
                        Refazer Quiz
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Episode selector */}
              <div className="card stack-sm">
                <strong style={{ fontSize: 14, marginBottom: 4 }}>
                  Audio Episodes ({episodesForLang.length})
                </strong>
                {episodesForLang.map((ep) => {
                  const done = completedListening.includes(ep.id);
                  return (
                    <button
                      key={ep.id}
                      className={`profile-btn ${ep.id === activeEpisode.id ? 'active' : ''}`}
                      onClick={() => {
                        stopEpisodeAudio();
                        setActiveEpId(ep.id);
                        setListenAnswers({});
                        setListenQuizDone(false);
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div className="profile-btn-name">{ep.title}</div>
                        <div className="profile-btn-meta">
                          {ep.level} · {ep.durationLabel} {done ? '· ✓' : ''}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* YouTube Video Immersion Lab */}
          <section className="card stack-md">
            <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
              <div className="row" style={{ gap: 8 }}>
                <Video size={18} style={{ flexShrink: 0 }} />
                <div>
                  <strong style={{ fontSize: 16 }}>YouTube Video Immersion Lab</strong>
                  <div className="xs muted">
                    Watch curated Canadian/Brazilian channels or paste any YouTube link below to study right inside Dueto!
                  </div>
                </div>
              </div>
              <button
                className="btn btn-sm"
                onClick={async () => {
                  await onAction('LOG_STUDY_SESSION', {
                    playerId: activePlayer,
                    minutes: 20,
                    note: 'Video listening immersion',
                  });
                  setVidBanner('+20 min logged on your GitHub Calendar!');
                  setTimeout(() => setVidBanner(null), 3000);
                }}
              >
                <Plus size={13} /> Log +20m Video Study
              </button>
            </div>

            {vidBanner && <span className="pill pill-success" style={{ width: 'fit-content' }}>{vidBanner}</span>}

            {/* Paste any YouTube URL */}
            <div className="row voice-yt-row">
              <input
                className="input"
                value={ytInput}
                onChange={(e) => setYtInput(e.target.value)}
                placeholder="Paste any YouTube video URL here to watch with the Vocab Catcher..."
              />
              <button
                className="btn btn-primary btn-sm voice-yt-btn"
                style={{ whiteSpace: 'nowrap' }}
                onClick={() => setYtId(extractYoutubeId(ytInput))}
                disabled={!extractYoutubeId(ytInput)}
              >
                Load Video
              </button>
            </div>

            {ytId && (
              <div className="voice-grid">
                <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, borderRadius: 12, overflow: 'hidden', border: '1px solid var(--border)' }}>
                  <iframe
                    src={`https://www.youtube.com/embed/${ytId}`}
                    title="YouTube Immersion Player"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
                  />
                </div>

                <form className="card-subtle stack-sm" onSubmit={handleSaveVideoVocab}>
                  <strong style={{ fontSize: 14 }}>Quick Vocab Catcher</strong>
                  <p className="xs muted" style={{ margin: 0 }}>
                    Heard a cool phrase in the video? Save it straight into your flashcards!
                  </p>
                  <input
                    className="input"
                    required
                    value={vidWord}
                    onChange={(e) => setVidWord(e.target.value)}
                    placeholder="Word or phrase heard"
                  />
                  <input
                    className="input"
                    required
                    value={vidMeaning}
                    onChange={(e) => setVidMeaning(e.target.value)}
                    placeholder="Meaning / translation"
                  />
                  <button type="submit" className="btn btn-primary btn-sm">
                    <Check size={13} /> Save to Flashcards
                  </button>
                </form>
              </div>
            )}

            {/* Curated Channels & Video Lists */}
            <div className="grid-2">
              {videosForLang.map((v) => (
                <a
                  key={v.id}
                  href={v.searchUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="card-subtle stack-sm"
                  style={{ textDecoration: 'none', color: 'inherit', gap: 5 }}
                >
                  <div className="row-between">
                    <span className={`pill ${v.lang === 'en-CA' ? 'pill-ca' : 'pill-br'}`}>
                      {v.level} · {v.durationHint}
                    </span>
                    <ExternalLink size={14} className="muted" />
                  </div>
                  <strong style={{ fontSize: 14.5 }}>{v.title}</strong>
                  <span className="xs muted">{v.channel} — {v.description}</span>
                </a>
              ))}
            </div>
          </section>
          </div>
          </details>
        </div>
      )}

      {/* TAB 1B: PAUL NATION'S 4/3/2 SPEAKING FLUENCY STUDIO (B2 → C1 ACCELERATOR) */}
      {tab === 'fluency' && (
        <div className="card stack-md" style={{ maxWidth: 740, margin: '0 auto', width: '100%' }}>
          <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div className="row-wrap">
              <span className="pill pill-voice">
                <Sparkles size={12} /> Fala Rápida · 3 Rodadas
              </span>
              <span className={`pill ${me.targetLang === 'en-CA' ? 'pill-ca' : 'pill-br'}`}>
                {me.targetLang}
              </span>
            </div>

            <div className="row-wrap">
              <div className="tabs">
                <button
                  className={`tab-btn ${fluencyPreset === 'express' ? 'active' : ''}`}
                  onClick={() => setFluencyPreset('express')}
                >
                  Rápido (90s/60s/45s)
                </button>
                <button
                  className={`tab-btn ${fluencyPreset === 'classic' ? 'active' : ''}`}
                  onClick={() => setFluencyPreset('classic')}
                >
                  Longo (4m/3m/2m)
                </button>
              </div>
              <button
                className="btn btn-sm"
                onClick={() => {
                  const next = fluencyPool[Math.floor(Math.random() * fluencyPool.length)];
                  setFluencyPrompt(next);
                  setFRound(0);
                  setFRunning(false);
                  setFDone(false);
                  setFSecs(roundDurations[0]);
                }}
              >
                <Dices size={13} /> Sortear Tema
              </button>
            </div>
          </div>

          <div className="card-subtle stack-sm">
            <div className="xs muted" style={{ fontWeight: 700 }}>
              TEMA DE HOJE · Conte a mesma história 3 vezes, cada vez mais rápido
            </div>
            <h2 style={{ margin: 0, fontSize: 22 }}>{fluencyPrompt.title}</h2>
            <p className="small muted" style={{ margin: 0 }}>{fluencyPrompt.cue}</p>
            <div className="row-wrap" style={{ marginTop: 4 }}>
              <span className="xs muted">Tente encaixar:</span>
              {fluencyPrompt.powerPhrases.map((p) => (
                <button
                  key={p}
                  className="btn btn-sm"
                  style={{ padding: '3px 9px', fontSize: 12 }}
                  onClick={() => speakText(p, me.targetLang)}
                >
                  <Volume2 size={11} /> {p}
                </button>
              ))}
            </div>
          </div>

          {/* 3-Round Progress + Breathing Clock */}
          <div className="grid-3">
            {[0, 1, 2].map((r) => (
              <div
                key={r}
                className="card-subtle"
                style={{
                  textAlign: 'center',
                  borderColor: fRound === r && !fDone ? 'var(--voice)' : r < fRound || fDone ? 'var(--success)' : undefined,
                  background: fRound === r && !fDone ? 'var(--voice-soft)' : undefined,
                }}
              >
                <div className="xs muted">Rodada {r + 1}</div>
                <strong style={{ fontSize: 16 }}>
                  {roundDurations[r] >= 60
                    ? `${Math.floor(roundDurations[r] / 60)}m${roundDurations[r] % 60 ? `${roundDurations[r] % 60}s` : ''}`
                    : `${roundDurations[r]}s`}
                </strong>
                <div className="xs muted">
                  {r === 0 ? 'Estruturar' : r === 1 ? 'Mais fluido' : 'Velocidade C1!'}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'grid', placeItems: 'center', padding: '14px 0' }}>
            <div
              className={fRunning ? 'breath-active' : ''}
              style={{
                width: 158,
                height: 158,
                borderRadius: '50%',
                border: '3px solid var(--voice)',
                background: 'var(--surface-subtle)',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div className="mono" style={{ fontSize: 34, fontWeight: 700 }}>
                  {formatTimer(fSecs)}
                </div>
                <div className="xs muted">
                  {fDone ? 'Concluído! 🎉' : fRunning ? 'Fale sem parar!' : `Rodada ${fRound + 1}/3`}
                </div>
              </div>
            </div>
          </div>

          <div className="row-wrap" style={{ justifyContent: 'center' }}>
            {!fDone ? (
              <>
                <button className="btn btn-primary" onClick={() => setFRunning((v) => !v)}>
                  {fRunning ? <Pause size={15} /> : <Play size={15} />}
                  {fRunning ? 'Pausar' : `Começar Rodada ${fRound + 1}`}
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    setFRunning(false);
                    if (fRound < 2) {
                      const nextR = (fRound + 1) as 0 | 1 | 2;
                      setFRound(nextR);
                      setFSecs(roundDurations[nextR]);
                      playSfx('correct');
                    } else {
                      setFDone(true);
                      onAction('LOG_STUDY_SESSION', {
                        playerId: activePlayer,
                        minutes: 10,
                        note: `4/3/2 Fluency: ${fluencyPrompt.title}`,
                      });
                      triggerRewardFx('+45 XP · Fluência 4/3/2 Completa! 🔥', true, 'victory');
                    }
                  }}
                >
                  {fRound < 2 ? 'Avançar p/ Próxima Rodada →' : 'Concluir Sessão (+45 XP)'}
                </button>
              </>
            ) : (
              <button
                className="btn btn-gold"
                onClick={() => {
                  setFRound(0);
                  setFDone(false);
                  setFSecs(roundDurations[0]);
                }}
              >
                Fazer Outro Ciclo 4/3/2!
              </button>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: SHADOWING LAB */}
      {tab === 'shadowing' && (
        <div className="stack-md">
          <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div className="tabs">
              <button
                className={`tab-btn ${shadowLang === 'en-CA' ? 'active' : ''}`}
                onClick={() => {
                  setShadowLang('en-CA');
                  setSelectedPromptIdx(0);
                  setUseCustom(false);
                  setLastAttempt(null);
                }}
              >
                Canadian English (EN-CA)
              </button>
              <button
                className={`tab-btn ${shadowLang === 'pt-BR' ? 'active' : ''}`}
                onClick={() => {
                  setShadowLang('pt-BR');
                  setSelectedPromptIdx(0);
                  setUseCustom(false);
                  setLastAttempt(null);
                }}
              >
                Brazilian Portuguese (PT-BR)
              </button>
            </div>

            <div className="row" style={{ gap: 6 }}>
              <button
                className="btn btn-sm"
                onClick={() => {
                  setUseCustom(false);
                  setSelectedPromptIdx(Math.floor(Math.random() * promptsForLang.length));
                  setLastAttempt(null);
                }}
              >
                <Dices size={13} /> Sortear Frase
              </button>
              <button
                className={`btn btn-sm ${useCustom ? 'btn-primary' : ''}`}
                onClick={() => {
                  setUseCustom((v) => !v);
                  setLastAttempt(null);
                }}
              >
                {useCustom ? 'Guided Sentences' : 'Custom Sentence'}
              </button>
            </div>
          </div>

          <div className="voice-grid">
            <div className="card stack-md">
              {!useCustom ? (
                <>
                  <div className="row-between">
                    <span className={`pill ${shadowLang === 'en-CA' ? 'pill-ca' : 'pill-br'}`}>
                      {currentPrompt.level} · {currentPrompt.title}
                    </span>
                    <span className="xs muted">
                      {(selectedPromptIdx % promptsForLang.length) + 1} / {promptsForLang.length}
                    </span>
                  </div>

                  <div
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 25,
                      lineHeight: 1.45,
                      padding: '8px 0',
                    }}
                  >
                    “{currentPrompt.text}”
                  </div>
                  <div className="small muted">{currentPrompt.translation}</div>

                  <div className="card-subtle small" style={{ display: 'flex', gap: 8 }}>
                    <Sparkles size={15} style={{ flexShrink: 0, marginTop: 2 }} />
                    <span>{currentPrompt.focusTip}</span>
                  </div>
                </>
              ) : (
                <div className="stack-sm">
                  <label className="label">
                    Type any {shadowLang === 'en-CA' ? 'Canadian English' : 'Brazilian Portuguese'} sentence to shadow
                  </label>
                  <textarea
                    className="textarea"
                    value={customSentence}
                    onChange={(e) => setCustomSentence(e.target.value)}
                    placeholder={
                      shadowLang === 'en-CA'
                        ? 'e.g. Even so, I really appreciate you taking the time to explain it.'
                        : 'e.g. Tudo bem! A gente pode praticar um pouquinho hoje à noite.'
                    }
                  />
                </div>
              )}

              <div className="row-wrap" style={{ paddingTop: 6 }}>
                <button
                  className="btn"
                  onClick={() => speakText(activeText, shadowLang, { rate: 1 })}
                  disabled={!activeText}
                >
                  <Volume2 size={15} /> Listen (1.0x)
                </button>
                <button
                  className="btn"
                  onClick={() => speakText(activeText, shadowLang, { rate: 0.75 })}
                  disabled={!activeText}
                >
                  <Volume2 size={15} /> Slow (0.75x)
                </button>
                {!listening ? (
                  <button
                    className="btn btn-primary"
                    onClick={startPronunciationCheck}
                    disabled={!activeText || aiShadowRecording || aiShadowGrading}
                  >
                    <Mic size={15} /> Falar ao Vivo
                  </button>
                ) : (
                  <button className="btn btn-ca" onClick={stopPronunciationCheck}>
                    <Square size={14} /> Parar &amp; Avaliar
                  </button>
                )}
                <button
                  className={`btn ${aiShadowRecording ? 'btn-ca' : 'btn-gold'}`}
                  onClick={toggleAiShadowAudio}
                  disabled={!activeText || listening || aiShadowGrading}
                >
                  {aiShadowRecording ? <Square size={14} /> : <Sparkles size={14} />}{' '}
                  {aiShadowRecording
                    ? 'Parar & Enviar p/ IA'
                    : aiShadowGrading
                      ? 'Gemini ouvindo...'
                      : 'Avaliar com IA (Áudio)'}
                </button>
              </div>

              {listening && (
                <div className="card-subtle small" style={{ borderColor: 'var(--ca)' }}>
                  <strong className="xs" style={{ color: 'var(--ca)' }}>● Ouvindo ao vivo:</strong>{' '}
                  {liveShadowCaption || 'Fale a frase agora e clique em Parar & Avaliar...'}
                </div>
              )}

              {speechError && <div className="small" style={{ color: 'var(--danger)' }}>{speechError}</div>}

              {lastAttempt && (
                <div className="card-subtle stack-sm">
                  <div className="row-between">
                    <span style={{ fontWeight: 600, fontSize: 14 }}>Pronunciation Match</span>
                    <span
                      className={`pill ${
                        lastAttempt.score >= 75 ? 'pill-success' : 'pill-coop'
                      }`}
                    >
                      {lastAttempt.score}% accuracy
                    </span>
                  </div>
                  <div className="row-wrap" style={{ gap: 6 }}>
                    {lastAttempt.words.map((w, i) => (
                      <span
                        key={i}
                        className="pill"
                        style={{
                          background: w.matched ? 'var(--success-soft)' : 'var(--danger-soft)',
                          color: w.matched ? 'var(--success)' : 'var(--danger)',
                          borderColor: 'transparent',
                        }}
                      >
                        {w.word}
                      </span>
                    ))}
                  </div>
                  <div className="xs muted">Ouvido: “{lastAttempt.transcript}”</div>
                  {lastAttempt.feedback && (
                    <div className="xs" style={{ color: 'var(--voice)', fontWeight: 600 }}>
                      ✨ {lastAttempt.feedback}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="card stack-sm">
              <div className="row-between" style={{ marginBottom: 4 }}>
                <span style={{ fontWeight: 600, fontSize: 14 }}>
                  Drills ({promptsForLang.length})
                </span>
                <div className="row" style={{ gap: 3 }}>
                  {(['ALL', 'A1', 'A2', 'B1', 'B2'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      className={`btn btn-sm ${shadowLevel === lvl ? 'btn-primary' : ''}`}
                      style={{ padding: '2px 7px', fontSize: 11 }}
                      onClick={() => {
                        setShadowLevel(lvl);
                        setSelectedPromptIdx(0);
                      }}
                    >
                      {lvl === 'ALL' ? 'All' : lvl}
                    </button>
                  ))}
                </div>
              </div>
              <div className="stack-sm" style={{ maxHeight: 340, overflowY: 'auto' }}>
                {promptsForLang.map((p, idx) => (
                  <button
                    key={p.id}
                    className={`profile-btn ${!useCustom && idx === selectedPromptIdx ? 'active' : ''}`}
                    onClick={() => {
                      setUseCustom(false);
                      setSelectedPromptIdx(idx);
                      setLastAttempt(null);
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div className="profile-btn-name">{p.title}</div>
                      <div className="profile-btn-meta">{p.level}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PARTNER VOICE NOTES */}
      {tab === 'notes' && (
        <div className="stack-lg">
          <div className="card stack-md">
            <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 18 }}>
                  Record a voice note for {friendNamesLabel}
                </h2>
                <p className="xs muted" style={{ margin: '2px 0 0' }}>
                  Speak in {me.targetLang === 'en-CA' ? 'Canadian English' : 'Brazilian Portuguese'}{' '}
                  (+25 XP). Your friends will hear it live and leave tips!
                </p>
              </div>
              <span className={`pill ${me.targetLang === 'en-CA' ? 'pill-ca' : 'pill-br'}`}>
                Speaking: {me.targetLang}
              </span>
            </div>

            <div className="grid-2">
              {myNotePrompts.map((p) => (
                <button
                  key={p.title}
                  type="button"
                  className="card-subtle stack-sm"
                  style={{
                    textAlign: 'left',
                    borderColor: notePromptTitle === p.title ? 'var(--ink)' : undefined,
                    background: notePromptTitle === p.title ? 'var(--surface)' : undefined,
                  }}
                  onClick={() => setNotePromptTitle(p.title)}
                >
                  <div className="row-between">
                    <strong style={{ fontSize: 13.5 }}>{p.title}</strong>
                    <span className="pill">{p.level}</span>
                  </div>
                  <span className="xs muted">{p.detail}</span>
                </button>
              ))}
            </div>

            <div className="card-subtle stack-md">
              <div className="row-between" style={{ flexWrap: 'wrap', gap: 12 }}>
                <div className="row">
                  {!recording ? (
                    <button className="btn btn-primary" onClick={startRecording}>
                      <Mic size={15} /> {recordedBlob ? 'Record Again' : 'Start Recording'}
                    </button>
                  ) : (
                    <button className="btn btn-ca" onClick={stopRecording}>
                      <Square size={14} /> Stop ({formatTimer(recordSec)})
                    </button>
                  )}

                  {recording && (
                    <span className="xs" style={{ color: 'var(--ca)', fontWeight: 600 }}>
                      ● Recording live...
                    </span>
                  )}
                </div>

                {recordedPreviewUrl && !recording && (
                  <audio controls src={recordedPreviewUrl} style={{ height: 36 }} />
                )}
              </div>

              {micError && <div className="small" style={{ color: 'var(--danger)' }}>{micError}</div>}

              {recordedBlob && !recording && (
                <div className="stack-sm">
                  <input
                    className="input"
                    value={noteCaption}
                    onChange={(e) => setNoteCaption(e.target.value)}
                    placeholder="Optional short note or transcript"
                  />
                  <div>
                    <button
                      className="btn btn-primary"
                      onClick={handleSendVoiceNote}
                      disabled={sendingNote}
                    >
                      <Send size={14} /> {sendingNote ? 'Uploading...' : `Send to Friends (+25 XP)`}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="stack-md">
            <h2 style={{ margin: 0, fontSize: 18 }}>Voice Exchange Thread</h2>

            {room.voiceNotes.length === 0 ? (
              <div className="card small muted">
                No voice notes yet! Record a quick 20-second greeting above to start your Brazil ↔ Scotland voice bridge.
              </div>
            ) : (
              room.voiceNotes.map((vn) => {
                const author = room.players[vn.authorId] || { name: 'Friend' };
                const isMine = vn.authorId === activePlayer;
                return (
                  <div key={vn.id} className="card stack-md">
                    <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
                      <div className="row-wrap">
                        <strong style={{ fontSize: 15 }}>{author.name}</strong>
                        <span className={`pill ${vn.lang === 'en-CA' ? 'pill-ca' : 'pill-br'}`}>
                          {vn.lang}
                        </span>
                        <span className="pill">{vn.promptTitle}</span>
                      </div>
                      <span className="xs muted">
                        {formatTimer(vn.durationSec)} · {timeAgo(vn.createdAt)}
                      </span>
                    </div>

                    <audio controls src={vn.audioUrl} style={{ width: '100%', height: 40 }} />

                    {vn.transcript && (
                      <div className="small muted" style={{ fontStyle: 'italic' }}>
                        “{vn.transcript}”
                      </div>
                    )}

                    {vn.feedback.length > 0 && (
                      <div className="stack-sm" style={{ paddingTop: 6, borderTop: '1px solid var(--border)' }}>
                        {vn.feedback.map((fb) => (
                          <div key={fb.id} className="card-subtle stack-sm" style={{ gap: 4 }}>
                            <div className="row-between">
                              <span className="xs" style={{ fontWeight: 600 }}>
                                {room.players[fb.authorId].name}
                              </span>
                              <span className="pill pill-success">
                                <CheckCircle2 size={11} />{' '}
                                {fb.rating === 'clear'
                                  ? 'Crystal clear'
                                  : fb.rating === 'almost'
                                    ? 'Almost there'
                                    : 'Great effort'}
                              </span>
                            </div>
                            <div className="small">{fb.text}</div>
                            {fb.tip && (
                              <div className="xs muted">
                                <strong>Tip:</strong> {fb.tip}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {!isMine && (
                      <div>
                        {openFeedbackId === vn.id ? (
                          <div className="card-subtle stack-sm">
                            <div className="row-wrap">
                              {(
                                [
                                  ['clear', 'Crystal clear'],
                                  ['almost', 'Almost there'],
                                  ['keep-going', 'Great effort'],
                                ] as [VoiceFeedback['rating'], string][]
                              ).map(([val, lbl]) => (
                                <button
                                  key={val}
                                  type="button"
                                  className={`btn btn-sm ${fbRating === val ? 'btn-primary' : ''}`}
                                  onClick={() => setFbRating(val)}
                                >
                                  {lbl}
                                </button>
                              ))}
                            </div>
                            <input
                              className="input"
                              value={fbText}
                              onChange={(e) => setFbText(e.target.value)}
                              placeholder="What sounded natural or great?"
                            />
                            <input
                              className="input"
                              value={fbTip}
                              onChange={(e) => setFbTip(e.target.value)}
                              placeholder="Optional gentle pronunciation or phrasing tip"
                            />
                            <div className="row">
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => handleSubmitFeedback(vn.id)}
                              >
                                Send Feedback (+15 XP)
                              </button>
                              <button
                                className="btn btn-sm"
                                onClick={() => setOpenFeedbackId(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            className="btn btn-sm"
                            onClick={() => setOpenFeedbackId(vn.id)}
                          >
                            <MessageSquarePlus size={14} /> Give Feedback to {author.name}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
