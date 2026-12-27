import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Dices,
  MessageSquareHeart,
  Plus,
  RefreshCw,
  Send,
  Sparkles,
  Timer,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';
import { DailyCorrection, PlayerId, RoomState, SlangSwapEntry, SprintScore } from '../types';
import {
  BUILTIN_SLANG_SWAPS,
  getChallengeForDate,
  SPRINT_QUESTIONS,
} from '../data/challenges';
import { getTodayKey } from '../utils/srs';
import { speakText } from '../utils/speech';
import { timeAgo } from '../utils/progress';
import { getDailyBundle } from '../utils/dailyRotation';
import { triggerRewardFx } from '../utils/gameFx';

interface CoopViewProps {
  room: RoomState;
  activePlayer: PlayerId;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
}

export const CoopView: React.FC<CoopViewProps> = ({ room, activePlayer, onAction }) => {
  const me = room.players[activePlayer];
  const partnerId: PlayerId = activePlayer === 'p1' ? 'p2' : 'p1';
  const partner = room.players[partnerId];
  const isEn = me.targetLang === 'en-CA';

  const [tab, setTab] = useState<'daily' | 'sprint' | 'slang'>('daily');

  // --- Daily Duo Challenge ---
  const todayKey = getTodayKey();
  const [themeOffset, setThemeOffset] = useState(0);
  const challenge = getChallengeForDate(todayKey, themeOffset);
  const submissionKey = themeOffset === 0 ? todayKey : `${todayKey}_bonus_${challenge.id}`;
  const submission = room.dailySubmissions[submissionKey];
  const myEntry = submission?.entries[activePlayer];
  const partnerEntry = submission?.entries[partnerId];
  const myPrompt = isEn ? challenge.enPrompt : challenge.ptPrompt;
  const partnerPrompt = isEn ? challenge.ptPrompt : challenge.enPrompt;

  const [draft, setDraft] = useState(myEntry?.text || '');
  useEffect(() => {
    setDraft(myEntry?.text || '');
  }, [myEntry?.text, submissionKey, activePlayer]);

  // Peer correction form
  const [showCorrectForm, setShowCorrectForm] = useState(false);
  const [corrSnippet, setCorrSnippet] = useState('');
  const [corrSuggestion, setCorrSuggestion] = useState('');
  const [corrPraise, setCorrPraise] = useState('');

  const handleSubmitDaily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    await onAction('SUBMIT_DAILY', {
      dateKey: submissionKey,
      challengeId: challenge.id,
      playerId: activePlayer,
      text: draft.trim(),
    });
  };

  const handleSubmitCorrection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!corrSuggestion.trim() && !corrPraise.trim()) return;
    const correction: DailyCorrection = {
      id: `corr_${Date.now()}`,
      fromPlayerId: activePlayer,
      toPlayerId: partnerId,
      originalSnippet: corrSnippet.trim() || undefined,
      suggestion: corrSuggestion.trim() || 'Sounds completely natural!',
      encouragement: corrPraise.trim() || 'Awesome job today!',
      createdAt: new Date().toISOString(),
    };
    await onAction('ADD_DAILY_CORRECTION', { dateKey: submissionKey, correction });
    setShowCorrectForm(false);
    setCorrSnippet('');
    setCorrSuggestion('');
    setCorrPraise('');
  };

  // --- Sprint Duel (Auto-seeded daily set every calendar day + bonus random rounds!) ---
  const dailyBundle = useMemo(() => getDailyBundle(me.targetLang, todayKey), [me.targetLang, todayKey]);
  const sprintPool = useMemo(() => SPRINT_QUESTIONS[me.targetLang], [me.targetLang]);
  const [sprintActive, setSprintActive] = useState(false);
  const [sprintDone, setSprintDone] = useState(false);
  const [sprintQuestions, setSprintQuestions] = useState(dailyBundle.dailySprint);
  const [qIdx, setQIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!sprintActive || sprintDone) return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [sprintActive, sprintDone]);

  const startSprint = (randomBonus = false) => {
    const picked = randomBonus
      ? [...sprintPool].sort(() => Math.random() - 0.5).slice(0, 5)
      : dailyBundle.dailySprint;
    setSprintQuestions(picked);
    setQIdx(0);
    setPickedOpt(null);
    setScore(0);
    setElapsedSec(0);
    setSprintDone(false);
    setSprintActive(true);
  };

  const handleSprintPick = (optIdx: number) => {
    if (pickedOpt !== null) return;
    setPickedOpt(optIdx);
    if (optIdx === sprintQuestions[qIdx].answerIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleSprintNext = async () => {
    if (qIdx + 1 < sprintQuestions.length) {
      setQIdx((i) => i + 1);
      setPickedOpt(null);
    } else {
      setSprintDone(true);
      setSprintActive(false);
      const sprint: SprintScore = {
        id: `sp_${Date.now()}`,
        dateKey: todayKey,
        playerId: activePlayer,
        lang: me.targetLang,
        score,
        total: sprintQuestions.length,
        seconds: Math.max(1, elapsedSec),
        createdAt: new Date().toISOString(),
      };
      await onAction('ADD_SPRINT_SCORE', { sprint });
      triggerRewardFx(`+${10 + score * 4} XP · Sprint ${score}/${sprintQuestions.length}! ⚡`, score >= 4, 'victory');
    }
  };

  // --- Slang Swap ---
  const allSwaps = useMemo(
    () => [...(room.customSlangSwaps || []), ...BUILTIN_SLANG_SWAPS],
    [room.customSlangSwaps]
  );
  const [showSlangForm, setShowSlangForm] = useState(false);
  const [sEnTerm, setSEnTerm] = useState('');
  const [sOrigin, setSOrigin] = useState<'Canadian' | 'Scottish' | 'Both'>('Canadian');
  const [sEnEx, setSEnEx] = useState('');
  const [sPtTerm, setSPtTerm] = useState('');
  const [sPtEx, setSPtEx] = useState('');
  const [sMeaning, setSMeaning] = useState('');

  const handleAddSlang = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sEnTerm.trim() || !sPtTerm.trim()) return;
    const entry: SlangSwapEntry = {
      id: `sl_${Date.now()}`,
      enTerm: sEnTerm.trim(),
      enOrigin: sOrigin,
      enExample: sEnEx.trim() || sEnTerm.trim(),
      ptTerm: sPtTerm.trim(),
      ptExample: sPtEx.trim() || sPtTerm.trim(),
      meaning: sMeaning.trim() || 'Shared cultural equivalent',
      createdBy: activePlayer,
      likedBy: [],
    };
    await onAction('ADD_SLANG_SWAP', { entry });
    setShowSlangForm(false);
    setSEnTerm('');
    setSEnEx('');
    setSPtTerm('');
    setSPtEx('');
    setSMeaning('');
  };

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Daily &amp; Co-op</h1>
          <p className="page-subtitle">
            Shared daily writing challenges with peer corrections, friendly sprint duels, and Canada · Scotland · Brazil slang swaps.
          </p>
        </div>

        <div className="tabs">
          <button
            className={`tab-btn ${tab === 'daily' ? 'active' : ''}`}
            onClick={() => setTab('daily')}
          >
            Daily Duo
          </button>
          <button
            className={`tab-btn ${tab === 'sprint' ? 'active' : ''}`}
            onClick={() => setTab('sprint')}
          >
            Sprint Duel
          </button>
          <button
            className={`tab-btn ${tab === 'slang' ? 'active' : ''}`}
            onClick={() => setTab('slang')}
          >
            Slang Swap ({allSwaps.length})
          </button>
        </div>
      </div>

      {/* TAB 1: DAILY DUO CHALLENGE */}
      {tab === 'daily' && (
        <div className="stack-md">
          <div className="card row-between" style={{ flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div className="row" style={{ gap: 8 }}>
                <span className="pill pill-coop">
                  {themeOffset === 0 ? `Today · ${todayKey}` : 'Bonus Challenge'}
                </span>
                <span className="pill">{challenge.tag}</span>
              </div>
              <h2 style={{ margin: '6px 0 0', fontSize: 21, letterSpacing: '-0.02em' }}>
                {challenge.theme}
              </h2>
            </div>

            <div className="row" style={{ gap: 6 }}>
              <button
                className="btn btn-sm"
                onClick={() =>
                  setThemeOffset((o) => {
                    let next = Math.floor(Math.random() * 14) + 1;
                    if (next === o) next = (next % 14) + 1;
                    return next;
                  })
                }
              >
                <Dices size={13} /> Sortear Tema
              </button>
              {themeOffset !== 0 && (
                <button className="btn btn-sm btn-ghost" onClick={() => setThemeOffset(0)}>
                  <RefreshCw size={13} /> Hoje
                </button>
              )}
            </div>
          </div>

          <div className="grid-2" style={{ alignItems: 'start' }}>
            {/* Your Side */}
            <form className="card stack-md" onSubmit={handleSubmitDaily}>
              <div className="row-between">
                <div>
                  <div className="xs muted">Your Prompt ({me.name})</div>
                  <strong style={{ fontSize: 16 }}>{myPrompt.title}</strong>
                </div>
                <span className={`pill ${isEn ? 'pill-ca' : 'pill-br'}`}>
                  {me.targetLang} · {myPrompt.level}
                </span>
              </div>

              <p className="small muted" style={{ margin: 0 }}>{myPrompt.instruction}</p>

              <div>
                <div className="xs muted" style={{ marginBottom: 6, fontWeight: 600 }}>
                  Try weaving in (click to insert):
                </div>
                <div className="row-wrap">
                  {myPrompt.targetWords.map((w) => (
                    <button
                      key={w}
                      type="button"
                      className="btn btn-sm"
                      style={{ padding: '3px 9px', fontSize: 13 }}
                      onClick={() =>
                        setDraft((prev) => (prev ? `${prev} ${w}` : w))
                      }
                    >
                      + {w}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                className="textarea"
                rows={5}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={
                  isEn
                    ? 'Write your response in Canadian English...'
                    : 'Escreva sua resposta em português do Brasil...'
                }
              />

              <div className="card-subtle xs muted" style={{ display: 'flex', gap: 7 }}>
                <Sparkles size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{myPrompt.tip}</span>
              </div>

              <div className="row-between">
                <span className="xs muted">
                  {draft.trim() ? draft.trim().split(/\s+/).length : 0} words
                </span>
                <button type="submit" className="btn btn-primary" disabled={!draft.trim()}>
                  <Send size={14} /> {myEntry ? 'Update Answer' : 'Submit (+30 XP)'}
                </button>
              </div>
            </form>

            {/* Partner Side + Peer Corrections */}
            <div className="card stack-md">
              <div className="row-between">
                <div>
                  <div className="xs muted">Partner’s Prompt ({partner.name})</div>
                  <strong style={{ fontSize: 16 }}>{partnerPrompt.title}</strong>
                </div>
                <span className={`pill ${isEn ? 'pill-br' : 'pill-ca'}`}>
                  {partner.targetLang} · {partnerPrompt.level}
                </span>
              </div>

              {partnerEntry ? (
                <div className="stack-md">
                  <div className="card-subtle stack-sm">
                    <div className="row-between">
                      <span className="pill pill-success">
                        <CheckCircle2 size={12} /> Submitted {timeAgo(partnerEntry.submittedAt)}
                      </span>
                      <button
                        className="btn btn-icon btn-ghost"
                        onClick={() => speakText(partnerEntry.text, partner.targetLang)}
                        title="Listen to partner's text"
                      >
                        <Volume2 size={14} />
                      </button>
                    </div>
                    <p style={{ margin: 0, fontSize: 15, lineHeight: 1.65 }}>
                      {partnerEntry.text}
                    </p>
                  </div>

                  {!showCorrectForm ? (
                    <div>
                      <button
                        className="btn btn-sm"
                        onClick={() => setShowCorrectForm(true)}
                      >
                        <MessageSquareHeart size={14} /> Correct &amp; Encourage {partner.name.split(' ')[0]} (+15 XP)
                      </button>
                    </div>
                  ) : (
                    <form className="card-subtle stack-sm" onSubmit={handleSubmitCorrection}>
                      <div className="xs" style={{ fontWeight: 600 }}>
                        Share a friendly native tip for {partner.name.split(' ')[0]}
                      </div>
                      <input
                        className="input"
                        value={corrSnippet}
                        onChange={(e) => setCorrSnippet(e.target.value)}
                        placeholder="Phrase to polish (optional)"
                      />
                      <input
                        className="input"
                        value={corrSuggestion}
                        onChange={(e) => setCorrSuggestion(e.target.value)}
                        placeholder="More natural phrasing or grammar tip"
                      />
                      <input
                        className="input"
                        value={corrPraise}
                        onChange={(e) => setCorrPraise(e.target.value)}
                        placeholder="Encouragement note!"
                      />
                      <div className="row">
                        <button type="submit" className="btn btn-primary btn-sm">
                          Post Tip (+15 XP)
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setShowCorrectForm(false)}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ) : (
                <div className="card-subtle stack-sm">
                  <div style={{ fontWeight: 600, fontSize: 14 }}>
                    Waiting for {partner.name.split(' ')[0]}’s answer
                  </div>
                  <p className="xs muted" style={{ margin: 0 }}>
                    As soon as they submit from Scotland or Brazil (or when you switch profiles in the sidebar to test both sides!), their answer will appear live right here for you to coach and praise.
                  </p>
                </div>
              )}

              {/* Corrections & tips list */}
              {submission?.corrections && submission.corrections.length > 0 && (
                <div className="stack-sm" style={{ paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                  <div className="xs muted" style={{ fontWeight: 600 }}>
                    Peer Feedback on this Challenge
                  </div>
                  {submission.corrections.map((c) => (
                    <div key={c.id} className="card-subtle stack-sm" style={{ gap: 4 }}>
                      <div className="row-between xs">
                        <strong>
                          {room.players[c.fromPlayerId].name} → {room.players[c.toPlayerId].name}
                        </strong>
                        <span className="muted">{timeAgo(c.createdAt)}</span>
                      </div>
                      {c.originalSnippet && (
                        <div className="xs muted">
                          On “{c.originalSnippet}”:
                        </div>
                      )}
                      <div className="small">{c.suggestion}</div>
                      <div className="xs" style={{ color: 'var(--success)' }}>
                        {c.encouragement}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SPRINT DUEL */}
      {tab === 'sprint' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card stack-md">
            <div className="row-between">
              <span className={`pill ${isEn ? 'pill-ca' : 'pill-br'}`}>
                <Zap size={13} /> 5-Question Sprint ({me.targetLang})
              </span>
              {sprintActive && (
                <span className="pill mono">
                  <Timer size={12} /> {elapsedSec}s
                </span>
              )}
            </div>

            {!sprintActive && !sprintDone && (
              <div className="stack-md">
                <h2 style={{ margin: 0, fontSize: 20 }}>Quick Nuance &amp; Vocab Duel</h2>
                <p className="small muted" style={{ margin: 0 }}>
                  Answer 5 rapid-fire questions tailored to your target track ({isEn ? 'Canadian English A1→B2' : 'Brazilian Portuguese A1→B2'}). Your score and speed go onto the shared co-op board!
                </p>
                <div className="row-wrap">
                  <button className="btn btn-primary" onClick={() => startSprint(false)}>
                    <Zap size={15} /> Sprint do Dia ({todayKey})
                  </button>
                  <button className="btn" onClick={() => startSprint(true)}>
                    <Dices size={14} /> Rodada Aleatória
                  </button>
                </div>
              </div>
            )}

            {sprintActive && sprintQuestions[qIdx] && (
              <div className="stack-md">
                <div className="row-between xs muted">
                  <span>
                    Question {qIdx + 1} of {sprintQuestions.length}
                  </span>
                  <span className="pill">{sprintQuestions[qIdx].level}</span>
                </div>

                <div style={{ fontSize: 16.5, fontWeight: 600, lineHeight: 1.45 }}>
                  {sprintQuestions[qIdx].prompt}
                </div>
                <div className="xs muted">Hint: {sprintQuestions[qIdx].hint}</div>

                <div className="stack-sm">
                  {sprintQuestions[qIdx].options.map((opt, idx) => {
                    const isPicked = pickedOpt === idx;
                    const isRight = pickedOpt !== null && idx === sprintQuestions[qIdx].answerIndex;
                    const isWrong = pickedOpt !== null && isPicked && !isRight;
                    return (
                      <button
                        key={idx}
                        className="btn"
                        style={{
                          justifyContent: 'flex-start',
                          textAlign: 'left',
                          borderColor: isRight
                            ? 'var(--success)'
                            : isWrong
                              ? 'var(--danger)'
                              : undefined,
                          background: isRight
                            ? 'var(--success-soft)'
                            : isWrong
                              ? 'var(--danger-soft)'
                              : undefined,
                        }}
                        onClick={() => handleSprintPick(idx)}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {pickedOpt !== null && (
                  <div className="card-subtle stack-sm">
                    <div className="small">{sprintQuestions[qIdx].note}</div>
                    <div>
                      <button className="btn btn-primary btn-sm" onClick={handleSprintNext}>
                        {qIdx + 1 < sprintQuestions.length ? 'Next Question' : 'Finish Sprint'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {sprintDone && (
              <div className="stack-md">
                <span className="pill pill-success" style={{ width: 'fit-content' }}>
                  <Trophy size={13} /> Sprint Recorded (+{10 + score * 4} XP)
                </span>
                <div style={{ fontSize: 28, fontWeight: 700 }}>
                  {score} / {sprintQuestions.length}{' '}
                  <span className="small muted" style={{ fontWeight: 500 }}>
                    in {elapsedSec}s
                  </span>
                </div>
                <div className="row-wrap">
                  <button className="btn btn-primary" onClick={() => startSprint(true)}>
                    <Dices size={14} /> Play Random Bonus Round
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Shared Leaderboard */}
          <div className="card stack-md">
            <div className="row-between">
              <strong style={{ fontSize: 16 }}>Shared Sprint Board</strong>
              <span className="xs muted">Recent runs</span>
            </div>

            {room.sprintScores.length === 0 ? (
              <div className="card-subtle small muted">
                No sprint runs yet—play the first round to set the pace for {partner.name.split(' ')[0]}!
              </div>
            ) : (
              <div className="stack-sm">
                {room.sprintScores.slice(0, 8).map((s) => (
                  <div
                    key={s.id}
                    className="row-between small"
                    style={{ padding: '9px 0', borderBottom: '1px solid var(--border)' }}
                  >
                    <div className="row" style={{ gap: 8 }}>
                      <strong>{room.players[s.playerId].name}</strong>
                      <span className={`pill ${s.lang === 'en-CA' ? 'pill-ca' : 'pill-br'}`}>
                        {s.lang}
                      </span>
                    </div>
                    <div className="row" style={{ gap: 10 }}>
                      <span className="mono" style={{ fontWeight: 600 }}>
                        {s.score}/{s.total} · {s.seconds}s
                      </span>
                      <span className="xs muted">{timeAgo(s.createdAt)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SLANG & CULTURE SWAP */}
      {tab === 'slang' && (
        <div className="stack-md">
          <div className="row-between">
            <p className="small muted" style={{ margin: 0 }}>
              Living bridge between Canadian English, Scottish expressions, and Brazilian Portuguese.
            </p>
            <button
              className="btn btn-primary btn-sm"
              style={{ flexShrink: 0, whiteSpace: 'nowrap' }}
              onClick={() => setShowSlangForm((v) => !v)}
            >
              <Plus size={14} /> Add Slang Swap
            </button>
          </div>

          {showSlangForm && (
            <form className="card stack-md" onSubmit={handleAddSlang}>
              <div className="grid-3">
                <div>
                  <label className="label">English Expression</label>
                  <input
                    className="input"
                    required
                    value={sEnTerm}
                    onChange={(e) => setSEnTerm(e.target.value)}
                    placeholder="e.g. Beauty / Cracker"
                  />
                </div>
                <div>
                  <label className="label">Origin</label>
                  <select
                    className="select"
                    value={sOrigin}
                    onChange={(e) => setSOrigin(e.target.value as 'Canadian' | 'Scottish' | 'Both')}
                  >
                    <option value="Canadian">Canadian</option>
                    <option value="Scottish">Scottish</option>
                    <option value="Both">Both (CA &amp; SCO)</option>
                  </select>
                </div>
                <div>
                  <label className="label">Brazilian Portuguese Match</label>
                  <input
                    className="input"
                    required
                    value={sPtTerm}
                    onChange={(e) => setSPtTerm(e.target.value)}
                    placeholder="e.g. Show de bola!"
                  />
                </div>
              </div>
              <div className="grid-2">
                <div>
                  <label className="label">English Example</label>
                  <input
                    className="input"
                    value={sEnEx}
                    onChange={(e) => setSEnEx(e.target.value)}
                    placeholder="Short sentence in English"
                  />
                </div>
                <div>
                  <label className="label">Portuguese Example</label>
                  <input
                    className="input"
                    value={sPtEx}
                    onChange={(e) => setSPtEx(e.target.value)}
                    placeholder="Frase curta em português"
                  />
                </div>
              </div>
              <div>
                <label className="label">Shared Meaning / Vibe</label>
                <input
                  className="input"
                  value={sMeaning}
                  onChange={(e) => setSMeaning(e.target.value)}
                  placeholder="When do friends actually say this?"
                />
              </div>
              <div className="row">
                <button type="submit" className="btn btn-primary btn-sm">
                  Save to Shared Dictionary (+12 XP)
                </button>
                <button type="button" className="btn btn-sm" onClick={() => setShowSlangForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          )}

          <div className="grid-2">
            {allSwaps.map((sw) => (
              <div key={sw.id} className="card stack-sm">
                <div className="row-between">
                  <span className="pill pill-ca">{sw.enOrigin} EN</span>
                  <span className="pill pill-br">Brazilian PT</span>
                </div>

                <div className="grid-2" style={{ gap: 12, marginTop: 4 }}>
                  <div className="card-subtle stack-sm" style={{ gap: 4 }}>
                    <div className="row-between">
                      <strong style={{ fontSize: 15 }}>{sw.enTerm}</strong>
                      <button
                        className="btn btn-icon btn-ghost"
                        onClick={() => speakText(sw.enTerm, 'en-CA')}
                        title="Listen in English"
                      >
                        <Volume2 size={13} />
                      </button>
                    </div>
                    <span className="xs muted">{sw.enExample}</span>
                  </div>

                  <div className="card-subtle stack-sm" style={{ gap: 4 }}>
                    <div className="row-between">
                      <strong style={{ fontSize: 15 }}>{sw.ptTerm}</strong>
                      <button
                        className="btn btn-icon btn-ghost"
                        onClick={() => speakText(sw.ptTerm, 'pt-BR')}
                        title="Listen in Portuguese"
                      >
                        <Volume2 size={13} />
                      </button>
                    </div>
                    <span className="xs muted">{sw.ptExample}</span>
                  </div>
                </div>

                <div className="small muted" style={{ paddingTop: 4 }}>{sw.meaning}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
