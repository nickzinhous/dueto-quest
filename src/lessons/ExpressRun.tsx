import React, { useEffect, useRef, useState } from 'react';
import { Check, Mic, RotateCcw, Square, Volume2, X } from 'lucide-react';
import { PlayerProfile } from '../types';
import { ExpressTask, TARGET } from '../data/express';
import { Fixes, fixCards } from '../components/Fixes';
import { askAi, useAiReady } from '../utils/ai';
import { playSfx } from '../utils/gameFx';
import { Fix, selfCheck, SelfCheck } from '../utils/selfCheck';
import { LiveSpeechController, speakText, startLiveSpeechSession, stopSpeaking } from '../utils/speech';
import { SpeakButton } from './SpeakButton';
import './lessons.css';
import './express.css';

interface Coach { estimatedLevel: string; polished: string; changes: Fix[]; praise: string }
interface Attempt { text: string; seconds: number; check: SelfCheck }

/** One speaking or writing task: prepare, answer, see the correction, and do it again better. */
export const ExpressRun: React.FC<{
  me: PlayerProfile; task: ExpressTask; pt: boolean;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
  onNext: () => void;
  onClose: () => void;
}> = ({ me, task, pt, onAction, onNext, onClose }) => {
  const T = (a: string, b: string) => (pt ? a : b);
  const speaks = task.mode === 'speak';
  const goal = TARGET[task.level];
  const lang = task.lang;
  const { ready } = useAiReady();
  const [text, setText] = useState('');
  const [mic, setMic] = useState(false);
  const [typing, setTyping] = useState(!speaks);
  const [seconds, setSeconds] = useState(0);
  const [note, setNote] = useState('');
  const [tries, setTries] = useState<Attempt[]>([]);
  const [result, setResult] = useState(false);
  const [coach, setCoach] = useState<Coach | 'wait' | 'fail' | null>(null);
  const [saved, setSaved] = useState(true);
  const ctrl = useRef<LiveSpeechController | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const born = useRef(Date.now());
  const counted = useRef(false);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const now = tries[tries.length - 1];
  const before = tries[tries.length - 2];
  const phrases = task.phrases.map(([p]) => p);

  useEffect(() => {
    const was = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    box.current?.focus();
    return () => { document.body.style.overflow = was; ctrl.current?.abort(); stopSpeaking(); };
  }, []);
  useEffect(() => {
    if (!mic) return;
    const from = Date.now() - seconds * 1000;
    const t = window.setInterval(() => setSeconds(Math.round((Date.now() - from) / 1000)), 250);
    return () => window.clearInterval(t);
  }, [mic]);
  useEffect(() => { if (typing && !speaks) field.current?.focus({ preventScroll: true }); }, [typing]);

  const talk = () => {
    if (mic) { ctrl.current?.stopAndEvaluate(); return; }
    stopSpeaking();
    setNote('');
    setText('');
    setSeconds(0);
    const stop = () => { ctrl.current = null; setMic(false); };
    ctrl.current = startLiveSpeechSession(lang, {
      onInterim: setText,
      onComplete: (h) => { stop(); if (h[0]) setText(h[0]); else setNote(T('Não ouvi nada. Confira o microfone e tente de novo.', 'I heard nothing. Check the microphone and try again.')); },
      onError: (code) => { stop(); setNote(code === 'not-allowed' ? T('O navegador bloqueou o microfone. Libere o acesso no cadeado ao lado do endereço.', 'The browser blocked the microphone. Allow it from the lock icon next to the address.') : T('O microfone parou. Tente de novo.', 'The microphone stopped. Try again.')); },
    }, true);
    if (!ctrl.current) {
      setTyping(true);
      setNote(T('Este navegador não transcreve fala. Fale em voz alta e escreva o que você disse, ou abra no Chrome, no Edge ou no Safari.', 'This browser can’t transcribe speech. Say it out loud and type what you said, or use Chrome, Edge or Safari.'));
      return;
    }
    setMic(true);
  };

  const correct = async () => {
    const attempt: Attempt = { text: text.trim(), seconds, check: selfCheck(text, lang, phrases, speaks) };
    setTries((t) => [...t, attempt]);
    setResult(true);
    playSfx('chest');
    box.current?.scrollTo(0, 0);
    // Counts once, and only when there was something to correct.
    if (!counted.current && attempt.check.words >= goal.words * 0.4) {
      counted.current = true;
      onAction('COMPLETE_PRACTICE', { playerId: me.id, kind: speaks ? 'speaking' : 'writing', lessonId: task.id, xp: speaks ? 25 : 30, minutes: Math.max(2, Math.round((Date.now() - born.current) / 60000)) }).then((ok) => setSaved(Boolean(ok)));
    }
    if (!ready) return;
    setCoach('wait');
    try {
      const d = await askAi(lang, { task: 'coach', level: task.level, prompt: task.task, text: attempt.text, spoken: speaks });
      setCoach({ estimatedLevel: String(d.estimatedLevel || ''), polished: String(d.polished || ''), praise: String(d.praise || ''), changes: Array.isArray(d.changes) ? d.changes.filter((c: Fix) => c?.to) : [] });
    } catch (e) {
      console.error('[coach]', e);
      setCoach('fail');
    }
  };
  const again = () => {
    stopSpeaking();
    setResult(false);
    setCoach(null);
    if (speaks) { setText(''); setSeconds(0); }
    box.current?.scrollTo(0, 0);
  };

  const pace = (a: Attempt) => (a.seconds >= 5 ? Math.round((a.check.words / a.seconds) * 60) : 0);
  const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  const smart = coach && typeof coach === 'object' ? coach : null;
  const fixes = smart?.changes.length ? smart.changes : now?.check.fixes || [];
  const stat = (label: string, value: string | number, was?: string | number) => <li><span>{label}</span><b>{value}</b>{was !== undefined && was !== '' && <small>{T('antes', 'before')} {was}</small>}</li>;

  return (
    <div className="pr ex" role="dialog" aria-modal="true" aria-label={task.title} ref={box} tabIndex={-1} onKeyDown={(e) => { if (e.key === 'Escape' && !mic) onClose(); }}>
      <header>
        <button type="button" className="btn btn-icon btn-ghost" onClick={onClose} aria-label={T('Fechar', 'Close')}><X size={22} /></button>
        <p className="ex-where">{speaks ? T('Fala', 'Speaking') : T('Escrita', 'Writing')}, {task.level}{tries.length > 0 && !result && T(', de novo', ', again')}</p>
      </header>

      {!result && (
        <main>
          <h1 lang={lang}>{task.task}</h1>
          <ul className="ex-points">{task.points.map((p) => <li key={p}>{p}</li>)}</ul>
          <section className="ex-help">
            <h2>{T('Tente usar', 'Try to use')}</h2>
            <ul>{task.phrases.map(([p, m]) => <li key={p}><SpeakButton text={p} lang={lang} pt={pt} /><span><b lang={lang}>{p}</b>{m}</span></li>)}</ul>
          </section>

          {speaks && !typing ? (
            <div className="ex-talk">
              <button type="button" className={`ex-mic ${mic ? 'on' : ''}`} onClick={talk} aria-label={mic ? T('Parar', 'Stop') : T('Começar a falar', 'Start speaking')}>{mic ? <Square size={26} /> : <Mic size={30} />}</button>
              <div>
                <b>{mic || seconds ? clock : T('Toque e fale', 'Tap and speak')}</b>
                <span>{mic ? (seconds >= goal.seconds ? T('Já dá para corrigir. Continue se quiser.', 'Enough to correct. Keep going if you like.') : T('Pode pausar para pensar. Toque de novo quando terminar.', 'You can pause to think. Tap again when you finish.')) : text ? T('Toque para gravar de novo, ou ajuste o texto abaixo.', 'Tap to record again, or adjust the text below.') : T(`Fale por uns ${goal.seconds} segundos, sem ler.`, `Speak for about ${goal.seconds} seconds, without reading.`)}</span>
              </div>
            </div>
          ) : null}
          {(typing || text) && (
            <div className="pr-form">
              {speaks && !mic && !typing && <p className="pr-hint">{T('Foi isto que o navegador entendeu. Conserte o que ele ouviu errado, mas deixe os seus erros.', 'This is what the browser heard. Fix what it got wrong, but keep your own mistakes.')}</p>}
              <textarea ref={field} className="textarea" rows={speaks ? 6 : 11} value={text} readOnly={mic} onChange={(e) => setText(e.target.value)} lang={lang} spellCheck={false} aria-label={T('Sua resposta', 'Your answer')} placeholder={T('Escreva aqui', 'Write here')} />
            </div>
          )}
          {note && <p className="pr-hint" role="alert">{note}</p>}
          <div className="pr-row">
            <button type="button" className="btn btn-gold pr-main" disabled={mic || words < 8} onClick={correct}>{T('Corrigir', 'Check it')}</button>
            <span className="pr-hint">{words} {T(words === 1 ? 'palavra' : 'palavras', words === 1 ? 'word' : 'words')}{T(`, tente chegar a ${goal.words}`, `, aim for ${goal.words}`)}</span>
            {speaks && !typing && !mic && !text && <button type="button" className="pr-link" onClick={() => setTyping(true)}>{T('Estou sem microfone', 'I have no microphone')}</button>}
          </div>
        </main>
      )}

      {result && now && (
        <main>
          <h1>{before ? T('Nova versão corrigida', 'Your new version, corrected') : speaks ? T('Sua fala corrigida', 'Your speech, corrected') : T('Seu texto corrigido', 'Your text, corrected')}</h1>
          {smart?.praise && <p className="pr-lead">{smart.praise} {smart.estimatedLevel && T(`Nível deste texto: ${smart.estimatedLevel}.`, `Level of this text: ${smart.estimatedLevel}.`)}</p>}
          {!saved && <p className="pr-hint">{T('Sem conexão com o servidor: este resultado não foi salvo.', 'No connection to the server: this result was not saved.')}</p>}
          <ul className="ex-stats">
            {stat(T('Palavras', 'Words'), now.check.words, before?.check.words)}
            {pace(now) > 0 && stat(T('Por minuto', 'Per minute'), pace(now), before ? pace(before) || '' : undefined)}
            {stat(T('Conectivos', 'Linking words'), now.check.links.length, before?.check.links.length)}
            {stat(T('Expressões usadas', 'Phrases used'), `${now.check.used.length}/${phrases.length}`, before ? `${before.check.used.length}/${phrases.length}` : undefined)}
          </ul>

          <section>
            <h2>{T('O que mudar', 'What to change')}</h2>
            {coach === 'wait' && <p className="pr-hint" role="status">{T('Lendo com calma. Leva alguns segundos.', 'Reading carefully. It takes a few seconds.')}</p>}
            {coach !== 'wait' && (fixes.length
              ? <div className="ex-fixes"><Fixes key={fixes[0].to + fixes.length} fixes={fixes} pt={pt} onSave={() => onAction('ADD_CARDS_BULK', { targetPlayerId: me.id, authorId: me.id, cards: fixCards(fixes, me, pt) })} /></div>
              : <p>{smart ? T('Nada precisou de correção.', 'Nothing needed correcting.') : T('Nenhum dos erros mais comuns apareceu.', 'None of the most common mistakes showed up.')}</p>)}
            {coach === 'fail' && <p className="pr-hint">{T('A IA não respondeu agora, então esta é a correção automática do site.', 'The AI did not answer, so this is the site’s own automatic check.')}</p>}
            {!ready && <p className="pr-hint">{T('Esta é a correção automática, que só pega os erros mais comuns. Com a chave gratuita do Gemini, na aba IA Tutor, cada frase é corrigida.', 'This is the automatic check, which only catches common mistakes. With the free Gemini key, in the AI Tutor tab, every sentence gets corrected.')}</p>}
          </section>

          {(now.check.used.length < phrases.length || now.check.repeated.length > 0 || now.check.links.length < 3) && (
            <section>
              <h2>{T('Para a próxima versão', 'For your next version')}</h2>
              <ul className="ex-next">
                {now.check.used.length < phrases.length && <li>{T('Encaixe: ', 'Fit in: ')}{phrases.filter((p) => !now.check.used.includes(p)).map((p, i) => <React.Fragment key={p}>{i > 0 && ', '}<b lang={lang}>{p}</b></React.Fragment>)}.</li>}
                {now.check.links.length < 3 && <li>{T('Ligue mais as ideias: ', 'Link your ideas more: ')}<b lang={lang}>{lang === 'en-CA' ? 'although, so that, as a result' : 'embora, por isso, já que'}</b>.</li>}
                {now.check.repeated.length > 0 && <li>{T('Troque algumas repetições de ', 'Swap some repetitions of ')}{now.check.repeated.map((p, i) => <React.Fragment key={p}>{i > 0 && ', '}<b lang={lang}>{p}</b></React.Fragment>)}.</li>}
              </ul>
            </section>
          )}

          <section>
            <h2>{smart?.polished ? T('A sua ideia, dita por um nativo', 'Your idea, as a native would put it') : T('Um exemplo de resposta', 'A sample answer')}</h2>
            <p className="pr-passage" lang={lang}>{smart?.polished || task.model}</p>
            <div className="pr-row"><button type="button" className="btn" onClick={() => speakText(smart?.polished || task.model, lang)}><Volume2 size={18} /> {T('Ouvir', 'Listen')}</button></div>
            {smart?.polished && <details className="pr-again"><summary>{T('Ver outra resposta para o mesmo tema', 'See another answer to the same task')}</summary><p className="pr-passage" lang={lang}>{task.model}</p></details>}
          </section>

          <div className="pr-row">
            <button type="button" className={`btn ${before ? '' : 'btn-gold'} pr-main`} onClick={again}><RotateCcw size={18} /> {speaks ? T('Falar de novo', 'Say it again') : T('Reescrever', 'Rewrite it')}</button>
            <button type="button" className={`btn ${before ? 'btn-gold' : ''} pr-main`} onClick={onClose}><Check size={18} /> {T('Concluir', 'Finish')}</button>
            <button type="button" className="pr-link" onClick={onNext}>{T('Outro tema', 'Another topic')}</button>
          </div>
        </main>
      )}
    </div>
  );
};
