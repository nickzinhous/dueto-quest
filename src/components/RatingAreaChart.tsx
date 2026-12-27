import React, { useState } from 'react';
import { RatingHistoryEntry } from '../types';

interface RatingAreaChartProps {
  currentRating: number;
  history: RatingHistoryEntry[];
  accentColor: string;
  isPt: boolean;
}

/**
 * Smooth Cubic-Bezier Gradient Area Chart showing live Rating progression match-by-match,
 * colored Rank Tier threshold guides, vertical hover crosshair, and Win/Loss balance bar!
 */
export const RatingAreaChart: React.FC<RatingAreaChartProps> = ({
  currentRating,
  history,
  accentColor,
  isPt,
}) => {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const chron = [...history].slice(0, 15).reverse();
  const points =
    chron.length > 0
      ? [
          {
            rating: Math.max(400, chron[0].newRating - chron[0].delta),
            label: isPt ? 'Início' : 'Start',
            passed: true,
            delta: 0,
            scoreText: '',
          },
          ...chron.map((h) => ({
            rating: h.newRating,
            label: h.label,
            passed: h.passed,
            delta: h.delta,
            scoreText: h.scoreText,
          })),
        ]
      : [
          { rating: currentRating, label: isPt ? 'Base da Temporada' : 'Season Start', passed: true, delta: 0, scoreText: '' },
          { rating: currentRating, label: isPt ? 'Rating Atual' : 'Current Rating', passed: true, delta: 0, scoreText: '' },
        ];

  const vals = points.map((p) => p.rating);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const minVal = Math.max(380, Math.floor((rawMin - 100) / 50) * 50);
  const maxVal = Math.min(2450, Math.ceil((rawMax + 120) / 50) * 50);

  const w = 380;
  const h = 166;
  const padL = 38;
  const padR = 16;
  const padT = 18;
  const padB = 22;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const xFor = (i: number) =>
    padL + (points.length <= 1 ? plotW / 2 : (i / (points.length - 1)) * plotW);
  const yFor = (val: number) =>
    padT + plotH - ((val - minVal) / Math.max(1, maxVal - minVal)) * plotH;

  // Build silky smooth cubic Bezier path
  const coords = points.map((p, i) => ({ x: xFor(i), y: yFor(p.rating) }));
  let linePath = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 1; i < coords.length; i++) {
    const prev = coords[i - 1];
    const curr = coords[i];
    const midX = ((prev.x + curr.x) / 2).toFixed(1);
    linePath += ` C ${midX} ${prev.y.toFixed(1)}, ${midX} ${curr.y.toFixed(1)}, ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
  }
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  const thresholds = [
    { val: 800, label: 'A2', color: '#67d4ff' },
    { val: 1200, label: 'B1', color: '#f6bd41' },
    { val: 1600, label: 'B2', color: '#34d399' },
    { val: 2000, label: 'C1', color: '#b794ff' },
  ].filter((t) => t.val >= minVal && t.val <= maxVal);

  const activeIndex = hoverIdx !== null ? hoverIdx : points.length - 1;
  const activePoint = points[activeIndex];
  const activeCoord = coords[activeIndex];

  const wins = history.filter((x) => x.passed).length;
  const losses = history.length - wins;
  const winPct = history.length ? Math.round((wins / history.length) * 100) : 0;

  return (
    <div className="stack-md" style={{ width: '100%', justifyContent: 'space-between', height: '100%' }}>
      <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
        <div>
          <strong style={{ fontSize: 15 }}>
            {isPt ? 'Curva de Evolução do Rating' : 'Rating Progression Curve'}
          </strong>
          <div className="xs muted" style={{ minHeight: 16 }}>
            {chron.length === 0
              ? isPt
                ? 'Sua curva sobe e ajusta automaticamente a cada partida ranqueada.'
                : 'Your live Elo curve updates after every ranked match.'
              : activePoint.label}
          </div>
        </div>
        <span
          className="pill mono"
          style={{
            color:
              activePoint.delta > 0
                ? 'var(--success)'
                : activePoint.delta < 0
                  ? 'var(--danger)'
                  : accentColor,
            borderColor: accentColor,
            fontSize: 13,
          }}
        >
          {activePoint.rating} pts
          {activePoint.delta !== 0
            ? ` (${activePoint.delta > 0 ? '+' : ''}${activePoint.delta})`
            : ''}
        </span>
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        style={{ width: '100%', height: 'auto', overflow: 'visible' }}
        role="img"
        aria-label="Rating progression chart"
      >
        <defs>
          <linearGradient id="rating-area-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.46" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Rank threshold dashed guide lines */}
        {thresholds.map((t) => {
          const y = yFor(t.val);
          return (
            <g key={t.val}>
              <line
                x1={padL}
                y1={y}
                x2={w - padR}
                y2={y}
                stroke={t.color}
                strokeWidth="1.2"
                strokeDasharray="5 4"
                opacity="0.65"
              />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                fill={t.color}
                fontSize="12.5"
                fontFamily="var(--font-mono)"
                fontWeight="800"
              >
                {t.label}
              </text>
            </g>
          );
        })}

        {/* Baseline */}
        <line
          x1={padL}
          y1={padT + plotH}
          x2={w - padR}
          y2={padT + plotH}
          stroke="var(--border-strong)"
          strokeWidth="1"
          opacity="0.45"
        />

        {/* Min/Max labels */}
        <text x={padL - 6} y={padT + 4} textAnchor="end" fill="var(--ink-soft)" fontSize="12.5" fontFamily="var(--font-mono)">
          {maxVal}
        </text>
        <text x={padL - 6} y={padT + plotH + 3} textAnchor="end" fill="var(--ink-soft)" fontSize="12.5" fontFamily="var(--font-mono)">
          {minVal}
        </text>

        {/* Vertical crosshair on hover */}
        {hoverIdx !== null && (
          <line
            x1={activeCoord.x}
            y1={padT}
            x2={activeCoord.x}
            y2={padT + plotH}
            stroke={accentColor}
            strokeWidth="1"
            strokeDasharray="3 3"
            opacity="0.6"
          />
        )}

        {/* Gradient Area + Smooth Glowing Spline */}
        <path d={areaPath} fill="url(#rating-area-grad)" />
        <path
          d={linePath}
          fill="none"
          stroke={accentColor}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: `drop-shadow(0 3px 8px ${accentColor}66)` }}
        />

        {/* Match Points */}
        {points.map((p, i) => {
          const c = coords[i];
          const dotColor = i === 0 ? accentColor : p.passed ? 'var(--success)' : 'var(--danger)';
          const isHot = hoverIdx === i || (hoverIdx === null && i === points.length - 1);
          return (
            <g
              key={i}
              style={{ cursor: 'pointer' }}
              onClick={() => setHoverIdx((cur) => (cur === i ? null : i))}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            >
              {isHot && <circle cx={c.x} cy={c.y} r="9.5" fill={dotColor} opacity="0.22" />}
              <circle
                cx={c.x}
                cy={c.y}
                r={isHot ? 5.6 : 3.8}
                fill={dotColor}
                stroke="#121622"
                strokeWidth="2"
                style={{ transition: 'r 0.15s ease' }}
              />
            </g>
          );
        })}
      </svg>

      {/* Win / Loss Ratio Bar */}
      <div className="stack-sm" style={{ gap: 5 }}>
        <div className="row-between xs" style={{ flexWrap: 'wrap', gap: 6 }}>
          <span style={{ color: 'var(--success)', fontWeight: 700, whiteSpace: 'nowrap' }}>
            {isPt ? `✓ ${wins} aprov.` : `✓ ${wins} pass`}
          </span>
          <span className="mono muted" style={{ whiteSpace: 'nowrap' }}>
            {history.length ? `${winPct}%` : isPt ? 'Pronto p/ 1ª' : 'Ready'}
          </span>
          <span style={{ color: 'var(--danger)', fontWeight: 700, whiteSpace: 'nowrap' }}>
            {isPt ? `✕ ${losses} reprov.` : `✕ ${losses} fail`}
          </span>
        </div>
        <div className="progress-track" style={{ height: 7, display: 'flex' }}>
          <div
            style={{
              width: `${history.length ? winPct : 50}%`,
              background: history.length ? 'var(--success)' : 'var(--border-strong)',
              transition: 'width 0.6s ease',
            }}
          />
          {losses > 0 && (
            <div
              style={{
                width: `${100 - winPct}%`,
                background: 'var(--danger)',
                transition: 'width 0.6s ease',
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
