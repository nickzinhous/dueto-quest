import { useCallback, useEffect, useState } from 'react';
import { LangCode } from '../types';

const LS_GEMINI_KEY = 'dueto_gemini_api_key';
export const geminiKey = () => { try { return localStorage.getItem(LS_GEMINI_KEY)?.trim() || ''; } catch { return ''; } };
export const setGeminiKey = (key: string) => { try { localStorage.setItem(LS_GEMINI_KEY, key); } catch { /* storage blocked: asks again next time */ } };

/** One question to the AI, with the key of this browser or the one on the server. */
export async function askAi(lang: LangCode, body: Record<string, unknown>) {
  const key = geminiKey();
  const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(key ? { 'x-gemini-key': key } : {}) }, body: JSON.stringify({ lang, ...body }) });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error || `HTTP ${res.status}`);
  return data;
}

/** Whether there is a key at all. checked = the server already answered. */
export function useAiReady() {
  const [mine, setMine] = useState(() => Boolean(geminiKey()));
  const [server, setServer] = useState<boolean | null>(null);
  useEffect(() => { fetch('/api/health').then((r) => r.json()).then((d) => setServer(Boolean(d?.aiConfigured))).catch(() => setServer(false)); }, []);
  return { ready: mine || server === true, checked: server !== null, refresh: useCallback(() => setMine(Boolean(geminiKey())), []) };
}
