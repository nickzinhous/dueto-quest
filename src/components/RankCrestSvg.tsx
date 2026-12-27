import React from 'react';
import { CefrLevel } from '../types';
import { DivisionRoman } from '../utils/rating';

interface RankCrestSvgProps {
  level: CefrLevel;
  division?: DivisionRoman;
  size?: number;
}

/**
 * Custom illustrated metallic/crystalline RPG Rank Shield Emblems:
 * - A1 Bronze: Warm forged bronze shield + explorer compass star
 * - A2 Silver: Ice-sky silver shield + twin wings
 * - B1 Gold: Radiant royal gold shield + crowned star
 * - B2 Platinum: Luminous emerald-platinum astrolabe crest (2027 Goal!)
 * - C1 Diamond: Faceted cosmic amethyst-diamond crown crest!
 */
export const RankCrestSvg: React.FC<RankCrestSvgProps> = ({
  level,
  division,
  size = 64,
}) => {
  const palettes: Record<
    CefrLevel,
    { c1: string; c2: string; c3: string; rim: string; glow: string; core: string }
  > = {
    A1: {
      c1: '#f0a374',
      c2: '#b86335',
      c3: '#693215',
      rim: '#ffd5b8',
      glow: 'rgba(224, 139, 92, 0.45)',
      core: '#fff1e6',
    },
    A2: {
      c1: '#9be7ff',
      c2: '#38a7e0',
      c3: '#184b7a',
      rim: '#e0f7ff',
      glow: 'rgba(103, 212, 255, 0.45)',
      core: '#f0fbff',
    },
    B1: {
      c1: '#ffe27a',
      c2: '#f2a91d',
      c3: '#8f4f04',
      rim: '#fff5c2',
      glow: 'rgba(246, 189, 65, 0.5)',
      core: '#fffbe6',
    },
    B2: {
      c1: '#72f5c5',
      c2: '#14b884',
      c3: '#095944',
      rim: '#d4ffee',
      glow: 'rgba(52, 211, 153, 0.52)',
      core: '#ecfff8',
    },
    C1: {
      c1: '#e0c7ff',
      c2: '#8b5cf6',
      c3: '#3b1c82',
      rim: '#f5ebff',
      glow: 'rgba(183, 148, 255, 0.6)',
      core: '#ffffff',
    },
  };

  const p = palettes[level];
  const gradId = `crest-grad-${level}-${size}`;
  const stars = division === 'I' ? 3 : division === 'II' ? 2 : division === 'III' ? 1 : 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 86"
      fill="none"
      style={{
        filter: `drop-shadow(0 6px 16px ${p.glow})`,
        flexShrink: 0,
      }}
      aria-label={`Rank ${level} ${division || ''}`}
    >
      <defs>
        <linearGradient id={gradId} x1="12" y1="6" x2="68" y2="76" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={p.c1} />
          <stop offset="52%" stopColor={p.c2} />
          <stop offset="100%" stopColor={p.c3} />
        </linearGradient>
      </defs>

      {/* Outer decorative wings for B1 / B2 / C1 */}
      {(level === 'B1' || level === 'B2' || level === 'C1') && (
        <g opacity="0.9">
          <path d="M12 24 L2 16 L7 34 L15 38 Z" fill={p.c1} />
          <path d="M68 24 L78 16 L73 34 L65 38 Z" fill={p.c1} />
        </g>
      )}
      {(level === 'B2' || level === 'C1') && (
        <g opacity="0.85">
          <path d="M15 39 L4 39 L11 52 L19 52 Z" fill={p.c2} />
          <path d="M65 39 L76 39 L69 52 L61 52 Z" fill={p.c2} />
        </g>
      )}

      {/* Crown top for C1 / B2 */}
      {level === 'C1' && (
        <path
          d="M27 14 L32 4 L40 11 L48 4 L53 14 Z"
          fill={p.rim}
          stroke={p.c2}
          strokeWidth="1.5"
        />
      )}

      {/* Main heraldic shield */}
      <path
        d="M40 9 L66 19 V43 C66 59 54 70 40 77 C26 70 14 59 14 43 V19 Z"
        fill={`url(#${gradId})`}
        stroke={p.rim}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {/* Inner beveled facet */}
      <path
        d="M40 15 L60 23 V42 C60 54.5 51 63.5 40 69.5 C29 63.5 20 54.5 20 42 V23 Z"
        fill="rgba(12, 16, 30, 0.34)"
        stroke={p.rim}
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />

      {/* Center radiant compass diamond */}
      <path
        d="M40 24 L45.5 36.5 L57 42 L45.5 47.5 L40 60 L34.5 47.5 L23 42 L34.5 36.5 Z"
        fill={p.core}
        opacity="0.96"
      />
      <circle cx="40" cy="42" r="4.2" fill={p.c2} />

      {/* Division pips at bottom (III = 1, II = 2, I = 3) */}
      {stars > 0 && (
        <g>
          {Array.from({ length: stars }).map((_, i) => {
            const cx = 40 + (i - (stars - 1) / 2) * 11;
            return (
              <circle
                key={i}
                cx={cx}
                cy="81"
                r="3.2"
                fill={p.rim}
                stroke={p.c3}
                strokeWidth="1.2"
              />
            );
          })}
        </g>
      )}
    </svg>
  );
};
