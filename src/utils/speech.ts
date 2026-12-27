import { LangCode } from '../types';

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

export function speakText(
  text: string,
  lang: LangCode,
  options?: { rate?: number; pitch?: number; onEnd?: () => void; onStart?: () => void }
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.lang = lang;
  // Slightly warmer natural default cadence for PT-BR so legacy voices sound smoother too
  const defaultRate = lang === 'pt-BR' ? 0.96 : 1;
  utter.rate = options?.rate ?? defaultRate;
  if (typeof options?.pitch === 'number') utter.pitch = options.pitch;
  const voice = pickVoice(lang);
  if (voice) {
    utter.voice = voice;
    utter.lang = voice.lang || lang;
  }
  if (options?.onStart) utter.onstart = options.onStart;
  if (options?.onEnd) utter.onend = options.onEnd;
  utter.onerror = () => options?.onEnd?.();
  window.speechSynthesis.speak(utter);
  return true;
}

export function stopSpeaking(): void {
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
  }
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
    if (fullPreview.split(/\s+/).filter(Boolean).length >= 2) {
      silenceTimer = window.setTimeout(() => {
        finishNow();
      }, 2600);
    }
  };

  rec.onerror = (evt: any) => {
    if (finished) return;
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
    if (!finished) {
      finishNow();
    }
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
