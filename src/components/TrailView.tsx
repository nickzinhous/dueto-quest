import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Crown,
  Flame,
  Headphones,
  History,
  Layers,
  Mic,
  PenTool,
  Play,
  Shield,
  Sparkles,
  Swords,
  Target,
  TrendingUp,
} from 'lucide-react';
import { CefrLevel, PlayerId, RoomState } from '../types';
import {
  ALL_SKILLS,
  assignRankedMatchmaking,
  getDefaultRating,
  getRankInfo,
  getSkillLabel,
  getSkillRatings,
  getWeakestSkill,
  RANK_TIERS,
  SkillKey,
} from '../utils/rating';
import { RankCrestSvg } from './RankCrestSvg';
import { SkillRadarChart } from './SkillRadarChart';
import { RatingAreaChart } from './RatingAreaChart';
import { RankedTrialConfig, RankedTrialModal } from './RankedTrialModal';
import { playSfx } from '../utils/gameFx';
import { UiLang } from '../utils/i18n';

interface TrailViewProps {
  room: RoomState;
  activePlayer: PlayerId;
  uiLang: UiLang;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
  onJumpToDeck: (deckName: string) => void;
  onJumpToStory: (storyId: string) => void;
  onJumpToListening: (episodeId?: string, subTab?: 'listening' | 'fluency') => void;
  onJumpToRandomAi: (level?: CefrLevel, scenarioId?: string) => void;
  onJumpToCoop: () => void;
  onOpenLevelTest: () => void;
}

const SKILL_ICON: Record<SkillKey, React.ReactNode> = {
  listening: <Headphones size={16} />,
  speaking: <Mic size={16} />,
  reading: <BookOpen size={16} />,
  vocab: <Layers size={16} />,
  grammar: <PenTool size={16} />,
};

const SKILL_ACCENT: Record<SkillKey, string> = {
  listening: '#67d4ff',
  speaking: '#f9705b',
  reading: '#34d399',
  vocab: '#f6bd41',
  grammar: '#b794ff',
};

/**
 * Global scale position (0..100%) aligned mathematically with the 5 Rank milestones:
 * Bronze (400) = 0% · Prata (800) = 25% · Ouro (1200) = 50% · Platina (1600) = 75% · Diamante (2000) = 100%
 */
function toGlobalScalePct(rating: number): number {
  const clamped = Math.max(400, Math.min(2000, rating));
  return Math.round(((clamped - 400) / (2000 - 400)) * 1000) / 10;
}

export const TrailView: React.FC<TrailViewProps> = ({
  room,
  activePlayer,
  uiLang,
  onAction,
  onOpenLevelTest,
}) => {
  const isPt = uiLang === 'pt';
  const me = room.players[activePlayer];
  const friends = useMemo(
    () => Object.values(room.players).filter((p) => p.id !== activePlayer),
    [room.players, activePlayer]
  );
  const [selectedFriendId, setSelectedFriendId] = useState<string>(() => friends[0]?.id || '');
  const partner = friends.find((f) => f.id === selectedFriendId) || friends[0] || null;

  const myRating = getDefaultRating(me);
  const myPeak = Math.max(myRating, me.peakRating || myRating);
  const myStreak = me.winStreak || 0;
  const myShield = me.promoShieldMatches || 0;
  const myRank = getRankInfo(myRating);
  const mySkills = getSkillRatings(me);
  const weakestSkill = getWeakestSkill(mySkills);
  const partnerRating = partner ? getDefaultRating(partner) : 0;
  const partnerRank = partner ? getRankInfo(partnerRating) : null;
  const partnerSkills = partner ? getSkillRatings(partner) : undefined;

  const [selectedSkill, setSelectedSkill] = useState<SkillKey | 'overall'>('overall');
  const [activeTrial, setActiveTrial] = useState<RankedTrialConfig | null>(null);

  const liveAssignment = useMemo(
    () => assignRankedMatchmaking(me, selectedSkill),
    [me, selectedSkill]
  );

  const history = me.ratingHistory || [];
  const winCount = history.filter((h) => h.passed).length;
  const winRate = history.length ? Math.round((winCount / history.length) * 100) : null;

  const nextRankTier = myRank.tier.nextLevel
    ? RANK_TIERS.find((t) => t.level === myRank.tier.nextLevel) || null
    : null;

  // Aligned global fill % — e.g. 1120 pts lands at 45% (just before Ouro 1200 at 50%!)
  const globalFillPct = toGlobalScalePct(myRating);
  const promoIsPrimary = Boolean(nextRankTier && myRank.promoUnlocked);

  const startAutoMatch = () => {
    playSfx('click');
    const assignment = assignRankedMatchmaking(me, selectedSkill);
    const skillLabel =
      selectedSkill === 'overall'
        ? isPt ? 'Todas as 5 habilidades' : 'All 5 Skills'
        : getSkillLabel(selectedSkill, isPt);
    setActiveTrial({
      label: isPt ? `Ranqueada · ${skillLabel}` : `Ranked · ${skillLabel}`,
      skill: selectedSkill,
      targetLevel: assignment.effectiveEloLevel,
      count: 6,
      isPromotion: false,
      matchmaking: assignment,
    });
  };

  const startWeakestSkillMatch = () => {
    playSfx('click');
    const assignment = assignRankedMatchmaking(me, weakestSkill);
    setActiveTrial({
      label: isPt
        ? `Foco · ${getSkillLabel(weakestSkill, true)}`
        : `Focus · ${getSkillLabel(weakestSkill, false)}`,
      skill: weakestSkill,
      targetLevel: assignment.effectiveEloLevel,
      count: 6,
      isPromotion: false,
      matchmaking: assignment,
    });
  };

  const startPromotionExam = () => {
    if (!nextRankTier) return;
    playSfx('click');
    setActiveTrial({
      label: isPt
        ? `Promoção → ${nextRankTier.tierNamePt} III (${nextRankTier.level})`
        : `Promotion → ${nextRankTier.tierNameEn} III (${nextRankTier.level})`,
      skill: 'overall',
      targetLevel: nextRankTier.level,
      count: 10,
      isPromotion: true,
    });
  };

  const sparkPoints = useMemo(() => {
    const raw = history.slice(0, 12).reverse().map((h) => h.newRating);
    if (raw.length < 2) return null;
    const min = Math.min(...raw) - 25;
    const max = Math.max(...raw) + 25;
    const w = 220;
    const h = 36;
    return raw
      .map((val, i) => {
        const x = (i / Math.max(1, raw.length - 1)) * w;
        const y = h - ((val - min) / Math.max(1, max - min)) * h;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  }, [history]);

  // --- REUSABLE PROMOTION & MATCH CARDS (ORDERED BY REAL PRIORITY!) ---
  const promotionCard = (
    <section
      className="card stack-md"
      style={{
        justifyContent: 'space-between',
        borderColor: promoIsPrimary ? 'rgba(246, 189, 65, 0.55)' : undefined,
        boxShadow: promoIsPrimary ? 'var(--shadow-glow-gold)' : undefined,
      }}
    >
      <div className="stack-md" style={{ gap: 14 }}>
        <div className="row-between" style={{ gap: 10 }}>
          <div className="row" style={{ gap: 12 }}>
            <RankCrestSvg level={nextRankTier?.level || 'C1'} division="III" size={48} />
            <div>
              <strong style={{ fontSize: 18, display: 'block', lineHeight: 1.2 }}>
                {nextRankTier
                  ? isPt
                    ? `Promoção → ${nextRankTier.tierNamePt} III`
                    : `Promotion → ${nextRankTier.tierNameEn} III`
                  : isPt
                    ? 'Série Diamante C1'
                    : 'C1 Diamond Series'}
              </strong>
              <span className="xs muted">
                {nextRankTier
                  ? isPt
                    ? `10 questões ${nextRankTier.level} · exige 8/10 (80%)`
                    : `10 ${nextRankTier.level} questions · needs 8/10 (80%)`
                  : '10 questões C1'}
              </span>
            </div>
          </div>
          {promoIsPrimary && (
            <span className="pill pill-success">
              <Sparkles size={12} /> {isPt ? 'Liberada' : 'Unlocked'}
            </span>
          )}
        </div>

        <div className="grid-2" style={{ gap: 10 }}>
          <div className="card-subtle stack-sm" style={{ padding: '11px 13px', gap: 3 }}>
            <span className="xs" style={{ fontWeight: 800, color: 'var(--success)' }}>
              {isPt ? '✓ Se passar (≥ 8/10)' : '✓ Pass (≥ 8/10)'}
            </span>
            <span className="xs muted" style={{ lineHeight: 1.45 }}>
              {nextRankTier
                ? isPt
                  ? `Sobe para ${nextRankTier.tierNamePt} III (${nextRankTier.minRating}+) e ganha Escudo de 2 partidas.`
                  : `Promotes to ${nextRankTier.tierNameEn} III (${nextRankTier.minRating}+) with a 2-match Shield.`
                : isPt
                  ? 'Consolida seu topo no Diamante C1.'
                  : 'Secures your peak in Diamond C1.'}
            </span>
          </div>
          <div className="card-subtle stack-sm" style={{ padding: '11px 13px', gap: 3 }}>
            <span className="xs" style={{ fontWeight: 800, color: 'var(--danger)' }}>
              {isPt ? '✕ Se falhar (< 8/10)' : '✕ Fail (< 8/10)'}
            </span>
            <span className="xs muted" style={{ lineHeight: 1.45 }}>
              {isPt
                ? `Desconta Rating nas habilidades erradas, mantém ${myRank.tier.tierNamePt} e libera nova tentativa.`
                : `Deducts Rating on missed skills, stays in ${myRank.tier.tierNameEn}, and lets you retry.`}
            </span>
          </div>
        </div>
      </div>

      <div>
        {nextRankTier ? (
          <button
            className={`btn ${promoIsPrimary ? 'btn-gold promo-beacon' : 'btn-primary'}`}
            style={{ width: '100%', padding: '13px 16px', fontSize: 15 }}
            onClick={startPromotionExam}
          >
            <Crown size={16} />{' '}
            {isPt
              ? `Iniciar Promoção para ${nextRankTier.tierNamePt} (${nextRankTier.level})`
              : `Start ${nextRankTier.tierNameEn} Promotion (${nextRankTier.level})`}
          </button>
        ) : (
          <button
            className="btn btn-gold"
            style={{ width: '100%', padding: '13px 16px', fontSize: 15 }}
            onClick={() =>
              setActiveTrial({
                label: isPt ? 'Desafio Diamante C1 (10q)' : 'C1 Diamond Trial (10q)',
                skill: 'overall',
                targetLevel: 'C1',
                count: 10,
                isPromotion: false,
              })
            }
          >
            <Sparkles size={16} /> {isPt ? 'Desafio Diamante C1 (10q)' : 'C1 Diamond Trial (10q)'}
          </button>
        )}
      </div>
    </section>
  );

  const regularMatchCard = (
    <section className="card stack-md" style={{ justifyContent: 'space-between' }}>
      <div className="stack-md" style={{ gap: 14 }}>
        <div className="row-between" style={{ gap: 10 }}>
          <div>
            <strong style={{ fontSize: 18, display: 'block', lineHeight: 1.2 }}>
              <Swords size={17} style={{ verticalAlign: '-2px', marginRight: 6, color: 'var(--voice)' }} />
              {isPt ? 'Partida Ranqueada' : 'Ranked Match'}
            </strong>
            <span className="xs muted">
              {isPt ? '6 questões · exige 5/6 (≥ 80%) · dificuldade automática' : '6 questions · needs 5/6 (≥ 80%) · auto difficulty'}
            </span>
          </div>
          <span className="pill pill-voice">
            {liveAssignment.primaryLevel === liveAssignment.stretchLevel
              ? liveAssignment.primaryLevel
              : `${liveAssignment.primaryLevel}/${liveAssignment.stretchLevel}`}
          </span>
        </div>

        <div className="stack-sm" style={{ gap: 8 }}>
          <span className="xs muted" style={{ fontWeight: 700 }}>
            {isPt ? 'Foco da partida' : 'Match focus'}
          </span>
          <div className="row-wrap" style={{ gap: 6 }}>
            {(['overall', ...ALL_SKILLS] as (SkillKey | 'overall')[]).map((sk) => (
              <button
                key={sk}
                className={`btn btn-sm ${selectedSkill === sk ? 'btn-primary' : ''}`}
                style={{ padding: '6px 11px', fontSize: 12.5 }}
                onClick={() => setSelectedSkill(sk)}
              >
                {sk === 'overall' ? (isPt ? 'Todas (5 hab.)' : 'All (5 skills)') : getSkillLabel(sk, isPt)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="stack-sm" style={{ gap: 8 }}>
        <button
          className={`btn ${promoIsPrimary ? 'btn-primary' : 'btn-gold'}`}
          style={{ width: '100%', padding: '13px 16px', fontSize: 15 }}
          onClick={startAutoMatch}
        >
          <Play size={16} />{' '}
          {isPt ? 'Jogar Partida Ranqueada' : 'Play Ranked Match'}
        </button>
        <button className="btn btn-sm btn-ghost" style={{ width: '100%' }} onClick={startWeakestSkillMatch}>
          <Target size={14} color="var(--coop)" />{' '}
          {isPt
            ? `Treinar ponto fraco: ${getSkillLabel(weakestSkill, true)} (${mySkills[weakestSkill]})`
            : `Drill weakest skill: ${getSkillLabel(weakestSkill, false)} (${mySkills[weakestSkill]})`}
        </button>
      </div>
    </section>
  );

  return (
    <div className="stack-lg">
      {/* =========================================================
          MOBILE-FIRST RANKED HERO + PRIMARY CTA + COMPACT PROMOTION
          (Visible only on mobile <= 900px; Desktop stays 100% intact!)
          ========================================================= */}
      <div className="mobile-only-stack stack-md">
        <section
          className="ranked-hero ranked-hero-mobile stack-md"
          style={{ '--tier-color': myRank.tier.color } as React.CSSProperties}
        >
          {/* Compact Top Identity Row: Crest + Rank + Rating */}
          <div className="ranked-mobile-top">
            <div className="crest-float">
              <RankCrestSvg level={myRank.tier.level} division={myRank.division} size={66} />
            </div>

            <div className="ranked-mobile-meta">
              <div className="row-wrap" style={{ gap: 6 }}>
                <span
                  className="pill ranked-mobile-tier-pill"
                  style={{
                    color: myRank.tier.color,
                    borderColor: myRank.tier.color,
                  }}
                >
                  {isPt ? myRank.divisionLabelPt : myRank.divisionLabelEn} · {myRank.tier.level}
                </span>
                {myStreak >= 2 && (
                  <span className="pill pill-coop">
                    <Flame size={14} /> {myStreak}V
                  </span>
                )}
                {myShield > 0 && (
                  <span className="pill pill-voice">
                    <Shield size={14} /> {myShield}
                  </span>
                )}
              </div>

              <div className="ranked-mobile-score-row">
                <h1 key={myRating} className="page-title rating-pop ranked-mobile-rating">
                  {myRating}{' '}
                  <span className="ranked-mobile-pts">pts</span>
                </h1>
                {nextRankTier ? (
                  <span className="ranked-mobile-next">
                    {isPt
                      ? `Faltam ${myRank.ptsToNext} p/ ${nextRankTier.tierNamePt}`
                      : `${myRank.ptsToNext} to ${nextRankTier.tierNameEn}`}
                  </span>
                ) : (
                  <span className="ranked-mobile-next">
                    {isPt ? 'Topo Diamante C1' : 'Peak Diamond C1'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Pixel-Aligned Global Progress Scale (400 -> 2000) */}
          <div className="rank-scale-wrap">
            <div
              className="rank-scale-track"
              role="progressbar"
              aria-valuenow={myRating}
              aria-valuemin={400}
              aria-valuemax={2000}
              aria-label={isPt ? 'Progresso global de patentes' : 'Global rank progression'}
            >
              {[25, 50, 75].map((pct) => (
                <span key={pct} className="rank-scale-tick" style={{ left: `${pct}%` }} />
              ))}
              <div
                className="rank-scale-fill"
                style={{
                  width: `${Math.max(2, globalFillPct)}%`,
                  background: `linear-gradient(90deg, #e08b5c, ${myRank.tier.color})`,
                }}
              >
                <span className="rank-scale-thumb" />
              </div>
            </div>

            <div className="rank-scale-labels rank-scale-labels-mobile">
              {RANK_TIERS.map((tier, i) => {
                const leftPct = toGlobalScalePct(tier.minRating);
                const isCurrent = tier.level === myRank.tier.level;
                const isReached = myRating >= tier.minRating;
                return (
                  <span
                    key={tier.level}
                    className={`rank-scale-label ${i === 0 ? 'first' : i === RANK_TIERS.length - 1 ? 'last' : ''} ${isCurrent ? 'is-current' : ''}`}
                    style={{
                      left: `${leftPct}%`,
                      color: isCurrent ? tier.color : isReached ? 'rgba(244,247,255,0.92)' : 'rgba(244,247,255,0.6)',
                    }}
                  >
                    <span className="rank-scale-lvl">{tier.level}</span>
                    <span className="rank-scale-num">{tier.minRating}</span>
                  </span>
                );
              })}
            </div>
          </div>

          {/* PRIMARY CTA FIRST — ALWAYS VISIBLE ABOVE THE FOLD! */}
          <div className="stack-sm" style={{ gap: 8 }}>
            <button
              type="button"
              className="btn btn-gold ranked-mobile-primary-cta"
              onClick={startAutoMatch}
            >
              <Swords size={18} />
              <span>{isPt ? 'Buscar Partida Ranqueada' : 'Find Ranked Match'}</span>
            </button>
            <div className="ranked-mobile-cta-meta">
              <span>
                {isPt
                  ? `6 questões · ${selectedSkill === 'overall' ? 'Todas (5 hab.)' : getSkillLabel(selectedSkill, true)} · ${liveAssignment.primaryLevel === liveAssignment.stretchLevel ? liveAssignment.primaryLevel : `${liveAssignment.primaryLevel}/${liveAssignment.stretchLevel}`}`
                  : `6 questions · ${selectedSkill === 'overall' ? 'All (5 skills)' : getSkillLabel(selectedSkill, false)}`}
              </span>
            </div>
          </div>
        </section>

        {/* SECONDARY COMPACT PROMOTION CARD BELOW PRIMARY CTA */}
        <section
          className={`card ranked-mobile-promo ${promoIsPrimary ? 'is-unlocked' : ''}`}
        >
          <div className="ranked-mobile-promo-head">
            <div className="row" style={{ gap: 10, minWidth: 0 }}>
              <RankCrestSvg level={nextRankTier?.level || 'C1'} division="III" size={38} />
              <div style={{ minWidth: 0 }}>
                <strong className="ranked-mobile-promo-title">
                  {nextRankTier
                    ? isPt
                      ? `Promoção → ${nextRankTier.tierNamePt}`
                      : `Promotion → ${nextRankTier.tierNameEn}`
                    : isPt
                      ? 'Desafio Diamante C1'
                      : 'C1 Diamond Trial'}
                </strong>
                <div className="ranked-mobile-promo-sub">
                  {nextRankTier
                    ? isPt
                      ? `10 questões ${nextRankTier.level} · exige 8/10 (80%)`
                      : `10 ${nextRankTier.level} questions · needs 8/10`
                    : '10 questões C1'}
                </div>
              </div>
            </div>
            {promoIsPrimary && (
              <span className="pill pill-success">
                <Sparkles size={13} /> {isPt ? 'Liberada' : 'Ready'}
              </span>
            )}
          </div>

          <div className="ranked-mobile-promo-rules">
            <span>
              <strong style={{ color: 'var(--success)' }}>✓</strong>{' '}
              {nextRankTier
                ? isPt
                  ? `Passar: sobe p/ ${nextRankTier.tierNamePt} III + Escudo 2p.`
                  : `Pass: promotes to ${nextRankTier.tierNameEn} III + 2-match Shield.`
                : isPt
                  ? 'Passar: consolida seu topo Diamante C1.'
                  : 'Pass: secures Diamond C1 peak.'}
            </span>
            <span>
              <strong style={{ color: 'var(--danger)' }}>✕</strong>{' '}
              {isPt
                ? `Falhar: desconta nas erradas e mantém ${myRank.tier.tierNamePt}.`
                : `Fail: deducts missed skills and keeps ${myRank.tier.tierNameEn}.`}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-primary ranked-mobile-promo-btn"
            onClick={
              nextRankTier
                ? startPromotionExam
                : () =>
                    setActiveTrial({
                      label: isPt ? 'Desafio Diamante C1 (10q)' : 'C1 Diamond Trial (10q)',
                      skill: 'overall',
                      targetLevel: 'C1',
                      count: 10,
                      isPromotion: false,
                    })
            }
          >
            <Crown size={16} />
            <span>
              {nextRankTier
                ? isPt
                  ? `Fazer Prova de Promoção (${nextRankTier.level})`
                  : `Start ${nextRankTier.tierNameEn} Promotion`
                : isPt
                  ? 'Iniciar Desafio C1'
                  : 'Start C1 Trial'}
            </span>
          </button>
        </section>

        {/* COMPACT FOCUS + QUICK ACTIONS CARD */}
        <section className="card stack-sm" style={{ gap: 12 }}>
          <div className="row-between">
            <strong style={{ fontSize: 16 }}>
              {isPt ? 'Foco da Partida' : 'Match Focus'}
            </strong>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={onOpenLevelTest}
            >
              <Award size={15} /> {isPt ? 'Exame A1–C1' : 'A1–C1 Exam'}
            </button>
          </div>
          <div className="row-wrap" style={{ gap: 8 }}>
            {(['overall', ...ALL_SKILLS] as (SkillKey | 'overall')[]).map((sk) => (
              <button
                key={sk}
                type="button"
                className={`btn btn-sm ${selectedSkill === sk ? 'btn-primary' : ''}`}
                onClick={() => {
                  playSfx('click');
                  setSelectedSkill(sk);
                }}
              >
                {sk === 'overall' ? (isPt ? 'Todas (5)' : 'All (5)') : getSkillLabel(sk, isPt)}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            style={{ width: '100%', justifyContent: 'flex-start' }}
            onClick={startWeakestSkillMatch}
          >
            <Target size={16} color="var(--coop)" />
            <span>
              {isPt
                ? `Treinar ponto fraco: ${getSkillLabel(weakestSkill, true)} (${mySkills[weakestSkill]})`
                : `Drill weakest: ${getSkillLabel(weakestSkill, false)} (${mySkills[weakestSkill]})`}
            </span>
          </button>
        </section>
      </div>

      {/* 1. COMPACT PREMIUM RANKED HERO — DESKTOP (100% PRESERVED!) */}
      <section
        className="ranked-hero stack-md desktop-only-flex"
        style={{ '--tier-color': myRank.tier.color } as React.CSSProperties}
      >
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 18 }}>
          {/* Crest + Rank + Rating + Clear Distance to Next Rank */}
          <div className="row" style={{ gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="crest-float">
              <RankCrestSvg level={myRank.tier.level} division={myRank.division} size={98} />
            </div>

            <div className="stack-sm" style={{ gap: 6 }}>
              <div className="row-wrap" style={{ gap: 7 }}>
                <span
                  className="pill"
                  style={{
                    background: 'rgba(10, 14, 28, 0.78)',
                    color: myRank.tier.color,
                    borderColor: myRank.tier.color,
                    fontWeight: 800,
                    fontSize: 13,
                  }}
                >
                  {isPt ? myRank.divisionLabelPt : myRank.divisionLabelEn} · {myRank.tier.level}
                </span>
                {myStreak >= 2 && (
                  <span className="pill pill-coop">
                    <Flame size={13} /> {myStreak}V
                  </span>
                )}
                {myShield > 0 && (
                  <span className="pill pill-voice">
                    <Shield size={13} /> {isPt ? `Escudo (${myShield})` : `Shield (${myShield})`}
                  </span>
                )}
                {me.verifiedBandLabel && (
                  <span className="pill pill-success">
                    <Check size={12} /> {me.verifiedBandLabel}
                  </span>
                )}
              </div>

              <div className="row-wrap" style={{ alignItems: 'baseline', gap: 12 }}>
                <h1
                  key={myRating}
                  className="page-title rating-pop"
                  style={{ margin: 0, color: '#ffffff', fontSize: 40, lineHeight: 1.05 }}
                >
                  {myRating}{' '}
                  <span style={{ fontSize: 15, fontWeight: 600, color: 'rgba(244,247,255,0.72)' }}>
                    pts
                  </span>
                </h1>
                {myPeak > myRating && (
                  <span className="xs" style={{ color: 'rgba(244,247,255,0.75)' }}>
                    {isPt ? `Recorde: ${myPeak}` : `Peak: ${myPeak}`}
                  </span>
                )}
              </div>

              <div className="small" style={{ color: '#e6ecff', fontWeight: 500 }}>
                {nextRankTier ? (
                  promoIsPrimary ? (
                    <>
                      <strong style={{ color: '#ffd866' }}>
                        {isPt ? 'Promoção liberada!' : 'Promotion unlocked!'}
                      </strong>{' '}
                      {isPt
                        ? `Faltam ${myRank.ptsToNext} pts para ${nextRankTier.tierNamePt} (${nextRankTier.level}).`
                        : `${myRank.ptsToNext} pts to ${nextRankTier.tierNameEn} (${nextRankTier.level}).`}
                    </>
                  ) : (
                    isPt
                      ? `Faltam ${myRank.ptsToNext} pts para ${nextRankTier.tierNamePt} III (${nextRankTier.level}).`
                      : `${myRank.ptsToNext} pts to ${nextRankTier.tierNameEn} III (${nextRankTier.level}).`
                  )
                ) : isPt ? (
                  'Patente máxima alcançada: Diamante C1!'
                ) : (
                  'Top tier reached: Diamond C1!'
                )}
              </div>
            </div>
          </div>

          {/* Primary Instant CTA right in the Hero + Subtle Secondary Exam Action */}
          <div className="stack-sm" style={{ alignItems: 'flex-end', gap: 8 }}>
            {promoIsPrimary && nextRankTier ? (
              <button
                className="btn btn-gold promo-beacon"
                style={{ padding: '12px 20px', fontSize: 15 }}
                onClick={startPromotionExam}
              >
                <Crown size={16} />{' '}
                {isPt ? `Fazer Promoção → ${nextRankTier.tierNamePt}` : `Take ${nextRankTier.tierNameEn} Promotion`}
              </button>
            ) : (
              <button
                className="btn btn-gold"
                style={{ padding: '12px 20px', fontSize: 15 }}
                onClick={startAutoMatch}
              >
                <Play size={16} /> {isPt ? 'Jogar Ranqueada' : 'Play Ranked'}
              </button>
            )}

            <div className="row-wrap" style={{ gap: 8, justifyContent: 'flex-end' }}>
              <button
                className="btn btn-sm"
                style={{
                  background: 'rgba(12, 16, 30, 0.72)',
                  color: '#eef2ff',
                  borderColor: 'rgba(255,255,255,0.2)',
                }}
                onClick={onOpenLevelTest}
              >
                <Award size={14} /> {isPt ? 'Exame A1–C1' : 'A1–C1 Exam'}
              </button>
              {partner && partnerRank && (
                <span
                  className="xs row"
                  style={{
                    gap: 6,
                    padding: '5px 10px',
                    borderRadius: 10,
                    background: 'rgba(12, 16, 30, 0.65)',
                    color: 'rgba(244,247,255,0.88)',
                  }}
                >
                  <RankCrestSvg level={partnerRank.tier.level} division={partnerRank.division} size={18} />
                  <span>
                    {partner.name} · <strong>{isPt ? partnerRank.divisionLabelPt : partnerRank.divisionLabelEn}</strong>
                  </span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* ALIGNED GLOBAL RANK SCALE (400 -> 2000): 1120 STOPS EXACTLY BEFORE OURO (1200)! */}
        <div className="rank-scale-wrap">
          <div
            className="rank-scale-track"
            role="progressbar"
            aria-valuenow={myRating}
            aria-valuemin={400}
            aria-valuemax={2000}
            aria-label={isPt ? 'Progresso global de patentes' : 'Global rank progression'}
          >
            {/* Milestone ticks at exact 25%, 50%, 75% */}
            {[25, 50, 75].map((pct) => (
              <span key={pct} className="rank-scale-tick" style={{ left: `${pct}%` }} />
            ))}
            <div
              className="rank-scale-fill"
              style={{
                width: `${Math.max(2, globalFillPct)}%`,
                background: `linear-gradient(90deg, #e08b5c, ${myRank.tier.color})`,
              }}
            >
              <span className="rank-scale-thumb" />
            </div>
          </div>

          <div className="rank-scale-labels">
            {RANK_TIERS.map((tier, i) => {
              const leftPct = toGlobalScalePct(tier.minRating);
              const isCurrent = tier.level === myRank.tier.level;
              const isReached = myRating >= tier.minRating;
              return (
                <span
                  key={tier.level}
                  className={`rank-scale-label ${i === 0 ? 'first' : i === RANK_TIERS.length - 1 ? 'last' : ''} ${isCurrent ? 'is-current' : ''}`}
                  style={{
                    left: `${leftPct}%`,
                    color: isCurrent ? tier.color : isReached ? 'rgba(244,247,255,0.9)' : 'rgba(244,247,255,0.55)',
                  }}
                >
                  <span className="desktop-only">
                    {isPt ? tier.tierNamePt : tier.tierNameEn} {tier.minRating}
                  </span>
                  <span className="mobile-only">{tier.level}</span>
                </span>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. 5 SKILLS WITH ICON + MINI PROGRESS BAR + WEAKEST HIGHLIGHT */}
      <section className="stack-sm" style={{ gap: 10 }}>
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 6 }}>
          <strong style={{ fontSize: 16 }}>
            {isPt ? 'Suas 5 Habilidades' : 'Your 5 Skills'}
          </strong>
          <span className="xs muted">
            {isPt ? 'Toque em uma habilidade para focar a próxima partida' : 'Tap any skill to focus your next match'}
          </span>
        </div>

        <div className="grid-5">
          {ALL_SKILLS.map((sk) => {
            const val = mySkills[sk];
            const rInfo = getRankInfo(val);
            const isWeak = sk === weakestSkill;
            const isPicked = selectedSkill === sk;
            const accent = SKILL_ACCENT[sk];

            return (
              <button
                key={sk}
                type="button"
                className={`skill-tile ${isWeak ? 'is-weakest' : ''} ${isPicked ? 'is-selected' : ''}`}
                onClick={() => {
                  playSfx('click');
                  setSelectedSkill(isPicked ? 'overall' : sk);
                }}
              >
                <div className="row-between skill-tile-head" style={{ width: '100%', gap: 6 }}>
                  <span
                    className="skill-icon-badge"
                    style={{ background: `${accent}20`, color: accent }}
                  >
                    {SKILL_ICON[sk]}
                  </span>
                  <div className="row" style={{ gap: 6 }}>
                    {isWeak && (
                      <span className="pill pill-coop skill-tile-tag">
                        {isPt ? 'Mais fraca' : 'Weakest'}
                      </span>
                    )}
                    {isPicked && (
                      <span className="pill pill-voice skill-tile-tag">
                        {isPt ? 'Foco' : 'Focus'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="skill-tile-body" style={{ width: '100%' }}>
                  <div className="small" style={{ fontWeight: 700 }}>
                    {getSkillLabel(sk, isPt)}
                  </div>
                  <div className="row-between xs muted" style={{ marginTop: 2 }}>
                    <span>{isPt ? rInfo.divisionLabelPt : rInfo.divisionLabelEn}</span>
                    <span className="mono" style={{ fontWeight: 800, color: rInfo.tier.color }}>
                      {val}
                    </span>
                  </div>
                </div>

                <div className="skill-mini-bar" aria-hidden="true">
                  <div
                    className="skill-mini-fill"
                    style={{
                      width: `${Math.max(8, rInfo.pctInTier)}%`,
                      background: isWeak ? 'var(--coop)' : accent,
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. ACTIONS — DESKTOP 2-COL (100% PRESERVED; mobile uses top Hero + Compact Promo!) */}
      <div className="grid-2 desktop-only-grid" style={{ alignItems: 'stretch' }}>
        {promoIsPrimary ? (
          <>
            {promotionCard}
            {regularMatchCard}
          </>
        ) : (
          <>
            {regularMatchCard}
            {promotionCard}
          </>
        )}
      </div>

      {/* 4. INTERACTIVE CHARTS: 5-SKILL PENTAGON RADAR + RATING PROGRESSION CURVE */}
      <div className="grid-2" style={{ alignItems: 'stretch' }}>
        <section className="card stack-sm" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {friends.length > 1 && (
            <div className="row-between xs muted" style={{ width: '100%' }}>
              <span>{isPt ? 'Comparar Radar:' : 'Compare Radar:'}</span>
              <div className="row-wrap" style={{ gap: 4 }}>
                {friends.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`btn btn-sm ${partner?.id === f.id ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ padding: '2px 8px', fontSize: 12 }}
                    onClick={() => setSelectedFriendId(f.id)}
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <SkillRadarChart
            myName={me.name}
            mySkills={mySkills}
            myColor={myRank.tier.color}
            partnerName={partner?.name}
            partnerSkills={partnerSkills}
            partnerColor={partnerRank?.tier.color}
            isPt={isPt}
          />
        </section>

        <section className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <RatingAreaChart
            currentRating={myRating}
            history={history}
            accentColor={myRank.tier.color}
            isPt={isPt}
          />
        </section>
      </div>

      {/* 5. RANKED MATCH HISTORY */}
      <section className="card stack-md">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div className="row" style={{ gap: 8 }}>
            <strong style={{ fontSize: 16 }}>
              <History size={16} style={{ verticalAlign: '-2px', marginRight: 6, color: 'var(--sky)' }} />
              {isPt ? 'Histórico Ranqueado' : 'Ranked History'}
            </strong>
            {winRate !== null && (
              <span className="pill pill-coop">
                <Flame size={12} /> {winCount}/{history.length} ({winRate}%)
              </span>
            )}
          </div>

          {sparkPoints && (
            <div className="row" style={{ gap: 8 }}>
              <TrendingUp size={14} color={myRank.tier.color} />
              <svg width="140" height="28" viewBox="0 0 220 36" style={{ overflow: 'visible' }}>
                <polyline
                  fill="none"
                  stroke={myRank.tier.color}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={sparkPoints}
                />
              </svg>
            </div>
          )}
        </div>

        {history.length === 0 ? (
          <div className="card-subtle small muted" style={{ textAlign: 'center', padding: '18px 14px' }}>
            {isPt
              ? 'Nenhuma partida ainda. O Modo Livre (Cards, Histórias, Boss e IA) nunca altera seu Rating.'
              : 'No matches yet. Free Mode (Cards, Stories, Boss & AI) never affects your Rating.'}
          </div>
        ) : (
          <div className="stack-sm">
            {history.slice(0, 10).map((h) => (
              <div
                key={h.id}
                className="card-subtle row-between"
                style={{
                  padding: '10px 14px',
                  borderLeft: `3px solid ${h.passed ? 'var(--success)' : 'var(--danger)'}`,
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                <div className="row-wrap" style={{ gap: 8 }}>
                  <span
                    className={`pill ${h.passed ? 'pill-success' : ''}`}
                    style={
                      !h.passed
                        ? { background: 'var(--danger-soft)', color: 'var(--danger)', borderColor: 'var(--danger)' }
                        : undefined
                    }
                  >
                    {h.passed
                      ? h.kind === 'promotion'
                        ? isPt ? 'PROMOVIDO' : 'PROMOTED'
                        : isPt ? 'APROVADO' : 'PASSED'
                      : isPt ? 'REPROVADO' : 'FAILED'}
                  </span>
                  <strong className="small">{h.label}</strong>
                  <span className="xs muted mono">{h.scoreText}</span>
                  {h.skillDeltas &&
                    (Object.entries(h.skillDeltas) as [SkillKey, number][]).map(([sk, d]) =>
                      d !== 0 ? (
                        <span
                          key={sk}
                          className="xs mono"
                          style={{
                            padding: '2px 7px',
                            borderRadius: 6,
                            background: d > 0 ? 'var(--success-soft)' : 'var(--danger-soft)',
                            color: d > 0 ? 'var(--success)' : 'var(--danger)',
                            fontWeight: 700,
                          }}
                        >
                          {getSkillLabel(sk, isPt).slice(0, 4)} {d > 0 ? `+${d}` : d}
                        </span>
                      ) : null
                    )}
                </div>

                <div className="row" style={{ gap: 10 }}>
                  <span
                    className="mono small"
                    style={{
                      fontWeight: 800,
                      color: h.delta > 0 ? 'var(--success)' : h.delta < 0 ? 'var(--danger)' : 'var(--coop)',
                    }}
                  >
                    {h.delta > 0 ? `+${h.delta}` : h.delta}
                  </span>
                  <span className="xs muted mono">→ {h.newRating}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {activeTrial && (
        <RankedTrialModal
          room={room}
          activePlayer={activePlayer}
          uiLang={uiLang}
          config={activeTrial}
          onAction={onAction}
          onClose={() => setActiveTrial(null)}
        />
      )}
    </div>
  );
};
