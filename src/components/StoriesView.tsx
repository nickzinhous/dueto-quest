import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  MapPin,
  Pause,
  Play,
  Plus,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { CefrLevel, Flashcard, LangCode, PlayerId, RoomState, Story, StoryGlossaryItem } from '../types';
import { BUILTIN_STORIES } from '../data/stories';
import { speakText, stopSpeaking } from '../utils/speech';
import { getTodayKey } from '../utils/srs';
import { triggerRewardFx } from '../utils/gameFx';

interface StoriesViewProps {
  room: RoomState;
  activePlayer: PlayerId;
  initialStoryId?: string | null;
  onClearInitialStory?: () => void;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export const StoriesView: React.FC<StoriesViewProps> = ({
  room,
  activePlayer,
  initialStoryId,
  onClearInitialStory,
  onAction,
}) => {
  const me = room.players[activePlayer];
  const allStories = useMemo(
    () => [...(room.customStories || []), ...BUILTIN_STORIES],
    [room.customStories]
  );

  const [langFilter, setLangFilter] = useState<'mine' | 'all' | LangCode>('mine');
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'CLASSIC' | CefrLevel>('ALL');
  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(initialStoryId || null);
  const [showWriteForm, setShowWriteForm] = useState(false);

  useEffect(() => {
    if (initialStoryId) {
      setSelectedStoryId(initialStoryId);
      onClearInitialStory?.();
    }
  }, [initialStoryId, onClearInitialStory]);

  // Reader state
  const [showTranslations, setShowTranslations] = useState(false);
  const [fontSize, setFontSize] = useState(20);
  const [audioRate, setAudioRate] = useState(1);
  const [readingParaIdx, setReadingParaIdx] = useState<number | null>(null);
  const readingCancelledRef = useRef(false);

  const [selectedGloss, setSelectedGloss] = useState<StoryGlossaryItem | null>(null);
  const [savedTerms, setSavedTerms] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Custom story composer
  const [cTitle, setCTitle] = useState('');
  const [cSubtitle, setCSubtitle] = useState('');
  const [cLocation, setCLocation] = useState('');
  const [cLang, setCLang] = useState<LangCode>(me.targetLang);
  const [cLevel, setCLevel] = useState<CefrLevel>(me.targetLang === 'en-CA' ? 'B2' : 'A1');
  const [cBody, setCBody] = useState('');

  const visibleStories = useMemo(() => {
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
      return langOk && levelOk;
    });
  }, [allStories, langFilter, levelFilter, me.targetLang]);

  const activeStory = useMemo(
    () => allStories.find((s) => s.id === selectedStoryId) || null,
    [allStories, selectedStoryId]
  );

  useEffect(() => {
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

  const handleSaveGlossaryToCards = async (story: Story, item: StoryGlossaryItem) => {
    const card: Flashcard = {
      id: `story_${story.id}_${item.term.toLowerCase().replace(/[^a-z0-9]/g, '')}_${Date.now()}`,
      lang: story.lang,
      deck: `From Stories`,
      level: item.level,
      front: item.term,
      back: item.meaning,
      example:
        story.paragraphs.find((p) =>
          p.text.toLowerCase().includes(item.term.toLowerCase())
        )?.text || item.term,
      exampleTranslation:
        story.paragraphs.find((p) =>
          p.text.toLowerCase().includes(item.term.toLowerCase())
        )?.translation || item.meaning,
      note: item.note || `Saved from "${story.title}"`,
      createdBy: activePlayer,
      srs: {
        easeFactor: 2.5,
        interval: 0,
        repetitions: 0,
        dueDate: getTodayKey(),
      },
    };
    await onAction('ADD_CARD', {
      targetPlayerId: activePlayer,
      card,
      authorId: activePlayer,
    });
    setSavedTerms((prev) => ({ ...prev, [item.term]: true }));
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
          onClick={() => setSelectedGloss(item)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') setSelectedGloss(item);
          }}
        >
          {part}
        </span>
      );
    });
  };

  const [quizResult, setQuizResult] = useState<{
    correct: number;
    total: number;
    passed: boolean;
  } | null>(null);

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
      triggerRewardFx(`+35 XP · Quiz perfeito (${correct}/${Math.max(1, total)})! 🎉`, true, 'victory');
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
      subtitle: cSubtitle.trim() || `Shared by ${me.name}`,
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
  // READER VIEW
  // ============================================
  if (activeStory) {
    const isCompleted = me.completedStoryIds.includes(activeStory.id);
    const isBr = activeStory.lang === 'pt-BR';

    return (
      <div className="stack-lg">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
          <button
            className="btn btn-sm"
            onClick={() => {
              stopStoryAudio();
              setSelectedStoryId(null);
              setSelectedGloss(null);
              setQuizAnswers({});
              setQuizSubmitted(false);
              setQuizResult(null);
            }}
          >
            <ArrowLeft size={14} /> Back to Library
          </button>

          <div className="row-wrap">
            <button
              className={`btn btn-sm ${readingParaIdx !== null ? 'btn-primary' : ''}`}
              onClick={() =>
                readingParaIdx !== null ? stopStoryAudio() : playFromParagraph(activeStory, 0)
              }
            >
              {readingParaIdx !== null ? <Pause size={14} /> : <Play size={14} />}
              {readingParaIdx !== null ? 'Stop Narration' : 'Listen to Story'}
            </button>

            <select
              className="select"
              style={{ width: 'auto', padding: '5px 10px', fontSize: 12.5 }}
              value={audioRate}
              onChange={(e) => setAudioRate(Number(e.target.value))}
              aria-label="Narration speed"
            >
              <option value={0.75}>0.75x Slow</option>
              <option value={1}>1.0x Natural</option>
              <option value={1.15}>1.15x Brisk</option>
            </select>

            <button
              className="btn btn-sm"
              onClick={() => setShowTranslations((v) => !v)}
            >
              {showTranslations ? <EyeOff size={14} /> : <Eye size={14} />}
              {showTranslations ? 'Hide Translations' : 'Translations'}
            </button>

            <button
              className="btn btn-sm"
              onClick={() => setFontSize((s) => (s >= 24 ? 18 : s + 2))}
              title="Adjust reading font size"
            >
              Aa
            </button>
          </div>
        </div>

        {/* Story Grid: Reader + Word Inspector */}
        <div className="reader-grid">
          <article className="card stack-md" style={{ padding: '32px 34px' }}>
            <div className="stack-sm">
              <div className="row-wrap">
                <span className={`pill ${isBr ? 'pill-br' : 'pill-ca'}`}>
                  {isBr ? 'PT-BR' : 'EN-CA'} · {activeStory.level}
                </span>
                <span className="pill">
                  <MapPin size={12} /> {activeStory.location}
                </span>
                <span className="xs muted">{activeStory.readMinutes} min read</span>
                {isCompleted && (
                  <span className="pill pill-success">
                    <CheckCircle2 size={12} /> Completed
                  </span>
                )}
              </div>

              <h1
                style={{
                  margin: '4px 0 0',
                  fontFamily: 'var(--font-serif)',
                  fontSize: 32,
                  lineHeight: 1.2,
                  letterSpacing: '-0.02em',
                }}
              >
                {activeStory.title}
              </h1>
              <p className="muted" style={{ margin: 0, fontSize: 15 }}>
                {activeStory.subtitle}
              </p>
            </div>

            <div className="story-prose" style={{ fontSize, marginTop: 8 }}>
              {activeStory.paragraphs.map((para, idx) => (
                <div
                  key={idx}
                  className={`story-para ${readingParaIdx === idx ? 'reading' : ''}`}
                >
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      {renderAnnotatedParagraph(activeStory, para.text)}
                    </div>
                    <button
                      className="btn btn-icon btn-ghost"
                      style={{ flexShrink: 0, marginTop: 4 }}
                      onClick={() => playFromParagraph(activeStory, idx)}
                      title="Listen from this paragraph"
                    >
                      <Volume2 size={14} />
                    </button>
                  </div>
                  {showTranslations && para.translation && (
                    <div
                      style={{
                        marginTop: 8,
                        fontFamily: 'var(--font-sans)',
                        fontSize: 14,
                        lineHeight: 1.55,
                        color: 'var(--ink-muted)',
                      }}
                    >
                      {para.translation}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Comprehension check */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 22 }} className="stack-md">
              <div className="row-between">
                <h2 style={{ margin: 0, fontSize: 18 }}>Comprehension Check</h2>
                <span className="xs muted">+35 XP on completion</span>
              </div>

              {activeStory.quiz.length === 0 ? (
                <div>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleCompleteStory(activeStory)}
                    disabled={isCompleted}
                  >
                    {isCompleted ? 'Story Completed ✓' : 'Mark Story as Read (+35 XP)'}
                  </button>
                </div>
              ) : (
                <>
                  {activeStory.quiz.map((q, qIdx) => {
                    const picked = quizAnswers[qIdx];
                    return (
                      <div key={qIdx} className="card-subtle stack-sm">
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
                                  borderColor: isCorrect
                                    ? 'var(--success)'
                                    : isWrong
                                      ? 'var(--danger)'
                                      : undefined,
                                  background: isCorrect
                                    ? 'var(--success-soft)'
                                    : isWrong
                                      ? 'var(--danger-soft)'
                                      : undefined,
                                }}
                                onClick={() =>
                                  !quizSubmitted &&
                                  setQuizAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                                }
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {quizSubmitted && (
                          <div className="xs muted" style={{ marginTop: 4 }}>
                            {q.explanation}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  <div className="row-wrap" style={{ gap: 10 }}>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleCompleteStory(activeStory)}
                      disabled={
                        quizSubmitted ||
                        Object.keys(quizAnswers).length < activeStory.quiz.length
                      }
                    >
                      {quizSubmitted
                        ? `Concluído (${quizResult?.correct}/${quizResult?.total}) · +35 XP`
                        : 'Conferir Respostas & Concluir (+35 XP)'}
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
                        Refazer Quiz
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </article>

          {/* Sticky Word Inspector */}
          <aside className="card stack-md" style={{ position: 'sticky', top: 76 }}>
            <div className="row-between">
              <span className="pill">
                <Sparkles size={12} /> Word Lens
              </span>
              <span className="xs muted">
                {Object.keys(activeStory.glossary).length} highlights
              </span>
            </div>

            {selectedGloss ? (
              <div className="stack-sm">
                <div className="row-between">
                  <strong style={{ fontSize: 18 }}>{selectedGloss.term}</strong>
                  <button
                    className="btn btn-icon btn-sm"
                    onClick={() => speakText(selectedGloss.term, activeStory.lang)}
                    title="Pronounce word"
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
                  style={{ marginTop: 6 }}
                  disabled={Boolean(savedTerms[selectedGloss.term])}
                  onClick={() => handleSaveGlossaryToCards(activeStory, selectedGloss)}
                >
                  {savedTerms[selectedGloss.term] ? (
                    <>
                      <Check size={13} /> Saved to Flashcards
                    </>
                  ) : (
                    <>
                      <Plus size={13} /> Save to Flashcards
                    </>
                  )}
                </button>
              </div>
            ) : (
              <p className="small muted" style={{ margin: 0 }}>
                Tap any underlined word or idiom in the story to see its meaning, usage note, audio,
                and add it straight to your flashcard deck.
              </p>
            )}

            {Object.keys(activeStory.glossary).length > 0 && (
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                <div className="xs muted" style={{ marginBottom: 8, fontWeight: 600 }}>
                  Key vocabulary in this story
                </div>
                <div className="row-wrap">
                  {Object.values(activeStory.glossary).map((g) => (
                    <button
                      key={g.term}
                      className="btn btn-sm"
                      style={{ padding: '4px 9px', fontSize: 12 }}
                      onClick={() => setSelectedGloss(g)}
                    >
                      {g.term}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    );
  }

  // ============================================
  // LIBRARY VIEW
  // ============================================
  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Stories &amp; Texts</h1>
          <p className="page-subtitle">
            Graded narratives and cultural essays with read-along audio, tap-to-translate, and instant flashcard capture.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowWriteForm((v) => !v)}>
          <Plus size={15} /> Write Story for Partner
        </button>
      </div>

      {showWriteForm && (
        <form className="card stack-md" onSubmit={handleCreateCustomStory}>
          <h2 style={{ margin: 0, fontSize: 18 }}>Share a Custom Story or Text</h2>
          <div className="grid-3">
            <div>
              <label className="label">Title</label>
              <input
                className="input"
                required
                value={cTitle}
                onChange={(e) => setCTitle(e.target.value)}
                placeholder="e.g. My Favourite Spot in Edinburgh"
              />
            </div>
            <div>
              <label className="label">Language</label>
              <select
                className="select"
                value={cLang}
                onChange={(e) => setCLang(e.target.value as LangCode)}
              >
                <option value="en-CA">Canadian English (EN-CA)</option>
                <option value="pt-BR">Brazilian Portuguese (PT-BR)</option>
              </select>
            </div>
            <div>
              <label className="label">Level</label>
              <select
                className="select"
                value={cLevel}
                onChange={(e) => setCLevel(e.target.value as CefrLevel)}
              >
                <option value="A1">A1</option>
                <option value="A2">A2</option>
                <option value="B1">B1</option>
                <option value="B2">B2</option>
              </select>
            </div>
          </div>

          <div className="grid-2">
            <div>
              <label className="label">Subtitle (optional)</label>
              <input
                className="input"
                value={cSubtitle}
                onChange={(e) => setCSubtitle(e.target.value)}
                placeholder="Short one-line hook"
              />
            </div>
            <div>
              <label className="label">Location</label>
              <input
                className="input"
                value={cLocation}
                onChange={(e) => setCLocation(e.target.value)}
                placeholder="e.g. Glasgow, Scotland / Belo Horizonte, MG"
              />
            </div>
          </div>

          <div>
            <label className="label">Story Text (separate paragraphs with a blank line)</label>
            <textarea
              className="textarea"
              required
              rows={5}
              value={cBody}
              onChange={(e) => setCBody(e.target.value)}
              placeholder="Write a short story, diary entry, or cultural note for your friend to read and listen to..."
            />
          </div>

          <div className="row">
            <button type="submit" className="btn btn-primary">
              Publish to Shared Library
            </button>
            <button type="button" className="btn" onClick={() => setShowWriteForm(false)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div className="tabs">
          <button
            className={`tab-btn ${langFilter === 'mine' ? 'active' : ''}`}
            onClick={() => setLangFilter('mine')}
          >
            My Track ({me.targetLang === 'en-CA' ? 'Canadian EN' : 'Brazilian PT'})
          </button>
          <button
            className={`tab-btn ${langFilter === 'en-CA' ? 'active' : ''}`}
            onClick={() => setLangFilter('en-CA')}
          >
            Canadian English (A1→C1)
          </button>
          <button
            className={`tab-btn ${langFilter === 'pt-BR' ? 'active' : ''}`}
            onClick={() => setLangFilter('pt-BR')}
          >
            Brazilian Portuguese (A1→C1)
          </button>
          <button
            className={`tab-btn ${langFilter === 'all' ? 'active' : ''}`}
            onClick={() => setLangFilter('all')}
          >
            All ({allStories.length})
          </button>
        </div>

        <div className="row-wrap">
          {(['ALL', 'CLASSIC', 'A1', 'A2', 'B1', 'B2', 'C1'] as ('ALL' | 'CLASSIC' | CefrLevel)[]).map((lvl) => (
            <button
              key={lvl}
              className={`btn btn-sm ${levelFilter === lvl ? 'btn-primary' : ''}`}
              style={{ padding: '4px 10px', fontSize: 12 }}
              onClick={() => setLevelFilter(lvl)}
            >
              {lvl === 'ALL' ? 'All' : lvl === 'CLASSIC' ? '★ Classics' : lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="grid-2">
        {visibleStories.map((story) => {
          const done = me.completedStoryIds.includes(story.id);
          const isBr = story.lang === 'pt-BR';
          return (
            <div
              key={story.id}
              className="card stack-md"
              style={{ justifyContent: 'space-between', cursor: 'pointer' }}
              onClick={() => setSelectedStoryId(story.id)}
            >
              <div className="stack-sm">
                <div className="row-between">
                  <div className="row-wrap">
                    <span className={`pill ${isBr ? 'pill-br' : 'pill-ca'}`}>
                      {isBr ? 'PT-BR' : 'EN-CA'} · {story.level}
                    </span>
                    <span className={`pill ${story.category === 'Classic' ? 'pill-coop' : ''}`}>
                      {story.category === 'Classic' ? '★ Classic' : story.category}
                    </span>
                  </div>
                  {done && (
                    <span className="pill pill-success">
                      <CheckCircle2 size={12} /> Read
                    </span>
                  )}
                </div>

                <h2
                  style={{
                    margin: '6px 0 0',
                    fontFamily: 'var(--font-serif)',
                    fontSize: 22,
                    lineHeight: 1.25,
                  }}
                >
                  {story.title}
                </h2>
                <p className="small muted" style={{ margin: 0 }}>
                  {story.subtitle}
                </p>
              </div>

              <div className="row-between xs muted" style={{ paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                <span className="row" style={{ gap: 5 }}>
                  <MapPin size={12} /> {story.location}
                </span>
                <span className="row" style={{ gap: 10 }}>
                  <span>{Object.keys(story.glossary).length} vocab notes</span>
                  <span>·</span>
                  <span>
                    <BookOpen size={12} style={{ verticalAlign: '-2px', marginRight: 3 }} />
                    {story.readMinutes} min
                  </span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
