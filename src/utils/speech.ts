import { LangCode } from '../types';
import clips from '../data/clips.json';

const LS_VOICE_PREFIX = 'dueto_preferred_voice_';

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length) cachedVoices = list;
  return cachedVoices;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    loadVoices();
  };
}

function voiceQualityRank(v: SpeechSynthesisVoice, lang: LangCode): number {
  const n = v.name.toLowerCase();
  const l = v.lang.toLowerCase();
  let score = 0;

  if (lang === 'pt-BR') {
    if (l === 'pt-br' || l.startsWith('pt-br') || l.startsWith('pt_br')) score += 100;
    else if (l.startsWith('pt')) score += 20;
    else return -1000;

    // Strongly prioritize studio-quality neural Brazilian voices over legacy robotic SAPI voices!
    if (/natural|neural|online/i.test(n)) score += 90;
    if (/francisca|thalita|antonio|antônio/i.test(n)) score += 60;
    if (/google/i.test(n)) score += 55;
    if (/luciana|fernanda|felipe|yara/i.test(n)) score += 35;
    if (/maria|daniel/i.test(n) && !/online|natural|neural/i.test(n)) score -= 25; // deprioritize robotic legacy Maria Desktop
    if (/portugal|pt-pt|duarte|raquel/i.test(n) && !l.includes('br')) score -= 60;
  } else {
    if (l === 'en-ca' || l.startsWith('en-ca')) score += 100;
    else if (l === 'en-us' || l.startsWith('en-us')) score += 65;
    else if (l.startsWith('en')) score += 35;
    else return -1000;

    if (/natural|neural|online/i.test(n)) score += 90;
    if (/clara|liam|aria|jenny|guy|samantha/i.test(n)) score += 50;
    if (/google/i.test(n)) score += 45;
    if (/david|zira/i.test(n) && !/online|natural|neural/i.test(n)) score -= 25;
  }
  return score;
}

export function listVoicesForLang(lang: LangCode): SpeechSynthesisVoice[] {
  const prefix = lang === 'pt-BR' ? 'pt' : 'en';
  return loadVoices()
    .filter((v) => v.lang.toLowerCase().startsWith(prefix))
    .sort((a, b) => voiceQualityRank(b, lang) - voiceQualityRank(a, lang));
}

export function getPreferredVoiceName(lang: LangCode): string {
  try {
    return localStorage.getItem(LS_VOICE_PREFIX + lang) || '';
  } catch {
    return '';
  }
}

export function setPreferredVoiceName(lang: LangCode, voiceName: string): void {
  try {
    if (voiceName) localStorage.setItem(LS_VOICE_PREFIX + lang, voiceName);
    else localStorage.removeItem(LS_VOICE_PREFIX + lang);
  } catch {
    // ignore
  }
}

export function pickVoice(lang: LangCode): SpeechSynthesisVoice | null {
  const candidates = listVoicesForLang(lang);
  if (!candidates.length) return null;
  const savedName = getPreferredVoiceName(lang);
  if (savedName) {
    const match = candidates.find((v) => v.name === savedName);
    if (match) return match;
  }
  return candidates[0] || null;
}

/** How a character sounds: which kind of voice, how deep and how fast. */
export interface Cast { sex: 'f' | 'm'; pitch: number; rate: number }

const MALE_VOICE = /\b(david|mark|guy|liam|ryan|christopher|eric|roger|steffan|andrew|brian|daniel|alex|fred|tom|aaron|arthur|gordon|rishi|male|antonio|antônio|felipe|donato|fabio|fábio|humberto|julio|júlio|nicolau|valerio|valério|duarte|reed|rocko|eddy|grandpa)\b/i;
const sexOf = (v: SpeechSynthesisVoice): 'f' | 'm' => (MALE_VOICE.test(v.name) && !/female/i.test(v.name) ? 'm' : 'f');

/** People in the listening conversations whose voice should be a woman's. Everyone else gets a man's. */
const WOMEN = new Set('Mia,Ana,Zoe,Kim,Nora,Eve,Ivy,Lin,Jade,Bea,Lara,Pia,Rita,Vera,Fay,Joy,Ada,Iris,Marta,Nell,Clinic,Moça,Bia,Dona Lúcia,Nara,Teca,Dora,Lia,Escritora,Repórter,Dr. Okoro,Claire,Elena,Hannah,Nadia,Sofia,Apresentadora,Prof. Beatriz,Priya,Dana,Lena,Ruth,Client,Caller,Curator,Cliente,Bela,Clara,Mãe,Isla,Doctor,Joan,Beatriz,Hannah'.split(','));

export const soundsFemale = (who: string) => WOMEN.has(who);

/** The site's best voice for this kind of character, or another natural one, so that two people never share a voice when the device has more than one. */
function voiceFor(lang: LangCode, sex: 'f' | 'm', taken: SpeechSynthesisVoice[] = []): SpeechSynthesisVoice | null {
  const all = listVoicesForLang(lang);
  if (!all.length) return null;
  const good = all.filter((v) => voiceQualityRank(v, lang) >= voiceQualityRank(all[0], lang) - 100);
  return good.find((v) => sexOf(v) === sex && !taken.includes(v)) || good.find((v) => !taken.includes(v)) || pickVoice(lang);
}

interface Line { who: string; text: string }

/** "[Ana] Hi! [Ben] Hello." becomes one line for each speaker. Plain text is a single line. */
export function dialogLines(text: string): Line[] {
  const parts = text.split(/\[([^\]]+)\]\s*/);
  const lines: Line[] = parts[0].trim() ? [{ who: '', text: parts[0].trim() }] : [];
  for (let i = 1; i < parts.length; i += 2) lines.push({ who: parts[i], text: parts[i + 1].trim() });
  return lines;
}

/** The same text for reading, with "Ana:" in place of the tags. */
export const readableDialog = (text: string) => dialogLines(text).map((l) => (l.who ? `${l.who}: ${l.text}` : l.text)).join('\n');

/** Browsers cut long speech off after about 15 seconds, so a text is spoken in sentences. */
const sentences = (text: string) => text.match(/[^.!?…]+[.!?…]+["”’)]*\s*|[^.!?…]+$/g)?.map((x) => x.trim()).filter(Boolean) || [text];

/** Every sentence of a text in the order it is spoken, with its speaker. */
export const speechParts = (text: string): Line[] => dialogLines(text).flatMap((l) => sentences(l.text).map((t) => ({ who: l.who, text: t })));

/** The name of a recorded clip: a short hash of the language and the text (FNV-1a). */
export function clipKey(text: string, lang: LangCode): string {
  let h = 0x811c9dc5;
  for (const c of new TextEncoder().encode(`${lang}|${text}`)) h = Math.imul(h ^ c, 0x01000193);
  return (h >>> 0).toString(36);
}

/** Recorded clips: the second in which each sentence starts, by clip name. See tools/lesson-voices.py. */
const CLIPS = clips as Record<string, number[]>;
export const hasClip = (text: string, lang: LangCode) => Boolean(CLIPS[clipKey(text, lang)]);
let clip: HTMLAudioElement | null = null;

function playClip(key: string, turn: number, o: { rate?: number; from?: number; onStart?: () => void; onSentence?: (n: number) => void; onEnd?: () => void } | undefined, fallback: () => void) {
  const starts = CLIPS[key];
  const audio = new Audio(`/audio/${key}.mp3`);
  clip = audio;
  audio.playbackRate = Math.min(1, o?.rate ?? 1) < 0.9 ? 0.78 : 1;
  const from = Math.min(o?.from ?? 0, starts.length - 1);
  if (from > 0) audio.currentTime = starts[from];
  let at = -1;
  const tick = () => {
    if (turn !== speechTurn) return;
    const n = Math.max(from, starts.filter((s) => s <= audio.currentTime + 0.05).length - 1);
    if (n !== at) { at = n; o?.onSentence?.(n); }
  };
  audio.onplaying = () => { if (turn === speechTurn && at < 0) { o?.onStart?.(); tick(); } };
  audio.ontimeupdate = tick;
  audio.onended = () => { if (turn === speechTurn) o?.onEnd?.(); };
  let failed = false;
  const fail = () => { if (!failed && turn === speechTurn) { failed = true; fallback(); } };
  audio.onerror = fail;
  audio.play().catch(fail);
}

let speechTurn = 0;

export function speakText(
  text: string,
  lang: LangCode,
  options?: { rate?: number; pitch?: number; cast?: Cast; onEnd?: () => void; onStart?: () => void; /** Start at this sentence. */ from?: number; onSentence?: (n: number) => void }
): boolean {
  if (typeof window === 'undefined') return false;
  const turn = ++speechTurn;
  clip?.pause();
  clip = null;
  const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
  synth?.cancel();
  const key = options?.cast || options?.pitch ? '' : clipKey(text, lang);
  if (CLIPS[key]) {
    playClip(key, turn, options, () => { if (!speakByBrowser(text, lang, options)) options?.onEnd?.(); });
    return true;
  }
  return speakByBrowser(text, lang, options);
}

/** The voices of the device, for text that has no recording. */
function speakByBrowser(text: string, lang: LangCode, options?: Parameters<typeof speakText>[2]): boolean {
  if (!('speechSynthesis' in window)) return false;
  const synth = window.speechSynthesis;
  const turn = ++speechTurn;
  synth.cancel();

  const lines = dialogLines(text);
  const people = [...new Set(lines.map((l) => l.who).filter(Boolean))];
  const taken: SpeechSynthesisVoice[] = [];
  const parts = new Map(people.map((who, i) => {
    const sex = WOMEN.has(who) ? 'f' as const : 'm' as const;
    const voice = voiceFor(lang, sex, taken);
    const shared = Boolean(voice && taken.includes(voice));
    if (voice) taken.push(voice);
    // with a voice of the right kind nothing changes; otherwise pitch tells the two apart
    const pitch = voice && sexOf(voice) === sex && !shared ? 1 : sex === 'm' ? 0.82 : 1.12 + i * 0.03;
    return [who, { voice, pitch }];
  }));

  // Slightly slower natural cadence for PT-BR so legacy voices sound smoother too
  const baseRate = (options?.rate ?? (lang === 'pt-BR' ? 0.96 : 1)) * (options?.cast?.rate ?? 1);
  const castVoice = options?.cast ? voiceFor(lang, options.cast.sex) : null;
  const queue = speechParts(text);
  const from = Math.min(options?.from ?? 0, queue.length - 1);
  if (!queue.length) return false;

  queue.forEach((q, n) => {
    if (n < from) return;
    const utter = new SpeechSynthesisUtterance(q.text);
    const part = parts.get(q.who);
    const voice = part?.voice || castVoice || pickVoice(lang);
    utter.lang = voice?.lang || lang;
    if (voice) utter.voice = voice;
    utter.rate = baseRate;
    utter.pitch = part?.pitch ?? options?.cast?.pitch ?? options?.pitch ?? 1;
    utter.onstart = () => {
      if (turn !== speechTurn) return;
      if (n === from) options?.onStart?.();
      options?.onSentence?.(n);
    };
    const last = n === queue.length - 1;
    utter.onend = () => { if (last && turn === speechTurn) options?.onEnd?.(); };
    utter.onerror = () => { if (turn === speechTurn) { speechTurn++; synth.cancel(); options?.onEnd?.(); } };
    synth.speak(utter);
  });
  return true;
}

export function stopSpeaking(): void {
  speechTurn++;
  clip?.pause();
  clip = null;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export interface WordMatch {
  word: string;
  matched: boolean;
}

const CONTRACTIONS_MAP: Record<string, string> = {
  "i'm": 'i am',
  "i'd": 'i would',
  "i've": 'i have',
  "i'll": 'i will',
  "you're": 'you are',
  "you'd": 'you would',
  "you've": 'you have',
  "you'll": 'you will',
  "we're": 'we are',
  "we'd": 'we would',
  "we've": 'we have',
  "we'll": 'we will',
  "they're": 'they are',
  "they'd": 'they would',
  "they've": 'they have',
  "they'll": 'they will',
  "he's": 'he is',
  "she's": 'she is',
  "it's": 'it is',
  "that's": 'that is',
  "there's": 'there is',
  "what's": 'what is',
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "can't": 'cannot',
  "couldn't": 'could not',
  "wouldn't": 'would not',
  "shouldn't": 'should not',
  "won't": 'will not',
  "isn't": 'is not',
  "aren't": 'are not',
  "wasn't": 'was not',
  "weren't": 'were not',
  "hasn't": 'has not',
  "haven't": 'have not',
  "hadn't": 'had not',
  "let's": 'let us',
  "gonna": 'going to',
  "wanna": 'want to',
  "gotta": 'got to',
  // PT-BR natural spoken reductions
  "pra": 'para',
  "pro": 'para o',
  "ta": 'esta',
  "to": 'estou',
  "ce": 'voce',
  "vc": 'voce',
};

const SPELLING_EQ: Record<string, string> = {
  favourite: 'favorite',
  colour: 'color',
  colours: 'colors',
  flavour: 'flavor',
  neighbour: 'neighbor',
  neighbours: 'neighbors',
  neighbourhood: 'neighborhood',
  centre: 'center',
  travelling: 'traveling',
  travelled: 'traveled',
  practising: 'practicing',
  humour: 'humor',
  organise: 'organize',
  toque: 'took',
  cant: 'cannot',
  // Numbers
  '0': 'zero',
  '1': 'one',
  '2': 'two',
  '3': 'three',
  '4': 'four',
  '5': 'five',
  '6': 'six',
  '7': 'seven',
  '8': 'eight',
  '9': 'nine',
  '10': 'ten',
  '12': 'twelve',
  '15': 'fifteen',
  '20': 'twenty',
  '30': 'thirty',
  '45': 'forty five',
};

function expandAndClean(text: string): string[] {
  const base = text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9'\s-]/g, ' ')
    .replace(/-/g, ' ');

  const rawTokens = base.split(/\s+/).filter(Boolean);
  const expanded: string[] = [];
  for (const tok of rawTokens) {
    const mapped = CONTRACTIONS_MAP[tok] || tok.replace(/'/g, '');
    for (const part of mapped.split(/\s+/)) {
      if (!part) continue;
      const eq = SPELLING_EQ[part] || part;
      for (const sub of eq.split(/\s+/)) {
        if (sub) expanded.push(sub);
      }
    }
  }
  return expanded;
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[b.length];
}

function isTokenMatch(targetPart: string, spokenTokens: string[]): boolean {
  if (spokenTokens.includes(targetPart)) return true;
  // Tight phonetic tolerance: only 1-char edit on words >= 6 letters (prevents false matches like walk/talk or work/word!)
  const maxDist = targetPart.length >= 10 ? 2 : targetPart.length >= 6 ? 1 : 0;
  if (maxDist === 0) return false;
  return spokenTokens.some((sp) => Math.abs(sp.length - targetPart.length) <= maxDist && levenshtein(targetPart, sp) <= maxDist);
}

export function scorePronunciation(target: string, spoken: string): {
  score: number;
  words: WordMatch[];
} {
  const targetDisplayTokens = target.split(/\s+/).filter(Boolean);
  const spokenExpanded = expandAndClean(spoken);

  const words: WordMatch[] = targetDisplayTokens.map((w) => {
    const parts = expandAndClean(w);
    if (!parts.length) return { word: w, matched: true };
    const matchedParts = parts.filter((p) => isTokenMatch(p, spokenExpanded)).length;
    return { word: w, matched: matchedParts >= Math.ceil(parts.length * 0.5) };
  });

  const matchedCount = words.filter((w) => w.matched).length;
  const score = targetDisplayTokens.length
    ? Math.round((matchedCount / targetDisplayTokens.length) * 100)
    : 0;

  return { score, words };
}

export function scorePronunciationBest(target: string, hypotheses: string[]): {
  transcript: string;
  score: number;
  words: WordMatch[];
} {
  const cleaned = hypotheses.map((h) => h.trim()).filter(Boolean);
  if (!cleaned.length) {
    return { transcript: '', ...scorePronunciation(target, '') };
  }
  let best = { transcript: cleaned[0], ...scorePronunciation(target, cleaned[0]) };
  for (let i = 1; i < cleaned.length; i++) {
    const res = scorePronunciation(target, cleaned[i]);
    if (res.score > best.score) {
      best = { transcript: cleaned[i], ...res };
    }
  }
  return best;
}

export function getSpeechRecognitionCtor(): (new () => any) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as Record<string, any>;
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export interface LiveSpeechController {
  stopAndEvaluate: () => void;
  abort: () => void;
}

/**
 * Upgraded Continuous Live Speech Session:
 * - Real-time streaming captions (`interimResults = true`)
 * - Doesn't abruptly cut you off mid-pause (`continuous = true`)
 * - Captures up to 5 recognition hypotheses (`maxAlternatives = 5`) for fairer accent scoring
 * - Smart auto-finish after 2.6s of silence once you've spoken, OR manual Stop & Evaluate!
 */
export function startLiveSpeechSession(
  lang: LangCode,
  callbacks: {
    onInterim: (liveText: string) => void;
    onComplete: (hypotheses: string[]) => void;
    onError: (errorCode: string) => void;
  },
  /** For long answers: pauses are fine, and it only ends when stopAndEvaluate is called. */
  untilStopped = false
): LiveSpeechController | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) return null;

  const rec = new Ctor();
  rec.lang = lang;
  rec.continuous = true;
  rec.interimResults = true;
  rec.maxAlternatives = 5;

  let finished = false;
  let silenceTimer: number | null = null;
  const finalSegments: string[][] = []; // per segment, list of alternatives
  let latestInterim = '';

  const clearTimer = () => {
    if (silenceTimer !== null) {
      window.clearTimeout(silenceTimer);
      silenceTimer = null;
    }
  };

  const buildHypotheses = (): string[] => {
    if (finalSegments.length === 0) {
      return latestInterim.trim() ? [latestInterim.trim()] : [];
    }
    const maxAlts = Math.min(5, Math.max(1, ...finalSegments.map((s) => s.length)));
    const hyps: string[] = [];
    for (let k = 0; k < maxAlts; k++) {
      const joined = finalSegments
        .map((seg) => seg[Math.min(k, seg.length - 1)] || seg[0] || '')
        .join(' ')
        .trim();
      const withInterim = latestInterim.trim() ? `${joined} ${latestInterim.trim()}`.trim() : joined;
      if (withInterim) hyps.push(withInterim);
    }
    return Array.from(new Set(hyps));
  };

  const finishNow = () => {
    if (finished) return;
    finished = true;
    clearTimer();
    try {
      rec.stop();
    } catch {
      // ignore
    }
    callbacks.onComplete(buildHypotheses());
  };

  rec.onresult = (evt: any) => {
    if (finished) return;
    let interimAcc = '';
    for (let i = evt.resultIndex; i < evt.results.length; i++) {
      const res = evt.results[i];
      if (res.isFinal) {
        const alts: string[] = [];
        for (let j = 0; j < Math.min(5, res.length); j++) {
          const t = String(res[j]?.transcript || '').trim();
          if (t) alts.push(t);
        }
        if (alts.length) finalSegments.push(alts);
      } else {
        interimAcc += String(res[0]?.transcript || '');
      }
    }
    latestInterim = interimAcc.trim();
    const previewBase = finalSegments.map((s) => s[0]).join(' ').trim();
    const fullPreview = [previewBase, latestInterim].filter(Boolean).join(' ').trim();
    callbacks.onInterim(fullPreview);

    // Smart auto-stop after 2.6s of silence once learner has spoken >= 2 words
    clearTimer();
    if (!untilStopped && fullPreview.split(/\s+/).filter(Boolean).length >= 2) {
      silenceTimer = window.setTimeout(() => {
        finishNow();
      }, 2600);
    }
  };

  rec.onerror = (evt: any) => {
    if (finished) return;
    if (untilStopped && evt?.error === 'no-speech') return; // onend starts it again
    // If we already captured words before a benign no-speech timeout, evaluate cleanly!
    const hyps = buildHypotheses();
    if (hyps.length > 0 && (evt?.error === 'no-speech' || evt?.error === 'aborted')) {
      finishNow();
      return;
    }
    finished = true;
    clearTimer();
    callbacks.onError(String(evt?.error || 'unavailable'));
  };

  rec.onend = () => {
    if (finished) return;
    if (untilStopped) {
      // Browsers end the session after a while, or after a long pause. What was heard stays.
      if (latestInterim) finalSegments.push([latestInterim]);
      latestInterim = '';
      try {
        rec.start();
        return;
      } catch {
        // could not start again: hand over what there is
      }
    }
    finishNow();
  };

  rec.start();

  return {
    stopAndEvaluate: finishNow,
    abort: () => {
      if (finished) return;
      finished = true;
      clearTimer();
      try {
        rec.abort();
      } catch {
        // ignore
      }
    },
  };
}

/**
 * Gemini Multimodal Real-Audio Speaking Judge!
 * Records the user's real voice and lets Gemini listen directly to accent, pronunciation & rhythm!
 */
export async function evaluateSpeakingAudioWithGemini(
  audioBlob: Blob,
  targetText: string,
  lang: LangCode
): Promise<{
  mode: string;
  transcript: string;
  score: number;
  feedback: string;
  words: WordMatch[];
}> {
  const apiKey = (typeof localStorage !== 'undefined' && localStorage.getItem('dueto_gemini_api_key')) || '';
  const dataUrl: string = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read audio'));
    reader.readAsDataURL(audioBlob);
  });

  const resp = await fetch('/api/ai', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { 'x-gemini-key': apiKey } : {}),
    },
    body: JSON.stringify({
      task: 'evaluate_speaking',
      lang,
      text: targetText,
      audioBase64: dataUrl,
      mimeType: audioBlob.type || 'audio/webm',
    }),
  });
  const data = await resp.json();
  if (!resp.ok || data.error) {
    throw new Error(data.error || `HTTP ${resp.status}`);
  }
  const transcript = String(data.transcript || '');
  const localWords = scorePronunciation(targetText, transcript);
  const aiScore = typeof data.score === 'number' ? Math.max(0, Math.min(100, Math.round(data.score))) : localWords.score;
  return {
    mode: data.mode || 'gemini',
    transcript,
    score: aiScore,
    feedback: String(data.feedback || ''),
    words: localWords.words,
  };
}

let serverAiConfigured = false;
if (typeof window !== 'undefined' && typeof fetch === 'function') {
  fetch('/api/health')
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (d?.aiConfigured) serverAiConfigured = true;
    })
    .catch(() => {});
}

export function hasGeminiKeyConfigured(): boolean {
  if (serverAiConfigured) return true;
  try {
    return Boolean(localStorage.getItem('dueto_gemini_api_key')?.trim());
  } catch {
    return false;
  }
}
