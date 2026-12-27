import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, BookOpen, Check, Headphones, Mic, Pause, Play, Plus, RotateCcw, Snail, Volume2, X } from 'lucide-react';
import { Flashcard, LangCode, PlayerProfile } from '../types';
import { LevelTestQuestion } from '../data/levelTest';
import { playSfx } from '../utils/gameFx';
import { getTodayKey } from '../utils/srs';
import { dialogLines, hasClip, getSpeechRecognitionCtor, LiveSpeechController, scorePronunciation, scorePronunciationBest, speakText, speechParts, startLiveSpeechSession, stopSpeaking, WordMatch } from '../utils/speech';
import { accepts } from '../data/trainings';
import { GrammarPage, grammarPractice, nextGrammar } from './GrammarView';
import { TapText, WordPanel } from '../components/SaveWord';
import { lessonPractice, nextLesson, Practice } from './lessons';
import './lessons.css';
import './training.css';

const T = (pt: boolean, a: string, b: string) => (pt ? a : b);

/** Play button, slow speed and one segment per sentence. Tapping a segment plays from there. */
export const AudioPlayer: React.FC<{ text: string; lang: LangCode; pt: boolean; compact?: boolean; auto?: boolean }> = ({ text, lang, pt, compact, auto }) => {
  const parts = useMemo(() => speechParts(text), [text]);
  const [at, setAt] = useState(-1);
  const [slow, setSlow] = useState(false);
  const play = useCallback((from: number, isSlow: boolean) => {
    const ok = speakText(text, lang, { rate: isSlow ? 0.75 : lang === 'pt-BR' ? 0.96 : 1, from, onSentence: setAt, onEnd: () => setAt(-1) });
    if (ok) setAt(from);
  }, [text, lang]);
  useEffect(() => {
    setAt(-1);
    if (!auto) return;
    const t = window.setTimeout(() => play(0, false), 400);
    return () => window.clearTimeout(t);
  }, [text, auto, play]);
  useEffect(() => () => stopSpeaking(), []);
  const on = at >= 0;
  const noVoice = !('speechSynthesis' in window) && !hasClip(text, lang);
  return (
    <div className={`ap ${compact ? 'compact' : ''}`}>
      <button type="button" className="ap-play" onClick={() => { if (on) { stopSpeaking(); setAt(-1); } else play(0, slow); }} aria-label={on ? T(pt, 'Parar', 'Stop') : T(pt, 'Ouvir', 'Play')}>
        {on ? <Pause size={24} fill="currentColor" /> : <Play size={24} fill="currentColor" />}
      </button>
      <div className="ap-track" role="group" aria-label={T(pt, 'Frases do áudio', 'Sentences')}>
        {parts.map((_, i) => (
          <button key={i} type="button" className={i === at ? 'now' : on && i < at ? 'past' : ''} onClick={() => play(i, slow)} aria-label={T(pt, `Ouvir da frase ${i + 1}`, `Play from sentence ${i + 1}`)}><i /></button>
        ))}
      </div>
      <button type="button" className="ap-slow" aria-pressed={slow} onClick={() => { setSlow(!slow); if (on) play(at, !slow); }}><Snail size={19} /> <span>{T(pt, 'Devagar', 'Slow')}</span></button>
      {noVoice && <p className="pr-hint">{T(pt, 'Este navegador não tem voz. Tente no Chrome, no Edge ou no Safari.', 'This browser has no voice. Try Chrome, Edge or Safari.')}</p>}
    </div>
  );
};

/** The full text, one block per speaker. Tapping a block plays it. */
const Transcript: React.FC<{ text: string; lang: LangCode; pt: boolean; onWord: (word: string, sentence: string) => void }> = ({ text, lang, pt, onWord }) => (
  <ul className="pr-script" lang={lang}>
    {dialogLines(text).map((l, i) => (
      <li key={i}>
        <button type="button" onClick={() => speakText(l.who ? `[${l.who}] ${l.text}` : l.text, lang)} aria-label={T(pt, 'Ouvir este trecho', 'Play this part')}><Volume2 size={17} /></button>
        <p>{l.who && <b>{l.who}</b>}<TapText text={l.text} onWord={onWord} /></p>
      </li>
    ))}
  </ul>
);

const Words: React.FC<{ words: WordMatch[]; lang: LangCode }> = ({ words, lang }) => (
  <p className="pr-words" lang={lang}>{words.map((w, i) => <span key={i} className={w.matched ? '' : 'miss'}>{w.word}</span>)}</p>
);

type Verdict = { ok: boolean; skipped?: boolean; detail?: React.ReactNode };

const Dictation: React.FC<{ q: LevelTestQuestion; pt: boolean; locked: boolean; done: (v: Verdict) => void }> = ({ q, pt, locked, done }) => {
  const [v, setV] = useState('');
  const check = () => {
    const r = scorePronunciation(q.dictationTarget!, v);
    done({ ok: r.score >= 80, detail: <><Words words={r.words} lang={q.lang} />{q.dictationHint && <p>{q.dictationHint}</p>}</> });
  };
  return (
    <form className="pr-form" onSubmit={(e) => { e.preventDefault(); if (v.trim() && !locked) check(); }}>
      <AudioPlayer text={q.audioText!} lang={q.lang} pt={pt} auto />
      <textarea className="textarea" rows={2} value={v} onChange={(e) => setV(e.target.value)} readOnly={locked} lang={q.lang} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
        aria-label={T(pt, 'O que você ouviu', 'What you heard')} placeholder={T(pt, 'Escreva o que você ouviu', 'Write what you heard')}
        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); if (v.trim() && !locked) check(); } }} />
      {!locked && <button type="submit" className="btn btn-gold pr-main" disabled={!v.trim()}>{T(pt, 'Conferir', 'Check')}</button>}
    </form>
  );
};

const Gap: React.FC<{ text: string; fill: string }> = ({ text, fill }) => {
  const [a, b] = text.split('___');
  return b === undefined ? <>{text}</> : <>{a}<u>{fill || '\u00a0'}</u>{b}</>;
};

/** The missing words are typed instead of picked. */
const Typed: React.FC<{ q: LevelTestQuestion; pt: boolean; locked: boolean; done: (v: Verdict) => void }> = ({ q, pt, locked, done }) => {
  const [v, setV] = useState('');
  const hint = q.prompt.match(/\s*\(([^)]*)\)\s*$/);
  const text = hint ? q.prompt.slice(0, hint.index) : q.prompt;
  const check = () => {
    const ok = accepts({ answers: q.accept!, text }, v);
    done({ ok, detail: <><p><b lang={q.lang}>{q.accept![0]}</b>{q.accept!.length > 1 && T(pt, ` ou ${q.accept!.slice(1).join(', ')}`, ` or ${q.accept!.slice(1).join(', ')}`)}</p><p>{q.explanation}</p></> });
  };
  return (
    <form className="pr-form" onSubmit={(e) => { e.preventDefault(); if (v.trim() && !locked) check(); }}>
      <p className="tr-gap" lang={q.lang}><Gap text={text} fill={locked ? q.accept![0] : ''} /> {hint && <span className="tr-key">{hint[1]}</span>}</p>
      <input className="input tr-in" value={v} onChange={(e) => setV(e.target.value)} readOnly={locked} lang={q.lang} autoFocus autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label={T(pt, 'O que falta na frase', 'What is missing')} placeholder={T(pt, 'Escreva o que falta', 'Type what is missing')} />
      {!locked && <button type="submit" className="btn btn-gold pr-main" disabled={!v.trim()}>{T(pt, 'Conferir', 'Check')}</button>}
    </form>
  );
};

const Speaking: React.FC<{ q: LevelTestQuestion; pt: boolean; locked: boolean; done: (v: Verdict) => void }> = ({ q, pt, locked, done }) => {
  const [live, setLive] = useState('');
  const [rec, setRec] = useState(false);
  const [msg, setMsg] = useState('');
  const ctrl = useRef<LiveSpeechController | null>(null);
  const canRecord = Boolean(getSpeechRecognitionCtor());
  useEffect(() => () => ctrl.current?.abort(), []);
  const go = () => {
    if (rec) return ctrl.current?.stopAndEvaluate();
    stopSpeaking(); setLive(''); setMsg('');
    ctrl.current = startLiveSpeechSession(q.lang, {
      onInterim: setLive,
      onComplete: (h) => {
        setRec(false);
        if (!h.length) return setMsg(T(pt, 'Não ouvi nada. Chegue mais perto do microfone e tente de novo.', 'I heard nothing. Move closer to the mic and try again.'));
        const best = scorePronunciationBest(q.speakingTarget!, h);
        done({ ok: best.score >= 75, detail: <><Words words={best.words} lang={q.lang} /><p>{T(pt, `${best.score}% das palavras saíram claras.`, `${best.score}% of the words were clear.`)}{q.speakingTip ? ` ${q.speakingTip}` : ''}</p></> });
      },
      onError: () => { setRec(false); setMsg(T(pt, 'O microfone não abriu. Libere o acesso no navegador ou pule esta.', 'The mic did not open. Allow it in the browser, or skip this one.')); },
    });
    if (ctrl.current) setRec(true);
  };
  return (
    <div className="pr-speak">
      <p className="pr-say" lang={q.lang}>{q.speakingTarget}</p>
      {q.speakingTranslation && <p className="pr-hint">{q.speakingTranslation}</p>}
      {!locked && (
        <>
          <div className="pr-row">
            <button type="button" className="btn" onClick={() => speakText(q.speakingTarget!, q.lang)}><Volume2 size={18} /> {T(pt, 'Ouvir antes', 'Hear it first')}</button>
            {canRecord && <button type="button" className={`btn btn-gold pr-mic ${rec ? 'on' : ''}`} onClick={go}><Mic size={20} /> {rec ? T(pt, 'Terminei', 'Done') : T(pt, 'Falar', 'Speak')}</button>}
          </div>
          <p className="pr-hint" role="status">{msg || live || (rec ? T(pt, 'Estou ouvindo…', 'Listening…') : canRecord ? '' : T(pt, 'Este navegador não reconhece fala. Repita em voz alta e siga em frente.', 'This browser cannot check speech. Say it out loud and move on.'))}</p>
          <button type="button" className="pr-link" onClick={() => done({ ok: true, skipped: true, detail: q.speakingTip && <p>{q.speakingTip}</p> })}>{canRecord ? T(pt, 'Não posso falar agora', 'I can’t speak now') : T(pt, 'Já repeti', 'I said it')}</button>
        </>
      )}
    </div>
  );
};

export const PracticeRun: React.FC<{
  me: PlayerProfile; cards: Flashcard[]; practice: Practice; pt: boolean;
  onAction: (type: string, payload: Record<string, unknown>) => Promise<unknown>;
  onOpen: (p: Practice) => void;
  onClose: () => void;
}> = ({ me, cards, practice, pt, onAction, onOpen, onClose }) => {
  const { lesson, grammar, questions, kind } = practice;
  const lang = me.targetLang;
  const [at, setAt] = useState(lesson || grammar ? -1 : 0);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [results, setResults] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState<'saving' | 'ok' | 'fail'>('saving');
  const [kept, setKept] = useState<string[]>([]);
  const [word, setWord] = useState<{ word: string; sentence: string } | null>(null);
  const onWord = (w: string, sentence: string) => { stopSpeaking(); setWord({ word: w, sentence }); };
  const started = useRef(Date.now());
  const boxRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const q = questions[at];
  const over = at >= questions.length;
  const right = Object.values(results).filter(Boolean).length;
  const total = Object.keys(results).length;

  useEffect(() => {
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    boxRef.current?.focus();
    return () => { document.body.style.overflow = before; stopSpeaking(); };
  }, []);
  useEffect(() => { if (verdict) nextRef.current?.focus({ preventScroll: true }); }, [verdict]);

  const done = (v: Verdict) => {
    if (verdict) return;
    stopSpeaking();
    if (!v.skipped) setResults((r) => ({ ...r, [q.id]: v.ok }));
    playSfx(v.ok ? 'correct' : 'wrong');
    setVerdict(v);
  };

  const finish = async () => {
    playSfx('chest');
    const minutes = Math.max(1, Math.round((Date.now() - started.current) / 60000));
    const xp = 10 + right * 4;
    const missed = questions.filter((x) => results[x.id] === false).map((x) => x.id);
    const reply = lesson?.kind === 'listening'
      ? await onAction('COMPLETE_LISTENING', { playerId: me.id, episodeId: lesson.id, episodeTitle: lesson.title, xp, minutes })
      : await onAction('COMPLETE_PRACTICE', { playerId: me.id, kind: grammar ? 'training' : lesson ? 'reading' : kind === 'ear' ? 'listening' : 'review', lessonId: lesson?.id || grammar?.id, xp, minutes });
    setSaved(reply ? 'ok' : 'fail');
    if (kind === 'review') await onAction('UPDATE_MISTAKES', { playerId: me.id, reviewed: Object.entries(results).map(([id, ok]) => ({ id, ok })) });
    else if (missed.length) await onAction('UPDATE_MISTAKES', { playerId: me.id, missed });
  };

  const advance = () => {
    setVerdict(null); setPick(null); setWord(null);
    boxRef.current?.scrollTo(0, 0);
    if (at + 1 >= questions.length) void finish();
    setAt(at + 1);
  };

  const keep = async (phrase: string, meaning: string) => {
    setKept((k) => [...k, phrase]);
    await onAction('ADD_CARD', { targetPlayerId: me.id, authorId: me.id, card: {
      id: `les_${Date.now()}`, lang, deck: 'Listening', level: lesson!.level, front: phrase, back: meaning, example: phrase, exampleTranslation: meaning, createdBy: me.id,
      srs: { easeFactor: 2.5, interval: 0, repetitions: 0, dueDate: getTodayKey() },
    } });
  };

  const isChoice = q && !q.dictationTarget && !q.speakingTarget && !q.accept;
  const fromText = Boolean(lesson && q && (q.audioText === lesson.text || q.passage === lesson.text));
  const progress = (Math.max(0, at) + (verdict ? 1 : 0)) / questions.length;
  const following = !over ? null : grammar ? grammarPractice(nextGrammar(me, grammar.id)) : lesson ? lessonPractice(nextLesson(me, lesson.kind, lesson.id)) : null;

  return (
    <div className="pr" role="dialog" aria-modal="true" aria-label={practice.title} ref={boxRef} tabIndex={-1} onKeyDown={(e) => {
      if (e.key === 'Escape') return onClose();
      const n = Number(e.key) - 1;
      if (isChoice && !verdict && n >= 0 && n < q.options.length) { setPick(n); done({ ok: n === q.answerIndex }); }
    }}>
      <header>
        <button type="button" className="btn btn-icon btn-ghost" onClick={onClose} aria-label={T(pt, 'Fechar', 'Close')}><X size={22} /></button>
        <div className="pr-bar" role="progressbar" aria-label={T(pt, 'Progresso', 'Progress')} aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={Math.max(0, Math.min(at, questions.length))}><i style={{ width: `${progress * 100}%` }} /></div>
        <span className="pr-count">{Math.max(1, Math.min(at + 1, questions.length))}/{questions.length}</span>
      </header>

      {at < 0 && lesson && (
        <main>
          <p className="pr-meta">{lesson.level} · {lesson.theme} · {lesson.minutes} min</p>
          <h1>{lesson.title}</h1>
          {!lesson.phrases && <p className="pr-lead">{lesson.goal}</p>}
          {lesson.kind === 'listening' ? (
            <>
              <AudioPlayer text={lesson.text} lang={lang} pt={pt} />
              <p className="pr-hint">{T(pt, 'Ouça uma ou duas vezes, sem texto. Não precisa entender tudo: procure a ideia geral. O texto aparece no final.', 'Listen once or twice without the text. Don’t try to catch every word: go for the main idea. The text comes at the end.')}</p>
            </>
          ) : <><p className="pr-passage" lang={lang}><TapText text={lesson.text} onWord={onWord} /></p><p className="pr-hint">{T(pt, 'Toque em uma palavra para ver o que significa e guardar nos cards.', 'Tap a word to see what it means and save it to your cards.')}</p></>}
          <button type="button" className="btn btn-gold pr-main" onClick={() => { stopSpeaking(); setWord(null); setAt(0); }}>{lesson.kind === 'listening' ? T(pt, 'Ir para as perguntas', 'Go to the questions') : T(pt, 'Já li', 'I’ve read it')} <ArrowRight size={19} /></button>
        </main>
      )}

      {at < 0 && grammar && (
        <main>
          <p className="pr-meta">{grammar.level} · {T(pt, 'Gramática', 'Grammar')}</p>
          <h1>{grammar.title}</h1>
          <GrammarPage g={grammar} pt={pt} onStart={() => { stopSpeaking(); boxRef.current?.scrollTo(0, 0); setAt(0); }} />
        </main>
      )}

      {q && (
        <main key={q.id}>
          {isChoice && q.audioText && <AudioPlayer text={q.audioText} lang={q.lang} pt={pt} compact={fromText} auto={!fromText} />}
          {q.passage && (fromText
            ? <details className="pr-again"><summary><BookOpen size={18} /> {T(pt, 'Reler o texto', 'Read the text again')}</summary><p className="pr-passage" lang={q.lang}>{q.passage}</p></details>
            : <p className="pr-passage" lang={q.lang}>{q.passage}</p>)}
          <h2>{(isChoice || q.accept) && grammar ? T(pt, 'Complete a frase', 'Complete the sentence') : q.prompt}</h2>
          {grammar && isChoice && <p className="tr-gap" lang={lang}><Gap text={q.prompt} fill={verdict ? q.options[q.answerIndex] : ''} /></p>}
          {q.accept && <Typed q={q} pt={pt} locked={Boolean(verdict)} done={done} />}
          {isChoice && (
            <div className="pr-options">
              {q.options.map((o, i) => (
                <button key={i} type="button" disabled={Boolean(verdict)} className={!verdict ? '' : i === q.answerIndex ? 'right' : i === pick ? 'wrong' : 'dim'} onClick={() => { setPick(i); done({ ok: i === q.answerIndex }); }}>
                  <span aria-hidden="true">{verdict && i === q.answerIndex ? <Check size={17} /> : verdict && i === pick ? <X size={17} /> : i + 1}</span>{o}
                </button>
              ))}
            </div>
          )}
          {q.dictationTarget && <Dictation q={q} pt={pt} locked={Boolean(verdict)} done={done} />}
          {q.speakingTarget && <Speaking q={q} pt={pt} locked={Boolean(verdict)} done={done} />}
        </main>
      )}
      {q && verdict && (
        <footer className={verdict.ok ? 'ok' : 'no'} role="status">
          <div>
            <strong>{verdict.skipped ? T(pt, 'Combinado', 'Fair enough') : verdict.ok ? T(pt, 'Certo', 'Correct') : T(pt, 'Ainda não', 'Not yet')}</strong>
            {verdict.detail || (isChoice && q.explanation && <p>{q.explanation}</p>)}
          </div>
          <button ref={nextRef} type="button" className="btn btn-gold" onClick={advance}>{at + 1 < questions.length ? T(pt, 'Continuar', 'Continue') : T(pt, 'Ver resultado', 'See result')} <ArrowRight size={18} /></button>
        </footer>
      )}

      {over && (
        <main>
          <p className="pr-meta">{practice.title}</p>
          <h1>{total ? T(pt, `${right} de ${total} certas`, `${right} of ${total} right`) : T(pt, 'Concluído', 'Done')}</h1>
          <p className="pr-lead">
            {right === total
              ? T(pt, 'Tudo certo. Esse conteúdo já é seu.', 'All correct. This one is yours.')
              : kind === 'review'
                ? T(pt, 'As que você errou voltam amanhã.', 'The ones you missed come back tomorrow.')
                : T(pt, `${total - right === 1 ? 'A que você errou volta' : 'As que você errou voltam'} amanhã na revisão de erros.`, 'What you missed comes back tomorrow in the mistake review.')}
          </p>
          {saved === 'fail' && <p className="pr-hint">{T(pt, 'Sem conexão com o servidor: este resultado não foi salvo.', 'No connection to the server: this result was not saved.')}</p>}
          <div className="pr-row">
            {following && <button type="button" className="btn btn-gold pr-main" onClick={() => onOpen(following)}>{grammar ? T(pt, 'Próxima aula', 'Next lesson') : T(pt, 'Próxima lição', 'Next lesson')} <ArrowRight size={19} /></button>}
            <button type="button" className={`btn pr-main ${following ? '' : 'btn-gold'}`} onClick={onClose}>{T(pt, 'Concluir', 'Finish')}</button>
          </div>
          {lesson && (
            <section>
              <h2>{lesson.kind === 'listening' ? <><Headphones size={20} /> {T(pt, 'Agora ouça de novo, lendo', 'Now listen again while reading')}</> : <><RotateCcw size={19} /> {T(pt, 'Ouça o texto', 'Listen to the text')}</>}</h2>
              <AudioPlayer text={lesson.text} lang={lang} pt={pt} compact />
              <p className="pr-hint">{T(pt, 'Toque em uma palavra para ver o que significa e guardar nos cards.', 'Tap a word to see what it means and save it to your cards.')}</p>
              <Transcript text={lesson.text} lang={lang} pt={pt} onWord={onWord} />
            </section>
          )}
          {grammar && <details className="gr-see"><summary><BookOpen size={18} /> {T(pt, 'Rever a explicação', 'See the explanation again')}</summary><GrammarPage g={grammar} pt={pt} /></details>}
          {lesson?.phrases && (
            <section>
              <h2>{T(pt, 'Expressões desta conversa', 'Expressions from this one')}</h2>
              <ul className="pr-phrases">
                {lesson.phrases.map((p) => (
                  <li key={p.phrase}><span><b lang={lang}>{p.phrase}</b>{p.meaning}</span>
                    <button type="button" className="btn btn-sm" disabled={kept.includes(p.phrase)} onClick={() => keep(p.phrase, p.meaning)}>{kept.includes(p.phrase) ? <><Check size={16} /> {T(pt, 'Nos cards', 'In cards')}</> : <><Plus size={16} /> {T(pt, 'Guardar', 'Save')}</>}</button></li>
                ))}
              </ul>
            </section>
          )}
        </main>
      )}
      {word && <WordPanel pick={word} me={me} pt={pt} onAction={onAction} have={(f) => cards.some((c) => c.front.toLowerCase() === f.toLowerCase())} onClose={() => setWord(null)} />}
    </div>
  );
};
