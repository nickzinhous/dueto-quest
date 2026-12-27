import React from 'react';
import { Award, CheckCircle2, Flame } from 'lucide-react';
import { PlayerId, RoomState } from '../types';
import { COOP_MILESTONES } from '../data/milestones';
import { computeCefrProgress, computeSharedStreak, computeStreak } from '../utils/progress';

interface ProgressViewProps {
  room: RoomState;
  activePlayer: PlayerId;
}

export const ProgressView: React.FC<ProgressViewProps> = ({ room, activePlayer }) => {
  const sharedStreak = computeSharedStreak(room);

  // Build last 14 days calendar
  const days14: { key: string; label: string; p1: boolean; p2: boolean }[] = [];
  const p1Set = new Set(room.players.p1.activeDays);
  const p2Set = new Set(room.players.p2.activeDays);
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    const label = d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' });
    days14.push({ key, label, p1: p1Set.has(key), p2: p2Set.has(key) });
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1 className="page-title">Journey to B2</h1>
          <p className="page-subtitle">
            Tracking both paths side by side — Canadian English (A1→B2) and Brazilian Portuguese (A1→B2).
          </p>
        </div>
        <span className="pill pill-coop">
          <Flame size={14} /> {sharedStreak} day shared streak
        </span>
      </div>

      {/* Individual CEFR Roadmaps */}
      <div className="grid-2">
        {(['p1', 'p2'] as PlayerId[]).map((pid) => {
          const player = room.players[pid];
          const prog = computeCefrProgress(player);
          const streak = computeStreak(player.activeDays);
          const isCa = player.targetLang === 'en-CA';

          return (
            <div key={pid} className="card stack-md">
              <div className="row-between">
                <div>
                  <div className="row" style={{ gap: 8 }}>
                    <strong style={{ fontSize: 17 }}>{player.name}</strong>
                    {pid === activePlayer && <span className="pill">You</span>}
                  </div>
                  <div className="xs muted">
                    {isCa ? 'Canadian English · A1 → B2' : 'Brazilian Portuguese · A1 → B2'} · {streak}d streak
                  </div>
                </div>
                <span className={`pill ${isCa ? 'pill-ca' : 'pill-br'}`}>
                  {prog.percentToB2}% to B2
                </span>
              </div>

              <div className="progress-track" style={{ height: 9 }}>
                <div
                  className={`progress-fill ${isCa ? 'ca' : 'br'}`}
                  style={{ width: `${Math.max(4, prog.percentToB2)}%` }}
                />
              </div>

              {/* 4 CEFR stages */}
              <div className="stack-sm">
                {prog.stages.map((st, idx) => (
                  <div
                    key={st.label}
                    className="row-between small"
                    style={{
                      padding: '8px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: st.reached ? 'var(--surface-subtle)' : 'transparent',
                    }}
                  >
                    <div className="row" style={{ gap: 8 }}>
                      <CheckCircle2
                        size={15}
                        color={st.reached ? (isCa ? 'var(--ca)' : 'var(--br)') : 'var(--ink-soft)'}
                      />
                      <span style={{ fontWeight: idx === prog.stageIndex ? 700 : 500 }}>
                        {st.label}
                      </span>
                    </div>
                    <span className="xs muted mono">{st.xpRequired} XP</span>
                  </div>
                ))}
              </div>

              {/* Stat pills */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: 8,
                  paddingTop: 8,
                  borderTop: '1px solid var(--border)',
                }}
              >
                {[
                  ['XP', player.xp],
                  ['Cards', player.stats.cardsReviewed],
                  ['Stories', player.stats.storiesCompleted],
                  ['Voice Notes', player.stats.voiceNotesSent],
                  ['Dailies', player.stats.challengesDone],
                  ['Tips Given', player.stats.correctionsGiven],
                ].map(([label, val]) => (
                  <div key={String(label)} className="card-subtle" style={{ padding: '10px 12px' }}>
                    <div className="xs muted">{label}</div>
                    <div style={{ fontSize: 18, fontWeight: 700 }}>{val}</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* 14-day Shared Consistency */}
      <section className="card stack-md">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div>
            <strong style={{ fontSize: 16 }}>Last 14 Days Consistency</strong>
            <div className="xs muted">
              Keep both halves lit to grow your Brazil ↔ Scotland duo streak.
            </div>
          </div>
          <div className="row-wrap xs muted">
            <span className="pill pill-ca">{room.players.p1.name.split(' ')[0]}</span>
            <span className="pill pill-br">{room.players.p2.name.split(' ')[0]}</span>
            <span className="pill pill-coop">Both ✓</span>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(58px, 1fr))',
            gap: 8,
          }}
        >
          {days14.map((d) => {
            const both = d.p1 && d.p2;
            const bg = both
              ? 'var(--coop-soft)'
              : d.p1
                ? 'var(--ca-soft)'
                : d.p2
                  ? 'var(--br-soft)'
                  : 'var(--surface-subtle)';
            const border = both
              ? 'var(--coop)'
              : d.p1
                ? 'var(--ca-border)'
                : d.p2
                  ? 'var(--br-border)'
                  : 'var(--border)';

            return (
              <div
                key={d.key}
                style={{
                  padding: '9px 6px',
                  borderRadius: 10,
                  background: bg,
                  border: `1px solid ${border}`,
                  textAlign: 'center',
                }}
              >
                <div className="xs" style={{ fontWeight: 600 }}>
                  {d.label.split(' ')[0]}
                </div>
                <div className="xs muted">{d.key.slice(8)}</div>
                <div className="xs" style={{ marginTop: 4, fontWeight: 700 }}>
                  {both ? 'Both' : d.p1 ? 'P1' : d.p2 ? 'P2' : '·'}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Co-op Milestones */}
      <section className="stack-md">
        <div className="row" style={{ gap: 8 }}>
          <Award size={18} />
          <h2 style={{ margin: 0, fontSize: 18 }}>Co-op Milestones</h2>
        </div>

        <div className="grid-3">
          {COOP_MILESTONES.map((m) => {
            const current = Math.min(m.target, m.getCurrent(room));
            const pct = Math.round((current / m.target) * 100);
            const done = current >= m.target;
            return (
              <div key={m.id} className="card stack-sm">
                <div className="row-between">
                  <span className="pill">{m.category}</span>
                  {done ? (
                    <span className="pill pill-success">Unlocked ✓</span>
                  ) : (
                    <span className="xs mono muted">
                      {current}/{m.target}
                    </span>
                  )}
                </div>
                <strong style={{ fontSize: 15, marginTop: 4 }}>{m.title}</strong>
                <p className="xs muted" style={{ margin: 0, flex: 1 }}>{m.description}</p>
                <div className="progress-track" style={{ marginTop: 6 }}>
                  <div className="progress-fill coop" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
