import React, { useState } from 'react';
import { SkillRatings } from '../types';
import { ALL_SKILLS, getRankInfo, getSkillLabel, SkillKey } from '../utils/rating';

interface SkillRadarChartProps {
  myName: string;
  mySkills: SkillRatings;
  myColor: string;
  partnerName?: string;
  partnerSkills?: SkillRatings;
  partnerColor?: string;
  isPt: boolean;
}

/**
 * Interactive Glowing 5-Axis Pentagon Skill Radar Chart (Listening, Speaking, Reading, Vocab, Grammar)
 * with concentric CEFR rings (A2 -> C1), B2 Goal target web, interactive hover callout, and Partner overlay!
 */
export const SkillRadarChart: React.FC<SkillRadarChartProps> = ({
  myName,
  mySkills,
  myColor,
  partnerName,
  partnerSkills,
  partnerColor = '#f6bd41',
  isPt,
}) => {
  const [showPartner, setShowPartner] = useState(true);
  const [hovered, setHovered] = useState<SkillKey | null>(null);

  const cx = 150;
  const cy = 132;
  const maxR = 90;
  const minVal = 400;
  const maxVal = 2400;

  const angleFor = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / ALL_SKILLS.length;

  const pointFor = (i: number, rating: number) => {
    const norm = Math.max(0.08, Math.min(1, (rating - minVal) / (maxVal - minVal)));
    const r = norm * maxR;
    const a = angleFor(i);
    return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
  };

  const ringPoints = (rating: number) =>
    ALL_SKILLS.map((_, i) => {
      const p = pointFor(i, rating);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');

  const polyPoints = (skills: SkillRatings) =>
    ALL_SKILLS.map((sk, i) => {
      const p = pointFor(i, skills[sk]);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');

  const rings = [
    { val: 800, label: 'A2', color: '#67d4ff' },
    { val: 1200, label: 'B1', color: '#f6bd41' },
    { val: 1600, label: 'B2', color: '#34d399' },
    { val: 2000, label: 'C1', color: '#b794ff' },
    { val: 2400, label: '', color: 'var(--border-strong)' },
  ];

  const activeSk = hovered;
  const activeRank = activeSk ? getRankInfo(mySkills[activeSk]) : null;

  return (
    <div className="stack-sm" style={{ alignItems: 'center', width: '100%' }}>
      <div className="row-between" style={{ width: '100%', flexWrap: 'wrap', gap: 6 }}>
        <div>
          <strong style={{ fontSize: 15 }}>
            {isPt ? 'Radar das 5 Habilidades' : '5-Skill Mastery Radar'}
          </strong>
          <div className="xs muted" style={{ minHeight: 16 }}>
            {activeSk && activeRank ? (
              <span>
                <strong style={{ color: myColor }}>{getSkillLabel(activeSk, isPt)}</strong>:{' '}
                <span className="mono">{mySkills[activeSk]}</span> ({isPt ? activeRank.divisionLabelPt : activeRank.divisionLabelEn})
                {showPartner && partnerSkills && partnerName ? ` · ${partnerName}: ${partnerSkills[activeSk]}` : ''}
              </span>
            ) : isPt ? (
              'Toque nos pontos · anel tracejado = Meta B2'
            ) : (
              'Tap points to inspect · dashed ring = B2 Goal'
            )}
          </div>
        </div>
        {partnerSkills && partnerName && (
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            style={{ padding: '3px 9px', fontSize: 11.5 }}
            onClick={() => setShowPartner((v) => !v)}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: showPartner ? partnerColor : 'var(--border-strong)',
                display: 'inline-block',
              }}
            />
            {partnerName}
          </button>
        )}
      </div>

      <svg
        viewBox="0 -10 300 276"
        style={{ width: '100%', maxWidth: 315, height: 'auto', overflow: 'visible' }}
        role="img"
        aria-label="5-Skill Rating Radar"
      >
        <defs>
          <radialGradient id="radar-my-fill" cx="50%" cy="50%" r="58%">
            <stop offset="0%" stopColor={myColor} stopOpacity="0.54" />
            <stop offset="100%" stopColor={myColor} stopOpacity="0.14" />
          </radialGradient>
          <radialGradient id="radar-bg-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={myColor} stopOpacity="0.12" />
            <stop offset="100%" stopColor={myColor} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft ambient backdrop glow */}
        <circle cx={cx} cy={cy} r={maxR} fill="url(#radar-bg-glow)" />

        {/* Concentric CEFR pentagon rings */}
        {rings.map((ring) => (
          <g key={ring.val}>
            <polygon
              points={ringPoints(ring.val)}
              fill="none"
              stroke={ring.val === 1600 ? ring.color : 'var(--border-strong)'}
              strokeWidth={ring.val === 1600 ? 1.5 : 0.9}
              strokeDasharray={ring.val === 1600 ? '5 3' : undefined}
              opacity={ring.val === 1600 ? 0.8 : 0.42}
            />
            {ring.label && (
              <text
                x={cx + 12}
                y={cy - ((ring.val - minVal) / (maxVal - minVal)) * maxR + 5}
                fill={ring.color}
                fontSize="8.5"
                fontFamily="var(--font-mono)"
                fontWeight="800"
                opacity="0.88"
              >
                {ring.label}
              </text>
            )}
          </g>
        ))}

        {/* Axis spokes & crisp clickable labels */}
        {ALL_SKILLS.map((sk, i) => {
          const outer = pointFor(i, maxVal);
          const lbl = pointFor(i, maxVal + (i === 0 ? 740 : 480));
          const isHot = hovered === sk;
          return (
            <g
              key={sk}
              style={{ cursor: 'pointer' }}
              onClick={() => setHovered((cur) => (cur === sk ? null : sk))}
              onMouseEnter={() => setHovered(sk)}
              onMouseLeave={() => setHovered(null)}
            >
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke={isHot ? myColor : 'var(--border-strong)'}
                strokeWidth={isHot ? '1.6' : '1'}
                opacity={isHot ? 0.9 : 0.45}
              />
              <text
                x={lbl.x}
                y={lbl.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isHot ? myColor : 'var(--ink)'}
                fontSize="11.5"
                fontWeight={isHot ? '800' : '700'}
                fontFamily="var(--font-sans)"
              >
                {getSkillLabel(sk, isPt)}
              </text>
              <text
                x={lbl.x}
                y={lbl.y + 13.5}
                textAnchor="middle"
                dominantBaseline="middle"
                fill={isHot ? myColor : 'var(--ink-muted)'}
                fontSize="9.8"
                fontWeight="700"
                fontFamily="var(--font-mono)"
              >
                {mySkills[sk]}
              </text>
            </g>
          );
        })}

        {/* Partner dashed overlay polygon */}
        {showPartner && partnerSkills && (
          <polygon
            points={polyPoints(partnerSkills)}
            fill={partnerColor}
            fillOpacity="0.1"
            stroke={partnerColor}
            strokeWidth="1.7"
            strokeDasharray="4 4"
            strokeLinejoin="round"
            style={{ transition: 'all 0.5s ease' }}
          />
        )}

        {/* Active player glowing polygon */}
        <polygon
          points={polyPoints(mySkills)}
          fill="url(#radar-my-fill)"
          stroke={myColor}
          strokeWidth="2.6"
          strokeLinejoin="round"
          style={{
            filter: `drop-shadow(0 0 10px ${myColor}66)`,
            transition: 'all 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        />

        {/* Interactive skill nodes */}
        {ALL_SKILLS.map((sk, i) => {
          const p = pointFor(i, mySkills[sk]);
          const isHot = hovered === sk;
          return (
            <g key={sk}>
              {isHot && (
                <circle cx={p.x} cy={p.y} r="10" fill={myColor} opacity="0.24" />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={isHot ? 6.8 : 5.0}
                fill={myColor}
                stroke="#121622"
                strokeWidth="2"
                style={{ cursor: 'pointer', transition: 'r 0.16s ease' }}
                onClick={() => setHovered((cur) => (cur === sk ? null : sk))}
                onMouseEnter={() => setHovered(sk)}
                onMouseLeave={() => setHovered(null)}
              />
            </g>
          );
        })}
      </svg>

      <div className="row xs muted" style={{ gap: 14 }}>
        <span className="row" style={{ gap: 5 }}>
          <span style={{ width: 9, height: 9, borderRadius: 3, background: myColor, display: 'inline-block' }} />
          {myName}
        </span>
        {showPartner && partnerName && (
          <span className="row" style={{ gap: 5 }}>
            <span style={{ width: 10, height: 2, background: partnerColor, display: 'inline-block' }} />
            {partnerName}
          </span>
        )}
      </div>
    </div>
  );
};
