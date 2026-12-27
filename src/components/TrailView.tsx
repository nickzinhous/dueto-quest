import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  Crown,
  Flame,
  Headphones,
  History,
  Play,
  Shield,
  Sparkles,
  Swords,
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
import { getRankedPoolStats } from '../data/rankedEngine';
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

  const poolStats = useMemo(() => getRankedPoolStats(), []);
  const myPoolCount = me.targetLang === 'en-CA' ? poolStats.enCaCount : poolStats.ptBrCount;

  // Player ONLY picks skill focus (or Mixed); Matchmaker ALWAYS decides difficulty automatically!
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

  const startAutoMatch = () => {
    playSfx('click');
    const assignment = assignRankedMatchmaking(me, selectedSkill);
    const skillLabel =
      selectedSkill === 'overall'
        ? isPt ? 'Mista (5 Habilidades)' : 'Mixed (5 Skills)'
        : getSkillLabel(selectedSkill, isPt);
    setActiveTrial({
      label: isPt
        ? `Ranqueada · ${skillLabel}`
        : `Ranked Match · ${skillLabel}`,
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
        ? `Foco Ranqueado · ${getSkillLabel(weakestSkill, true)}`
        : `Ranked Focus · ${getSkillLabel(weakestSkill, false)}`,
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
        ? `Prova de Promoção → ${nextRankTier.tierNamePt} III (${nextRankTier.level})`
        : `Promotion Exam → ${nextRankTier.tierNameEn} III (${nextRankTier.level})`,
      skill: 'overall',
      targetLevel: nextRankTier.level,
      count: 10,
      isPromotion: true,
    });
  };

  // Build clean Rating sparkline points from match history
  const sparkPoints = useMemo(() => {
    const raw = history
      .slice(0, 12)
      .reverse()
      .map((h) => h.newRating);
    if (raw.length < 2) return null;
    const min = Math.min(...raw) - 25;
    const max = Math.max(...raw) + 25;
    const w = 260;
    const h = 44;
    const pts = raw.map((val, i) => {
      const x = (i / Math.max(1, raw.length - 1)) * w;
      const y = h - ((val - min) / Math.max(1, max - min)) * h;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return pts.join(' ');
  }, [history]);

  return (
    <div className="stack-lg">
      {/* CINEMATIC ILLUSTRATED RANKED ARENA HERO */}
      <section
        className="card stack-md"
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderColor: myRank.tier.color,
          color: '#f7f9ff',
          padding: '26px 26px',
          backgroundImage: `linear-gradient(105deg, rgba(14, 18, 34, 0.94) 0%, rgba(16, 21, 40, 0.84) 54%, rgba(14, 18, 34, 0.68) 100%), url('/arena-banner.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 18 }}>
          <div className="row" style={{ gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
            <div className="crest-float">
              <RankCrestSvg level={myRank.tier.level} division={myRank.division} size={86} />
            </div>

            <div className="stack-sm" style={{ gap: 6 }}>
              <div className="row-wrap">
                <span
                  className="pill"
                  style={{
                    background: 'rgba(12, 16, 30, 0.72)',
                    color: myRank.tier.color,
                    borderColor: myRank.tier.color,
                    fontWeight: 800,
                  }}
                >
                  {isPt ? myRank.divisionLabelPt : myRank.divisionLabelEn} · {myRank.tier.level}
                </span>
                {me.verifiedBandLabel && (
                  <span className="pill pill-success">
                    <Check size={12} /> {isPt ? `Verificado ${me.verifiedBandLabel}` : `Verified ${me.verifiedBandLabel}`}
                  </span>
                )}
                {myStreak >= 2 && (
                  <span className="pill pill-coop">
                    <Flame size={12} /> {myStreak}V {isPt ? 'seguidas' : 'streak'}
                  </span>
                )}
                {myShield > 0 && (
                  <span className="pill pill-voice">
                    <Shield size={12} /> {isPt ? `Escudo (${myShield})` : `Shield (${myShield})`}
                  </span>
                )}
              </div>

              <div className="row-wrap" style={{ alignItems: 'baseline', gap: 14 }}>
                <h1 className="page-title" style={{ margin: 0, color: '#fff', fontSize: 38, textShadow: '0 2px 14px rgba(0,0,0,0.5)' }}>
                  {myRating} <span style={{ fontSize: 16, fontWeight: 600, opacity: 0.78 }}>Rating</span>
                </h1>
                <span className="xs" style={{ color: 'rgba(244,247,255,0.82)' }}>
                  {isPt ? `Recorde: ${myPeak}` : `Peak: ${myPeak}`} ·{' '}
                  {poolStats.totalChallenges.toLocaleString('pt-BR')}+ {isPt ? 'desafios' : 'challenges'}
                </span>
              </div>

              <div className="small" style={{ color: 'rgba(244,247,255,0.86)' }}>
                {nextRankTier
                  ? myRank.promoUnlocked
                    ? isPt
                      ? `Divisão I atingida — Prova de Promoção para ${nextRankTier.tierNamePt} (${nextRankTier.level}) liberada!`
                      : `Division I reached — ${nextRankTier.tierNameEn} (${nextRankTier.level}) Promotion Exam unlocked!`
                    : isPt
                      ? `Faltam ${myRank.ptsToNext} pts para ${nextRankTier.tierNamePt} III (${nextRankTier.level})`
                      : `${myRank.ptsToNext} pts to ${nextRankTier.tierNameEn} III (${nextRankTier.level})`
                  : isPt
                    ? 'Você alcançou o topo: Diamante C1!'
                    : 'You reached the pinnacle: Diamond C1!'}
              </div>
            </div>
          </div>

          <div className="stack-sm" style={{ alignItems: 'flex-end' }}>
            <button
              className="btn btn-sm"
              style={{
                background: 'rgba(14, 18, 34, 0.75)',
                color: '#fff',
                borderColor: 'rgba(255,255,255,0.28)',
                backdropFilter: 'blur(8px)',
              }}
              onClick={onOpenLevelTest}
            >
              <Award size={14} /> {isPt ? 'Exame Completo A1–C1 (20q)' : 'Full A1–C1 Exam (20q)'}
            </button>
            {partner && partnerRank && (
              <div
                className="row xs"
                style={{
                  gap: 7,
                  padding: '6px 10px',
                  borderRadius: 12,
                  background: 'rgba(14, 18, 34, 0.7)',
                  border: '1px solid rgba(255,255,255,0.14)',
                }}
              >
                <RankCrestSvg level={partnerRank.tier.level} division={partnerRank.division} size={22} />
                <span>
                  {partner.name}: <strong>{partnerRating}</strong> ({isPt ? partnerRank.divisionLabelPt : partnerRank.divisionLabelEn})
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="stack-sm" style={{ gap: 6 }}>
          <div className="progress-track" style={{ height: 8, background: 'rgba(0,0,0,0.45)' }}>
            <div
              className="progress-fill"
              style={{ width: `${Math.max(4, myRank.pctInTier)}%`, background: myRank.tier.color }}
            />
          </div>
          <div className="row-between xs" style={{ opacity: 0.85, flexWrap: 'wrap', gap: 6 }}>
            {RANK_TIERS.map((tier) => {
              const current = tier.level === myRank.tier.level;
              return (
                <span
                  key={tier.level}
                  className="mono"
                  style={{
                    color: current ? tier.color : 'rgba(244,247,255,0.62)',
                    fontWeight: current ? 800 : 600,
                    fontSize: 11,
                  }}
                >
                  {isPt ? tier.tierNamePt : tier.tierNameEn} {tier.level} ({tier.minRating})
                </span>
              );
            })}
          </div>
        </div>

        {/* 5 LIVE SKILL RATINGS — CLICK ANY SKILL TO FOCUS THAT QUEUE! */}
        <div className="grid-5">
          {ALL_SKILLS.map((sk) => {
            const val = mySkills[sk];
            const rInfo = getRankInfo(val);
            const isWeak = sk === weakestSkill;
            const isPicked = selectedSkill === sk;
            return (
              <button
                key={sk}
                type="button"
                onClick={() => {
                  playSfx('click');
                  setSelectedSkill(isPicked ? 'overall' : sk);
                }}
                style={{
                  textAlign: 'left',
                  padding: '10px 10px',
                  borderRadius: 14,
                  background: isPicked
                    ? 'rgba(155, 123, 255, 0.24)'
                    : isWeak
                      ? 'rgba(246, 189, 65, 0.16)'
                      : 'rgba(14, 18, 34, 0.68)',
                  backdropFilter: 'blur(8px)',
                  border: isPicked
                    ? '1.5px solid var(--voice)'
                    : isWeak
                      ? '1.5px solid var(--coop)'
                      : '1px solid rgba(255,255,255,0.14)',
                  minWidth: 0,
                  cursor: 'pointer',
                  transition: 'transform 0.15s ease, border-color 0.15s ease',
                }}
                title={isPt ? 'Clique para focar a fila nesta habilidade' : 'Click to focus Ranked queue on this skill'}
              >
                <div className="row-between" style={{ gap: 4, fontSize: 11.5 }}>
                  <span style={{ fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{getSkillLabel(sk, isPt)}</span>
                  <span className="mono" style={{ color: rInfo.tier.color, fontWeight: 700, flexShrink: 0 }}>
                    {val}
                  </span>
                </div>
                <div className="row-between xs" style={{ marginTop: 4, opacity: 0.85, color: 'rgba(244,247,255,0.85)' }}>
                  <span>{isPt ? rInfo.divisionLabelPt : rInfo.divisionLabelEn}</span>
                  {isPicked ? (
                    <span style={{ color: '#c4b5fd', fontWeight: 800 }}>✓</span>
                  ) : isWeak ? (
                    <span style={{ color: 'var(--coop)', fontWeight: 800 }}>
                      {isPt ? 'Foco' : 'Focus'}
                    </span>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* AUTOMATIC MATCHMAKING ARENA (NO MANUAL LEVEL PICKER!) */}
      <div className="grid-2" style={{ alignItems: 'stretch' }}>
        <section className="card stack-md" style={{ justifyContent: 'space-between', borderTop: '3px solid var(--coop)' }}>
          <div className="stack-md">
            <div className="row-between">
              <strong style={{ fontSize: 18 }}>
                <Swords size={17} style={{ verticalAlign: '-2px', marginRight: 6, color: 'var(--coop)' }} />
                {isPt ? 'Partida Ranqueada' : 'Ranked Match'}
              </strong>
              <span className="pill pill-coop">6 {isPt ? 'desafios · ≥ 80%' : 'tasks · ≥ 80%'}</span>
            </div>

            <div className="card-subtle stack-sm" style={{ gap: 5, borderColor: 'var(--voice)', background: 'var(--voice-soft)' }}>
              <div className="xs" style={{ fontWeight: 800, color: 'var(--voice)' }}>
                {isPt ? liveAssignment.badgePt : liveAssignment.badgeEn}
              </div>
              <div className="xs muted">
                {isPt ? liveAssignment.reasonPt : liveAssignment.reasonEn}
              </div>
            </div>

            <div className="stack-sm" style={{ gap: 6 }}>
              <span className="xs muted" style={{ fontWeight: 700 }}>
                {isPt ? 'TIPO DE FILA (NÍVEL AUTOMÁTICO)' : 'QUEUE FOCUS (AUTO DIFFICULTY)'}
              </span>
              <div className="row-wrap" style={{ gap: 6 }}>
                {(['overall', ...ALL_SKILLS] as (SkillKey | 'overall')[]).map((sk) => (
                  <button
                    key={sk}
                    className={`btn btn-sm ${selectedSkill === sk ? 'btn-primary' : ''}`}
                    style={{ padding: '5px 10px', fontSize: 12 }}
                    onClick={() => setSelectedSkill(sk)}
                  >
                    {sk === 'overall' ? (isPt ? 'Mista (5)' : 'Mixed (5)') : getSkillLabel(sk, isPt)}
                  </button>
                ))}
              </div>
              <div className="xs muted">
                {isPt
                  ? `Pool ativo: ${myPoolCount.toLocaleString('pt-BR')}+ desafios inéditos · os desafios só aparecem ao iniciar!`
                  : `Active pool: ${myPoolCount.toLocaleString('en-US')}+ unique tasks · challenges only appear when the match starts!`}
              </div>
            </div>
          </div>

          <div className="stack-sm">
            <button className="btn btn-gold" style={{ width: '100%', padding: '13px 16px', fontSize: 15 }} onClick={startAutoMatch}>
              <Play size={16} /> {isPt ? 'Buscar Partida Ranqueada' : 'Find Ranked Match'}
            </button>
            <button className="btn btn-sm" style={{ width: '100%' }} onClick={startWeakestSkillMatch}>
              <Headphones size={14} />{' '}
              {isPt
                ? `Atacar menor nota: ${getSkillLabel(weakestSkill, true)} (${mySkills[weakestSkill]})`
                : `Drill lowest skill: ${getSkillLabel(weakestSkill, false)} (${mySkills[weakestSkill]})`}
            </button>
          </div>
        </section>

        {/* RANK PROMOTION SERIES CARD */}
        <section
          className="card stack-md"
          style={{
            justifyContent: 'space-between',
            borderTop: `3px solid ${nextRankTier ? nextRankTier.color : 'var(--voice)'}`,
          }}
        >
          <div className="stack-md">
            <div className="row-between">
              <div className="row" style={{ gap: 10 }}>
                <RankCrestSvg level={nextRankTier?.level || 'C1'} division="III" size={44} />
                <div>
                  <strong style={{ fontSize: 17.5, display: 'block', lineHeight: 1.15 }}>
                    {nextRankTier
                      ? isPt
                        ? `Promoção → ${nextRankTier.tierNamePt} III`
                        : `Promotion → ${nextRankTier.tierNameEn} III`
                      : isPt
                        ? 'Trono Diamante C1'
                        : 'C1 Diamond Throne'}
                  </strong>
                  <span className="xs muted">
                    {nextRankTier
                      ? `${nextRankTier.level} · 10 ${isPt ? 'desafios puros · exige 8/10' : 'pure tasks · needs 8/10'}`
                      : 'C1 Master Series'}
                  </span>
                </div>
              </div>
              {myRank.promoUnlocked && (
                <span className="pill pill-success">
                  {isPt ? 'Liberada!' : 'Unlocked!'}
                </span>
              )}
            </div>

            <div className="card-subtle stack-sm" style={{ gap: 6 }}>
              <div className="xs" style={{ fontWeight: 700, color: 'var(--ink)' }}>
                {isPt ? 'Como subir de Rank de verdade' : 'How Rank Promotion works'}
              </div>
              <p className="xs muted" style={{ margin: 0 }}>
                {isPt
                  ? `Acertar partidas de ${myRank.tier.level} nunca te joga sozinho para ${nextRankTier?.level || 'C1'}. Ao chegar na Divisão I, vença a Prova de Promoção com 10 desafios puros de ${nextRankTier?.level || 'C1'} (≥ 80%) e ganhe Escudo de 2 partidas!`
                  : `Winning ${myRank.tier.level} matches alone never inflates you into ${nextRankTier?.level || 'C1'}. Hit Division I, pass the 10-question pure ${nextRankTier?.level || 'C1'} Promotion Exam (≥ 80%), and earn a 2-match Protection Shield!`}
              </p>
            </div>
          </div>

          <div className="stack-sm">
            {nextRankTier ? (
              <button
                className={`btn ${myRank.promoUnlocked ? 'btn-gold' : 'btn-primary'}`}
                style={{ width: '100%', padding: '13px 16px' }}
                onClick={startPromotionExam}
              >
                <Crown size={15} />{' '}
                {isPt
                  ? `Prova de Promoção ${nextRankTier.tierNamePt} (${nextRankTier.level} · 8/10)`
                  : `${nextRankTier.tierNameEn} Promotion Exam (${nextRankTier.level} · 8/10)`}
              </button>
            ) : (
              <button
                className="btn btn-gold"
                style={{ width: '100%', padding: '13px 16px' }}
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
                <Sparkles size={15} /> {isPt ? 'Desafio Diamante C1 (10q)' : 'C1 Diamond Trial (10q)'}
              </button>
            )}
            <div className="xs muted" style={{ textAlign: 'center' }}>
              {isPt
                ? 'Modo Livre (Cards, Histórias, Podcasts, IA) não altera seu Rating.'
                : 'Free Mode (Cards, Stories, Podcasts, AI) never changes your Rating.'}
            </div>
          </div>
        </section>
      </div>

      {/* INTERACTIVE CHARTS: 5-SKILL PENTAGON RADAR + RATING PROGRESSION CURVE */}
      <div className="grid-2" style={{ alignItems: 'stretch' }}>
        <section className="card stack-sm" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          {friends.length > 1 && (
            <div className="row-between xs muted" style={{ width: '100%' }}>
              <span>{isPt ? 'Comparar Radar com amigo:' : 'Compare Radar with friend:'}</span>
              <div className="row-wrap" style={{ gap: 4 }}>
                {friends.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`btn btn-sm ${partner?.id === f.id ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ padding: '2px 8px', fontSize: 11 }}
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

      {/* RANKED MATCH HISTORY + RATING TREND CURVE */}
      <section className="card stack-md">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div className="row" style={{ gap: 8 }}>
            <strong style={{ fontSize: 16 }}>
              <History size={15} style={{ verticalAlign: '-2px', marginRight: 6, color: 'var(--sky)' }} />
              {isPt ? 'Histórico Ranqueado' : 'Ranked Match History'}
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
              <svg width="160" height="32" viewBox="0 0 260 44" style={{ overflow: 'visible' }}>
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
          <div className="card-subtle small muted" style={{ textAlign: 'center', padding: '20px 14px' }}>
            {isPt
              ? 'Nenhuma partida ranqueada ainda. Clique em "Buscar Partida Ranqueada" ou faça o Exame A1–C1 para calibrar seu Rank!'
              : 'No ranked matches yet. Click "Find Ranked Match" or take the A1–C1 Exam to calibrate your Rank!'}
          </div>
        ) : (
          <div className="stack-sm">
            {history.slice(0, 12).map((h) => (
              <div
                key={h.id}
                className="card-subtle row-between"
                style={{
                  padding: '10px 13px',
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
                            padding: '1px 6px',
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
