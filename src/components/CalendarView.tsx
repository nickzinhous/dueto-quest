import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  Flame,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import { PlayerId, PlayerProfile, RoomState } from '../types';
import { computeSharedStreak, computeStreak } from '../utils/progress';
import { daysUntilEndOf2027 } from '../data/curriculum';
import { UiLang } from '../utils/i18n';

interface CalendarViewProps {
  room: RoomState;
  activePlayer: PlayerId;
  uiLang: UiLang;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
}

interface DayCell {
  key: string;
  date: Date;
  byPlayer: Record<PlayerId, number>;
  activeCount: number;
  totalMin: number;
  isToday: boolean;
  isFuture: boolean;
}

function formatIso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function getHeatLevel(minutes: number): 0 | 1 | 2 | 3 | 4 {
  if (minutes <= 0) return 0;
  if (minutes < 15) return 1;
  if (minutes < 30) return 2;
  if (minutes < 50) return 3;
  return 4;
}

const HEAT_PALETTES = {
  all: [
    'var(--surface-subtle)',
    'rgba(246, 189, 65, 0.28)',
    'rgba(246, 189, 65, 0.56)',
    'rgba(45, 212, 160, 0.78)',
    'var(--br)',
  ],
  en: [
    'var(--surface-subtle)',
    'rgba(249, 115, 91, 0.26)',
    'rgba(249, 115, 91, 0.52)',
    'rgba(249, 115, 91, 0.78)',
    'var(--ca)',
  ],
  pt: [
    'var(--surface-subtle)',
    'rgba(45, 212, 160, 0.26)',
    'rgba(45, 212, 160, 0.52)',
    'rgba(45, 212, 160, 0.78)',
    'var(--br)',
  ],
};

export const CalendarView: React.FC<CalendarViewProps> = ({
  room,
  activePlayer,
  uiLang,
  onAction,
}) => {
  const isPt = uiLang === 'pt';
  const me = room.players[activePlayer];
  const allPlayers = useMemo(() => Object.values(room.players), [room.players]);
  const friends = useMemo(
    () => allPlayers.filter((p) => p.id !== activePlayer),
    [allPlayers, activePlayer]
  );

  const [graphMode, setGraphMode] = useState<'ALL' | PlayerId>('ALL');
  const [compareFriendId, setCompareFriendId] = useState<string>(() => friends[0]?.id || '');
  const compareFriend = friends.find((f) => f.id === compareFriendId) || friends[0] || null;

  const [selectedDayKey, setSelectedDayKey] = useState<string>(() => formatIso(new Date()));
  const [hoverBarIdx, setHoverBarIdx] = useState<number | null>(null);

  // 30-60 min Focus Study Timer
  const [targetMins, setTargetMins] = useState<number>(30);
  const [secondsLeft, setSecondsLeft] = useState<number>(30 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const timerRef = useRef<number | null>(null);

  // Quick manual log
  const [logMins, setLogMins] = useState(30);
  const [logNote, setLogNote] = useState('');
  const [loggedFeedback, setLoggedFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!timerRunning) return;
    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          onAction('LOG_STUDY_SESSION', {
            playerId: activePlayer,
            minutes: targetMins,
            note: `${targetMins}m focus session`,
          });
          setLoggedFeedback(
            isPt
              ? `Sessão de ${targetMins} min concluída e salva no calendário!`
              : `${targetMins}m focus session completed & logged!`
          );
          return targetMins * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [timerRunning, targetMins, activePlayer, onAction, isPt]);

  const pickPreset = (m: number) => {
    setTimerRunning(false);
    setTargetMins(m);
    setSecondsLeft(m * 60);
  };

  // Build 53-week GitHub-style calendar across ALL friends in the room
  const { weeks, monthLabels, allDaysMap } = useMemo(() => {
    const todayIso = formatIso(new Date());
    const daySets = new Map<PlayerId, Set<string>>();
    for (const p of allPlayers) {
      daySets.set(p.id, new Set(p.activeDays || []));
    }

    const start = new Date('2026-12-27T00:00:00');
    const end = new Date('2027-12-31T00:00:00');

    const gridWeeks: DayCell[][] = [];
    const labels: { weekIdx: number; label: string }[] = [];
    const map = new Map<string, DayCell>();

    let cur = new Date(start);
    let lastMonth = -1;

    while (cur <= end) {
      const week: DayCell[] = [];
      for (let dow = 0; dow < 7; dow++) {
        const key = formatIso(cur);
        const m = cur.getMonth();
        if (dow === 0 && m !== lastMonth && cur.getFullYear() === 2027) {
          labels.push({
            weekIdx: gridWeeks.length,
            label: cur.toLocaleDateString(isPt ? 'pt-BR' : 'en-CA', { month: 'short' }),
          });
          lastMonth = m;
        }
        const byPlayer: Record<PlayerId, number> = {};
        let activeCount = 0;
        let totalMin = 0;
        for (const p of allPlayers) {
          const mins = p.dailyMinutes?.[key] || (daySets.get(p.id)?.has(key) ? 15 : 0);
          byPlayer[p.id] = mins;
          if (mins > 0) {
            activeCount += 1;
            totalMin += mins;
          }
        }
        const cell: DayCell = {
          key,
          date: new Date(cur),
          byPlayer,
          activeCount,
          totalMin,
          isToday: key === todayIso,
          isFuture: key > todayIso,
        };
        week.push(cell);
        map.set(key, cell);
        cur.setDate(cur.getDate() + 1);
      }
      gridWeeks.push(week);
    }

    return { weeks: gridWeeks, monthLabels: labels, allDaysMap: map };
  }, [allPlayers, isPt]);

  const selectedCell = allDaysMap.get(selectedDayKey) || allDaysMap.get(formatIso(new Date()));

  const totalHoursFor = (player: PlayerProfile) => {
    const map = player.dailyMinutes || {};
    let mins = 0;
    const counted = new Set<string>();
    for (const [k, v] of Object.entries(map)) {
      mins += v;
      counted.add(k);
    }
    for (const d of player.activeDays || []) {
      if (!counted.has(d)) mins += 15;
    }
    return { mins, hours: (mins / 60).toFixed(1) };
  };

  const sharedStreak = computeSharedStreak(room);
  const daysLeft = daysUntilEndOf2027();
  const todayIso = formatIso(new Date());
  const myTodayMins =
    (me.dailyMinutes?.[todayIso] || 0) || (me.activeDays.includes(todayIso) ? 15 : 0);
  const todayGoalPct = Math.min(100, Math.round((myTodayMins / 45) * 100));

  const last14Bars = useMemo(() => {
    const arr: { key: string; label: string; mine: number; theirs: number; isToday: boolean }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = formatIso(d);
      const m1 = me.dailyMinutes?.[key] || (me.activeDays.includes(key) ? 15 : 0);
      const m2 = compareFriend
        ? compareFriend.dailyMinutes?.[key] || (compareFriend.activeDays.includes(key) ? 15 : 0)
        : 0;
      arr.push({
        key,
        label: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`,
        mine: m1,
        theirs: m2,
        isToday: i === 0,
      });
    }
    return arr;
  }, [me.activeDays, me.dailyMinutes, compareFriend]);

  const maxBarMin = Math.max(60, ...last14Bars.map((b) => Math.max(b.mine, b.theirs)));
  const activeBar = hoverBarIdx !== null ? last14Bars[hoverBarIdx] : last14Bars[last14Bars.length - 1];

  const palette =
    graphMode === 'ALL'
      ? HEAT_PALETTES.all
      : room.players[graphMode]?.targetLang === 'en-CA'
        ? HEAT_PALETTES.en
        : HEAT_PALETTES.pt;

  const handleLogManual = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAction('LOG_STUDY_SESSION', {
      playerId: activePlayer,
      minutes: logMins,
      note: logNote.trim() || (isPt ? 'Estudo extra / imersão' : 'Extra study / immersion'),
    });
    setLogNote('');
    setLoggedFeedback(
      isPt
        ? `+${logMins} min registrados no calendário de ${me.name}!`
        : `+${logMins} min logged on ${me.name}’s calendar!`
    );
    setTimeout(() => setLoggedFeedback(null), 3500);
  };

  const formatClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="stack-lg">
      <div className="page-header pa" style={{ '--pic': "url('/scenes/autumn.webp')" } as React.CSSProperties}>
        <div>
          <h1 className="page-title">{isPt ? 'Calendário 2027' : '2027 Study Calendar'}</h1>
          <p className="page-subtitle">
            {isPt
              ? `De 30 a 60 minutos por dia, até o C1 em dezembro de 2027. Faltam ${daysLeft} dias.`
              : `30 to 60 minutes a day, up to C1 in December 2027. ${daysLeft} days left.`}
          </p>
        </div>

        <span className="pill pill-coop">
          <Flame size={14} /> {sharedStreak} {isPt ? (sharedStreak === 1 ? 'dia juntos' : 'dias seguidos juntos') : sharedStreak === 1 ? 'day together' : 'days in a row together'}
        </span>
      </div>

      {/* Top Stats Strip */}
      <div className="grid-3">
        <div className="card stack-sm" style={{ gap: 6 }}>
          <span className="xs muted">{isPt ? `Meta diária de ${me.name} (45 min)` : `${me.name}’s Daily Goal (45m)`}</span>
          <div className="row-between">
            <strong style={{ fontSize: 22 }}>{myTodayMins} min</strong>
            <span className="pill pill-success">{todayGoalPct}%</span>
          </div>
          <div className="progress-track">
            <div
              className={`progress-fill ${me.targetLang === 'en-CA' ? 'ca' : 'br'}`}
              style={{ width: `${Math.max(4, todayGoalPct)}%` }}
            />
          </div>
        </div>

        {allPlayers.slice(0, 2).map((p) => {
          const totals = totalHoursFor(p);
          return (
            <div key={p.id} className="card stack-sm" style={{ gap: 4 }}>
              <span className="xs muted">{p.name} ({p.targetLang})</span>
              <strong style={{ fontSize: 22 }}>{totals.hours}h</strong>
              <span className="xs muted">
                {p.activeDays.length} {isPt ? (p.activeDays.length === 1 ? 'dia ativo' : 'dias ativos') : p.activeDays.length === 1 ? 'active day' : 'active days'}, {isPt ? 'sequência de' : 'streak of'} {computeStreak(p.activeDays)}
              </span>
            </div>
          );
        })}
      </div>

      {/* 14-DAY STUDY RHYTHM BAR CHART */}
      <section className="card stack-md">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 8 }}>
          <div>
            <strong style={{ fontSize: 16 }}>
              {isPt ? 'Gráfico de Ritmo · ' : 'Study Rhythm · '}
              <span className="desktop-only">{isPt ? 'Últimos 14 dias' : 'Last 14 days'}</span>
              <span className="mobile-only">{isPt ? 'Últimos 7 dias' : 'Last 7 days'}</span>
            </strong>
            <div className="xs muted">
              {activeBar.label}: <strong style={{ color: 'var(--ca)' }}>{me.name} {activeBar.mine}m</strong>
              {compareFriend ? (
                <>
                  {' '}· <strong style={{ color: 'var(--br)' }}>{compareFriend.name} {activeBar.theirs}m</strong>
                </>
              ) : null}
            </div>
          </div>
          <div className="row-wrap xs muted" style={{ gap: 10 }}>
            {friends.length > 1 && (
              <select
                className="select"
                style={{ width: 'auto', padding: '4px 9px', fontSize: 13 }}
                value={compareFriend?.id || ''}
                onChange={(e) => setCompareFriendId(e.target.value)}
              >
                {friends.map((f) => (
                  <option key={f.id} value={f.id}>vs {f.name}</option>
                ))}
              </select>
            )}
            <span className="row" style={{ gap: 5 }}>
              <span style={{ width: 9, height: 9, borderRadius: 3, background: 'var(--ca)', display: 'inline-block' }} />
              {me.name}
            </span>
            {compareFriend && (
              <span className="row" style={{ gap: 5 }}>
                <span style={{ width: 9, height: 9, borderRadius: 3, background: 'var(--br)', display: 'inline-block' }} />
                {compareFriend.name}
              </span>
            )}
            <span className="mono" style={{ color: 'var(--coop)' }}>--- 45m</span>
          </div>
        </div>

        <div style={{ position: 'relative', height: 136, paddingTop: 10 }}>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: `${Math.round((45 / maxBarMin) * 96) + 22}px`,
              borderTop: '1.5px dashed rgba(246, 189, 65, 0.55)',
              pointerEvents: 'none',
            }}
          />
          <div className="cal-rhythm-grid">
            {last14Bars.map((b, i) => {
              const isHot = hoverBarIdx === i || (hoverBarIdx === null && b.isToday);
              return (
                <button
                  key={b.key}
                  type="button"
                  onClick={() => setHoverBarIdx(i)}
                  onMouseEnter={() => setHoverBarIdx(i)}
                  onMouseLeave={() => setHoverBarIdx(null)}
                  className={`cal-rhythm-col ${i < 7 ? 'cal-rhythm-older' : ''}`}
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
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 96, width: '100%', justifyContent: 'center' }}>
                    <div
                      style={{
                        width: compareFriend ? '42%' : '60%',
                        maxWidth: 14,
                        height: `${Math.max(b.mine > 0 ? 8 : 3, Math.round((b.mine / maxBarMin) * 96))}px`,
                        borderRadius: '5px 5px 2px 2px',
                        background: b.mine > 0 ? 'linear-gradient(180deg, #ff927a, var(--ca))' : 'var(--border)',
                        boxShadow: b.mine > 0 && isHot ? '0 0 10px rgba(249, 115, 91, 0.55)' : undefined,
                        opacity: b.mine > 0 ? 1 : 0.4,
                        transition: 'all 0.4s ease',
                      }}
                    />
                    {compareFriend && (
                      <div
                        style={{
                          width: '42%',
                          maxWidth: 14,
                          height: `${Math.max(b.theirs > 0 ? 8 : 3, Math.round((b.theirs / maxBarMin) * 96))}px`,
                          borderRadius: '5px 5px 2px 2px',
                          background: b.theirs > 0 ? 'linear-gradient(180deg, #5ef0c1, var(--br))' : 'var(--border)',
                          boxShadow: b.theirs > 0 && isHot ? '0 0 10px rgba(45, 212, 160, 0.5)' : undefined,
                          opacity: b.theirs > 0 ? 1 : 0.4,
                          transition: 'all 0.4s ease',
                        }}
                      />
                    )}
                  </div>
                  <span
                    className="mono cal-rhythm-day"
                    style={{
                      color: isHot ? 'var(--coop)' : 'var(--ink-soft)',
                      fontWeight: isHot ? 800 : 500,
                    }}
                  >
                    {b.isToday ? (isPt ? 'Hoje' : 'Now') : b.label.slice(0, 2)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* GITHUB-STYLE 2027 CONTRIBUTION GRAPH */}
      <section className="card stack-md">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div className="row" style={{ gap: 8 }}>
            <CalendarIcon size={17} />
            <strong style={{ fontSize: 16 }}>
              {isPt ? 'Mapa de Consistência 2027 (estilo GitHub)' : '2027 Consistency Graph (GitHub style)'}
            </strong>
          </div>

          <div className="tabs">
            <button
              className={`tab-btn ${graphMode === 'ALL' ? 'active' : ''}`}
              onClick={() => setGraphMode('ALL')}
            >
              {isPt ? 'Todos' : 'All'}
            </button>
            {allPlayers.map((p) => (
              <button
                key={p.id}
                className={`tab-btn ${graphMode === p.id ? 'active' : ''}`}
                onClick={() => setGraphMode(p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div style={{ overflowX: 'auto', paddingBottom: 6 }}>
          <div style={{ minWidth: 740 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${weeks.length}, 13px)`,
                gap: 3,
                marginBottom: 5,
                marginLeft: 28,
                fontSize: 13,
                color: 'var(--ink-soft)',
              }}
            >
              {weeks.map((_, wIdx) => {
                const found = monthLabels.find((m) => m.weekIdx === wIdx);
                return <span key={wIdx}>{found ? found.label : ''}</span>;
              })}
            </div>

            <div style={{ display: 'flex', gap: 6 }}>
              <div
                style={{
                  display: 'grid',
                  gridTemplateRows: 'repeat(7, 13px)',
                  gap: 3,
                  fontSize: 13,
                  color: 'var(--ink-soft)',
                  width: 22,
                  alignItems: 'center',
                }}
              >
                <span></span>
                <span>{isPt ? 'Seg' : 'Mon'}</span>
                <span></span>
                <span>{isPt ? 'Qua' : 'Wed'}</span>
                <span></span>
                <span>{isPt ? 'Sex' : 'Fri'}</span>
                <span></span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: `repeat(${weeks.length}, 13px)`,
                  gap: 3,
                }}
              >
                {weeks.map((week, wIdx) => (
                  <div
                    key={wIdx}
                    style={{
                      display: 'grid',
                      gridTemplateRows: 'repeat(7, 13px)',
                      gap: 3,
                    }}
                  >
                    {week.map((cell) => {
                      const mins = graphMode === 'ALL' ? cell.totalMin : (cell.byPlayer[graphMode] || 0);
                      const lvl =
                        graphMode === 'ALL'
                          ? cell.activeCount >= 2
                            ? cell.totalMin >= 60
                              ? 4
                              : 3
                            : cell.totalMin > 0
                              ? 1
                              : 0
                          : getHeatLevel(mins);

                      const color = palette[lvl];
                      const isSel = selectedDayKey === cell.key;

                      return (
                        <button
                          key={cell.key}
                          type="button"
                          onClick={() => setSelectedDayKey(cell.key)}
                          title={`${cell.key} · ${allPlayers.map((p) => `${p.name}: ${cell.byPlayer[p.id] || 0}m`).join(' | ')}`}
                          style={{
                            width: 13,
                            height: 13,
                            padding: 0,
                            borderRadius: 3,
                            background: color,
                            border: isSel
                              ? '1.5px solid var(--ink)'
                              : cell.isToday
                                ? '1.5px solid var(--coop)'
                                : '1px solid var(--border)',
                            opacity: cell.isFuture ? 0.45 : 1,
                          }}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div
          className="row-between"
          style={{
            flexWrap: 'wrap',
            gap: 12,
            paddingTop: 10,
            borderTop: '1px solid var(--border)',
          }}
        >
          {selectedCell ? (
            <div className="row-wrap small">
              <strong className="mono">{selectedCell.key}</strong>
              {allPlayers.map((p) => (
                <span key={p.id} className={`pill ${p.targetLang === 'en-CA' ? 'pill-ca' : 'pill-br'}`}>
                  {p.name}: {selectedCell.byPlayer[p.id] || 0} min
                </span>
              ))}
              {selectedCell.activeCount >= 2 && (
                <span className="pill pill-success">
                  <CheckCircle2 size={12} /> {isPt ? 'Dia em equipe ✓' : 'Squad day ✓'}
                </span>
              )}
            </div>
          ) : null}

          <div className="row xs muted" style={{ gap: 5 }}>
            <span>{isPt ? 'Menos' : 'Less'}</span>
            {[0, 1, 2, 3, 4].map((lvl) => (
              <span
                key={lvl}
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: 2.5,
                  background: palette[lvl],
                  border: '1px solid var(--border)',
                  display: 'inline-block',
                }}
              />
            ))}
            <span>{isPt ? 'Mais (60m+)' : 'More (60m+)'}</span>
          </div>
        </div>
      </section>

      {/* 30-60 MIN FOCUS TIMER + LOG IMMERSION */}
      <div className="grid-2" style={{ alignItems: 'start' }}>
        <section className="card stack-md">
          <div className="row-between cal-timer-head" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div className="row" style={{ gap: 7 }}>
              <Clock size={16} style={{ flexShrink: 0 }} />
              <strong style={{ fontSize: 16 }}>
                {isPt ? 'Cronômetro de Sessão (30–60 min)' : 'Daily Focus Timer (30–60 min)'}
              </strong>
            </div>
            <div className="row cal-timer-presets" style={{ gap: 6 }}>
              {[30, 45, 60].map((m) => (
                <button
                  key={m}
                  className={`btn btn-sm ${targetMins === m ? 'btn-primary' : ''}`}
                  style={{ padding: '4px 9px', fontSize: 13 }}
                  onClick={() => pickPreset(m)}
                >
                  {m}m
                </button>
              ))}
            </div>
          </div>

          <div
            className="mono"
            style={{
              fontSize: 44,
              fontWeight: 700,
              letterSpacing: '-0.03em',
              textAlign: 'center',
              padding: '12px 0',
            }}
          >
            {formatClock(secondsLeft)}
          </div>

          <div className="row cal-timer-actions" style={{ justifyContent: 'center', gap: 10 }}>
            <button className="btn btn-primary" onClick={() => setTimerRunning((r) => !r)}>
              {timerRunning ? <Pause size={15} /> : <Play size={15} />}
              {timerRunning ? (isPt ? 'Pausar' : 'Pause') : isPt ? 'Iniciar Sessão' : 'Start Session'}
            </button>
            <button className="btn" onClick={() => pickPreset(targetMins)}>
              <RotateCcw size={14} /> {isPt ? 'Resetar' : 'Reset'}
            </button>
          </div>
        </section>

        <form className="card stack-md" onSubmit={handleLogManual}>
          <div className="row" style={{ gap: 7 }}>
            <Trophy size={16} style={{ flexShrink: 0 }} />
            <strong style={{ fontSize: 16 }}>
              {isPt ? 'Registrar Estudo / Imersão Extra' : 'Log External Study / Immersion'}
            </strong>
          </div>
          <p className="xs muted" style={{ margin: 0 }}>
            {isPt
              ? 'Viu série, ouviu podcast ou fez call em outro idioma? Registre aqui para pintar seu quadrado de hoje!'
              : 'Watched a show, listened to a podcast, or had a call with friends? Log it here to fill today’s square!'}
          </p>

          {loggedFeedback && <span className="pill pill-success">{loggedFeedback}</span>}

          <div className="row-wrap cal-log-presets" style={{ gap: 8 }}>
            {[15, 30, 45, 60].map((m) => (
              <button
                key={m}
                type="button"
                className={`btn btn-sm ${logMins === m ? 'btn-primary' : ''}`}
                onClick={() => setLogMins(m)}
              >
                {m} min
              </button>
            ))}
          </div>

          <input
            className="input"
            value={logNote}
            onChange={(e) => setLogNote(e.target.value)}
            placeholder={
              isPt
                ? 'Ex: Podcast canadense / Filme sem legenda / Call com amigos'
                : 'e.g. Brazilian podcast / Voice call with friends / Read book chapter'
            }
          />

          <div>
            <button type="submit" className="btn btn-primary cal-log-submit">
              <Plus size={15} /> {isPt ? `Salvar +${logMins} min hoje` : `Log +${logMins} min today`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
