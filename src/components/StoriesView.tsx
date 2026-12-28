import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Columns2,
  Eye,
  Focus,
  Layers,
  MapPin,
  Pause,
  Play,
  Plus,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { CefrLevel, Flashcard, LangCode, PlayerId, RoomState, Story, StoryGlossaryItem } from '../types';
import { BUILTIN_STORIES } from '../data/stories';
import { speakText, stopSpeaking } from '../utils/speech';
import { getTodayKey } from '../utils/srs';
import { playSfx, triggerRewardFx } from '../utils/gameFx';
import { byLevel, levelOf, pickNextStory } from '../utils/nextUp';
import { isDone, lessonPractice, lessonsFor, Practice } from '../lessons/lessons';
import { LessonRow } from '../lessons/ListeningView';
import { LevelTabs } from '../lessons/LevelTabs';
import { UiLang } from '../utils/i18n';

interface StoriesViewProps {
  room: RoomState;
  activePlayer: PlayerId;
  uiLang?: UiLang;
  initialStoryId?: string | null;
  onClearInitialStory?: () => void;
  onOpenPractice: (p: Practice) => void;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
}

type ReadMode = 'immersion' | 'bilingual' | 'focus';
type PaperTheme = 'auto' | 'sepia' | 'night';

const PAPER_STYLES: Record<PaperTheme, React.CSSProperties> = {
  auto: {},
  sepia: {
    background: '#f5ecd9',
    color: '#2c2419',
    borderColor: '#d9c8a9',
  },
  night: {
    background: '#0d111d',
    color: '#ece8df',
    borderColor: 'rgba(164, 186, 236, 0.22)',
  },
};

/** "U4 · A Saturday Walk" without the unit code. */
const plainTitle = (title: string) => title.replace(/^U\d+ · /, '');

export const StoriesView: React.FC<StoriesViewProps> = ({
  room,
  activePlayer,
  uiLang = 'pt',
  initialStoryId,
  onClearInitialStory,
  onOpenPractice,
  onAction,
}) => {
  const isPt = uiLang === 'pt';
  const me = room.players[activePlayer];
  const readLevel = levelOf(me, 'reading');
  const reads = lessonsFor(me, 'reading');
  const [shortLevel, setShortLevel] = useState<CefrLevel>(readLevel);
  const nextRead = byLevel(reads, readLevel).find((l) => !isDone(me, l));
  const allStories = useMemo(
    () => [...(room.customStories || []), ...BUILTIN_STORIES],
    [room.customStories]
  );

  const [langFilter, setLangFilter] = useState<'mine' | 'all' | LangCode>('mine');
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'CLASSIC' | CefrLevel>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(initialStoryId || null);
  const [showWriteForm, setShowWriteForm] = useState(false);

  useEffect(() => {
    if (initialStoryId) {
      setSelectedStoryId(initialStoryId);
      onClearInitialStory?.();
    }
  }, [initialStoryId, onClearInitialStory]);

  // Enhanced Reader State (3 Modes + 3 Paper Themes + Focus Index + Tap-to-Peek Translation!)
  const [readMode, setReadMode] = useState<ReadMode>('immersion');
  const [paperTheme, setPaperTheme] = useState<PaperTheme>('auto');
  const [fontSize, setFontSize] = useState(20);
  const [audioRate, setAudioRate] = useState(1);
  const [focusIdx, setFocusIdx] = useState(0);
  const [peekedParas, setPeekedParas] = useState<Record<number, boolean>>({});
  const [readingParaIdx, setReadingParaIdx] = useState<number | null>(null);
  const readingCancelledRef = useRef(false);

  const [selectedGloss, setSelectedGloss] = useState<StoryGlossaryItem | null>(null);
  const [savedTerms, setSavedTerms] = useState<Record<string, boolean>>({});
  const [savingAllTerms, setSavingAllTerms] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizResult, setQuizResult] = useState<{ correct: number; total: number; passed: boolean } | null>(null);

  // Custom story composer
  const [cTitle, setCTitle] = useState('');
  const [cSubtitle, setCSubtitle] = useState('');
  const [cLocation, setCLocation] = useState('');
  const [cLang, setCLang] = useState<LangCode>(me.targetLang);
  const [cLevel, setCLevel] = useState<CefrLevel>(me.targetLang === 'en-CA' ? 'B2' : 'A1');
  const [cBody, setCBody] = useState('');

  const myTrackStories = useMemo(
    () => allStories.filter((s) => s.lang === me.targetLang),
    [allStories, me.targetLang]
  );
  const nextUnreadStory = useMemo(
    () => pickNextStory(myTrackStories, me),
    [myTrackStories, me]
  );

  const visibleStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allStories.filter((s) => {
      const langOk =
        langFilter === 'mine'
          ? s.lang === me.targetLang
          : langFilter === 'all'
            ? true
            : s.lang === langFilter;
      const levelOk =
        levelFilter === 'ALL'
          ? true
          : levelFilter === 'CLASSIC'
            ? s.category === 'Classic'
            : s.level === levelFilter;
      const qOk =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q);
      return langOk && levelOk && qOk;
    });
  }, [allStories, langFilter, levelFilter, searchQuery, me.targetLang]);

  const activeStory = useMemo(
    () => allStories.find((s) => s.id === selectedStoryId) || null,
    [allStories, selectedStoryId]
  );

  useEffect(() => {
    setFocusIdx(0);
    setPeekedParas({});
    setSelectedGloss(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizResult(null);
    return () => {
      readingCancelledRef.current = true;
      stopSpeaking();
    };
  }, [selectedStoryId]);

  const playFromParagraph = (story: Story, startIdx: number) => {
    readingCancelledRef.current = false;
    const playStep = (idx: number) => {
      if (readingCancelledRef.current || idx >= story.paragraphs.length) {
        setReadingParaIdx(null);
        return;
      }
      setReadingParaIdx(idx);
      setFocusIdx(idx);
      speakText(story.paragraphs[idx].text, story.lang, {
        rate: audioRate,
        onEnd: () => {
          if (!readingCancelledRef.current) {
            playStep(idx + 1);
          }
        },
      });
    };
    playStep(startIdx);
  };

  const stopStoryAudio = () => {
    readingCancelledRef.current = true;
    stopSpeaking();
    setReadingParaIdx(null);
  };

  // Focus Mode Keyboard Shortcuts (← / → / Space)
  useEffect(() => {
    if (!activeStory || readMode !== 'focus') return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setFocusIdx((i) => Math.min(activeStory.paragraphs.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setFocusIdx((i) => Math.max(0, i - 1));
      } else if (e.code === 'Space') {
        e.preventDefault();
        const p = activeStory.paragraphs[focusIdx];
        if (p) speakText(p.text, activeStory.lang, { rate: audioRate });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeStory, readMode, focusIdx, audioRate]);

  const buildCardFromGloss = (story: Story, item: StoryGlossaryItem): Flashcard => {
    const matchPara = story.paragraphs.find((p) =>
      p.text.toLowerCase().includes(item.term.toLowerCase())
    );
    return {
      id: `story_${story.id}_${item.term.toLowerCase().replace(/[^a-z0-9]/g, '')}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      lang: story.lang,
      deck: 'From Stories',
      level: item.level,
      front: item.term,
      back: item.meaning,
      example: matchPara?.text || item.term,
      exampleTranslation: matchPara?.translation || item.meaning,
      note: item.note || `Salvo de "${story.title}"`,
      createdBy: activePlayer,
      srs: { easeFactor: 2.5, interval: 0, repetitions: 0, dueDate: getTodayKey() },
    };
  };

  const handleSaveGlossaryToCards = async (story: Story, item: StoryGlossaryItem) => {
    const card = buildCardFromGloss(story, item);
    await onAction('ADD_CARD', {
      targetPlayerId: activePlayer,
      card,
      authorId: activePlayer,
    });
    setSavedTerms((prev) => ({ ...prev, [item.term]: true }));
    playSfx('correct');
  };

  const handleSaveAllGlossary = async (story: Story) => {
    const unsaved = Object.values(story.glossary).filter((g) => !savedTerms[g.term]);
    if (!unsaved.length) return;
    setSavingAllTerms(true);
    const cards = unsaved.map((g) => buildCardFromGloss(story, g));
    await onAction('ADD_CARDS_BULK', {
      targetPlayerId: activePlayer,
      cards,
      authorId: activePlayer,
    });
    const next: Record<string, boolean> = { ...savedTerms };
    for (const g of unsaved) next[g.term] = true;
    setSavedTerms(next);
    setSavingAllTerms(false);
    triggerRewardFx(`+${cards.length} flashcards salvos da história! 📚`, false, 'correct');
  };

  const renderAnnotatedParagraph = (story: Story, text: string) => {
    const keys = Object.keys(story.glossary).sort((a, b) => b.length - a.length);
    if (!keys.length) return text;
    const escaped = keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
    const parts = text.split(regex);
    const isBr = story.lang === 'pt-BR';

    return parts.map((part, idx) => {
      const matchKey = keys.find((k) => k.toLowerCase() === part.toLowerCase());
      if (!matchKey) return <React.Fragment key={idx}>{part}</React.Fragment>;
      const item = story.glossary[matchKey];
      const isSelected = selectedGloss?.term === item.term;
      return (
        <span
          key={idx}
          role="button"
          tabIndex={0}
          className={`gloss-token ${isBr ? 'br' : ''} ${isSelected ? 'selected' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedGloss(item);
            playSfx('click');
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setSelectedGloss(item);
          }}
        >
          {part}
        </span>
      );
    });
  };

  const handleCompleteStory = async (story: Story) => {
    setQuizSubmitted(true);
    const total = story.quiz.length;
    const correct =
      total > 0
        ? story.quiz.filter((q, i) => quizAnswers[i] === q.answerIndex).length
        : 1;
    const passed = total === 0 || correct / total >= 0.75;
    setQuizResult({ correct, total, passed });

    await onAction('COMPLETE_STORY', {
      playerId: activePlayer,
      storyId: story.id,
      storyTitle: story.title,
      storyLevel: story.level,
      xp: 35,
      correct,
      total: Math.max(1, total),
    });

    if (passed) {
      triggerRewardFx(`+35 XP · Leitura concluída (${correct}/${Math.max(1, total)})! 🎉`, true, 'victory');
    } else {
      triggerRewardFx(`+35 XP · Quiz (${correct}/${total}) — Modo Livre`, false, 'correct');
    }
  };

  const handleCreateCustomStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim() || !cBody.trim()) return;
    const paras = cBody
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);
    const story: Story = {
      id: `custom_story_${Date.now()}`,
      lang: cLang,
      level: cLevel,
      title: cTitle.trim(),
      subtitle: cSubtitle.trim() || `Escrito por ${me.name}`,
      location: cLocation.trim() || me.country,
      readMinutes: Math.max(1, Math.ceil(cBody.split(/\s+/).length / 130)),
      category: 'Story',
      createdBy: activePlayer,
      paragraphs: paras.map((text) => ({ text, translation: '' })),
      glossary: {},
      quiz: [],
    };
    await onAction('ADD_CUSTOM_STORY', { story, authorId: activePlayer });
    setShowWriteForm(false);
    setCTitle('');
    setCSubtitle('');
    setCLocation('');
    setCBody('');
    setSelectedStoryId(story.id);
  };

  // ============================================
  // ENHANCED MULTI-MODE READER VIEW
  // ============================================
  if (activeStory) {
    const isCompleted = me.completedStoryIds.includes(activeStory.id);
    const isBr = activeStory.lang === 'pt-BR';
    const totalParas = Math.max(1, activeStory.paragraphs.length);
    const activeParaIdx = readingParaIdx !== null ? readingParaIdx : focusIdx;
    const readPct = Math.round(((activeParaIdx + 1) / totalParas) * 100);
    const paperStyle = PAPER_STYLES[paperTheme];
    const isSepia = paperTheme === 'sepia';
    const glossList = Object.values(activeStory.glossary);

    return (
      <div className="stack-md">
        {/* STICKY READER CONTROL BAR (Compact non-intrusive bar on mobile!) */}
        <div
          className="card row-between story-reader-bar"
          style={{ padding: '10px 14px', flexWrap: 'wrap', gap: 10, position: 'sticky', top: 58, zIndex: 20 }}
        >
          <div className="row-wrap story-reader-bar-left" style={{ gap: 8 }}>
            <button
              className="btn btn-sm"
              onClick={() => {
                stopStoryAudio();
                setSelectedStoryId(null);
              }}
            >
              <ArrowLeft size={15} /> {isPt ? 'Biblioteca' : 'Library'}
            </button>

            {/* 3 READING MODES: IMERSÃO · BILÍNGUE · FOCO ZEN */}
            <div className="tabs story-mode-tabs">
              <button
                className={`tab-btn ${readMode === 'immersion' ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: 13 }}
                onClick={() => setReadMode('immersion')}
                title={isPt ? 'Texto limpo — clique no parágrafo para espiar tradução' : 'Clean text — click paragraph to peek translation'}
              >
                <Eye size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                {isPt ? 'Imersão' : 'Immersion'}
              </button>
              <button
                className={`tab-btn ${readMode === 'bilingual' ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: 13 }}
                onClick={() => setReadMode('bilingual')}
                title={isPt ? 'Original + tradução lado a lado' : 'Original + paired translation'}
              >
                <Columns2 size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                {isPt ? 'Bilíngue' : 'Bilingual'}
              </button>
              <button
                className={`tab-btn ${readMode === 'focus' ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: 13 }}
                onClick={() => setReadMode('focus')}
                title={isPt ? 'Modo Zen: um parágrafo focado por vez (← → Espaço)' : 'Zen Mode: one focused paragraph at a time'}
              >
                <Focus size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                {isPt ? 'Zen' : 'Zen'}
              </button>
            </div>
          </div>

          <div className="row-wrap story-reader-bar-right" style={{ gap: 6 }}>
            <button
              className={`btn btn-sm ${readingParaIdx !== null ? 'btn-primary' : 'btn-gold'}`}
              onClick={() =>
                readingParaIdx !== null ? stopStoryAudio() : playFromParagraph(activeStory, readMode === 'focus' ? focusIdx : 0)
              }
            >
              {readingParaIdx !== null ? <Pause size={14} /> : <Play size={14} />}
              {readingParaIdx !== null ? (isPt ? 'Parar' : 'Stop') : isPt ? 'Ouvir' : 'Listen'}
            </button>

            <select
              className="select story-rate-select"
              style={{ width: 'auto', padding: '5px 8px', fontSize: 13 }}
              value={audioRate}
              onChange={(e) => setAudioRate(Number(e.target.value))}
              aria-label="Narration speed"
            >
              <option value={0.75}>0.75x</option>
              <option value={0.9}>0.9x</option>
              <option value={1}>1.0x</option>
              <option value={1.15}>1.15x</option>
            </select>

            {/* Paper Theme Switcher (Auto / Sépia / Noturno) */}
            <div className="row" style={{ gap: 6 }}>
              {(
                [
                  { id: 'auto', bg: 'var(--surface-elevated)', title: isPt ? 'Tema padrão' : 'Default' },
                  { id: 'sepia', bg: '#f5ecd9', title: isPt ? 'Papel Sépia (Kindle)' : 'Sepia Paper' },
                  { id: 'night', bg: '#0d111d', title: isPt ? 'Modo Noturno' : 'Night Paper' },
                ] as { id: PaperTheme; bg: string; title: string }[]
              ).map((pt) => (
                <button
                  key={pt.id}
                  type="button"
                  className="story-paper-dot"
                  title={pt.title}
                  aria-label={pt.title}
                  onClick={() => setPaperTheme(pt.id)}
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    background: pt.bg,
                    border: paperTheme === pt.id ? '2px solid var(--coop)' : '1.5px solid var(--border-strong)',
                    padding: 0,
                  }}
                />
              ))}
            </div>

            <button
              className="btn btn-sm"
              style={{ padding: '4px 9px' }}
              onClick={() => setFontSize((s) => (s >= 24 ? 17 : s + 2))}
              title={isPt ? 'Tamanho da fonte' : 'Font size'}
            >
              Aa {fontSize}
            </button>
          </div>
        </div>

        {/* Reading Progress Bar */}
        <div className="progress-track" style={{ height: 5 }}>
          <div
            className={`progress-fill ${isBr ? 'br' : 'ca'}`}
            style={{ width: `${Math.max(6, readPct)}%` }}
          />
        </div>

        {/* READER CANVAS + WORD LENS */}
        <div className={readMode === 'focus' ? 'stack-md' : 'reader-grid'}>
          <article
            className="card stack-md story-article"
            style={{
              padding: readMode === 'focus' ? '28px 30px' : '26px 28px',
              maxWidth: readMode === 'focus' ? 780 : undefined,
              marginInline: readMode === 'focus' ? 'auto' : undefined,
              width: '100%',
              ...paperStyle,
            }}
          >
            <div className="stack-sm">
              <div className="row-wrap">
                <span className={`pill ${isBr ? 'pill-br' : 'pill-ca'}`}>
                  {isBr ? 'PT-BR' : 'EN-CA'} · {activeStory.level}
                </span>
                <span className="pill" style={isSepia ? { background: 'rgba(44,36,25,0.08)', color: '#4a3d2b', borderColor: 'rgba(44,36,25,0.18)' } : undefined}>
                  <MapPin size={12} /> {activeStory.location}
                </span>
                <span className="xs" style={{ opacity: 0.72 }}>{activeStory.readMinutes} min</span>
                {isCompleted && (
                  <span className="pill pill-success">
                    <CheckCircle2 size={12} /> {isPt ? 'Lida' : 'Read'}
                  </span>
                )}
              </div>

              <h1
                style={{
                  margin: '4px 0 0',
                  fontFamily: 'var(--font-serif)',
                  fontSize: 30,
                  lineHeight: 1.2,
                  color: 'inherit',
                }}
              >
                {activeStory.title}
              </h1>
              <p style={{ margin: 0, fontSize: 14.5, opacity: 0.75 }}>
                {activeStory.subtitle}
              </p>
            </div>

            {/* FOCUS ZEN MODE: 1 focused paragraph with keyboard controls */}
            {readMode === 'focus' && activeStory.paragraphs[focusIdx] ? (
              <div className="stack-md" style={{ padding: '14px 0' }}>
                <div className="row-between xs" style={{ opacity: 0.72 }}>
                  <span className="mono">
                    {isPt ? `Parágrafo ${focusIdx + 1} de ${totalParas}` : `Paragraph ${focusIdx + 1} of ${totalParas}`}
                  </span>
                  <span className="desktop-only">{isPt ? 'Teclas: ← → navegar · Espaço ouvir' : 'Keys: ← → navigate · Space listen'}</span>
                </div>

                <div
                  className="story-prose"
                  style={{ fontSize: fontSize + 2, color: 'inherit', lineHeight: 1.85 }}
                >
                  {renderAnnotatedParagraph(activeStory, activeStory.paragraphs[focusIdx].text)}
                </div>

                {activeStory.paragraphs[focusIdx].translation && (
                  <div
                    style={{
                      padding: '12px 14px',
                      borderRadius: 12,
                      background: isSepia ? 'rgba(44,36,25,0.07)' : 'var(--surface-subtle)',
                      fontSize: 14.5,
                      opacity: peekedParas[focusIdx] ? 1 : 0.7,
                      cursor: 'pointer',
                    }}
                    onClick={() => setPeekedParas((p) => ({ ...p, [focusIdx]: !p[focusIdx] }))}
                  >
                    {peekedParas[focusIdx] ? (
                      activeStory.paragraphs[focusIdx].translation
                    ) : (
                      <span className="xs">
                        👁️ {isPt ? 'Clique aqui para ver a tradução deste parágrafo' : 'Click to reveal translation'}
                      </span>
                    )}
                  </div>
                )}

                <div className="row-between story-focus-nav" style={{ paddingTop: 6, gap: 8 }}>
                  <button
                    className="btn btn-sm"
                    disabled={focusIdx === 0}
                    onClick={() => setFocusIdx((i) => Math.max(0, i - 1))}
                  >
                    <ArrowLeft size={15} /> {isPt ? 'Anterior' : 'Prev'}
                  </button>
                  <button
                    className="btn btn-primary btn-sm"
                    onClick={() => speakText(activeStory.paragraphs[focusIdx].text, activeStory.lang, { rate: audioRate })}
                  >
                    <Volume2 size={15} /> {isPt ? 'Ouvir' : 'Hear'}
                  </button>
                  <button
                    className="btn btn-sm btn-gold"
                    disabled={focusIdx >= totalParas - 1}
                    onClick={() => setFocusIdx((i) => Math.min(totalParas - 1, i + 1))}
                  >
                    {isPt ? 'Próximo' : 'Next'} <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : (
              /* IMMERSION OR BILINGUAL MODE */
              <div className="story-prose" style={{ fontSize, color: 'inherit', marginTop: 4 }}>
                {activeStory.paragraphs.map((para, idx) => {
                  const showThisTrans = readMode === 'bilingual' || Boolean(peekedParas[idx]);
                  return (
                    <div
                      key={idx}
                      className={`story-para ${readingParaIdx === idx ? 'reading' : ''}`}
                      style={{ cursor: readMode === 'immersion' && para.translation ? 'pointer' : 'default' }}
                      onClick={() => {
                        setFocusIdx(idx);
                        if (readMode === 'immersion' && para.translation) {
                          setPeekedParas((prev) => ({ ...prev, [idx]: !prev[idx] }));
                        }
                      }}
                    >
                      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                        <div style={{ flex: 1 }}>
                          {renderAnnotatedParagraph(activeStory, para.text)}
                        </div>
                        <button
                          className="btn btn-icon btn-ghost"
                          style={{ flexShrink: 0, marginTop: 4, color: 'inherit', opacity: 0.7 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            playFromParagraph(activeStory, idx);
                          }}
                          title={isPt ? 'Ouvir a partir daqui' : 'Listen from here'}
                        >
                          <Volume2 size={14} />
                        </button>
                      </div>
                      {showThisTrans && para.translation && (
                        <div
                          style={{
                            marginTop: 8,
                            paddingLeft: 12,
                            borderLeft: `2.5px solid ${isBr ? 'var(--br)' : 'var(--ca)'}`,
                            fontFamily: 'var(--font-sans)',
                            fontSize: 14,
                            lineHeight: 1.55,
                            opacity: 0.76,
                          }}
                        >
                          {para.translation}
                        </div>
                      )}
                    </div>
                  );
                })}
                {readMode === 'immersion' && (
                  <div className="xs" style={{ opacity: 0.65, fontFamily: 'var(--font-sans)' }}>
                    💡 {isPt ? 'Dica: clique em qualquer parágrafo para espiar a tradução, ou clique nas palavras sublinhadas para abrir no Glossário.' : 'Tip: click any paragraph to peek its translation, or tap underlined words for Word Lens.'}
                  </div>
                )}
              </div>
            )}

            {/* Comprehension check */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 20 }} className="stack-md">
              <div className="row-between">
                <h2 style={{ margin: 0, fontSize: 18, color: 'inherit' }}>
                  {isPt ? 'Quiz de Compreensão' : 'Comprehension Check'}
                </h2>
                <span className="xs" style={{ opacity: 0.72 }}>+35 XP</span>
              </div>

              {activeStory.quiz.length === 0 ? (
                <div>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleCompleteStory(activeStory)}
                    disabled={isCompleted}
                  >
                    {isCompleted
                      ? isPt ? 'História Concluída ✓' : 'Story Completed ✓'
                      : isPt ? 'Marcar como Lida (+35 XP)' : 'Mark as Read (+35 XP)'}
                  </button>
                </div>
              ) : (
                <>
                  {activeStory.quiz.map((q, qIdx) => {
                    const picked = quizAnswers[qIdx];
                    return (
                      <div key={qIdx} className="card-subtle stack-sm" style={{ color: 'var(--ink)' }}>
                        <div style={{ fontWeight: 600, fontSize: 14.5 }}>
                          {qIdx + 1}. {q.question}
                        </div>
                        <div className="stack-sm">
                          {q.options.map((opt, optIdx) => {
                            const selected = picked === optIdx;
                            const isCorrect = quizSubmitted && optIdx === q.answerIndex;
                            const isWrong = quizSubmitted && selected && optIdx !== q.answerIndex;
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                className={`btn ${selected && !quizSubmitted ? 'btn-primary' : ''}`}
                                style={{
                                  justifyContent: 'flex-start',
                                  textAlign: 'left',
                                  borderColor: isCorrect ? 'var(--success)' : isWrong ? 'var(--danger)' : undefined,
                                  background: isCorrect ? 'var(--success-soft)' : isWrong ? 'var(--danger-soft)' : undefined,
                                }}
                                onClick={() => !quizSubmitted && setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {quizSubmitted && <div className="xs muted">{q.explanation}</div>}
                      </div>
                    );
                  })}

                  <div className="row-wrap" style={{ gap: 10 }}>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleCompleteStory(activeStory)}
                      disabled={quizSubmitted || Object.keys(quizAnswers).length < activeStory.quiz.length}
                    >
                      {quizSubmitted
                        ? `${isPt ? 'Concluído' : 'Done'} (${quizResult?.correct}/${quizResult?.total}) · +35 XP`
                        : isPt ? 'Conferir Respostas (+35 XP)' : 'Check Answers (+35 XP)'}
                    </button>
                    {quizSubmitted && quizResult && !quizResult.passed && (
                      <button
                        className="btn btn-gold"
                        onClick={() => {
                          setQuizAnswers({});
                          setQuizSubmitted(false);
                          setQuizResult(null);
                        }}
                      >
                        {isPt ? 'Refazer Quiz' : 'Retry Quiz'}
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </article>

          {/* STICKY WORD LENS INSPECTOR (shown on Immersion/Bilingual, or compact bar on Focus if a word is tapped) */}
          {(readMode !== 'focus' || selectedGloss) && (
            <aside className="card stack-md" style={{ position: readMode === 'focus' ? 'static' : 'sticky', top: 128 }}>
              <div className="row-between">
                <span className="pill">
                  <Sparkles size={12} /> {isPt ? 'Lupa de Palavras' : 'Word Lens'}
                </span>
                <span className="xs muted">{glossList.length} {isPt ? 'termos' : 'terms'}</span>
              </div>

              {selectedGloss ? (
                <div className="stack-sm">
                  <div className="row-between">
                    <strong style={{ fontSize: 18 }}>{selectedGloss.term}</strong>
                    <button
                      className="btn btn-icon btn-sm"
                      onClick={() => speakText(selectedGloss.term, activeStory.lang)}
                      title="Ouvir pronúncia"
                    >
                      <Volume2 size={14} />
                    </button>
                  </div>
                  <span className={`pill ${isBr ? 'pill-br' : 'pill-ca'}`} style={{ width: 'fit-content' }}>
                    {selectedGloss.level}
                  </span>
                  <div style={{ fontSize: 14.5, fontWeight: 500 }}>{selectedGloss.meaning}</div>
                  {selectedGloss.note && <p className="xs muted" style={{ margin: 0 }}>{selectedGloss.note}</p>}
                  <button
                    className="btn btn-primary btn-sm"
                    disabled={Boolean(savedTerms[selectedGloss.term])}
                    onClick={() => handleSaveGlossaryToCards(activeStory, selectedGloss)}
                  >
                    {savedTerms[selectedGloss.term] ? (
                      <>
                        <Check size={13} /> {isPt ? 'Salvo nos Cards' : 'Saved'}
                      </>
                    ) : (
                      <>
                        <Plus size={13} /> {isPt ? 'Salvar nos Flashcards' : 'Save to Flashcards'}
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <p className="small muted" style={{ margin: 0 }}>
                  {isPt
                    ? 'Toque em qualquer palavra sublinhada no texto para ouvir a pronúncia, ver o significado e mandar direto pros seus Flashcards.'
                    : 'Tap any underlined word in the story to hear it, inspect its meaning, and save it straight to your Flashcards.'}
                </p>
              )}

              {glossList.length > 0 && (
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }} className="stack-sm">
                  <div className="row-between">
                    <span className="xs muted" style={{ fontWeight: 700 }}>
                      {isPt ? 'Vocabulário do texto' : 'Story vocabulary'}
                    </span>
                    <button
                      className="btn btn-sm btn-ghost"
                      style={{ padding: '2px 7px', fontSize: 13 }}
                      disabled={savingAllTerms || glossList.every((g) => savedTerms[g.term])}
                      onClick={() => handleSaveAllGlossary(activeStory)}
                    >
                      <Layers size={11} /> {isPt ? 'Salvar todos' : 'Save all'}
                    </button>
                  </div>
                  <div className="row-wrap" style={{ gap: 5 }}>
                    {glossList.map((g) => (
                      <button
                        key={g.term}
                        className={`btn btn-sm ${selectedGloss?.term === g.term ? 'btn-primary' : ''}`}
                        style={{ padding: '3px 8px', fontSize: 13 }}
                        onClick={() => setSelectedGloss(g)}
                      >
                        {g.term}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          )}
        </div>

        {/* INSTANT MOBILE BOTTOM SHEET FOR WORD LENS WHEN TAPPING AN UNDERLINED WORD */}
        {selectedGloss && (
          <div
            className="mobile-sheet-backdrop story-gloss-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={isPt ? 'Lupa de Palavras' : 'Word Lens'}
            onClick={() => setSelectedGloss(null)}
          >
            <div className="mobile-sheet" onClick={(e) => e.stopPropagation()}>
              <div className="mobile-sheet-handle" aria-hidden="true" />
              <div className="mobile-sheet-header">
                <div className="row" style={{ gap: 8, minWidth: 0 }}>
                  <strong style={{ fontSize: 20 }}>{selectedGloss.term}</strong>
                  <span className={`pill ${isBr ? 'pill-br' : 'pill-ca'}`}>
                    {selectedGloss.level}
                  </span>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-icon"
                    aria-label="Ouvir pronúncia"
                    onClick={() => speakText(selectedGloss.term, activeStory.lang)}
                  >
                    <Volume2 size={18} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-icon btn-ghost"
                    aria-label="Fechar"
                    onClick={() => setSelectedGloss(null)}
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              <div className="stack-sm">
                <div style={{ fontSize: 16, fontWeight: 600 }}>{selectedGloss.meaning}</div>
                {selectedGloss.note && <p className="small muted" style={{ margin: 0 }}>{selectedGloss.note}</p>}
              </div>

              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%', minHeight: 48, fontSize: 15 }}
                disabled={Boolean(savedTerms[selectedGloss.term])}
                onClick={() => handleSaveGlossaryToCards(activeStory, selectedGloss)}
              >
                {savedTerms[selectedGloss.term] ? (
                  <>
                    <Check size={16} /> {isPt ? 'Salvo nos Flashcards' : 'Saved to Flashcards'}
                  </>
                ) : (
                  <>
                    <Plus size={16} /> {isPt ? 'Salvar nos Flashcards' : 'Save to Flashcards'}
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ============================================
  // CLEAN LIBRARY VIEW
  // ============================================
  const moreStories = byLevel(myTrackStories.filter((s) => s.id !== nextUnreadStory?.id && !me.completedStoryIds.includes(s.id)), levelOf(me, 'reading')).slice(0, 4);
  const myReadCount = myTrackStories.filter((s) => me.completedStoryIds.includes(s.id)).length;

  return (
    <div className="stack-md">
      <div className="page-header" style={{ marginBottom: 4 }}>
        <div>
          <h1 className="page-title">{isPt ? 'Leitura e histórias' : 'Reading and stories'}</h1>
          <p className="page-subtitle">
            {isPt
              ? `${reads.filter((l) => isDone(me, l)).length} de ${reads.length} leituras e ${myReadCount} de ${myTrackStories.length} histórias concluídas.`
              : `${reads.filter((l) => isDone(me, l)).length} of ${reads.length} short reads and ${myReadCount} of ${myTrackStories.length} stories done.`}
          </p>
        </div>

        <div className="row-wrap story-lib-actions" style={{ gap: 8 }}>
          <button className="btn btn-sm story-lib-btn" onClick={() => setShowWriteForm((v) => !v)}>
            <Plus size={15} /> {isPt ? 'Escrever história' : 'Write a story'}
          </button>
        </div>
      </div>

      {showWriteForm && (
        <form className="card stack-md" onSubmit={handleCreateCustomStory}>
          <h2 style={{ margin: 0, fontSize: 17 }}>
            {isPt ? 'Compartilhar História na Sala' : 'Share a Custom Story'}
          </h2>
          <div className="grid-3">
            <div>
              <label className="label">{isPt ? 'Título' : 'Title'}</label>
              <input className="input" required value={cTitle} onChange={(e) => setCTitle(e.target.value)} placeholder="Ex: Uma tarde em Montreal" />
            </div>
            <div>
              <label className="label">{isPt ? 'Idioma' : 'Language'}</label>
              <select className="select" value={cLang} onChange={(e) => setCLang(e.target.value as LangCode)}>
                <option value="en-CA">Inglês Canadense (EN-CA)</option>
                <option value="pt-BR">Português Brasileiro (PT-BR)</option>
              </select>
            </div>
            <div>
              <label className="label">{isPt ? 'Nível' : 'Level'}</label>
              <select className="select" value={cLevel} onChange={(e) => setCLevel(e.target.value as CefrLevel)}>
                <option value="A1">A1</option>
                <option value="A2">A2</option>
                <option value="B1">B1</option>
                <option value="B2">B2</option>
                <option value="C1">C1</option>
              </select>
            </div>
          </div>
          <div className="grid-2">
            <input className="input" value={cSubtitle} onChange={(e) => setCSubtitle(e.target.value)} placeholder={isPt ? 'Subtítulo (opcional)' : 'Subtitle (optional)'} />
            <input className="input" value={cLocation} onChange={(e) => setCLocation(e.target.value)} placeholder={isPt ? 'Local (ex: Toronto / São Paulo)' : 'Location'} />
          </div>
          <textarea
            className="textarea"
            required
            rows={4}
            value={cBody}
            onChange={(e) => setCBody(e.target.value)}
            placeholder={isPt ? 'Separe os parágrafos com uma linha em branco...' : 'Separate paragraphs with a blank line...'}
          />
          <div className="row">
            <button type="submit" className="btn btn-primary btn-sm">{isPt ? 'Publicar' : 'Publish'}</button>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => setShowWriteForm(false)}>{isPt ? 'Cancelar' : 'Cancel'}</button>
          </div>
        </form>
      )}

      {nextUnreadStory && (
        <section className="next-up">
          <p>{isPt ? `Escolhida para o seu nível, ${nextUnreadStory.level}. ${nextUnreadStory.readMinutes} minutos.` : `Picked for your level, ${nextUnreadStory.level}. ${nextUnreadStory.readMinutes} minutes.`}</p>
          <h2>{plainTitle(nextUnreadStory.title)}</h2>
          <p>{nextUnreadStory.subtitle}</p>
          <button type="button" className="th-go" onClick={() => setSelectedStoryId(nextUnreadStory.id)}><BookOpen size={20} /> {isPt ? 'Ler agora' : 'Read now'}</button>
        </section>
      )}

      <section>
        <h2 className="dash-h2">{isPt ? 'Leituras de três minutos' : 'Three-minute reads'}</h2>
        <LevelTabs level={shortLevel} mine={readLevel} pt={isPt} items={reads.map((l) => ({ level: l.level, done: isDone(me, l) }))} onPick={setShortLevel} />
        <ul className="ls-list">
          {reads.filter((l) => l.level === shortLevel).map((l) => <LessonRow key={l.id} lesson={l} done={isDone(me, l)} next={l === nextRead} pt={isPt} onOpen={() => onOpenPractice(lessonPractice(l))} />)}
        </ul>
      </section>

      <h2 className="dash-h2">{isPt ? 'Mais histórias para você' : 'More stories for you'}</h2>
      <div className="dash-more">
        {moreStories.map((s) => (
          <button key={s.id} type="button" onClick={() => setSelectedStoryId(s.id)}><BookOpen size={24} /><span><b>{plainTitle(s.title)}</b><small>{s.level}, {s.readMinutes} min</small></span></button>
        ))}
      </div>

      <details className="library">
      <summary>{isPt ? `Ver as ${allStories.length} histórias` : `Browse all ${allStories.length} stories`}</summary>
      <div className="stack-md">
      {/* Search + Compact Filters */}
      <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div className="row-wrap story-search-row" style={{ gap: 8, flex: 1 }}>
          <div className="story-search-wrap" style={{ position: 'relative', minWidth: 200, flex: '1 1 200px', maxWidth: 300 }}>
            <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--ink-soft)' }} />
            <input
              className="input"
              style={{ paddingLeft: 36, paddingTop: 7, paddingBottom: 7, fontSize: 13 }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isPt ? 'Buscar história ou clássico...' : 'Search story or classic...'}
            />
          </div>

          <div className="tabs story-lang-tabs">
            <button className={`tab-btn ${langFilter === 'mine' ? 'active' : ''}`} onClick={() => setLangFilter('mine')}>
              {isPt ? 'Meu Idioma' : 'My Track'}
            </button>
            <button className={`tab-btn ${langFilter === 'en-CA' ? 'active' : ''}`} onClick={() => setLangFilter('en-CA')}>
              EN-CA
            </button>
            <button className={`tab-btn ${langFilter === 'pt-BR' ? 'active' : ''}`} onClick={() => setLangFilter('pt-BR')}>
              PT-BR
            </button>
            <button className={`tab-btn ${langFilter === 'all' ? 'active' : ''}`} onClick={() => setLangFilter('all')}>
              {isPt ? 'Todas' : 'All'} ({allStories.length})
            </button>
          </div>
        </div>

        <div className="row-wrap" style={{ gap: 5 }}>
          {(['ALL', 'CLASSIC', 'A1', 'A2', 'B1', 'B2', 'C1'] as ('ALL' | 'CLASSIC' | CefrLevel)[]).map((lvl) => (
            <button
              key={lvl}
              className={`btn btn-sm ${levelFilter === lvl ? 'btn-primary' : ''}`}
              style={{ padding: '4px 9px', fontSize: 13 }}
              onClick={() => setLevelFilter(lvl)}
            >
              {lvl === 'ALL' ? (isPt ? 'Todos' : 'All') : lvl === 'CLASSIC' ? '★ Clássicos' : lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2" style={{ gap: 14 }}>
        {visibleStories.map((story) => {
          const done = me.completedStoryIds.includes(story.id);
          const isBr = story.lang === 'pt-BR';
          return (
            <div
              key={story.id}
              className="card stack-sm"
              style={{ justifyContent: 'space-between', cursor: 'pointer', padding: 18 }}
              onClick={() => setSelectedStoryId(story.id)}
            >
              <div className="stack-sm" style={{ gap: 6 }}>
                <div className="row-between">
                  <div className="row-wrap" style={{ gap: 5 }}>
                    <span className={`pill ${isBr ? 'pill-br' : 'pill-ca'}`}>
                      {isBr ? 'PT-BR' : 'EN-CA'} · {story.level}
                    </span>
                    <span className={`pill ${story.category === 'Classic' ? 'pill-coop' : ''}`}>
                      {story.category === 'Classic' ? '★ Clássico' : story.category}
                    </span>
                  </div>
                  {done && (
                    <span className="pill pill-success">
                      <CheckCircle2 size={12} /> {isPt ? 'Lida' : 'Read'}
                    </span>
                  )}
                </div>

                <h2 style={{ margin: '2px 0 0', fontFamily: 'var(--font-serif)', fontSize: 20, lineHeight: 1.25 }}>
                  {story.title}
                </h2>
                <p className="xs muted" style={{ margin: 0 }}>{story.subtitle}</p>
              </div>

              <div className="row-between xs muted" style={{ paddingTop: 8, borderTop: '1px solid var(--border)' }}>
                <span className="row" style={{ gap: 4 }}>
                  <MapPin size={12} /> {story.location}
                </span>
                <span>{Object.keys(story.glossary).length} termos · {story.readMinutes} min</span>
              </div>
            </div>
          );
        })}
      </div>
      </div>
      </details>
    </div>
  );
};
