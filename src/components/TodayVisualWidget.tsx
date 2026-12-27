import React, { useMemo, useState } from 'react';
import { PlayerId, RoomState } from '../types';
import { getDefaultRating, getRankInfo } from '../utils/rating';
import { computeCefrProgress } from '../utils/progress';

interface TodayVisualWidgetProps {
  room: RoomState;
  activePlayer: PlayerId;
  isPt: boolean;
  onOpenCalendar: () => void;
  onOpenRanked: () => void;
}

function isoDate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Cozy, balanced visual analytics strip crafted specifically for the `Hoje` screen:
 * - Left: Glowing Concentric Daily Goal Ring (45 min) + B2/C1/Pass-Rate mini gauge arcs
 * - Right: Animated 7-Day Study Rhythm Bar Chart (You vs Selected Friend) with 45m goal guide line
 */
export const TodayVisualWidget: React.FC<TodayVisualWidgetProps> = ({
  room,
  activePlayer,
  isPt,
  onOpenCalendar,
  onOpenRanked,
}) => {
  const me = room.players[activePlayer];
  const friends = useMemo(
    () => Object.values(room.players).filter((p) => p.id !== activePlayer),
    [room.players, activePlayer]
  );
  const [compareId, setCompareId] = useState<string>(() => friends[0]?.id || '');
  const friend = friends.find((f) => f.id === compareId) || friends[0] || null;

  const myRating = getDefaultRating(me);
  const myRank = getRankInfo(myRating);
  const prog = computeCefrProgress(me);

  const todayKey = isoDate(new Date());
  const todayMins =
    (me.dailyMinutes?.[todayKey] || 0) || (me.activeDays.includes(todayKey) ? 15 : 0);
  const goalMins = 45;
  const dailyPct = Math.min(100, Math.round((todayMins / goalMins) * 100));

  const history = me.ratingHistory || [];
  const passRate = history.length
    ? Math.round((history.filter((h) => h.passed).length / history.length) * 100)
    : 0;

  const [hoverDay, setHoverDay] = useState<number | null>(null);

  const days7 = useMemo(() => {
    const namesPt = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const namesEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const out: { key: string; day: string; mine: number; theirs: number; isToday: boolean }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = isoDate(d);
      const m1 = me.dailyMinutes?.[key] || (me.activeDays.includes(key) ? 15 : 0);
      const m2 = friend
        ? friend.dailyMinutes?.[key] || (friend.activeDays.includes(key) ? 15 : 0)
        : 0;
      out.push({
        key,
        day: (isPt ? namesPt : namesEn)[d.getDay()],
        mine: m1,
        theirs: m2,
        isToday: i === 0,
      });
    }
    return out;
  }, [me.activeDays, me.dailyMinutes, friend, isPt]);

  const maxMin = Math.max(60, ...days7.map((d) => Math.max(d.mine, d.theirs)));
  const activeDay = hoverDay !== null ? days7[hoverDay] : days7[days7.length - 1];

  const miniArc = (pct: number, color: string, label: string, sub: string) => {
    const r = 21;
    const circ = 2 * Math.PI * r;
    const dash = Math.round((Math.max(3, Math.min(100, pct)) / 100) * circ);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
        <svg width="54" height="54" viewBox="0 0 54 54">
          <circle cx="27" cy="27" r={r} fill="none" stroke="var(--border-strong)" strokeWidth="5" opacity="0.35" />
          <circle
            cx="27"
            cy="27"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={`${dash} ${Math.ceil(circ)}`}
            transform="rotate(-90 27 27)"
            style={{
              filter: `drop-shadow(0 0 5px ${color}66)`,
              transition: 'stroke-dasharray 0.75s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
          <text
            x="27"
            y="30"
            textAnchor="middle"
            fill="var(--ink)"
            fontSize="11.5"
            fontWeight="800"
            fontFamily="var(--font-mono)"
          >
            {pct}%
          </text>
        </svg>
        <div style={{ textAlign: 'center', lineHeight: 1.2 }}>
          <div className="xs" style={{ fontWeight: 700 }}>{label}</div>
          <div className="today-arc-sub">{sub}</div>
        </div>
      </div>
    );
  };

  const outerR = 40;
  const outerC = 2 * Math.PI * outerR;
  const outerDash = Math.round((dailyPct / 100) * outerC);
  const innerR = 30;
  const innerC = 2 * Math.PI * innerR;
  const innerDash = Math.round((myRank.pctInTier / 100) * innerC);

  return (
    <div className="grid-2" style={{ alignItems: 'stretch' }}>
      {/* LEFT CARD: CONCENTRIC DAILY GOAL + RANK GAUGES */}
      <div className="card stack-md" style={{ padding: 20, justifyContent: 'space-between' }}>
        <div className="row-between">
          <strong style={{ fontSize: 15 }}>
            {isPt ? 'Pulso de Hoje & Metas' : 'Today’s Pulse & Goals'}
          </strong>
          <button className="btn btn-sm btn-ghost" style={{ padding: '3px 8px', fontSize: 11.5 }} onClick={onOpenRanked}>
            {isPt ? 'Ver Radar →' : 'Open Radar →'}
          </button>
        </div>

        <div className="row" style={{ gap: 18, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {/* Concentric Ring: Outer = 45m Daily Study, Inner = Progress inside Current Rank */}
          <div className="row" style={{ gap: 14, alignItems: 'center' }}>
            <svg width="98" height="98" viewBox="0 0 98 98" style={{ flexShrink: 0 }}>
              <defs>
                <linearGradient id="today-ring-grad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#ffd866" />
                  <stop offset="100%" stopColor="#f9735b" />
                </linearGradient>
              </defs>
              <circle cx="49" cy="49" r={outerR} fill="none" stroke="var(--border-strong)" strokeWidth="7" opacity="0.32" />
              <circle
                cx="49"
                cy="49"
                r={outerR}
                fill="none"
                stroke="url(#today-ring-grad)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={`${Math.max(4, outerDash)} ${Math.ceil(outerC)}`}
                transform="rotate(-90 49 49)"
                style={{
                  filter: 'drop-shadow(0 0 8px rgba(246, 189, 65, 0.4))',
                  transition: 'stroke-dasharray 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
              <circle cx="49" cy="49" r={innerR} fill="none" stroke="var(--border-strong)" strokeWidth="5.5" opacity="0.28" />
              <circle
                cx="49"
                cy="49"
                r={innerR}
                fill="none"
                stroke={myRank.tier.color}
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeDasharray={`${Math.max(4, innerDash)} ${Math.ceil(innerC)}`}
                transform="rotate(-90 49 49)"
                style={{ transition: 'stroke-dasharray 0.8s cubic-bezier(0.22, 1, 0.36, 1)' }}
              />
              <text x="49" y="47" textAnchor="middle" fill="var(--ink)" fontSize="16" fontWeight="800" fontFamily="var(--font-mono)">
                {todayMins}m
              </text>
              <text x="49" y="60" textAnchor="middle" fill="var(--ink-soft)" fontSize="9.5" fontWeight="700">
                / {goalMins}m
              </text>
            </svg>

            <div className="stack-sm" style={{ gap: 5 }}>
              <div className="xs" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--coop)', display: 'inline-block' }} />
                <span>{isPt ? `Meta diária: ${dailyPct}%` : `Daily goal: ${dailyPct}%`}</span>
              </div>
              <div className="xs" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: myRank.tier.color, display: 'inline-block' }} />
                <span>{isPt ? myRank.divisionLabelPt : myRank.divisionLabelEn} ({myRank.pctInTier}%)</span>
              </div>
            </div>
          </div>

          {/* 3 Mini Goal Arcs */}
          <div className="row today-mini-arcs" style={{ gap: 14 }}>
            {miniArc(prog.percentToB2, '#34d399', 'Meta B2', '1600 pts')}
            {miniArc(prog.percentToC1, '#b794ff', 'Meta C1', '2000 pts')}
            {miniArc(
              history.length ? passRate : 0,
              '#f6bd41',
              isPt ? 'Ranq.' : 'Ranked',
              history.length ? `${history.length}p` : '0p'
            )}
          </div>
        </div>
      </div>

      {/* RIGHT CARD: 7-DAY ANIMATED RHYTHM BAR CHART (YOU VS FRIEND) */}
      <div className="card stack-md" style={{ padding: 20, justifyContent: 'space-between' }}>
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
          <div>
            <strong style={{ fontSize: 15 }}>
              {isPt ? 'Ritmo da Semana (7 dias)' : 'Weekly Study Rhythm (7d)'}
            </strong>
            <div className="xs muted">
              {activeDay.day}: <strong style={{ color: 'var(--ca)' }}>{me.name} {activeDay.mine}m</strong>
              {friend ? (
                <>
                  {' '}· <strong style={{ color: 'var(--br)' }}>{friend.name} {activeDay.theirs}m</strong>
                </>
              ) : null}
            </div>
          </div>
          <div className="row" style={{ gap: 6 }}>
            {friends.length > 1 && (
              <select
                className="select"
                style={{ padding: '3px 8px', fontSize: 11.5, width: 'auto' }}
                value={friend?.id || ''}
                onChange={(e) => setCompareId(e.target.value)}
                aria-label="Comparar amigo"
              >
                {friends.map((f) => (
                  <option key={f.id} value={f.id}>vs {f.name}</option>
                ))}
              </select>
            )}
            <button className="btn btn-sm btn-ghost" style={{ padding: '3px 8px', fontSize: 11.5 }} onClick={onOpenCalendar}>
              {isPt ? 'Calendário →' : 'Calendar →'}
            </button>
          </div>
        </div>

        <div style={{ position: 'relative', height: 110, paddingTop: 6 }}>
          {/* 45m daily goal dashed line */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: `${Math.round((45 / maxMin) * 76) + 22}px`,
              borderTop: '1.5px dashed rgba(246, 189, 65, 0.5)',
              pointerEvents: 'none',
            }}
          >
            <span
              className="mono"
              style={{
                position: 'absolute',
                right: 0,
                top: -13,
                fontSize: 9.5,
                color: 'var(--coop)',
                fontWeight: 700,
              }}
            >
              45m
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
              gap: 8,
              height: '100%',
              alignItems: 'end',
            }}
          >
            {days7.map((d, idx) => {
              const isHot = hoverDay === idx || (hoverDay === null && d.isToday);
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setHoverDay(idx)}
                  onMouseEnter={() => setHoverDay(idx)}
                  onMouseLeave={() => setHoverDay(null)}
                  className="today-bar-col"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 5,
                    height: '100%',
                    justifyContent: 'flex-end',
                    cursor: 'pointer',
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 76, width: '100%', justifyContent: 'center' }}>
                    <div
                      style={{
                        width: friend ? 11 : 18,
                        height: `${Math.max(d.mine > 0 ? 8 : 4, Math.round((d.mine / maxMin) * 76))}px`,
                        borderRadius: '6px 6px 2px 2px',
                        background: d.mine > 0 ? 'linear-gradient(180deg, #ff927a, var(--ca))' : 'var(--border)',
                        boxShadow: d.mine > 0 && isHot ? '0 0 10px rgba(249, 115, 91, 0.55)' : undefined,
                        opacity: d.mine > 0 ? 1 : 0.35,
                        transition: 'all 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    />
                    {friend && (
                      <div
                        style={{
                          width: 11,
                          height: `${Math.max(d.theirs > 0 ? 8 : 4, Math.round((d.theirs / maxMin) * 76))}px`,
                          borderRadius: '6px 6px 2px 2px',
                          background: d.theirs > 0 ? 'linear-gradient(180deg, #5ef0c1, var(--br))' : 'var(--border)',
                          boxShadow: d.theirs > 0 && isHot ? '0 0 10px rgba(45, 212, 160, 0.5)' : undefined,
                          opacity: d.theirs > 0 ? 1 : 0.35,
                          transition: 'all 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
                        }}
                      />
                    )}
                  </div>
                  <span
                    className="mono today-bar-day"
                    style={{
                      color: isHot ? 'var(--coop)' : 'var(--ink-soft)',
                      fontWeight: isHot ? 800 : 600,
                    }}
                  >
                    {d.isToday ? (isPt ? 'Hoje' : 'Now') : d.day}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
