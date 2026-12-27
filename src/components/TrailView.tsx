import React, { useEffect, useMemo, useState } from 'react';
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
import { RankCrestSvg } from './RankCrestSvg';
import { SkillRadarChart } from './SkillRadarChart';
import { RatingAreaChart } from './RatingAreaChart';
import { RankedTrialConfig, RankedTrialModal } from './RankedTrialModal';
import { playSfx } from '../utils/gameFx';
import { UiLang } from '../utils/i18n';

interface TrailViewProps {
  /** Opens a match straight away. */
  startNow?: boolean;
  onStarted?: () => void;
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
  startNow,
  onStarted,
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

  useEffect(() => { if (startNow) { startAutoMatch(); onStarted?.(); } }, [startNow]);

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

  const startC1Trial = () => {
    playSfx('click');
    setActiveTrial({ label: isPt ? 'Desafio Diamante C1' : 'C1 Diamond Trial', skill: 'overall', targetLevel: 'C1', count: 10, isPromotion: false });
  };
  const pickSkill = (skill: SkillKey | 'overall') => {
    playSfx('click');
    setSelectedSkill(skill);
  };
  const nextName = nextRankTier && (isPt ? nextRankTier.tierNamePt : nextRankTier.tierNameEn);
  const matchLevels = liveAssignment.primaryLevel === liveAssignment.stretchLevel ? liveAssignment.primaryLevel : `${liveAssignment.primaryLevel} ${isPt ? 'e' : 'and'} ${liveAssignment.stretchLevel}`;

  return (
    <div className="stack-lg">
      <section className="rk-hero" style={{ '--tier': myRank.tier.color } as React.CSSProperties}>
        <div className="rk-id">
          <div className="crest-float"><RankCrestSvg level={myRank.tier.level} division={myRank.division} size={124} /></div>
          <div>
            <p>{isPt ? myRank.divisionLabelPt : myRank.divisionLabelEn}, {isPt ? 'nível' : 'level'} {myRank.tier.level}</p>
            <h1 key={myRating} className="rating-pop">{myRating} <small>pts</small></h1>
            <p>
              {nextRankTier
                ? isPt ? `Faltam ${myRank.ptsToNext} pontos para ${nextName} (${nextRankTier.level}).` : `${myRank.ptsToNext} points to ${nextName} (${nextRankTier.level}).`
                : isPt ? 'Você chegou ao topo: Diamante C1.' : 'You reached the top: Diamond C1.'}
              {myPeak > myRating && ` ${isPt ? 'Recorde' : 'Peak'}: ${myPeak}.`}
            </p>
            <div className="rk-tags">
              {myStreak >= 2 && <span><Flame size={15} /> {isPt ? `${myStreak} vitórias seguidas` : `${myStreak} wins in a row`}</span>}
              {myShield > 0 && <span><Shield size={15} /> {isPt ? `Escudo por ${myShield} partidas` : `Shield for ${myShield} matches`}</span>}
              {me.verifiedBandLabel && <span><Check size={15} /> {me.verifiedBandLabel}</span>}
            </div>
          </div>
        </div>
        <div className="rk-play">
          <button type="button" className="th-go" onClick={startAutoMatch}><Play size={20} fill="currentColor" /> {isPt ? 'Jogar partida' : 'Play a match'}</button>
          <p>{isPt
            ? `6 questões ${matchLevels}, ${selectedSkill === 'overall' ? 'todas as habilidades' : `só ${getSkillLabel(selectedSkill, true)}`}. Acerte 5 para ganhar pontos.`
            : `6 questions at ${matchLevels}, ${selectedSkill === 'overall' ? 'all skills' : `${getSkillLabel(selectedSkill, false)} only`}. Get 5 right to gain points.`}</p>
        </div>
        <div className="rk-scale" role="progressbar" aria-valuenow={myRating} aria-valuemin={400} aria-valuemax={2000} aria-label={isPt ? 'Progresso até o C1' : 'Progress to C1'}>
          <div><i style={{ width: `${Math.max(2, globalFillPct)}%` }} /></div>
          <ol>
            {RANK_TIERS.map((tier) => (
              <li key={tier.level} className={tier.level === myRank.tier.level ? 'now' : myRating >= tier.minRating ? 'past' : ''} style={{ left: `${toGlobalScalePct(tier.minRating)}%` }}>
                <b>{tier.level}</b><span>{isPt ? tier.tierNamePt : tier.tierNameEn}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section>
        <div className="dash-head">
          <h2 className="dash-h2">{isPt ? 'Foco da partida' : 'Match focus'}</h2>
          <button type="button" className="pr-link" onClick={startWeakestSkillMatch}>{isPt ? `Jogar só ${getSkillLabel(weakestSkill, true)}, sua mais fraca` : `Play only ${getSkillLabel(weakestSkill, false)}, your weakest`}</button>
        </div>
        <div className="rk-skills" role="group" aria-label={isPt ? 'Foco da partida' : 'Match focus'}>
          <button type="button" aria-pressed={selectedSkill === 'overall'} onClick={() => pickSkill('overall')}>
            <span className="ic"><Swords size={19} /></span><b>{isPt ? 'Todas' : 'All'}</b><small>{myRating}</small>
          </button>
          {ALL_SKILLS.map((sk) => (
            <button key={sk} type="button" aria-pressed={selectedSkill === sk} onClick={() => pickSkill(selectedSkill === sk ? 'overall' : sk)}>
              <span className="ic" style={{ color: SKILL_ACCENT[sk] }}>{SKILL_ICON[sk]}</span><b>{getSkillLabel(sk, isPt)}</b>
              <small>{mySkills[sk]}{sk === weakestSkill ? (isPt ? ', mais fraca' : ', weakest') : ''}</small>
              <i><i style={{ width: `${toGlobalScalePct(mySkills[sk])}%`, background: SKILL_ACCENT[sk] }} /></i>
            </button>
          ))}
        </div>
      </section>

      <div className="rk-exams">
        <section className={promoIsPrimary ? 'open' : ''}>
          <RankCrestSvg level={nextRankTier?.level || 'C1'} division="III" size={84} />
          <div>
            <h3>{nextRankTier ? (isPt ? `Prova de promoção para ${nextName}` : `${nextName} promotion exam`) : isPt ? 'Desafio Diamante C1' : 'C1 Diamond Trial'}</h3>
            <p>{nextRankTier
              ? isPt ? `10 questões ${nextRankTier.level}. Acerte 8 e suba direto para ${nextName} III. Se não passar, perde alguns pontos e tenta de novo.` : `10 ${nextRankTier.level} questions. Get 8 right and jump to ${nextName} III. If you miss, you lose some points and can retry.`
              : isPt ? '10 questões C1 para manter o topo.' : '10 C1 questions to hold the top.'}</p>
            <button type="button" className="btn" onClick={nextRankTier ? startPromotionExam : startC1Trial}><Crown size={17} /> {isPt ? 'Fazer a prova' : 'Take the exam'}</button>
          </div>
        </section>
        <section>
          <span className="ic"><Award size={34} /></span>
          <div>
            <h3>{isPt ? 'Teste de nível completo' : 'Full level test'}</h3>
            <p>{isPt ? '20 questões do A1 ao C1. Faça uma vez por mês para ver se o plano está andando.' : '20 questions from A1 to C1. Take it once a month to check your plan.'}</p>
            <button type="button" className="btn" onClick={onOpenLevelTest}>{isPt ? 'Fazer o teste' : 'Take the test'}</button>
          </div>
        </section>
      </div>

      <details className="library">
        <summary>{isPt ? 'Gráficos e histórico de partidas' : 'Charts and match history'}</summary>
        <div className="stack-lg">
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
                    style={{ padding: '2px 8px', fontSize: 13 }}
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
        </div>
      </details>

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
