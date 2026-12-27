import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Mic, Snail, Volume2, X } from 'lucide-react';
import { PlayerProfile } from '../types';
import { playSfx } from '../utils/gameFx';
import { getSpeechRecognitionCtor, LiveSpeechController, scorePronunciationBest, speakText, startLiveSpeechSession, stopSpeaking } from '../utils/speech';
import { CREATURES, CreatureId } from './content';
import './training.css';
import { buildRun, clean, closeEnough, markSeen, nextSecret, Round, RunMode, sentenceWords } from './engine';

type Done = (ok: boolean, note?: React.ReactNode) => void;
interface GameProps<K extends Round['kind']> { round: Extract<Round, { kind: K }>; me: PlayerProfile; pt: boolean; locked: boolean; done: Done }

const face = (id: CreatureId) => `/faces/${id}.jpg`;
const T = (pt: boolean, a: string, b: string) => (pt ? a : b);

const TITLES: Record<Round['kind'], [string, string]> = {
  liar: ['Quem está mentindo?', 'Who’s lying?'],
  gossip: ['Áudio vazado', 'Leaked voice message'],
  reply: ['Responde essa', 'Say something back'],
  echo: ['Eco', 'Echo'],
  gap: ['O Saci roubou uma palavra', 'Saci stole a word'],
  pairs: ['Pares perdidos', 'Lost pairs'],
  bluff: ['Verdade ou blefe?', 'Truth or bluff?'],
  shout: ['Assuste o monstro', 'Scare the monster'],
};
const RULES: Record<Round['kind'], [string, string]> = {
  liar: ['Ouça os três depoimentos e aponte quem não bate com o fato.', 'Hear all three statements. Point at the one that doesn’t match the fact.'],
  gossip: ['Você não devia ter ouvido isso. O que foi dito?', 'You weren’t meant to hear this. What was said?'],
  reply: ['Ouça e escolha a resposta que faz sentido.', 'Listen, then pick the reply that works.'],
  echo: ['Monte o que você ouviu. Algumas palavras são intrusas.', 'Rebuild what you heard. Some of the words don’t belong.'],
  gap: ['Ouça e digite a palavra que sumiu.', 'Listen and type the missing word.'],
  pairs: ['Junte cada expressão ao seu sentido.', 'Match each expression to its meaning.'],
  bluff: ['Seis cartas, sete segundos cada. O sentido está certo?', 'Six cards, seven seconds each. Is the meaning right?'],
  shout: ['Diga a frase em voz alta e com vontade.', 'Say it out loud, like you mean it.'],
};

/* ---------- shared pieces ---------- */
function useVoice(me: PlayerProfile) {
  const [on, setOn] = useState<string | null>(null);
  useEffect(() => () => stopSpeaking(), []);
  const say = useCallback((key: string, text: string, who?: CreatureId, slow = false) => {
    const c = who && CREATURES[who];
    const started = speakText(text, me.targetLang, { pitch: c?.pitch, rate: (c?.rate ?? 1) * (slow ? 0.72 : 1), onStart: () => setOn(key), onEnd: () => setOn((k) => (k === key ? null : k)) });
    if (started) setOn(key);
  }, [me.targetLang]);
  return { on, say };
}

const VoiceMessage: React.FC<{ who: CreatureId; text: string; me: PlayerProfile; pt: boolean; reveal: boolean; auto?: boolean }> = ({ who, text, me, pt, reveal, auto = true }) => {
  const { on, say } = useVoice(me);
  const c = CREATURES[who];
  useEffect(() => {
    if (!auto) return;
    const t = window.setTimeout(() => say('v', text, who), 450);
    return () => window.clearTimeout(t);
  }, [text]); // eslint-disable-line
  const bars = useMemo(() => Array.from({ length: 34 }, (_, i) => 22 + ((text.charCodeAt(i % text.length) * (i + 3)) % 78)), [text]);
  return (
    <div className="tr-voice" style={{ '--c': c.accent } as React.CSSProperties}>
      <img src={face(who)} alt="" className={on ? 'talking' : ''} />
      <div>
        <strong>{c.name}</strong>
        <div className="tr-wave-row">
          <button type="button" className="tr-play" onClick={() => say('v', text, who)} aria-label={T(pt, `Ouvir ${c.name}`, `Play ${c.name}`)}><Volume2 size={24} /></button>
          <div className={`tr-wave ${on ? 'on' : ''}`} aria-hidden="true">{bars.map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${(i % 7) * 0.08}s` }} />)}</div>
          <button type="button" className="tr-slow" onClick={() => say('v', text, who, true)} aria-label={T(pt, 'Ouvir devagar', 'Play slowly')}><Snail size={22} /></button>
        </div>
        {reveal && <p lang={me.targetLang} className="tr-script">{text}</p>}
      </div>
    </div>
  );
};

/* ---------- games ---------- */
const Liar: React.FC<GameProps<'liar'>> = ({ round, me, pt, locked, done }) => {
  const { item } = round;
  const { on, say } = useVoice(me);
  const [heard, setHeard] = useState<number[]>([]);
  const [pick, setPick] = useState<number | null>(null);
  const all = heard.length === 3;
  return (
    <>
      <blockquote className="tr-fact" lang={me.targetLang}><span>{T(pt, 'O fato', 'The fact')}</span>{item.fact}</blockquote>
      <div className="tr-suspects">
        {item.lines.map((l, i) => {
          const c = CREATURES[l.who];
          const state = !locked ? '' : i === item.liar ? 'liar' : 'clear';
          return (
            <article key={l.who} className={`${state} ${pick === i ? 'picked' : ''}`} style={{ '--c': c.accent } as React.CSSProperties}>
              <button type="button" className="tr-mug" onClick={() => { say(String(i), l.text, l.who); setHeard((h) => (h.includes(i) ? h : [...h, i])); }} aria-label={T(pt, `Ouvir ${c.name}`, `Hear ${c.name}`)}>
                <img src={face(l.who)} alt="" className={on === String(i) ? 'talking' : ''} />
                <span>{heard.includes(i) ? <Check size={18} /> : <Volume2 size={18} />}{c.name}</span>
              </button>
              {locked ? <p lang={me.targetLang}>{l.text}</p> : (
                <button type="button" className="tr-accuse" disabled={!all} onClick={() => { setPick(i); done(i === item.liar, item.why); }}>{T(pt, 'É mentira!', 'Liar!')}</button>
              )}
            </article>
          );
        })}
      </div>
      {!all && <p className="tr-hint">{T(pt, `Toque nos rostos para ouvir (${heard.length}/3)`, `Tap the faces to listen (${heard.length}/3)`)}</p>}
    </>
  );
};

const Choice: React.FC<Omit<GameProps<'gossip'>, 'round'> & { round: Extract<Round, { kind: 'gossip' | 'reply' }> }> = ({ round, me, pt, locked, done }) => {
  const { item, order } = round;
  const [pick, setPick] = useState<number | null>(null);
  return (
    <>
      <VoiceMessage who={item.who} text={item.text} me={me} pt={pt} reveal={locked} />
      <div className="tr-options" lang={me.targetLang}>
        {order.map((o) => (
          <button key={o} type="button" disabled={locked} className={locked ? (o === 0 ? 'right' : o === pick ? 'wrong' : 'dim') : ''} onClick={() => { setPick(o); done(o === 0, item.why); }}>{item.options[o]}</button>
        ))}
      </div>
    </>
  );
};

const Echo: React.FC<GameProps<'echo'>> = ({ round, me, pt, locked, done }) => {
  const [picked, setPicked] = useState<number[]>([]);
  const target = sentenceWords(round.item.text).map(clean).join(' ');
  const check = () => {
    const ok = picked.map((i) => clean(round.tiles[i])).join(' ') === target;
    done(ok, <><b lang={me.targetLang}>{round.item.text}</b><br />{round.item.translation}</>);
  };
  return (
    <>
      <VoiceMessage who={round.who} text={round.item.text} me={me} pt={pt} reveal={false} />
      <div className="tr-line" lang={me.targetLang} aria-label={T(pt, 'Sua frase', 'Your sentence')}>
        {picked.map((i) => <button key={i} type="button" disabled={locked} onClick={() => setPicked((p) => p.filter((x) => x !== i))}>{round.tiles[i]}</button>)}
      </div>
      <div className="tr-tiles" lang={me.targetLang}>
        {round.tiles.map((w, i) => <button key={i} type="button" className={picked.includes(i) ? 'used' : ''} disabled={locked || picked.includes(i)} onClick={() => { playSfx('click'); setPicked((p) => [...p, i]); }}>{w}</button>)}
      </div>
      {!locked && <button type="button" className="tr-go" disabled={picked.length < 2} onClick={check}>{T(pt, 'Conferir', 'Check')}</button>}
    </>
  );
};

const Gap: React.FC<GameProps<'gap'>> = ({ round, me, pt, locked, done }) => {
  const [v, setV] = useState('');
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (v.trim() && !locked) done(closeEnough(v, round.word), <><b lang={me.targetLang}>{round.item.text}</b><br />{round.item.translation}</>); }}>
      <VoiceMessage who="saci" text={round.item.text} me={me} pt={pt} reveal={false} />
      <p className="tr-gap" lang={me.targetLang}>
        {round.before}
        <input id="tr-gap" value={v} onChange={(e) => setV(e.target.value)} readOnly={locked} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} style={{ width: `${Math.max(5, round.word.length + 2)}ch` }} aria-label={T(pt, 'Palavra que falta', 'Missing word')} />
        {round.after}
      </p>
      {!locked && <button type="submit" className="tr-go" disabled={!v.trim()}>{T(pt, 'Pegar de volta', 'Take it back')}</button>}
    </form>
  );
};

const Pairs: React.FC<GameProps<'pairs'>> = ({ round, me, pt, locked, done }) => {
  const [sel, setSel] = useState<{ side: 'l' | 'r'; n: number } | null>(null);
  const [ok, setOk] = useState<number[]>([]);
  const [bad, setBad] = useState<string | null>(null);
  const misses = useRef<Set<number>>(new Set());
  const tap = (side: 'l' | 'r', n: number) => {
    if (locked || ok.includes(n)) return;
    if (side === 'l') speakText(round.pairs[n].term, me.targetLang);
    if (!sel || sel.side === side) return setSel({ side, n });
    setSel(null);
    if (sel.n === n) {
      playSfx('click');
      const next = [...ok, n];
      setOk(next);
      if (next.length === round.pairs.length) {
        const lost = [...misses.current].map((i) => round.pairs[i]);
        done(lost.length <= 1, lost.length ? lost.map((p) => <span key={p.term} className="tr-recap"><b lang={me.targetLang}>{p.term}</b> = {p.meaning}</span>) : T(pt, 'Nenhum tropeço.', 'Not one slip.'));
      }
    } else {
      playSfx('wrong');
      misses.current.add(side === 'l' ? n : sel.n);
      setBad(`${side === 'l' ? n : sel.n}-${side === 'r' ? n : sel.n}`);
      window.setTimeout(() => setBad(null), 420);
    }
  };
  const cls = (side: 'l' | 'r', n: number) => `${ok.includes(n) ? 'gone' : ''} ${sel?.side === side && sel.n === n ? 'sel' : ''} ${bad && bad.split('-')[side === 'l' ? 0 : 1] === String(n) ? 'bad' : ''}`;
  return (
    <div className="tr-pairs">
      <div lang={me.targetLang}>{round.pairs.map((p, n) => <button key={n} type="button" className={cls('l', n)} disabled={ok.includes(n)} onClick={() => tap('l', n)}>{p.term}</button>)}</div>
      <div>{round.right.map((n) => <button key={n} type="button" className={cls('r', n)} disabled={ok.includes(n)} onClick={() => tap('r', n)}>{round.pairs[n].meaning}</button>)}</div>
    </div>
  );
};

const BLUFF_MS = 7000;
const Bluff: React.FC<GameProps<'bluff'>> = ({ round, me, pt, locked, done }) => {
  const [n, setN] = useState(0);
  const [flash, setFlash] = useState<'ok' | 'no' | ''>('');
  const lost = useRef<number[]>([]);
  const busy = useRef(false);
  const card = round.cards[n];
  const answer = (saidTrue: boolean | null) => {
    if (busy.current || locked) return;
    busy.current = true;
    const right = saidTrue !== null && saidTrue === (card.shown === card.meaning);
    if (!right) lost.current.push(n);
    playSfx(right ? 'correct' : 'wrong');
    setFlash(right ? 'ok' : 'no');
    window.setTimeout(() => {
      setFlash('');
      busy.current = false;
      if (n + 1 < round.cards.length) return setN(n + 1);
      const l = lost.current.map((i) => round.cards[i]);
      done(l.length <= 2, l.length ? l.map((p) => <span key={p.term} className="tr-recap"><b lang={me.targetLang}>{p.term}</b> = {p.meaning}</span>) : T(pt, 'Seis de seis.', 'Six out of six.'));
    }, right ? 380 : 900);
  };
  const ref = useRef(answer);
  ref.current = answer;
  useEffect(() => {
    if (locked) return;
    speakText(card.term, me.targetLang);
    const t = window.setTimeout(() => ref.current(null), BLUFF_MS);
    return () => window.clearTimeout(t);
  }, [n, locked]); // eslint-disable-line
  return (
    <>
      <div key={n} className={`tr-bluff ${flash}`}>
        <span>{n + 1}/{round.cards.length}</span>
        <strong lang={me.targetLang}>{card.term}</strong>
        <p>{flash === 'no' ? card.meaning : card.shown}</p>
        {!locked && !flash && <i style={{ animationDuration: `${BLUFF_MS}ms` }} />}
      </div>
      {!locked && <div className="tr-two"><button type="button" className="no" onClick={() => answer(false)}>{T(pt, 'Blefe', 'Bluff')}</button><button type="button" className="yes" onClick={() => answer(true)}>{T(pt, 'Verdade', 'Truth')}</button></div>}
    </>
  );
};

const Shout: React.FC<GameProps<'shout'>> = ({ round, me, pt, locked, done }) => {
  const [live, setLive] = useState('');
  const [rec, setRec] = useState(false);
  const [msg, setMsg] = useState('');
  const ctrl = useRef<LiveSpeechController | null>(null);
  useEffect(() => () => ctrl.current?.abort(), []);
  const go = () => {
    if (rec) return ctrl.current?.stopAndEvaluate();
    stopSpeaking();
    setLive('');
    setMsg('');
    ctrl.current = startLiveSpeechSession(me.targetLang, {
      onInterim: setLive,
      onComplete: (h) => {
        setRec(false);
        if (!h.length) return setMsg(T(pt, 'Não ouvi nada. Tente de novo, mais perto do microfone.', 'I heard nothing. Try again, closer to the mic.'));
        const best = scorePronunciationBest(round.item.text, h);
        done(best.score >= 70, <><span className="tr-said" lang={me.targetLang}>{best.words.map((w, i) => <span key={i} className={w.matched ? '' : 'miss'}>{w.word} </span>)}</span>{T(pt, `${best.score}% das palavras saíram claras.`, `${best.score}% of the words came out clear.`)}</>);
      },
      onError: () => { setRec(false); setMsg(T(pt, 'O microfone não abriu. Libere o acesso no navegador ou pule esta.', 'The mic didn’t open. Allow it in the browser, or skip this one.')); },
    });
    if (ctrl.current) setRec(true);
  };
  return (
    <div className="tr-shout">
      <p lang={me.targetLang}>{round.item.text}</p>
      <small>{round.item.translation}</small>
      {!locked && (
        <>
          <button type="button" className={`tr-mic ${rec ? 'on' : ''}`} onClick={go} aria-label={rec ? T(pt, 'Terminei de falar', 'Done speaking') : T(pt, 'Falar', 'Speak')}><Mic size={38} /></button>
          <p className="tr-hint" role="status">{msg || live || (rec ? T(pt, 'Estou ouvindo…', 'Listening…') : T(pt, 'Toque e fale', 'Tap and speak'))}</p>
          <div className="tr-row">
            <button type="button" className="tr-quiet" onClick={() => speakText(round.item.text, me.targetLang)}><Volume2 size={18} /> {T(pt, 'Ouvir antes', 'Hear it first')}</button>
            <button type="button" className="tr-quiet" onClick={() => done(false, T(pt, 'Sem problema. Essa fica para outra hora.', 'No problem. Another time.'))}>{T(pt, 'Não posso falar agora', 'I can’t speak now')}</button>
          </div>
        </>
      )}
    </div>
  );
};

const GAMES = { liar: Liar, gossip: Choice, reply: Choice, echo: Echo, gap: Gap, pairs: Pairs, bluff: Bluff, shout: Shout } as unknown as Record<Round['kind'], React.FC<GameProps<any>>>;

const heroOf = (r: Round): CreatureId =>
  r.kind === 'liar' ? r.item.lines[1].who : r.kind === 'gossip' || r.kind === 'reply' ? r.item.who : r.kind === 'echo' ? r.who : r.kind === 'gap' ? 'saci' : r.kind === 'pairs' ? 'cuca' : r.kind === 'bluff' ? 'curupira' : 'wendigo';

/* ---------- the run ---------- */
export const TrainingRun: React.FC<{
  me: PlayerProfile; mode: RunMode; pt: boolean;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
  onClose: () => void;
}> = ({ me, mode, pt, onAction, onClose }) => {
  const start = () => buildRun(me, mode, !!getSpeechRecognitionCtor());
  const [queue, setQueue] = useState<Round[]>(start);
  const [planned, setPlanned] = useState(queue.length);
  const [at, setAt] = useState(0);
  const [result, setResult] = useState<{ ok: boolean; note?: React.ReactNode; gain: number } | null>(null);
  const [combo, setCombo] = useState(0);
  const [xp, setXp] = useState(0);
  const [hits, setHits] = useState(0);
  const [secret, setSecret] = useState<ReturnType<typeof nextSecret>>(null);
  const [saved, setSaved] = useState<'saving' | 'ok' | 'fail'>('saving');
  const t0 = useRef(Date.now());
  const nextRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const over = at >= queue.length;
  const round = queue[at];
  const retry = at >= planned;

  useEffect(() => {
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    boxRef.current?.focus();
    return () => { document.body.style.overflow = old; stopSpeaking(); };
  }, []);
  useEffect(() => { if (result) nextRef.current?.focus(); }, [result]);

  const done: Done = (ok, note) => {
    if (result) return;
    stopSpeaking();
    const streak = ok ? combo + 1 : 0;
    const gain = ok ? (retry ? 5 : 8 + Math.min(4, streak - 1) * 2) : 0;
    setCombo(streak);
    setXp((x) => x + gain);
    if (ok && !retry) setHits((h) => h + 1);
    // a missed round comes back once, at the end
    if (!ok && !retry && round.kind !== 'shout' && round.kind !== 'pairs' && round.kind !== 'bluff') setQueue((q) => [...q, { ...round }]);
    markSeen(me.targetLang, round.id);
    playSfx(ok ? (streak >= 3 ? 'chest' : 'correct') : 'wrong');
    setResult({ ok, note, gain });
  };

  const advance = () => {
    setResult(null);
    boxRef.current?.scrollTo(0, 0);
    const n = at + 1;
    setAt(n);
    if (n < queue.length) return;
    const s = nextSecret(me, me.targetLang);
    setSecret(s);
    setSaved('saving');
    playSfx('victory');
    onAction('COMPLETE_RUN', {
      playerId: me.id, xp: xp + 20, minutes: Math.max(1, Math.round((Date.now() - t0.current) / 60000)), mode,
      secret: s?.key, secretLabel: s ? CREATURES[s.who].name : undefined,
    }).then((r) => setSaved(r ? 'ok' : 'fail'));
  };
  const again = () => {
    const q = start();
    t0.current = Date.now();
    setQueue(q); setPlanned(q.length); setAt(0); setResult(null); setCombo(0); setXp(0); setHits(0);
  };

  const Game = round && GAMES[round.kind];
  const bg = over ? secret?.who || 'nessie' : heroOf(round);
  return (
    <div className="tr" role="dialog" aria-modal="true" aria-label={T(pt, 'Treino', 'Training')} ref={boxRef} tabIndex={-1} style={{ '--c': CREATURES[bg].accent } as React.CSSProperties} onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div className="tr-bg" style={{ backgroundImage: `url(/bosses/${bg}.jpg)` }} aria-hidden="true" />
      <header>
        <button type="button" className="tr-x" onClick={onClose} aria-label={T(pt, 'Sair do treino', 'Leave training')}><X size={22} /></button>
        <div className="tr-bar" role="progressbar" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={Math.min(at, queue.length)}><i style={{ width: `${((at + (result ? 1 : 0)) / queue.length) * 100}%` }} /></div>
        <span className={`tr-combo ${combo >= 2 ? 'hot' : ''}`}>{combo >= 2 ? `${combo}×` : `${xp} XP`}</span>
      </header>

      {!over && (
        <main key={at} className="tr-stage">
          <div className="tr-title">
            <h1>{TITLES[round.kind][pt ? 0 : 1]}</h1>
            <p>{retry ? T(pt, 'Revanche! ', 'Rematch! ') : ''}{RULES[round.kind][pt ? 0 : 1]}</p>
          </div>
          <Game round={round} me={me} pt={pt} locked={!!result} done={done} />
        </main>
      )}
      {!over && result && (
        <footer className={result.ok ? 'ok' : 'no'} role="status">
          <div>
            <strong>{result.ok ? (combo >= 3 ? T(pt, `${combo} seguidas!`, `${combo} in a row!`) : T(pt, 'Isso!', 'Yes!')) : T(pt, 'Essa escapou.', 'That one got away.')}{result.gain ? ` +${result.gain} XP` : ''}</strong>
            {result.note && <p>{result.note}</p>}
          </div>
          <button ref={nextRef} type="button" className="tr-go" onClick={advance}>{at + 1 < queue.length ? T(pt, 'Próxima', 'Next') : T(pt, 'Ver o segredo', 'See the secret')} <ArrowRight size={20} /></button>
        </footer>
      )}

      {over && (
        <main className="tr-stage tr-end">
          {secret ? (
            <>
              <img src={face(secret.who)} alt="" />
              <h1>{T(pt, `Segredo de ${CREATURES[secret.who].name}`, `${CREATURES[secret.who].name}’s secret`)}</h1>
              <p className="tr-secret" lang={me.targetLang}>{secret.text}</p>
              <button type="button" className="tr-quiet" onClick={() => speakText(secret.text, me.targetLang)}><Volume2 size={18} /> {T(pt, 'Ouvir', 'Listen')}</button>
            </>
          ) : <h1>{T(pt, 'Você já sabe todos os segredos', 'You know every secret')}</h1>}
          <p className="tr-score">{T(pt, `${hits} de ${planned} de primeira`, `${hits} of ${planned} first try`)}, +{xp + 20} XP</p>
          {saved === 'fail' && <p className="tr-hint">{T(pt, 'Sem conexão com o servidor: este treino não foi salvo.', 'No connection to the server: this run was not saved.')}</p>}
          <div className="tr-row">
            <button type="button" className="tr-go" onClick={again}>{T(pt, 'Mais uma', 'One more')}</button>
            <button type="button" className="tr-quiet" onClick={onClose}>{T(pt, 'Voltar', 'Back')}</button>
          </div>
        </main>
      )}
    </div>
  );
};
