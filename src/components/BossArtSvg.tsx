import React, { useEffect, useState } from 'react';
import { BossDefinition } from '../data/bosses';

interface BossArtSvgProps {
  variant: BossDefinition['artVariant'];
  accent: string;
  size?: number;
  hitFlash?: boolean;
  hitSeq?: number;
  damageLabel?: string | null;
  isCritHit?: boolean;
  enraged?: boolean;
}

const BLOOD_PARTICLES = [
  { bx: '-58px', by: '-44px', s: 7, c: '#ef4444', d: 0 },
  { bx: '-42px', by: '-62px', s: 6, c: '#ff2e54', d: 20 },
  { bx: '-24px', by: '-52px', s: 5, c: '#dc2626', d: 10 },
  { bx: '14px', by: '-66px', s: 7, c: '#ef4444', d: 15 },
  { bx: '38px', by: '-54px', s: 6, c: '#ff3b5c', d: 5 },
  { bx: '62px', by: '-38px', s: 8, c: '#dc2626', d: 25 },
  { bx: '-68px', by: '-14px', s: 6, c: '#b91c1c', d: 10 },
  { bx: '70px', by: '-10px', s: 6, c: '#ef4444', d: 18 },
  { bx: '-52px', by: '18px', s: 7, c: '#dc2626', d: 30 },
  { bx: '54px', by: '20px', s: 7, c: '#ff2e54', d: 12 },
  { bx: '-32px', by: '26px', s: 5, c: '#991b1b', d: 22 },
  { bx: '28px', by: '28px', s: 5, c: '#ef4444', d: 8 },
  { bx: '-12px', by: '-70px', s: 6, c: '#ffd866', d: 0 },
  { bx: '46px', by: '-68px', s: 5, c: '#ffd866', d: 15 },
  { bx: '-60px', by: '-56px', s: 5, c: '#991b1b', d: 28 },
  { bx: '0px', by: '-48px', s: 8, c: '#ff2e54', d: 5 },
];

/**
 * 3D-Tilted HD-2D Pixel-Art Boss Portrait Stage!
 * Renders custom 32-bit pixel-art folklore sprites (/bosses/<variant>.jpg) with:
 * - Subtle 3D perspective float animation & elemental rim glow
 * - Violent 3D knockback recoil + crimson flash on hit
 * - Diagonal sword slash FX + 16-particle retro pixel blood burst
 * - Floating arcade damage numbers (-48.500 CRIT!)
 * - Clean custom SVG fallback if sprite fails to load
 */
export const BossArtSvg: React.FC<BossArtSvgProps> = ({
  variant,
  accent,
  size = 116,
  hitFlash = false,
  hitSeq = 0,
  damageLabel = null,
  isCritHit = false,
  enraged = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    setImgFailed(false);
  }, [variant]);

  useEffect(() => {
    if (hitSeq > 0) {
      setBurstKey(hitSeq);
    }
  }, [hitSeq]);

  const spriteSrc = `/bosses/${variant}.webp`;
  const frameRadius = size >= 90 ? 20 : size >= 54 ? 14 : 10;

  return (
    <div
      className="boss-stage-3d"
      style={{
        width: size,
        height: size,
      }}
    >
      {/* Ambient 3D Boss Aura Pedestal Glow */}
      <div
        style={{
          position: 'absolute',
          inset: -6,
          borderRadius: frameRadius + 6,
          background: enraged
            ? 'radial-gradient(circle, rgba(255, 59, 92, 0.5), transparent 70%)'
            : `radial-gradient(circle, ${accent}55, transparent 70%)`,
          filter: 'blur(8px)',
          pointerEvents: 'none',
        }}
      />

      {/* 3D Perspective Sprite Frame */}
      <div
        className={`boss-sprite-frame ${hitFlash ? 'is-hit' : ''}`}
        style={{
          width: size,
          height: size,
          borderRadius: frameRadius,
          borderColor: enraged ? '#ff3b5c' : `${accent}bb`,
          boxShadow: enraged
            ? '0 0 24px rgba(255, 59, 92, 0.55), 0 12px 28px rgba(0,0,0,0.55)'
            : `0 0 20px ${accent}44, 0 12px 28px rgba(0,0,0,0.55)`,
        }}
      >
        {!imgFailed ? (
          <img
            src={spriteSrc}
            alt={`Pixel Boss ${variant}`}
            className="boss-sprite-img"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <svg width={size} height={size} viewBox="0 0 120 120">
            <rect width="120" height="120" fill="#0e1324" />
            <circle cx="60" cy="60" r="38" fill={accent} opacity="0.28" />
            <text x="60" y="68" textAnchor="middle" fill="#fff" fontSize="22" fontWeight="900">
              BOSS
            </text>
          </svg>
        )}

        {/* Crisp retro pixel-art scanline sheen */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'repeating-linear-gradient(0deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px)',
            pointerEvents: 'none',
          }}
        />

        {hitFlash && <div className="boss-blood-tint" />}
      </div>

      {/* HIT FX: SLASH ARC + 16 PIXEL BLOOD PARTICLES + FLOATING DAMAGE POPUP! */}
      {burstKey > 0 && (
        <React.Fragment key={burstKey}>
          <div className="boss-slash-fx" />
          {BLOOD_PARTICLES.map((p, idx) => (
            <span
              key={idx}
              className="pixel-blood-drop"
              style={
                {
                  width: Math.max(4, Math.round((p.s * size) / 116)),
                  height: Math.max(4, Math.round((p.s * size) / 116)),
                  background: p.c,
                  animationDelay: `${p.d}ms`,
                  '--bx': p.bx,
                  '--by': p.by,
                } as React.CSSProperties
              }
            />
          ))}
          {damageLabel && (
            <div
              className="boss-dmg-float"
              style={{
                fontSize: isCritHit ? Math.max(15, Math.round(size * 0.165)) : Math.max(13, Math.round(size * 0.14)),
                color: isCritHit ? '#ffe066' : '#ff4d6d',
              }}
            >
              {damageLabel}
            </div>
          )}
        </React.Fragment>
      )}
    </div>
  );
};
