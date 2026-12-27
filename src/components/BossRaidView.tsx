import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Crown,
  Flame,
  Headphones,
  HelpCircle,
  Plus,
  Skull,
  Swords,
  Trophy,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import { CefrLevel, Flashcard, PlayerId, RoomState } from '../types';
import { getTodayKey } from '../utils/srs';
import {
  BOSS_ROSTER,
  computeBossHitDamage,
  createInitialBossRaidState,
  formatHpCompact,
  getBossMeta,
} from '../data/bosses';
import { generateRankedMatch } from '../data/rankedEngine';
import { LevelTestQuestion } from '../data/levelTest';
import { getDefaultRating, getRankInfo, getSkillLabel } from '../utils/rating';
import { scorePronunciation, speakText, stopSpeaking } from '../utils/speech';
import { playSfx, triggerRewardFx } from '../utils/gameFx';
import { timeAgo } from '../utils/progress';
import { Boss3DCanvas } from './Boss3DCanvas';
import { BossArtSvg } from './BossArtSvg';
import { RankCrestSvg } from './RankCrestSvg';
import { UiLang } from '../utils/i18n';

interface BossRaidViewProps {
  room: RoomState;
  activePlayer: PlayerId;
  uiLang: UiLang;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
}

const SQUAD_COLORS = ['#f9735b', '#2dd4a0', '#67d4ff', '#f6bd41', '#b794ff', '#ff6b9d', '#38bdf8'];

export const BossRaidView: React.FC<BossRaidViewProps> = ({
  room,
  activePlayer,
  uiLang,
  onAction,
}) => {
  const isPt = uiLang === 'pt';
  const me = room.players[activePlayer];
  const allPlayers = Object.values(room.players);
  const raid = room.bossRaid || createInitialBossRaidState();
  const bossMeta = getBossMeta(raid.bossIndex);
  const hpPct = Math.max(0, Math.min(100, Math.round((raid.hp / Math.max(1, raid.maxHp)) * 100)));
  const isEnraged = hpPct <= 25;

  const tagTeamActive = Boolean(raid.lastAttackerId && raid.lastAttackerId !== activePlayer);
  const lastAttacker = raid.lastAttackerId ? room.players[raid.lastAttackerId] : null;
  const myLangLabel = me.targetLang === 'en-CA' ? '🇨🇦 Inglês (EN-CA)' : '🇧🇷 Português (PT-BR)';

  const [showRules, setShowRules] = useState(false);
  const [bottomTab, setBottomTab] = useState<'squad' | 'log' | 'bestiary' | 'trophies'>('squad');
  const [heroHitSeq, setHeroHitSeq] = useState(0);
  const [heroMissSeq, setHeroMissSeq] = useState(0);
  const [previewDmgPct, setPreviewDmgPct] = useState<number | null>(null);
  const [previewBossIdx, setPreviewBossIdx] = useState<number | null>(null);
  const [savedCardQIds, setSavedCardQIds] = useState<Record<string, boolean>>({});

  // --- LIVE COMBAT MODAL STATE ---
  const [battleOpen, setBattleOpen] = useState(false);
  const [questions, setQuestions] = useState<LevelTestQuestion[]>([]);
  const [idx, setIdx] = useState(0);
  const [localBossHp, setLocalBossHp] = useState(raid.hp);
  const [totalDmg, setTotalDmg] = useState(0);
  const [hits, setHits] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hitSeq, setHitSeq] = useState(0);
  const [missSeq, setMissSeq] = useState(0);
  const [lastHitPop, setLastHitPop] = useState<{ text: string; isCrit: boolean } | null>(null);
  const [answered, setAnswered] = useState<{ correct: boolean; explanation: string; chosenIdx?: number } | null>(null);
  const [dictInput, setDictInput] = useState('');
  const [battleDone, setBattleDone] = useState(false);
  const [bossKilledInRun, setBossKilledInRun] = useState(false);
  const [savingRun, setSavingRun] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && battleOpen && !savingRun) {
        stopSpeaking();
        setBattleOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [battleOpen, savingRun]);

  // STRICTLY player's own target language! (Nic = 100% EN-CA, Struam = 100% PT-BR!)
  const startBossAttack = () => {
    playSfx('click');
    const myRankLvl: CefrLevel = getRankInfo(getDefaultRating(me)).tier.level;
    const batch = generateRankedMatch(me.targetLang, myRankLvl, 'overall', 12)
      .filter((q) => !q.speakingTarget)
      .slice(0, 6);

    setQuestions(batch);
    setIdx(0);
    setLocalBossHp(raid.hp);
    setTotalDmg(0);
    setHits(0);
    setCombo(0);
    setMaxCombo(0);
    setHitSeq(0);
    setMissSeq(0);
    setLastHitPop(null);
    setAnswered(null);
    setDictInput('');
    setBattleDone(false);
    setBossKilledInRun(false);
    setBattleOpen(true);
  };

  const currentQ = questions[idx];
  const modalHpPct = Math.max(0, Math.min(100, Math.round((localBossHp / Math.max(1, raid.maxHp)) * 100)));

  const resolveAnswer = (correct: boolean, chosenIdx?: number) => {
    if (!currentQ || answered) return;
    if (correct) {
      const nextCombo = combo + 1;
      const calc = computeBossHitDamage({
        player: me,
        questionLevel: currentQ.level,
        skill: currentQ.skill,
        isDictation: Boolean(currentQ.dictationTarget),
        comboIndex: combo,
        bilingualMode: false,
        tagTeamBonus: tagTeamActive,
      });
      const nextHp = Math.max(0, localBossHp - calc.damage);
      setLocalBossHp(nextHp);
      setTotalDmg((d) => d + calc.damage);
      setHits((h) => h + 1);
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setLastHitPop({
        text: `${calc.isCrit ? '⚡ CRIT ' : ''}-${formatHpCompact(calc.damage)}`,
        isCrit: calc.isCrit,
      });
      setHitSeq((s) => s + 1);
      playSfx(calc.isCrit ? 'bossCrit' : 'bossSlash');
      if (nextHp <= 0) setBossKilledInRun(true);
    } else {
      setCombo(0);
      setMissSeq((s) => s + 1);
      playSfx('bossRoar');
    }
    setAnswered({
      correct,
      explanation: currentQ.explanation,
      chosenIdx,
    });
  };

  const commitAndFinish = async (finalDmg: number, finalHits: number, finalMaxCombo: number, killed: boolean) => {
    setSavingRun(true);
    setBattleDone(true);
    stopSpeaking();
    await onAction('BOSS_RAID_ATTACK', {
      playerId: activePlayer,
      damage: finalDmg,
      hits: finalHits,
      total: questions.length,
      maxCombo: finalMaxCombo,
      langMode: me.targetLang,
    });
    setSavingRun(false);
    const bp = Math.round(finalDmg / 1000) + (killed ? 400 : 0);
    if (killed) {
      triggerRewardFx(`🏆 BOSS DERROTADO! +${bp} BP`, true, 'victory');
    } else if (finalDmg > 0) {
      triggerRewardFx(`⚔️ -${formatHpCompact(finalDmg)} HP · +${bp} BP!`, finalHits >= 5, 'correct');
    }
  };

  const handleNextTurn = () => {
    stopSpeaking();
    const killedNow = localBossHp <= 0;
    if (killedNow || idx + 1 >= questions.length) {
      commitAndFinish(totalDmg, hits, maxCombo, killedNow);
      return;
    }
    setIdx((n) => n + 1);
    setAnswered(null);
    setDictInput('');
  };

  // --- SQUAD DAMAGE DONUT CHART DATA ---
  const squadDamageEntries = useMemo(() => {
    const entries = allPlayers.map((p, i) => ({
      player: p,
      dmg: raid.damageByPlayer?.[p.id] || 0,
      color: SQUAD_COLORS[i % SQUAD_COLORS.length],
    }));
    const sum = entries.reduce((acc, e) => acc + e.dmg, 0);
    return { entries: entries.sort((a, b) => b.dmg - a.dmg), sum };
  }, [allPlayers, raid.damageByPlayer]);

  const bpLeaderboard = useMemo(
    () => [...allPlayers].sort((a, b) => (b.bossPoints || 0) - (a.bossPoints || 0)),
    [allPlayers]
  );

  const donutSegments = useMemo(() => {
    const r = 42;
    const circ = 2 * Math.PI * r;
    let offset = 0;
    return squadDamageEntries.entries
      .filter((e) => e.dmg > 0)
      .map((e) => {
        const frac = e.dmg / Math.max(1, squadDamageEntries.sum);
        const len = frac * circ;
        const seg = { ...e, len, offset, pct: Math.round(frac * 100) };
        offset += len;
        return seg;
      });
  }, [squadDamageEntries]);

  const displayHeroHpPct = previewDmgPct !== null ? previewDmgPct : hpPct;
  const stageBossDef =
    previewBossIdx !== null ? BOSS_ROSTER[previewBossIdx % BOSS_ROSTER.length] : bossMeta.def;

  const handleSaveMistakeCard = async (q: LevelTestQuestion) => {
    const correctAns = q.dictationTarget || q.options[q.answerIndex] || '';
    if (!correctAns) return;
    const card: Flashcard = {
      id: `boss_mistake_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      lang: me.targetLang,
      deck: 'Caderno de Erros',
      level: q.level,
      front: q.audioText || q.prompt.slice(0, 90),
      back: correctAns,
      example: correctAns,
      exampleTranslation: q.explanation,
      note: `Salvo da batalha contra ${bossMeta.def.namePt}`,
      createdBy: activePlayer,
      srs: { easeFactor: 2.5, interval: 0, repetitions: 0, dueDate: getTodayKey() },
    };
    await onAction('ADD_CARD', {
      targetPlayerId: activePlayer,
      card,
      authorId: activePlayer,
    });
    setSavedCardQIds((prev) => ({ ...prev, [q.id]: true }));
    playSfx('correct');
  };

  // Keyboard shortcuts during Boss Combat (1-4 answer, Enter next, R replay audio)
  useEffect(() => {
    if (!battleOpen || battleDone || !currentQ) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (!answered && !currentQ.dictationTarget) {
        const n = Number(e.key);
        if (n >= 1 && n <= currentQ.options.length) {
          resolveAnswer(n - 1 === currentQ.answerIndex, n - 1);
        }
      } else if (answered && e.key === 'Enter') {
        e.preventDefault();
        handleNextTurn();
      }
      if ((e.key === 'r' || e.key === 'R') && currentQ.audioText) {
        speakText(currentQ.audioText, me.targetLang);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [battleOpen, battleDone, currentQ, answered, idx, localBossHp, totalDmg, hits, maxCombo]);

  return (
    <div className="stack-md boss-raid-page">
      {/* GIANT REAL-TIME 3D INTERACTIVE BOSS STAGE */}
      <section
        className="card stack-md boss-stage-card"
        style={{
          padding: 20,
          borderColor: isEnraged ? '#ff4d6d' : `${bossMeta.def.accent}88`,
        }}
      >
        {/* Top Row: Boss Identity + Desktop Attack CTA */}
        <div className="row-between boss-hero-header" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div className="stack-sm boss-hero-identity" style={{ gap: 4, minWidth: 0, flex: 1 }}>
            <div className="row-between boss-hero-pills-row" style={{ gap: 8 }}>
              <div className="row-wrap" style={{ gap: 6, minWidth: 0 }}>
                <span
                  className="pill"
                  style={{
                    color: bossMeta.def.accent,
                    borderColor: bossMeta.def.accent,
                    fontWeight: 800,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <Skull size={13} /> BOSS #{bossMeta.bossNumber} · {bossMeta.def.originBadge}
                </span>
                {bossMeta.prestige > 1 && (
                  <span className="pill pill-coop">
                    <Crown size={13} /> Prestígio {bossMeta.prestige}
                  </span>
                )}
                {tagTeamActive && lastAttacker && (
                  <span className="pill pill-success">
                    <Zap size={13} /> Tag-Team +35%
                  </span>
                )}
              </div>

              {/* Mobile-only compact Help/BP icon right on row 1 so title gets full width! */}
              <button
                type="button"
                className="btn btn-icon btn-ghost mobile-only"
                onClick={() => setShowRules((v) => !v)}
                title={isPt ? 'Como funcionam os Pontos (BP)?' : 'How Boss Points work'}
                aria-label={isPt ? 'Como funcionam os Pontos (BP)?' : 'How Boss Points work'}
              >
                <HelpCircle size={18} />
              </button>
            </div>
            <h1 className="page-title boss-hero-title" style={{ fontSize: 24 }}>
              {isPt ? bossMeta.displayNamePt : bossMeta.displayNameEn}
            </h1>
            <div className="xs muted desktop-only">
              {isPt
                ? `Suas perguntas: ${myLangLabel} · Cada amigo ataca no próprio idioma!`
                : `Your questions: ${myLangLabel} · Each friend strikes in their own language!`}
            </div>
          </div>

          <div className="row-wrap boss-hero-actions desktop-only" style={{ gap: 8 }}>
            <button className="btn btn-gold" onClick={startBossAttack}>
              <Swords size={16} /> {isPt ? 'Atacar Boss (6 turnos)' : 'Attack Boss (6 turns)'}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={() => setShowRules((v) => !v)}
              title={isPt ? 'Como funcionam os Pontos (BP)?' : 'How Boss Points work'}
            >
              <HelpCircle size={16} /> {isPt ? 'Pontos (BP)' : 'Points'}
            </button>
          </div>
        </div>

        {/* GIANT 3D VOXEL BOSS CANVAS (THREE.JS INSTANCEDMESH · DRAG 360° · CLICK TO SLASH!) */}
        <div className="boss-canvas-wrap" style={{ position: 'relative' }}>
          <Boss3DCanvas
            variant={stageBossDef.artVariant}
            accent={stageBossDef.accent}
            hpPct={displayHeroHpPct}
            hitSeq={heroHitSeq}
            missSeq={heroMissSeq}
            damageText={heroHitSeq > 0 ? '⚡ CRIT -48k' : null}
            isCrit={heroHitSeq % 2 === 0}
            height={365}
            onPoke={() => {
              playSfx(heroHitSeq % 2 === 0 ? 'bossCrit' : 'bossSlash');
              setHeroHitSeq((s) => s + 1);
            }}
          />

          {previewBossIdx !== null && (
            <div
              className="row"
              style={{
                position: 'absolute',
                right: 10,
                top: 10,
                gap: 6,
                background: 'rgba(9, 13, 26, 0.85)',
                padding: '4px 10px',
                borderRadius: 10,
                border: `1px solid ${stageBossDef.accent}`,
              }}
            >
              <span className="xs" style={{ color: stageBossDef.accent, fontWeight: 700 }}>
                Prévia: {stageBossDef.namePt.split(' (')[0]}
              </span>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                style={{ padding: '1px 6px', fontSize: 11, color: '#fff' }}
                onClick={() => setPreviewBossIdx(null)}
              >
                Voltar ao Nessie 3D
              </button>
            </div>
          )}

          {/* Phase test showcase bar — DESKTOP ONLY (hidden on mobile!) */}
          <div
            className="row-wrap desktop-only"
            style={{
              position: 'absolute',
              right: 10,
              bottom: 10,
              gap: 4,
              background: 'rgba(9, 13, 26, 0.82)',
              padding: '5px 7px',
              borderRadius: 11,
              border: '1px solid rgba(255,255,255,0.14)',
              backdropFilter: 'blur(6px)',
            }}
          >
            {[
              { label: 'Intacto', val: null },
              { label: 'Ferido', val: 65 },
              { label: 'Sangue', val: 38 },
              { label: 'Fúria', val: 15 },
              { label: 'Derrota', val: 0 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                className="btn btn-sm"
                style={{
                  padding: '3px 8px',
                  fontSize: 11,
                  borderBottomWidth: 1.5,
                  background: previewDmgPct === p.val ? 'var(--voice)' : 'rgba(255,255,255,0.08)',
                  color: '#fff',
                  borderColor: previewDmgPct === p.val ? 'var(--voice)' : 'rgba(255,255,255,0.14)',
                }}
                onClick={() => {
                  setPreviewDmgPct(p.val);
                  if (p.val !== null && p.val > 0) {
                    playSfx('bossSlash');
                    setHeroHitSeq((s) => s + 1);
                  } else if (p.val === 0) {
                    playSfx('victory');
                  }
                }}
              >
                {p.label}
              </button>
            ))}
            <button
              type="button"
              className="btn btn-sm"
              style={{
                padding: '3px 8px',
                fontSize: 11,
                borderBottomWidth: 1.5,
                background: 'rgba(249, 112, 91, 0.22)',
                color: '#ffb4a6',
                borderColor: 'rgba(249, 112, 91, 0.5)',
              }}
              onClick={() => {
                if (previewDmgPct === 0) setPreviewDmgPct(null);
                playSfx('bossRoar');
                setHeroMissSeq((s) => s + 1);
              }}
            >
              Ataque
            </button>
          </div>
        </div>

        {/* BOSS HP BAR WITH PHASE MARKERS (moves cleanly to TOP on mobile via CSS order!) */}
        <div className="stack-sm boss-hp-panel" style={{ gap: 6 }}>
          <div className="row-between xs" style={{ flexWrap: 'wrap', gap: 6 }}>
            <span className="mono" style={{ fontWeight: 800 }}>
              HP: {raid.hp.toLocaleString('pt-BR')} / {raid.maxHp.toLocaleString('pt-BR')}
            </span>
            <span className="mono" style={{ fontWeight: 800, color: isEnraged ? '#ff6b81' : bossMeta.def.accent }}>
              {hpPct}% · {raid.defeatedBosses?.length || 0} {isPt ? 'derrotados' : 'slain'}
            </span>
          </div>
          <div
            style={{
              position: 'relative',
              height: 14,
              borderRadius: 999,
              background: 'var(--surface-subtle)',
              border: '1px solid var(--border-strong)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${hpPct}%`,
                height: '100%',
                borderRadius: 999,
                background: isEnraged
                  ? 'linear-gradient(90deg, #ef4444, #ff6b81, #fbbf24)'
                  : `linear-gradient(90deg, ${bossMeta.def.accent}, #ff6b81, #f6bd41)`,
                transition: 'width 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
            {[25, 50, 75].map((mark) => (
              <span
                key={mark}
                style={{
                  position: 'absolute',
                  left: `${mark}%`,
                  top: 0,
                  bottom: 0,
                  width: 1.5,
                  background: 'rgba(255,255,255,0.32)',
                }}
              />
            ))}
          </div>
        </div>

        {showRules && (
          <div className="grid-4 boss-rules-panel" style={{ gap: 10 }}>
            <div className="card-subtle xs">
              <strong style={{ color: '#67d4ff', display: 'block', marginBottom: 3 }}>1. Dano Base</strong>
              A1: 12k · A2: 16k · B1: 22k · B2: 30k · C1: 42k. Seu Rank dá até +45% de poder!
            </div>
            <div className="card-subtle xs">
              <strong style={{ color: '#ffd866', display: 'block', marginBottom: 3 }}>2. Combos</strong>
              Acertos seguidos até ×2.0! Ditado ×1.5! Revezar com um amigo dá +35% Tag-Team!
            </div>
            <div className="card-subtle xs">
              <strong style={{ color: '#34d399', display: 'block', marginBottom: 3 }}>3. Boss Points</strong>
              1.000 DMG = +1 BP! Golpe Final dá +250 BP e todos que ajudaram ganham +150 BP!
            </div>
            <div className="card-subtle xs">
              <strong style={{ color: '#b794ff', display: 'block', marginBottom: 3 }}>4. Cada um no seu idioma</strong>
              Você responde em {me.targetLang}, seus amigos no idioma deles — e o Rating nunca cai aqui!
            </div>
          </div>
        )}
      </section>

      {/* ONE CLEAN TABBED CARD BELOW THE 3D BOSS (ZERO CLUTTER!) */}
      <section className="card stack-md">
        <div className="row-between" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div className="tabs">
            <button className={`tab-btn ${bottomTab === 'squad' ? 'active' : ''}`} onClick={() => setBottomTab('squad')}>
              <Trophy size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              {isPt ? 'Dano & Ranking BP' : 'Squad & BP'}
            </button>
            <button className={`tab-btn ${bottomTab === 'log' ? 'active' : ''}`} onClick={() => setBottomTab('log')}>
              <Swords size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              {isPt ? 'Combate' : 'Combat Log'}
            </button>
            <button className={`tab-btn ${bottomTab === 'bestiary' ? 'active' : ''}`} onClick={() => setBottomTab('bestiary')}>
              <Skull size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              {isPt ? '8 Bosses' : '8 Bosses'}
            </button>
            <button className={`tab-btn ${bottomTab === 'trophies' ? 'active' : ''}`} onClick={() => setBottomTab('trophies')}>
              <Crown size={12} style={{ verticalAlign: '-2px', marginRight: 4 }} />
              {isPt ? `Troféus (${raid.defeatedBosses?.length || 0})` : `Trophies (${raid.defeatedBosses?.length || 0})`}
            </button>
          </div>
          <span className="pill pill-coop mono">{formatHpCompact(squadDamageEntries.sum)} DMG</span>
        </div>

        {/* TAB 1: SQUAD DAMAGE DONUT CHART + BP RANKING */}
        {bottomTab === 'squad' && (
          <div className="row" style={{ gap: 22, alignItems: 'center', flexWrap: 'wrap' }}>
            <svg width="112" height="112" viewBox="0 0 112 112" style={{ flexShrink: 0 }}>
              <circle cx="56" cy="56" r="42" fill="none" stroke="var(--border-strong)" strokeWidth="11" opacity="0.28" />
              {donutSegments.map((seg) => (
                <circle
                  key={seg.player.id}
                  cx="56"
                  cy="56"
                  r="42"
                  fill="none"
                  stroke={seg.color}
                  strokeWidth="11"
                  strokeDasharray={`${Math.max(4, seg.len - 2)} ${Math.ceil(2 * Math.PI * 42)}`}
                  strokeDashoffset={-seg.offset}
                  transform="rotate(-90 56 56)"
                />
              ))}
              <text x="56" y="53" textAnchor="middle" fill="var(--ink)" fontSize="15" fontWeight="800" fontFamily="var(--font-mono)">
                {100 - hpPct}%
              </text>
              <text x="56" y="66" textAnchor="middle" fill="var(--ink-soft)" fontSize="9" fontWeight="700">
                {isPt ? 'DANO' : 'DEALT'}
              </text>
            </svg>

            <div className="stack-sm" style={{ flex: 1, minWidth: 220 }}>
              {bpLeaderboard.map((p, i) => {
                const curDmg = raid.damageByPlayer?.[p.id] || 0;
                const sharePct = squadDamageEntries.sum > 0 ? Math.round((curDmg / squadDamageEntries.sum) * 100) : 0;
                const color = SQUAD_COLORS[allPlayers.findIndex((x) => x.id === p.id) % SQUAD_COLORS.length];
                const pRank = getRankInfo(getDefaultRating(p));
                return (
                  <div key={p.id} className="stack-sm" style={{ gap: 4 }}>
                    <div className="row-between xs">
                      <span className="row" style={{ gap: 6 }}>
                        <span className="mono muted">#{i + 1}</span>
                        <RankCrestSvg level={pRank.tier.level} division={pRank.division} size={18} />
                        <strong>{p.name}</strong>
                        <span className="muted">({p.targetLang})</span>
                      </span>
                      <span className="mono" style={{ fontWeight: 700, color }}>
                        {formatHpCompact(curDmg)} · {p.bossPoints || 0} BP
                      </span>
                    </div>
                    <div className="progress-track" style={{ height: 6 }}>
                      <div
                        style={{
                          width: `${Math.max(curDmg > 0 ? 5 : 0, sharePct)}%`,
                          height: '100%',
                          borderRadius: 999,
                          background: color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: LIVE COMBAT LOG */}
        {bottomTab === 'log' && (
          (raid.battleLog || []).length === 0 ? (
            <div className="small muted" style={{ padding: '12px 0' }}>
              {isPt
                ? 'Nenhum golpe ainda — clique em "Atacar Boss" para causar o primeiro dano!'
                : 'No hits yet — click "Attack Boss" to deal the opening blow!'}
            </div>
          ) : (
            <div className="stack-sm">
              {(raid.battleLog || []).slice(0, 7).map((entry) => (
                <div
                  key={entry.id}
                  className="card-subtle row-between"
                  style={{
                    padding: '9px 12px',
                    borderLeft: `3px solid ${entry.killedBoss ? 'var(--coop)' : 'var(--voice)'}`,
                  }}
                >
                  <div className="stack-sm" style={{ gap: 2 }}>
                    <div className="row-wrap small" style={{ gap: 6 }}>
                      <strong>{entry.playerName}</strong>
                      <span className="mono" style={{ color: 'var(--ca)', fontWeight: 800 }}>
                        -{formatHpCompact(entry.damage)} HP
                      </span>
                      <span className="pill pill-coop" style={{ padding: '1px 7px', fontSize: 10.5 }}>
                        +{entry.bossPoints} BP
                      </span>
                      {entry.killedBoss && <span className="pill pill-success">🏆 GOLPE FINAL</span>}
                    </div>
                    <div className="xs muted">
                      {entry.hits}/{entry.total} acertos · Combo {entry.maxCombo}x · {entry.langMode}
                    </div>
                  </div>
                  <span className="xs muted">{timeAgo(entry.createdAt)}</span>
                </div>
              ))}
            </div>
          )
        )}

        {/* TAB 3: FOLKLORE BESTIARY (ALL 8 BOSSES — CLICK ANY TO PREVIEW LIVE IN 3D!) */}
        {bottomTab === 'bestiary' && (
          <div className="grid-4" style={{ gap: 10 }}>
            {BOSS_ROSTER.map((b, i) => {
              const currentSlot = raid.bossIndex % BOSS_ROSTER.length;
              const isCurrent = i === currentSlot;
              const isPreview = previewBossIdx === i;
              const isSlain = i < currentSlot || bossMeta.prestige > 1;
              const hpForCycle = Math.round(b.baseHp * (1 + (bossMeta.prestige - 1) * 0.65));
              return (
                <button
                  key={b.key}
                  type="button"
                  className="card-subtle stack-sm"
                  style={{
                    padding: 10,
                    alignItems: 'center',
                    textAlign: 'center',
                    borderColor: isPreview ? 'var(--coop)' : isCurrent ? b.accent : undefined,
                    opacity: isPreview || isCurrent || isSlain ? 1 : 0.78,
                    cursor: 'pointer',
                    gap: 6,
                  }}
                  onClick={() => {
                    playSfx('click');
                    setPreviewBossIdx(isCurrent ? null : i);
                    setHeroHitSeq((s) => s + 1);
                  }}
                  title={isPt ? 'Clique para visualizar este Boss em 3D lá em cima!' : 'Click to preview in 3D above!'}
                >
                  <BossArtSvg variant={b.artVariant} accent={b.accent} size={62} />
                  <div className="boss-bestiary-meta" style={{ lineHeight: 1.25 }}>
                    <div className="xs" style={{ fontWeight: 800, color: isCurrent || isPreview ? b.accent : 'var(--ink)' }}>
                      #{i + 1} {isPt ? b.namePt.split(' (')[0] : b.nameEn.split(' (')[0]}
                    </div>
                    <div className="boss-bestiary-sub">
                      {b.originBadge} · {formatHpCompact(hpForCycle)} HP
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* TAB 4: DEFEATED BOSS TROPHIES */}
        {bottomTab === 'trophies' && (
          (raid.defeatedBosses || []).length === 0 ? (
            <div className="small muted" style={{ padding: '12px 0' }}>
              {isPt
                ? 'Derrotem o Monstro do Lago Ness juntos para desbloquear o primeiro troféu!'
                : 'Defeat the Loch Ness Monster together to unlock your first trophy!'}
            </div>
          ) : (
            <div className="stack-sm">
              {(raid.defeatedBosses || []).slice(0, 8).map((def) => {
                const meta = getBossMeta(def.bossIndex);
                return (
                  <div key={def.id} className="card-subtle row-between" style={{ padding: '10px 12px' }}>
                    <div className="row" style={{ gap: 10 }}>
                      <BossArtSvg variant={meta.def.artVariant} accent={meta.def.accent} size={36} />
                      <div>
                        <strong className="small">{isPt ? def.bossNamePt : def.bossNameEn}</strong>
                        <div className="xs muted">
                          Golpe final: <strong>{def.slayerName}</strong> · {formatHpCompact(def.maxHp)} HP
                        </div>
                      </div>
                    </div>
                    <span className="xs muted">{timeAgo(def.defeatedAt)}</span>
                  </div>
                );
              })}
            </div>
          )
        )}
      </section>

      {/* FIXED MOBILE ATTACK DOCK ABOVE BOTTOM NAV (Hidden on desktop & during active combat!) */}
      {!battleOpen && (
        <div className="boss-mobile-attack-dock">
          <button type="button" className="btn btn-gold boss-mobile-attack-btn" onClick={startBossAttack}>
            <Swords size={19} />
            <span>
              {isPt ? 'Atacar Boss (6 turnos)' : 'Attack Boss (6 turns)'}
            </span>
          </button>
        </div>
      )}

      {/* LIVE 3D BOSS COMBAT MODAL (Full-screen native mobile shell!) */}
      {battleOpen && (
        <div className="modal-backdrop">
          <div className="modal-card quiz-modal-card" style={{ maxWidth: 660 }} onClick={(e) => e.stopPropagation()}>
            <div className="row-between quiz-modal-header">
              <div className="row-wrap" style={{ gap: 6, minWidth: 0, flex: 1 }}>
                <strong style={{ fontSize: 16 }}>
                  {isPt ? bossMeta.displayNamePt : bossMeta.displayNameEn}
                </strong>
                {combo >= 2 && (
                  <span className="pill pill-coop">
                    <Flame size={13} /> COMBO {combo}x
                  </span>
                )}
                {tagTeamActive && <span className="pill pill-success">Tag-Team +35%</span>}
              </div>
              <button
                className="btn btn-icon btn-ghost"
                disabled={savingRun}
                aria-label="Close"
                onClick={() => {
                  stopSpeaking();
                  setBattleOpen(false);
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="quiz-modal-body">
              {/* LIVE 3D ANIMATED BOSS INSIDE COMBAT MODAL */}
              <Boss3DCanvas
                variant={bossMeta.def.artVariant}
                accent={bossMeta.def.accent}
                hpPct={modalHpPct}
                hitSeq={hitSeq}
                missSeq={missSeq}
                damageText={lastHitPop?.text || null}
                isCrit={Boolean(lastHitPop?.isCrit)}
                height={180}
                interactive={false}
              />

              <div className="stack-sm" style={{ gap: 4 }}>
                <div className="row-between xs mono" style={{ flexWrap: 'wrap', gap: 6 }}>
                  <span>HP: {localBossHp.toLocaleString('pt-BR')} / {raid.maxHp.toLocaleString('pt-BR')}</span>
                  <span style={{ color: '#ffd866', fontWeight: 800 }}>⚔️ -{totalDmg.toLocaleString('pt-BR')} HP</span>
                </div>
                <div className="progress-track" style={{ height: 10 }}>
                  <div
                    style={{
                      width: `${modalHpPct}%`,
                      height: '100%',
                      background: `linear-gradient(90deg, ${bossMeta.def.accent}, #ff6b81)`,
                      transition: 'width 0.35s ease',
                    }}
                  />
                </div>
              </div>

              {/* ACTIVE QUESTION (100% IN PLAYER'S TARGET LANGUAGE!) */}
              {!battleDone && currentQ && (
                <div key={currentQ.id} className="stack-md question-stage">
                  <div className="row-between xs muted">
                    <div className="row-wrap" style={{ gap: 6 }}>
                      <span className={`pill ${me.targetLang === 'en-CA' ? 'pill-ca' : 'pill-br'}`}>
                        {me.targetLang} · {currentQ.level}
                      </span>
                      <span className="pill pill-voice">
                        {currentQ.dictationTarget ? 'Ditado ×1.5' : getSkillLabel(currentQ.skill, isPt)}
                      </span>
                    </div>
                    <span className="mono">Turno {idx + 1}/{questions.length}</span>
                  </div>

                  {currentQ.audioText && (
                    <div className="card-subtle stack-sm" style={{ borderColor: 'var(--voice)', background: 'var(--voice-soft)' }}>
                      <span className="xs" style={{ fontWeight: 700, color: 'var(--voice)' }}>
                        <Headphones size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                        {currentQ.dictationTarget ? 'Ouça e digite (Crítico ×1.5):' : 'Ouça o áudio:'}
                      </span>
                      <div className="row-wrap" style={{ gap: 8 }}>
                        <button className="btn btn-sm btn-primary" onClick={() => speakText(currentQ.audioText!, me.targetLang)}>
                          <Volume2 size={14} /> Ouvir 1.0x
                        </button>
                        <button className="btn btn-sm" onClick={() => speakText(currentQ.audioText!, me.targetLang, { rate: 0.78 })}>
                          Devagar 0.8x
                        </button>
                      </div>
                    </div>
                  )}

                  {currentQ.passage && (
                    <div className="card-subtle small" style={{ maxHeight: 160, overflowY: 'auto', lineHeight: 1.55 }}>
                      {currentQ.passage}
                    </div>
                  )}

                  <h3 style={{ margin: 0, fontSize: 17, lineHeight: 1.4 }}>{currentQ.prompt}</h3>

                  {currentQ.dictationTarget ? (
                    <div className="stack-sm">
                      <input
                        className="input"
                        disabled={Boolean(answered)}
                        value={dictInput}
                        onChange={(e) => setDictInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && dictInput.trim() && !answered) {
                            const res = scorePronunciation(currentQ.dictationTarget!, dictInput);
                            resolveAnswer(res.score >= 80);
                          }
                        }}
                        placeholder="Digite o que ouviu e aperte Enter..."
                      />
                      {!answered && (
                        <button
                          className="btn btn-gold"
                          style={{ width: '100%' }}
                          disabled={!dictInput.trim()}
                          onClick={() => {
                            const res = scorePronunciation(currentQ.dictationTarget!, dictInput);
                            resolveAnswer(res.score >= 80);
                          }}
                        >
                          <Swords size={16} /> Atacar com Ditado
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="stack-sm">
                      {currentQ.options.map((opt, oi) => {
                        const isCorrectOpt = oi === currentQ.answerIndex;
                        const isChosen = answered?.chosenIdx === oi;
                        let border = 'var(--border-strong)';
                        let bg = 'var(--surface-subtle)';
                        if (answered) {
                          if (isCorrectOpt) {
                            border = 'var(--success)';
                            bg = 'var(--success-soft)';
                          } else if (isChosen) {
                            border = 'var(--danger)';
                            bg = 'var(--danger-soft)';
                          }
                        }
                        return (
                          <button
                            key={oi}
                            type="button"
                            disabled={Boolean(answered)}
                            className="btn quiz-option-btn"
                            style={{
                              width: '100%',
                              justifyContent: 'flex-start',
                              textAlign: 'left',
                              padding: '12px 14px',
                              borderColor: border,
                              background: bg,
                              cursor: answered ? 'default' : 'pointer',
                              fontWeight: 600,
                              whiteSpace: 'normal',
                            }}
                            onClick={() => resolveAnswer(isCorrectOpt, oi)}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {answered && (
                    <div className="card-subtle stack-sm" style={{ gap: 8 }}>
                      <div className="xs">
                        <strong>{answered.correct ? '✓ Golpe conectado!' : '✕ Boss contra-atacou!'}</strong>{' '}
                        {answered.explanation}
                      </div>
                      {!answered.correct && (
                        <div>
                          <button
                            type="button"
                            className="btn btn-sm quiz-save-card-btn"
                            disabled={Boolean(savedCardQIds[currentQ.id])}
                            onClick={() => handleSaveMistakeCard(currentQ)}
                          >
                            {savedCardQIds[currentQ.id] ? (
                              <>
                                <Check size={14} /> Salvo nos Cards
                              </>
                            ) : (
                              <>
                                <Plus size={14} /> Salvar erro nos Cards
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {battleDone && (
                <div className="stack-md" style={{ textAlign: 'center', padding: '8px 4px' }}>
                  <div style={{ margin: '0 auto' }} className={`pill ${bossKilledInRun ? 'pill-coop' : 'pill-success'}`}>
                    {bossKilledInRun ? '🏆 BOSS DERROTADO!' : '⚔️ Ataque salvo!'}
                  </div>
                  <h2 style={{ margin: 0, fontSize: 23 }}>
                    -{totalDmg.toLocaleString('pt-BR')} HP causados!
                  </h2>
                  <p className="small muted" style={{ margin: 0 }}>
                    {bossKilledInRun
                      ? 'Você deu o Golpe Final (+250 BP Slayer + 150 BP Equipe)! O próximo chefe folclórico já apareceu!'
                      : `${hits}/${questions.length} acertos · Combo ${maxCombo}x · +${Math.round(totalDmg / 1000)} BP! Agora um amigo ataca no idioma dele para ativar Tag-Team +35%!`}
                  </p>
                </div>
              )}
            </div>

            {!battleDone && answered && (
              <div className="quiz-modal-footer">
                <button className="btn btn-gold quiz-primary-next" onClick={handleNextTurn}>
                  {localBossHp <= 0
                    ? '🏆 Finalizar Boss!'
                    : idx + 1 >= questions.length
                      ? 'Ver Resumo →'
                      : 'Próximo Golpe →'}
                </button>
              </div>
            )}

            {battleDone && (
              <div className="quiz-modal-footer">
                <button className="btn btn-gold quiz-primary-next" onClick={() => setBattleOpen(false)}>
                  Voltar para Arena
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
