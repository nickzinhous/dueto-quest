import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Volume2, X } from 'lucide-react';
import { CefrLevel, PlayerProfile, RoomState } from '../types';
import { createInitialBossRaidState, getBossMeta } from '../data/bosses';
import { accepts, fullText, kindOf, markSeen, noteForm, pickItems, pickMix, TrainingDef, TrainingItem, TrainingKind, TRAININGS } from '../data/trainings';
import { shuffle } from '../data/rankedEngine';
import { BossStage } from '../components/BossStage';
import { bossSays, stopBossVoice } from '../utils/bossVoice';
import { levelOf } from '../utils/nextUp';
import { playSfx } from '../utils/gameFx';
import { speakText, stopSpeaking } from '../utils/speech';
import './lessons.css';
import './training.css';

/** What a right answer takes from the team's boss, by level. */
const DAMAGE: Record<CefrLevel, number> = { A1: 4000, A2: 5000, B1: 7000, B2: 9000, C1: 12000 };
const SECONDS = 60;

/** The sentence as it should be. */
const rightOf = (x: TrainingItem) => (x.ask === 'hear' || x.ask === 'judge' ? x.answers[0] : fullText(x));

/** One training: a series of quick items against the boss the team is fighting. */
export const TrainingRun: React.FC<{
  me: PlayerProfile; room: RoomState; training: TrainingDef; pt: boolean;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
  onAgain: () => void;
  onClose: () => void;
}> = ({ me, room, training, pt, onAction, onAgain, onClose }) => {
  const T = (a: string, b: string) => (pt ? a : b);
  const lang = me.targetLang;
  // The boss stays the same until the round closes, even if it falls meanwhile.
  const [raid] = useState(() => room.bossRaid || createInitialBossRaidState());
  const boss = useMemo(() => getBossMeta(raid.bossIndex).def, [raid]);
  const timed = training.id === 'flash';
  const levelFor = (kind: TrainingKind) => levelOf(me, kind === 'sounds' ? 'listening' : kind === 'pairs' || kind === 'words' ? 'vocab' : 'grammar');
  const results = useRef<{ kind: TrainingKind; ok: boolean }[]>([]);
  const [items, setItems] = useState<TrainingItem[]>(() => (training.id === 'mix' ? pickMix(lang, levelFor) : pickItems(lang, training.id, levelFor(training.id), training.count)));
  const [planned] = useState(items.length);
  const [at, setAt] = useState(0);
  const [verdict, setVerdict] = useState<null | { ok: boolean; got?: string }>(null);
  const [right, setRight] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [missed, setMissed] = useState<TrainingItem[]>([]);
  const [damage, setDamage] = useState(0);
  const [hit, setHit] = useState(0);
  const [miss, setMiss] = useState(0);
  const [line, setLine] = useState('');
  const [left, setLeft] = useState(SECONDS);
  const [over, setOver] = useState(false);
  const [saved, setSaved] = useState(true);
  const started = useRef(Date.now());
  const ended = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const item = items[at];
  const name = (pt ? boss.namePt : boss.nameEn).split(/ \(|, /)[0];

  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    box.current?.focus();
    return () => { document.body.style.overflow = before; stopSpeaking(); stopBossVoice(); };
  }, []);
  useEffect(() => { if (verdict) next.current?.focus({ preventScroll: true }); }, [verdict]);
  useEffect(() => {
    if (!timed || over) return;
    const end = Date.now() + SECONDS * 1000;
    const t = window.setInterval(() => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); setLeft(s); if (!s) setOver(true); }, 200);
    return () => window.clearInterval(t);
  }, [timed, over]);
  useEffect(() => { if (over) void finish(); }, [over]);

  // The boss of this round has one life point per item. For the timed one, fifteen right answers beat it.
  const goal = timed ? 15 : training.id === 'cloze' ? items[0]?.gaps?.length || 1 : planned;
  const hp = Math.max(0, 100 - (right / goal) * 100);

  const strike = (points: number, level: CefrLevel) => {
    const d = Math.round(points * DAMAGE[level] * (timed ? 0.3 : 1));
    setRight((n) => n + points);
    setDamage((n) => n + d);
    setHit((n) => n + 1);
    if (right + points >= goal) setLine(bossSays(boss.key, lang, 'end'));
  };
  const answer = (ok: boolean, got?: string, points = ok ? 1 : 0, of = 1) => {
    if (verdict || over) return;
    stopSpeaking();
    const again = missed.includes(item);
    setAnswered((n) => n + (again ? 0 : of));
    playSfx(ok ? 'correct' : 'wrong');
    if (!again) results.current.push({ kind: kindOf(item.id), ok });
    if (points && !again) strike(points, item.level);
    if (!ok) {
      setMiss((n) => n + 1);
      if (!again) {
        setMissed((m) => [...m, item]);
        // what was missed comes back once, at the end
        if (!timed && item.ask !== 'gaps') setItems((list) => [...list, item]);
      }
    }
    if (timed) { setAt((n) => n + 1); if (at + 1 >= items.length) setOver(true); return; }
    setVerdict({ ok, got });
    if (item.ask !== 'gaps' && item.ask !== 'hear') speakText(rightOf(item), lang);
  };
  const go = () => {
    stopSpeaking();
    setVerdict(null);
    box.current?.scrollTo(0, 0);
    if (at + 1 >= items.length) setOver(true);
    else setAt(at + 1);
  };
  async function finish() {
    if (ended.current) return;
    ended.current = true;
    playSfx('chest');
    markSeen(items.slice(0, timed ? at : items.length).map((x) => x.id));
    noteForm(results.current);
    if (!answered) return;
    const ok = await onAction('COMPLETE_PRACTICE', { playerId: me.id, kind: 'training', xp: 5 + right * 3, minutes: Math.max(1, Math.round((Date.now() - started.current) / 60000)) });
    setSaved(Boolean(ok));
    if (ok && damage) await onAction('BOSS_RAID_ATTACK', { playerId: me.id, training: true, damage, hits: right, total: Math.max(answered, right), langMode: 'target' });
    const ids = missed.map((x) => x.id).filter((id) => id.startsWith('dr-'));
    if (ids.length) await onAction('UPDATE_MISTAKES', { playerId: me.id, missed: ids });
  }

  const title = pt ? training.pt[0] : training.en[0];
  const kindName = (x: TrainingItem) => { const t = TRAININGS.find((d) => d.id === kindOf(x.id))!; return pt ? t.pt[0] : t.en[0]; };
  return (
    <div className="pr tr" role="dialog" aria-modal="true" aria-label={title} ref={box} tabIndex={-1} onKeyDown={(e) => {
      if (e.key === 'Escape') return onClose();
      if (verdict || over || (e.target as HTMLElement).tagName === 'INPUT') return;
      const n = Number(e.key) - 1;
      if ((item.ask === 'pick' || item.ask === 'hear') && item.options![n]) answer(item.options![n] === item.answers[0], item.options![n]);
      if (item.ask === 'judge' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) answer((e.key === 'ArrowRight') === (item.text === item.answers[0]));
    }}>
      <header>
        <button type="button" className="btn btn-icon btn-ghost" onClick={onClose} aria-label={T('Fechar', 'Close')}><X size={22} /></button>
        <div className="pr-bar" role="progressbar" aria-label={timed ? T('Tempo', 'Time') : T('Progresso', 'Progress')} aria-valuemin={0} aria-valuemax={timed ? SECONDS : items.length} aria-valuenow={timed ? left : at}><i style={{ width: `${over ? 100 : timed ? (left / SECONDS) * 100 : (at / items.length) * 100}%` }} /></div>
        <span className="pr-count">{timed ? `${left}s` : `${Math.min(at + 1, items.length)}/${items.length}`}</span>
      </header>

      <main>
        {!over && item && (
          <div className="tr-q" key={`${at}`}>
            <p className="pr-meta">{at >= planned && !timed ? T('De novo, para fixar', 'Once more, to make it stick') : training.id === 'mix' ? (item.ask === 'judge' ? T('Esta frase está certa?', 'Is this sentence right?') : kindName(item)) : title}</p>
            {item.ask === 'judge' && (
              <>
                {item.hint && <p className="pr-hint">{item.hint}</p>}
                <h2 className="tr-big" lang={lang}>{item.text}</h2>
                <div className="tr-two"><button type="button" onClick={() => answer(item.text !== item.answers[0])}><X size={22} /> {T('Errada', 'Wrong')}</button><button type="button" onClick={() => answer(item.text === item.answers[0])}><Check size={22} /> {T('Certa', 'Right')}</button></div>
              </>
            )}
            {item.ask === 'pick' && (
              <>
                <h2 className="tr-big" lang={lang}>{verdict ? fullText(item) : item.text}</h2>
                <Options item={item} verdict={verdict} onPick={(o) => answer(o === item.answers[0], o)} />
              </>
            )}
            {item.ask === 'hear' && <Hear item={item} me={me} pt={pt} verdict={verdict} onPick={(o) => answer(o === item.answers[0], o)} />}
            {item.ask === 'order' && <Order item={item} pt={pt} lang={lang} locked={Boolean(verdict)} onDone={(s) => answer(s === item.text, s)} />}
            {item.ask === 'type' && <Type item={item} pt={pt} lang={lang} locked={Boolean(verdict)} onDone={(s) => answer(accepts(item, s), s)} />}
            {item.ask === 'gaps' && <Gaps item={item} pt={pt} lang={lang} locked={Boolean(verdict)} onDone={(n) => answer(n / item.gaps!.length >= 0.7, undefined, n, item.gaps!.length)} />}
          </div>
        )}

        {over && (
          <div className="tr-q">
            <p className="pr-meta">{title}</p>
            <h1>{hp <= 0 ? T(`${name}: derrotado`, `${name}: defeated`) : answered ? T(`${right} de ${answered} certas`, `${right} of ${answered} right`) : T('Nenhuma resposta desta vez', 'No answers this time')}</h1>
            {damage > 0 && <p className="pr-lead">{T(`${(damage / 1000).toLocaleString('pt-BR')} mil de dano no boss da equipe.`, `${(damage / 1000).toLocaleString('en-CA')}k damage to the team’s boss.`)}</p>}
            {training.id === 'mix' && answered > 0 && <ul className="tr-kinds">{TRAININGS.map((t) => { const r = results.current.filter((x) => x.kind === t.id); return r.length > 0 && <li key={t.id}><span>{pt ? t.pt[0] : t.en[0]}</span><b>{r.filter((x) => x.ok).length}/{r.length}</b></li>; })}</ul>}
            {!saved && <p className="pr-hint">{T('Sem conexão com o servidor: este resultado não foi salvo.', 'No connection to the server: this result was not saved.')}</p>}
            <div className="pr-row">
              <button type="button" className="btn btn-gold pr-main" onClick={onClose}>{T('Concluir', 'Finish')}</button>
              <button type="button" className="btn pr-main" onClick={onAgain}><RotateCcw size={18} /> {T('Mais uma', 'Another round')}</button>
            </div>
            {missed.length > 0 && missed[0].ask !== 'gaps' && (
              <section>
                <h2>{T('Para lembrar', 'Worth remembering')}</h2>
                <ul className="tr-list">{missed.slice(0, 12).map((x) => { const s = rightOf(x); return <li key={x.id}><button type="button" className="tu-ic" onClick={() => speakText(s, lang)} aria-label={T('Ouvir', 'Listen')}><Volume2 size={18} /></button><p><b lang={lang}>{s}</b>{x.why}</p></li>; })}</ul>
              </section>
            )}
          </div>
        )}

        <div className="tr-boss bs-small">
          <BossStage boss={boss} hpPct={hp} pt={pt} hitSeq={hit} missSeq={miss} damageText={hit ? T('Acertou', 'Hit') : null} onPoke={() => setLine(bossSays(boss.key, lang, 'intro'))} />
          <div className="tr-hp"><span>{name}</span><i><u style={{ width: `${hp}%` }} /></i></div>
          {line && <p className="tr-line-said" aria-live="polite">{line}</p>}
        </div>
      </main>

      {verdict && !over && (
        <footer className={verdict.ok ? 'ok' : 'no'} role="status">
          <div>
            <strong>{verdict.ok ? T('Certo', 'Correct') : T('Ainda não', 'Not yet')}</strong>
            {item.ask === 'hear' ? <p>{T('Era', 'It was')} <b lang={lang}>{item.answers[0]}</b>. {item.why}</p> : item.ask === 'gaps' ? <p>{T('As lacunas mostram a palavra certa.', 'The gaps show the right word.')}</p> : <p>{(!verdict.ok || (item.ask === 'judge' && item.text !== item.answers[0])) && <b lang={lang}>{rightOf(item)} </b>}{item.why}</p>}
          </div>
          <button ref={next} type="button" className="btn btn-gold" onClick={go}>{at + 1 < items.length ? T('Continuar', 'Continue') : T('Ver resultado', 'See result')} <ArrowRight size={18} /></button>
        </footer>
      )}
    </div>
  );
};

type V = null | { ok: boolean; got?: string };
const Options: React.FC<{ item: TrainingItem; verdict: V; onPick: (o: string) => void }> = ({ item, verdict, onPick }) => (
  <div className="pr-options tr-opts">
    {item.options!.map((o, i) => (
      <button key={o} type="button" disabled={Boolean(verdict)} className={!verdict ? '' : o === item.answers[0] ? 'right' : o === verdict.got ? 'wrong' : 'dim'} onClick={() => onPick(o)}><span aria-hidden="true">{i + 1}</span>{o}</button>
    ))}
  </div>
);

const Hear: React.FC<{ item: TrainingItem; me: PlayerProfile; pt: boolean; verdict: V; onPick: (o: string) => void }> = ({ item, me, pt, verdict, onPick }) => {
  const say = (w: string) => speakText(w, me.targetLang);
  useEffect(() => { const t = window.setTimeout(() => say(item.answers[0]), 350); return () => window.clearTimeout(t); }, [item]);
  return (
    <>
      <h2>{pt ? 'Qual palavra você ouviu?' : 'Which word did you hear?'}</h2>
      <button type="button" className="tr-play" onClick={() => say(item.answers[0])}><Volume2 size={26} /> {pt ? 'Ouvir de novo' : 'Hear it again'}</button>
      <Options item={item} verdict={verdict} onPick={onPick} />
      {verdict && <div className="pr-row">{item.options!.map((o) => <button key={o} type="button" className="btn btn-sm" onClick={() => say(o)}><Volume2 size={16} /> {o}</button>)}</div>}
    </>
  );
};

interface Ask<R> { item: TrainingItem; pt: boolean; lang: string; locked: boolean; onDone: (r: R) => void }
const Order: React.FC<Ask<string>> = ({ item, pt, lang, locked, onDone }) => {
  const words = useMemo(() => { const w = item.text.split(' ').map((t, i) => ({ t, i })); let s = shuffle(w); while (w.length > 2 && s.every((x, i) => x.t === w[i].t)) s = shuffle(w); return s; }, [item]);
  const [put, setPut] = useState<typeof words>([]);
  return (
    <>
      <h2>{item.hint}</h2>
      <div className="tr-line" lang={lang} aria-label={pt ? 'Sua frase' : 'Your sentence'}>{put.map((w) => <button key={w.i} type="button" disabled={locked} onClick={() => setPut(put.filter((x) => x !== w))}>{w.t}</button>)}{!put.length && <span>{pt ? 'Toque nas palavras' : 'Tap the words'}</span>}</div>
      <div className="tr-tiles" lang={lang}>{words.map((w) => <button key={w.i} type="button" disabled={locked || put.includes(w)} className={put.includes(w) ? 'used' : ''} onClick={() => setPut([...put, w])}>{w.t}</button>)}</div>
      {!locked && <button type="button" className="btn btn-gold pr-main" disabled={put.length < words.length} onClick={() => onDone(put.map((w) => w.t).join(' '))}>{pt ? 'Conferir' : 'Check'}</button>}
    </>
  );
};

const Type: React.FC<Ask<string>> = ({ item, pt, lang, locked, onDone }) => {
  const [v, setV] = useState('');
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus({ preventScroll: true }), [item]);
  const [a, b] = item.text.split('___');
  return (
    <form className="pr-form" onSubmit={(e) => { e.preventDefault(); if (v.trim() && !locked) onDone(v); }}>
      {item.hint && <p className="pr-hint">{pt ? 'Mesma ideia desta frase:' : 'Same idea as this sentence:'}</p>}
      {item.hint && <h2 lang={lang}>{item.hint}</h2>}
      <p className="tr-gap" lang={lang}>{a}<u>{locked ? item.answers[0] : v || '\u00a0'}</u>{b}</p>
      <p className="pr-hint">{item.hint ? (pt ? 'Use a palavra' : 'Use the word') : pt ? 'Mude a forma da palavra' : 'Change the form of the word'} <b className="tr-key" lang={lang}>{item.key}</b></p>
      <input ref={input} className="input tr-in" value={v} onChange={(e) => setV(e.target.value)} readOnly={locked} lang={lang} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-label={pt ? 'O que falta na frase' : 'What is missing'} placeholder={pt ? 'Só o que falta' : 'Only what is missing'} />
      {!locked && <div className="pr-row"><button type="submit" className="btn btn-gold pr-main" disabled={!v.trim()}>{pt ? 'Conferir' : 'Check'}</button><button type="button" className="btn pr-main" onClick={() => onDone('')}>{pt ? 'Não sei' : 'I don’t know'}</button></div>}
    </form>
  );
};

const Gaps: React.FC<Ask<number>> = ({ item, pt, lang, locked, onDone }) => {
  const [v, setV] = useState<string[]>(() => item.gaps!.map(() => ''));
  const ok = (i: number) => accepts({ answers: item.gaps![i], text: '' }, v[i]);
  const parts = item.text.split(/\{.+?\}/);
  return (
    <form className="pr-form" onSubmit={(e) => { e.preventDefault(); if (!locked) onDone(item.gaps!.filter((_, i) => ok(i)).length); }}>
      <h2>{item.hint}</h2>
      <p className="pr-hint">{pt ? 'Uma palavra em cada espaço.' : 'One word in each gap.'}</p>
      <p className="tr-text" lang={lang}>{parts.map((p, i) => <React.Fragment key={i}>{p}{i < item.gaps!.length && (locked
        ? <b className={ok(i) ? 'ok' : 'no'}>{!ok(i) && v[i] && <s>{v[i]}</s>} {ok(i) ? v[i] : item.gaps![i][0]}</b>
        : <input value={v[i]} onChange={(e) => setV(v.map((x, n) => (n === i ? e.target.value : x)))} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-label={pt ? `Lacuna ${i + 1}` : `Gap ${i + 1}`} />)}</React.Fragment>)}</p>
      {!locked && <button type="submit" className="btn btn-gold pr-main" disabled={!v.some((x) => x.trim())}>{pt ? 'Conferir' : 'Check'}</button>}
    </form>
  );
};
