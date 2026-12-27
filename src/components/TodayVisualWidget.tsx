import React, { useMemo, useState } from 'react';
import { PlayerId, RoomState } from '../types';
import { PathCard } from '../lessons/MissionsView';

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

/** Today: the way to the goal on one side, the last seven days with a friend on the other. */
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

  const todayKey = isoDate(new Date());
  const todayMins =
    (me.dailyMinutes?.[todayKey] || 0) || (me.activeDays.includes(todayKey) ? 15 : 0);
  const goalMins = 45;
  const dailyPct = Math.min(100, Math.round((todayMins / goalMins) * 100));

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

  return (
    <div className="grid-2" style={{ alignItems: 'stretch' }}>
      <PathCard me={me} pt={isPt}>
        <div className="ms-day">
          <span><b>{todayMins}</b> / {goalMins} min {isPt ? 'hoje' : 'today'}</span>
          <i><u style={{ width: `${dailyPct}%` }} /></i>
        </div>
        <button type="button" className="pr-link" onClick={onOpenRanked}>{isPt ? 'Ver habilidades' : 'See skills'}</button>
      </PathCard>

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
