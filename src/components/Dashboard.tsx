import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  GraduationCap,
  Headphones,
  Layers,
  MessageSquareHeart,
  Mic,
  Send,
  Skull,
  Sparkles,
  Users,
  Volume2,
  X,
} from 'lucide-react';
import { CefrLevel, NavTab, PlayerId, RoomState } from '../types';
import { getTodayKey, isCardDue } from '../utils/srs';
import {
  computeCefrProgress,
  computeStreak,
  didPracticeToday,
  timeAgo,
} from '../utils/progress';
import { BUILTIN_STORIES } from '../data/stories';
import { createInitialBossRaidState, getBossMeta } from '../data/bosses';
import { getDailyBundle, getTimeGreeting } from '../utils/dailyRotation';
import {
  getDefaultRating,
  getRankInfo,
  getSkillLabel,
  getSkillRatings,
  getWeakestSkill,
} from '../utils/rating';
import { RankCrestSvg } from './RankCrestSvg';
import { TodayVisualWidget } from './TodayVisualWidget';
import { speakText } from '../utils/speech';
import { playSfx, triggerRewardFx } from '../utils/gameFx';
import { UI_TEXT, UiLang } from '../utils/i18n';

interface DashboardProps {
  room: RoomState;
  activePlayer: PlayerId;
  uiLang: UiLang;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
  onNavigate: (tab: NavTab) => void;
  onJumpToDeck: (deckName: string) => void;
  onJumpToStory: (storyId: string) => void;
  onJumpToVoice: (episodeId?: string, subTab?: 'listening' | 'fluency') => void;
  onJumpToAiScenario: (scenarioId?: string, level?: CefrLevel) => void;
  onOpenLevelTest: () => void;
  onOpenSettings: () => void;
}

/**
 * Clean, uncluttered `Hoje` Home Screen:
 * 1) Compact Hero with direct Ranqueada + Boss Raid + Teste buttons
 * 2) Visual Analytics Strip (Concentric Daily Goal Ring + 7-Day Rhythm Bar Chart)
 * 3) Compact 4-shortcut Free Mode row + ONE unified tabbed card (Amigos · Destaques · Dicas · Atividade)
 */
export const Dashboard: React.FC<DashboardProps> = ({
  room,
  activePlayer,
  uiLang,
  onAction,
  onNavigate,
  onJumpToStory,
  onJumpToVoice,
  onJumpToAiScenario,
  onOpenLevelTest,
}) => {
  const t = UI_TEXT[uiLang];
  const isPt = uiLang === 'pt';
  const me = room.players[activePlayer];
  const allPlayers = useMemo(
    () => Object.values(room.players).sort((a, b) => getDefaultRating(b) - getDefaultRating(a)),
    [room.players]
  );
  const friends = useMemo(
    () => allPlayers.filter((p) => p.id !== activePlayer),
    [allPlayers, activePlayer]
  );
  const isEn = me.targetLang === 'en-CA';

  const todayKey = getTodayKey();
  const daily = useMemo(
    () => getDailyBundle(me.targetLang, todayKey, me.completedListeningIds || []),
    [me.targetLang, todayKey, me.completedListeningIds]
  );
  const greeting = getTimeGreeting(uiLang);

  const myCards = room.cards[activePlayer] || [];
  const dueCount = myCards.filter((c) => isCardDue(c.srs)).length;

  const myRating = getDefaultRating(me);
  const myRank = getRankInfo(myRating);
  const weakestSkill = getWeakestSkill(getSkillRatings(me));

  const raid = room.bossRaid || createInitialBossRaidState();
  const bossMeta = getBossMeta(raid.bossIndex);
  const bossHpPct = Math.max(0, Math.min(100, Math.round((raid.hp / Math.max(1, raid.maxHp)) * 100)));

  const myTrackStories = [...room.customStories, ...BUILTIN_STORIES].filter(
    (s) => s.lang === me.targetLang
  );
  const nextStory =
    myTrackStories.find((s) => !me.completedStoryIds.includes(s.id)) || myTrackStories[0];

  const [bottomTab, setBottomTab] = useState<'duo' | 'picks' | 'tips' | 'activity'>('duo');
  const [openGrammarTip, setOpenGrammarTip] = useState(false);

  const [tipTarget, setTipTarget] = useState<string>('all');
  const [tipText, setTipText] = useState('');
  const [sendingTip, setSendingTip] = useState(false);

  const handleSendTip = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tipText.trim()) return;
    setSendingTip(true);
    await onAction('SEND_FRIEND_TIP', {
      fromId: activePlayer,
      toId: tipTarget,
      text: tipText.trim(),
    });
    setTipText('');
    setSendingTip(false);
    playSfx('correct');
    triggerRewardFx('+10 XP · Dica enviada! 💬', false, 'correct');
  };

  const friendTips = room.friendTips || [];

  return (
    <div className="stack-md">
      {/* 1. COMPACT COZY HERO */}
      <section
        className="card"
        style={{
          padding: '18px 22px',
          backgroundImage: `linear-gradient(100deg, rgba(17, 21, 34, 0.94) 0%, rgba(17, 21, 34, 0.84) 55%, rgba(17, 21, 34, 0.48) 100%), url('/cozy-hero.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center right',
          color: '#f5f2eb',
          borderColor: 'rgba(246, 189, 65, 0.3)',
        }}
      >
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 14 }}>
          <div className="row" style={{ gap: 14, alignItems: 'center' }}>
            <RankCrestSvg level={myRank.tier.level} division={myRank.division} size={54} />
            <div className="stack-sm" style={{ gap: 3 }}>
              <h1 className="page-title" style={{ color: '#fff', fontSize: 24 }}>
                {greeting}, {me.name}
              </h1>
              <div className="xs" style={{ color: 'rgba(245, 242, 235, 0.82)' }}>
                {isPt ? myRank.divisionLabelPt : myRank.divisionLabelEn} ·{' '}
                <strong>{myRating} pts</strong> ·{' '}
                {isPt ? `Foco: ${getSkillLabel(weakestSkill, true)}` : `Focus: ${getSkillLabel(weakestSkill, false)}`}
              </div>
            </div>
          </div>

          <div className="row-wrap dash-hero-actions" style={{ gap: 8 }}>
            <button className="btn btn-gold btn-sm dash-hero-btn" style={{ padding: '9px 14px' }} onClick={() => onNavigate('trail')}>
              <Compass size={16} /> {isPt ? 'Ranqueada' : 'Ranked'}
            </button>
            <button
              className="btn btn-sm dash-hero-btn"
              style={{
                background: 'rgba(17, 21, 34, 0.78)',
                color: bossMeta.def.accent,
                borderColor: `${bossMeta.def.accent}88`,
                padding: '9px 12px',
              }}
              onClick={() => onNavigate('boss')}
            >
              <Skull size={16} /> Boss #{bossMeta.bossNumber} · {bossHpPct}%
            </button>
            <button
              className="btn btn-sm dash-hero-btn"
              style={{ background: 'rgba(17, 21, 34, 0.74)', color: '#fff', borderColor: 'rgba(255,255,255,0.22)', padding: '9px 12px' }}
              onClick={onOpenLevelTest}
            >
              <Award size={16} /> {isPt ? 'Teste A1–C1' : 'Exam'}
            </button>
          </div>
        </div>
      </section>

      {/* 2. VISUAL CHARTS ROW (DAILY RING + 7-DAY RHYTHM BAR CHART) */}
      <TodayVisualWidget
        room={room}
        activePlayer={activePlayer}
        isPt={isPt}
        onOpenCalendar={() => onNavigate('calendar')}
        onOpenRanked={() => onNavigate('trail')}
      />

      {/* 3. COMPACT FREE MODE SHORTCUT STRIP */}
      <div className="grid-4" style={{ gap: 10 }}>
        <button
          type="button"
          className="card row-between dash-shortcut-card"
          style={{ padding: '12px 14px', textAlign: 'left', borderLeft: '3px solid var(--sky)' }}
          onClick={() => (nextStory ? onJumpToStory(nextStory.id) : onNavigate('stories'))}
        >
          <div className="row" style={{ gap: 10, minWidth: 0 }}>
            <BookOpen size={18} color="var(--sky)" style={{ flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div className="small" style={{ fontWeight: 700 }}>{isPt ? 'História' : 'Story'}</div>
              <div className="xs muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {nextStory ? nextStory.title : 'Stories'}
              </div>
            </div>
          </div>
          <ArrowRight size={16} color="var(--ink-soft)" className="mobile-only" style={{ flexShrink: 0 }} />
        </button>

        <button
          type="button"
          className="card row-between dash-shortcut-card"
          style={{ padding: '12px 14px', textAlign: 'left', borderLeft: `3px solid ${isEn ? 'var(--ca)' : 'var(--br)'}` }}
          onClick={() => onNavigate('flashcards')}
        >
          <div className="row" style={{ gap: 10, minWidth: 0 }}>
            <Layers size={18} color={isEn ? 'var(--ca)' : 'var(--br)'} style={{ flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div className="small" style={{ fontWeight: 700 }}>Flashcards</div>
              <div className="xs muted">{dueCount} {isPt ? 'hoje' : 'due'}</div>
            </div>
          </div>
          <ArrowRight size={16} color="var(--ink-soft)" className="mobile-only" style={{ flexShrink: 0 }} />
        </button>

        <button
          type="button"
          className="card row-between dash-shortcut-card"
          style={{ padding: '12px 14px', textAlign: 'left', borderLeft: '3px solid var(--voice)' }}
          onClick={() => onJumpToVoice(undefined, 'fluency')}
        >
          <div className="row" style={{ gap: 10, minWidth: 0 }}>
            <Mic size={18} color="var(--voice)" style={{ flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div className="small" style={{ fontWeight: 700 }}>{isPt ? 'Fala & Ditado' : 'Voice'}</div>
              <div className="xs muted">{isPt ? 'Treino livre' : 'Free drill'}</div>
            </div>
          </div>
          <ArrowRight size={16} color="var(--ink-soft)" className="mobile-only" style={{ flexShrink: 0 }} />
        </button>

        <button
          type="button"
          className="card row-between dash-shortcut-card"
          style={{ padding: '12px 14px', textAlign: 'left', borderLeft: '3px solid var(--coop)' }}
          onClick={() => onJumpToAiScenario(daily.dailyAiScenario.id, daily.dailyAiScenario.level)}
        >
          <div className="row" style={{ gap: 10, minWidth: 0 }}>
            <Sparkles size={18} color="var(--coop)" style={{ flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <div className="small" style={{ fontWeight: 700 }}>{isPt ? 'Chat IA' : 'AI Chat'}</div>
              <div className="xs muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {daily.dailyAiScenario.title}
              </div>
            </div>
          </div>
          <ArrowRight size={16} color="var(--ink-soft)" className="mobile-only" style={{ flexShrink: 0 }} />
        </button>
      </div>

      {/* 4. SINGLE CLEAN TABBED HUB (AMIGOS · DESTAQUES · DICAS · ATIVIDADE) */}
      <section className="card stack-md" style={{ padding: 18 }}>
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div className="tabs dash-hub-tabs">
            <button className={`tab-btn ${bottomTab === 'duo' ? 'active' : ''}`} onClick={() => setBottomTab('duo')}>
              <Users size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              {isPt ? `Amigos (${allPlayers.length})` : `Friends (${allPlayers.length})`}
            </button>
            <button className={`tab-btn ${bottomTab === 'picks' ? 'active' : ''}`} onClick={() => setBottomTab('picks')}>
              <Sparkles size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              {isPt ? 'Destaques' : 'Today’s Picks'}
            </button>
            <button className={`tab-btn ${bottomTab === 'tips' ? 'active' : ''}`} onClick={() => setBottomTab('tips')}>
              <MessageSquareHeart size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              {isPt ? `Dicas (${friendTips.length})` : `Tips (${friendTips.length})`}
            </button>
            <button className={`tab-btn ${bottomTab === 'activity' ? 'active' : ''}`} onClick={() => setBottomTab('activity')}>
              {t.activityTitle}
            </button>
          </div>
        </div>

        {/* FRIENDS COMPARISON */}
        {bottomTab === 'duo' && (
          <div className="grid-2" style={{ gap: 12 }}>
            {allPlayers.map((p) => {
              const prog = computeCefrProgress(p);
              const pRating = getDefaultRating(p);
              const pRank = getRankInfo(pRating);
              const streak = computeStreak(p.activeDays);
              const isCa = p.targetLang === 'en-CA';
              const checkedIn = didPracticeToday(p);

              return (
                <div key={p.id} className="card-subtle stack-sm" style={{ padding: '12px 14px', gap: 8 }}>
                  <div className="row-between">
                    <div className="row" style={{ gap: 8 }}>
                      <RankCrestSvg level={pRank.tier.level} division={pRank.division} size={28} />
                      <div>
                        <div className="row" style={{ gap: 6 }}>
                          <strong style={{ fontSize: 14.5 }}>
                            {p.name} {p.id === activePlayer ? (isPt ? '(você)' : '(you)') : ''}
                          </strong>
                          {checkedIn && (
                            <span className="pill pill-success" style={{ padding: '1px 7px', fontSize: 10.5 }}>
                              <CheckCircle2 size={10} /> {isPt ? 'Hoje' : 'Today'}
                            </span>
                          )}
                        </div>
                        <div className="xs muted">
                          {isPt ? pRank.divisionLabelPt : pRank.divisionLabelEn} · {p.bossPoints || 0} BP · {streak}d
                        </div>
                      </div>
                    </div>
                    <span className="mono small" style={{ fontWeight: 700, color: pRank.tier.color }}>
                      {pRating} pts
                    </span>
                  </div>
                  <div className="progress-track" style={{ height: 7 }}>
                    <div
                      className={`progress-fill ${isCa ? 'ca' : 'br'}`}
                      style={{ width: `${Math.max(4, prog.percentToB2)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* DAILY PICKS (SLANG + GRAMMAR + LISTENING/AI — ZERO CONTENT LOST!) */}
        {bottomTab === 'picks' && (
          <div className="grid-3" style={{ gap: 12 }}>
            <div className="card-subtle stack-sm" style={{ justifyContent: 'space-between' }}>
              <div className="stack-sm" style={{ gap: 5 }}>
                <div className="row-between">
                  <span className="pill pill-coop">{isPt ? 'Gíria do dia' : 'Daily slang'}</span>
                  <button
                    className="btn btn-icon btn-ghost"
                    onClick={() => speakText(isEn ? daily.dailySlang.enTerm : daily.dailySlang.ptTerm, me.targetLang)}
                    title="Listen"
                  >
                    <Volume2 size={14} />
                  </button>
                </div>
                <strong className="small">{daily.dailySlang.enTerm} ↔ {daily.dailySlang.ptTerm}</strong>
                <span className="xs muted">{daily.dailySlang.meaning}</span>
              </div>
            </div>

            <button
              type="button"
              className="card-subtle stack-sm"
              style={{ textAlign: 'left', justifyContent: 'space-between' }}
              onClick={() => setOpenGrammarTip(true)}
            >
              <div className="stack-sm" style={{ gap: 5 }}>
                <span className="pill pill-voice" style={{ width: 'fit-content' }}>
                  <GraduationCap size={12} /> {daily.dailyGrammar.level}
                </span>
                <strong className="small">{daily.dailyGrammar.title}</strong>
                <span className="xs muted">{daily.dailyGrammar.formula}</span>
              </div>
              <span className="xs" style={{ color: 'var(--sky)', fontWeight: 700 }}>
                {isPt ? 'Ver exemplos →' : 'See examples →'}
              </span>
            </button>

            <div className="card-subtle stack-sm" style={{ justifyContent: 'space-between' }}>
              <div className="stack-sm" style={{ gap: 5 }}>
                <span className={`pill ${isEn ? 'pill-ca' : 'pill-br'}`} style={{ width: 'fit-content' }}>
                  <Headphones size={12} /> {isPt ? 'Tema do dia' : 'Topic'}
                </span>
                <strong className="small">{daily.dailyListening.title}</strong>
              </div>
              <div className="row" style={{ gap: 6 }}>
                <button className="btn btn-sm btn-primary" onClick={() => onJumpToAiScenario(daily.dailyAiScenario.id, daily.dailyAiScenario.level)}>
                  Chat IA
                </button>
                <button className="btn btn-sm" onClick={() => onJumpToVoice(daily.dailyListening.id, 'listening')}>
                  Áudio <ArrowRight size={12} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FRIEND TIPS */}
        {bottomTab === 'tips' && (
          <div className="stack-sm">
            <form className="row-wrap dash-tip-form" style={{ gap: 8 }} onSubmit={handleSendTip}>
              <select
                className="select dash-tip-select"
                style={{ width: 'auto', minWidth: 140 }}
                value={tipTarget}
                onChange={(e) => setTipTarget(e.target.value)}
              >
                <option value="all">{isPt ? 'Todos os amigos' : 'All friends'}</option>
                {friends.map((f) => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
              <input
                className="input dash-tip-input"
                style={{ flex: 1, minWidth: 180 }}
                value={tipText}
                onChange={(e) => setTipText(e.target.value)}
                placeholder={isPt ? 'Mandar dica ou incentivo (+10 XP)...' : 'Share a study tip (+10 XP)...'}
              />
              <button type="submit" className="btn btn-primary btn-sm dash-tip-submit" disabled={sendingTip || !tipText.trim()}>
                <Send size={14} /> {isPt ? 'Enviar' : 'Send'}
              </button>
            </form>
            {friendTips.slice(0, 5).map((tip) => (
              <div key={tip.id} className="card-subtle row-between" style={{ padding: '8px 12px' }}>
                <span className="small">
                  <strong>{room.players[tip.fromId]?.name || 'Amigo'}:</strong> {tip.text}
                </span>
                <span className="xs muted">{timeAgo(tip.createdAt)}</span>
              </div>
            ))}
          </div>
        )}

        {/* ACTIVITY */}
        {bottomTab === 'activity' && (
          room.activity.length === 0 ? (
            <div className="small muted">{t.activityEmpty}</div>
          ) : (
            <div className="stack-sm">
              {room.activity.slice(0, 6).map((item) => (
                <div key={item.id} className="row-between small" style={{ padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                  <span>{item.summary}</span>
                  <span className="xs muted" style={{ flexShrink: 0 }}>{timeAgo(item.createdAt)}</span>
                </div>
              ))}
            </div>
          )
        )}
      </section>

      {/* QUICK DAILY GRAMMAR POPUP */}
      {openGrammarTip && (
        <div className="modal-backdrop" onClick={() => setOpenGrammarTip(false)}>
          <div className="modal-card quiz-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="row-between quiz-modal-header">
              <span className="pill pill-voice">
                <GraduationCap size={14} /> {daily.dailyGrammar.level} · {isPt ? 'Dica de Hoje' : 'Today’s Tip'}
              </span>
              <button className="btn btn-icon btn-ghost" aria-label="Close" onClick={() => setOpenGrammarTip(false)}>
                <X size={18} />
              </button>
            </div>
            <div className="quiz-modal-body">
              <h2 style={{ margin: 0, fontSize: 21 }}>{daily.dailyGrammar.title}</h2>
              <div className="card-subtle small">
                <strong>{daily.dailyGrammar.formula}</strong>
                <p className="xs muted" style={{ margin: '6px 0 0' }}>{daily.dailyGrammar.explanation}</p>
              </div>
              <div className="stack-sm">
                {daily.dailyGrammar.examples.map((ex, i) => (
                  <div key={i} className="card-subtle row-between" style={{ gap: 10 }}>
                    <div style={{ minWidth: 0 }}>
                      <div className="small" style={{ fontWeight: 600 }}>{ex.target}</div>
                      <div className="xs muted">{ex.translation}</div>
                    </div>
                    <button className="btn btn-icon btn-ghost" aria-label="Listen" onClick={() => speakText(ex.target, me.targetLang)}>
                      <Volume2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
