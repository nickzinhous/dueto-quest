import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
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
import { bossSays, stopBossVoice } from '../utils/bossVoice';
import { BossStage } from './BossStage';
import { BossArtSvg } from './BossArtSvg';
import { RankCrestSvg } from './RankCrestSvg';
import { UiLang } from '../utils/i18n';

const Boss3DCanvas = lazy(() => import('./Boss3DCanvas').then((m) => ({ default: m.Boss3DCanvas })));

/** "🇧🇷 Folclore BR" without the flag, which some systems draw as two letters. */
const originName = (badge: string) => badge.replace(/^\S+\s/, '');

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
  const [bottomTab, setBottomTab] = useState<'squad' | 'log' | 'trophies'>('squad');
  const [heroHitSeq, setHeroHitSeq] = useState(0);
  const [show3d, setShow3d] = useState(false);
  /** What the boss is saying now, in the language this player studies. */
  const [line, setLine] = useState('');
  const missedIds = useRef<string[]>([]);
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
    missedIds.current = [];
    setPreviewBossIdx(null);
    setLine(bossSays(bossMeta.def.key, me.targetLang, 'intro'));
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
      // it reacts to a strong hit, not to every one, so the player can keep the pace
      setLine(nextHp <= 0 ? bossSays(bossMeta.def.key, me.targetLang, 'end') : calc.isCrit || nextCombo === 2 ? bossSays(bossMeta.def.key, me.targetLang, 'hit') : '');
    } else {
      setCombo(0);
      setMissSeq((s) => s + 1);
      missedIds.current.push(currentQ.id);
      setLine(bossSays(bossMeta.def.key, me.targetLang, 'miss'));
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
    if (missedIds.current.length) await onAction('UPDATE_MISTAKES', { playerId: activePlayer, missed: missedIds.current });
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
    stopBossVoice();
    if (localBossHp > 0) setLine('');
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

  const stageBossDef =
    previewBossIdx !== null ? BOSS_ROSTER[previewBossIdx % BOSS_ROSTER.length] : bossMeta.def;
  const currentSlot = raid.bossIndex % BOSS_ROSTER.length;
  const isPreview = previewBossIdx !== null && previewBossIdx !== currentSlot;
  const stageNumber = (previewBossIdx ?? currentSlot) + 1;

  const speak = () => {
    setHeroHitSeq((n) => n + 1);
    setLine(bossSays(stageBossDef.key, me.targetLang, 'intro'));
  };
  const preview = (i: number) => {
    setShow3d(false);
    setPreviewBossIdx(i === currentSlot ? null : i);
    setLine(bossSays(BOSS_ROSTER[i].key, me.targetLang, 'intro'));
    document.querySelector('.bs-page')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  useEffect(() => stopBossVoice, []);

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
    <div className="bs-page">
      <section className="bs-page-top">
        {show3d && stageBossDef.key === 'nessie' ? (
          <Suspense fallback={<div className="bs" />}>
            <Boss3DCanvas variant="nessie" accent={stageBossDef.accent} hpPct={hpPct} hitSeq={heroHitSeq} height={500} onPoke={speak} />
          </Suspense>
        ) : (
          <BossStage boss={stageBossDef} hpPct={isPreview ? 100 : hpPct} pt={isPt} line={line} onPoke={speak}>
            <div className="bs-info">
              <p>{isPt ? `Boss ${stageNumber} de ${BOSS_ROSTER.length}, ${originName(stageBossDef.originBadge)}` : `Boss ${stageNumber} of ${BOSS_ROSTER.length}, ${originName(stageBossDef.originBadge)}`}</p>
              <h1>{isPt ? stageBossDef.namePt : stageBossDef.nameEn}</h1>
              {isPreview ? (
                <>
                  <p>{isPt ? stageBossDef.titlePt : stageBossDef.titleEn}. {(stageBossDef.baseHp / 1_000_000).toLocaleString(isPt ? 'pt-BR' : 'en-CA')} {isPt ? 'milhões de vida.' : 'million HP.'}</p>
                  <div className="th-row">
                    <button type="button" className="th-alt" onClick={() => { stopBossVoice(); setLine(''); setPreviewBossIdx(null); }}><ArrowLeft size={18} /> {isPt ? 'Boss atual' : 'Current boss'}</button>
                    <button type="button" className="th-alt" onClick={speak}><Volume2 size={18} /> {isPt ? 'Ouvir' : 'Hear it'}</button>
                  </div>
                </>
              ) : (
                <>
                  <div className="bs-hp" role="img" aria-label={`${hpPct}% HP`}>
                    <div><b>{raid.hp.toLocaleString(isPt ? 'pt-BR' : 'en-CA')} HP</b><span>{hpPct}%</span></div>
                    <i><i style={{ width: `${hpPct}%` }} /></i>
                  </div>
                  <p>{tagTeamActive && lastAttacker
                    ? isPt ? `${lastAttacker.name} atacou por último. Ataque agora e ganhe 35% de dano extra.` : `${lastAttacker.name} attacked last. Strike now for 35% extra damage.`
                    : isPt ? 'São seis perguntas. Cada acerto tira vida, e acertos seguidos batem mais forte.' : 'Six questions. Every right answer deals damage, and streaks hit harder.'}</p>
                  <div className="th-row">
                    <button type="button" className="th-go" onClick={startBossAttack}><Swords size={20} /> {isPt ? 'Atacar' : 'Attack'}</button>
                    <button type="button" className="th-alt" onClick={speak}><Volume2 size={18} /> {isPt ? 'Ouvir' : 'Hear it'}</button>
                  </div>
                </>
              )}
            </div>
          </BossStage>
        )}
        <div className="bs-links">
          <button type="button" className="pr-link" aria-expanded={showRules} onClick={() => setShowRules((v) => !v)}>{isPt ? 'Como funciona o dano' : 'How damage works'}</button>
          {stageBossDef.key === 'nessie' && <button type="button" className="pr-link" onClick={() => setShow3d((v) => !v)}>{show3d ? (isPt ? 'Ver a pintura' : 'See the painting') : isPt ? 'Ver em 3D' : 'See it in 3D'}</button>}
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

      <section>
        <div className="dash-head"><h2 className="dash-h2">{isPt ? `Os ${BOSS_ROSTER.length} bosses` : `All ${BOSS_ROSTER.length} bosses`}</h2><span className="muted small">{isPt ? 'Toque em um para ouvir a voz dele' : 'Pick one to hear its voice'}</span></div>
        <div className="bs-all">
          {BOSS_ROSTER.map((b, i) => {
            const current = i === currentSlot;
            const beaten = i < currentSlot || bossMeta.prestige > 1;
            return (
              <button key={b.key} type="button" className={`${stageNumber === i + 1 ? 'on' : ''} ${beaten && !current ? 'beaten' : ''}`} aria-pressed={stageNumber === i + 1} onClick={() => preview(i)}>
                <img src={`/bosses/${b.artVariant}.webp`} alt="" loading="lazy" />
                <span><b>{(isPt ? b.namePt : b.nameEn).split(/ \(|, /)[0]}</b><small>{current ? (isPt ? 'Lutando agora' : 'Fighting now') : beaten ? (isPt ? 'Derrotado' : 'Defeated') : originName(b.originBadge)}</small></span>
              </button>
            );
          })}
        </div>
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
              <text x="56" y="66" textAnchor="middle" fill="var(--ink-soft)" fontSize="12.5" fontWeight="700">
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
                      <span className="pill pill-coop" style={{ padding: '1px 7px', fontSize: 13 }}>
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
      {!battleOpen && !isPreview && (
        <div className="bs-dock"><button type="button" className="th-go" onClick={startBossAttack}><Swords size={20} /> {isPt ? 'Atacar' : 'Attack'}</button></div>
      )}

      {/* LIVE 3D BOSS COMBAT MODAL (Full-screen native mobile shell!) */}
      {battleOpen && (
        <div className="modal-backdrop">
          <div className="modal-card quiz-modal-card bs-fight" onClick={(e) => e.stopPropagation()}>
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
                  stopBossVoice();
                  setBattleOpen(false);
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="quiz-modal-body">
              {/* LIVE 3D ANIMATED BOSS INSIDE COMBAT MODAL */}
              <div className="bs-small"><BossStage boss={bossMeta.def} hpPct={modalHpPct} pt={isPt} line={line} hitSeq={hitSeq} missSeq={missSeq} damageText={lastHitPop?.text} isCrit={lastHitPop?.isCrit} /></div>

              <div className="stack-sm" style={{ gap: 4 }}>
                <div className="row-between xs mono" style={{ flexWrap: 'wrap', gap: 6 }}>
                  <span>HP: {localBossHp.toLocaleString('pt-BR')} / {raid.maxHp.toLocaleString('pt-BR')}</span>
                  <span style={{ color: '#ffd866', fontWeight: 800 }}>{totalDmg ? `-${totalDmg.toLocaleString('pt-BR')}` : ''}</span>
                </div>
                <div className="progress-track" style={{ height: 10 }}>
                  <div
                    style={{
                      width: `${modalHpPct}%`,
                      height: '100%',
                      background: '#ff6b6b',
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
                        <button className="btn btn-sm btn-primary" onClick={() => { stopBossVoice(); speakText(currentQ.audioText!, me.targetLang); }}>
                          <Volume2 size={14} /> Ouvir 1.0x
                        </button>
                        <button className="btn btn-sm" onClick={() => { stopBossVoice(); speakText(currentQ.audioText!, me.targetLang, { rate: 0.78 }); }}>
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
                    ? 'Finalizar o boss'
                    : idx + 1 >= questions.length
                      ? 'Ver resumo'
                      : 'Próximo golpe'}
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
