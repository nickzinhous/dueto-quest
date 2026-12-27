import React from 'react';
import { CefrLevel } from '../types';
import { DivisionRoman } from '../utils/rating';

interface RankCrestSvgProps {
  level: CefrLevel;
  division?: DivisionRoman;
  size?: number;
}

/**
 * Premium Metallic & Crystalline RPG Rank Shield Emblems:
 * - A1 Bronze: Forged bronze shield + explorer compass star
 * - A2 Prata: Brushed ice-silver heraldic shield + twin silver chevrons
 * - B1 Ouro: Radiant royal gold winged crest + solar gem
 * - B2 Platina: Luminous emerald-platinum winged astrolabe crest
 * - C1 Diamante: Faceted cosmic amethyst-diamond sovereign crown crest
 */
export const RankCrestSvg: React.FC<RankCrestSvgProps> = ({
  level,
  division,
  size = 64,
}) => {
  const palettes: Record<
    CefrLevel,
    { c1: string; c2: string; c3: string; rim: string; glow: string; core: string; gem: string }
  > = {
    A1: {
      c1: '#f5b085',
      c2: '#bf6838',
      c3: '#5e2b10',
      rim: '#ffe0c8',
      glow: 'rgba(224, 139, 92, 0.48)',
      core: '#fff4eb',
      gem: '#f97316',
    },
    A2: {
      c1: '#c4f1ff',
      c2: '#3fb0e8',
      c3: '#144370',
      rim: '#ecfbff',
      glow: 'rgba(103, 212, 255, 0.54)',
      core: '#f4fcff',
      gem: '#38bdf8',
    },
    B1: {
      c1: '#ffea8c',
      c2: '#f2a91d',
      c3: '#874802',
      rim: '#fff8d4',
      glow: 'rgba(246, 189, 65, 0.56)',
      core: '#fffdf0',
      gem: '#fbbf24',
    },
    B2: {
      c1: '#8afad0',
      c2: '#14b884',
      c3: '#074f3c',
      rim: '#ddfff2',
      glow: 'rgba(52, 211, 153, 0.58)',
      core: '#f0fff9',
      gem: '#10b981',
    },
    C1: {
      c1: '#e6d0ff',
      c2: '#8b5cf6',
      c3: '#35167a',
      rim: '#f7f0ff',
      glow: 'rgba(183, 148, 255, 0.65)',
      core: '#ffffff',
      gem: '#c084fc',
    },
  };

  const p = palettes[level];
  const uid = `${level}-${size}-${division || 'x'}`;
  const stars = division === 'I' ? 3 : division === 'II' ? 2 : division === 'III' ? 1 : 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 88 92"
      fill="none"
      style={{
        filter: `drop-shadow(0 8px 18px ${p.glow})`,
        flexShrink: 0,
      }}
      aria-label={`Patente ${level} ${division || ''}`}
    >
      <defs>
        <linearGradient id={`crest-grad-${uid}`} x1="14" y1="8" x2="74" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.c1} />
          <stop offset="48%" stopColor={p.c2} />
          <stop offset="100%" stopColor={p.c3} />
        </linearGradient>
        <linearGradient id={`crest-sheen-${uid}`} x1="18" y1="10" x2="64" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.52" />
          <stop offset="55%" stopColor="#ffffff" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`crest-halo-${uid}`} cx="50%" cy="46%" r="48%">
          <stop offset="0%" stopColor={p.c1} stopOpacity="0.34" />
          <stop offset="100%" stopColor={p.c1} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft heraldic halo behind crest */}
      <circle cx="44" cy="44" r="40" fill={`url(#crest-halo-${uid})`} />

      {/* Side metallic wings for A2+ (larger/layered for B1, B2, C1) */}
      {level !== 'A1' && (
        <g opacity={level === 'A2' ? 0.78 : 0.94}>
          <path d="M16 26 L4 18 L9 36 L19 40 Z" fill={p.c1} stroke={p.rim} strokeWidth="0.9" />
          <path d="M72 26 L84 18 L79 36 L69 40 Z" fill={p.c1} stroke={p.rim} strokeWidth="0.9" />
        </g>
      )}
      {(level === 'B1' || level === 'B2' || level === 'C1') && (
        <g opacity="0.88">
          <path d="M19 41 L7 42 L14 55 L23 54 Z" fill={p.c2} />
          <path d="M69 41 L81 42 L74 55 L65 54 Z" fill={p.c2} />
        </g>
      )}

      {/* Sovereign Crown for B2 / C1 */}
      {(level === 'B2' || level === 'C1') && (
        <path
          d="M31 16 L35 6 L44 13 L53 6 L57 16 Z"
          fill={p.rim}
          stroke={p.c2}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )}

      {/* Main forged heraldic shield */}
      <path
        d="M44 10 L71 21 V45 C71 62 58.5 73.5 44 81 C29.5 73.5 17 62 17 45 V21 Z"
        fill={`url(#crest-grad-${uid})`}
        stroke={p.rim}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Specular diagonal metallic reflection */}
      <path
        d="M44 12 L69 22 V36 L20 53 V22 Z"
        fill={`url(#crest-sheen-${uid})`}
      />

      {/* Inner beveled crest plate */}
      <path
        d="M44 17 L64 25.5 V44 C64 57 55 66 44 72.5 C33 66 24 57 24 44 V25.5 Z"
        fill="rgba(10, 14, 28, 0.36)"
        stroke={p.rim}
        strokeOpacity="0.52"
        strokeWidth="1.25"
      />

      {/* Center radiant compass star + crystalline core gem */}
      <path
        d="M44 25 L50 38.5 L62 44 L50 49.5 L44 63 L38 49.5 L26 44 L38 38.5 Z"
        fill={p.core}
        opacity="0.96"
      />
      <polygon
        points="44,37 50,44 44,51 38,44"
        fill={p.gem}
        stroke={p.rim}
        strokeWidth="1.2"
      />

      {/* Crisp Division Stars at bottom (III = 1, II = 2, I = 3) */}
      {stars > 0 && (
        <g>
          {Array.from({ length: stars }).map((_, i) => {
            const cx = 44 + (i - (stars - 1) / 2) * 12;
            return (
              <circle
                key={i}
                cx={cx}
                cy="86"
                r="3.4"
                fill={p.rim}
                stroke={p.c3}
                strokeWidth="1.3"
              />
            );
          })}
        </g>
      )}
    </svg>
  );
};
