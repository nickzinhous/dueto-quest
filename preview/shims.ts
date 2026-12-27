// Lets the real server file run inside the page, so a shared preview needs no backend.
type H = (req: any, res: any) => unknown;
const routes: { method: string; re: RegExp; keys: string[]; h: H }[] = [];
const add = (method: string) => (path: unknown, h: H) => {
  if (typeof path !== 'string') return;
  const keys: string[] = [];
  routes.push({ method, re: new RegExp(`^${path.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; })}$`), keys, h });
};
const express = Object.assign(() => ({ use() {}, listen() {}, get: add('GET'), put: add('PUT'), post: add('POST') }), { json: () => null, static: () => null });
export default express;

const real = window.fetch.bind(window);
window.fetch = async (input, init = {}) => {
  const url = String(input);
  if (!url.startsWith('/api/')) return real(input, init);
  const method = init.method || 'GET';
  for (const r of routes) {
    const m = r.method === method && r.re.exec(url.split('?')[0]);
    if (!m) continue;
    const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
    return new Promise((ok, no) => {
      let status = 200;
      const res = { status(n: number) { status = n; return res; }, setHeader() {}, json(d: unknown) { ok(new Response(JSON.stringify(d), { status, headers: { 'Content-Type': 'application/json' } })); } };
      const body = init.body ? JSON.parse(String(init.body)) : undefined;
      Promise.resolve(r.h({ params, body, headers: init.headers || {}, on() {} }, res)).catch(no);
    });
  }
  return new Response('{}', { status: 404 });
};
(window as any).EventSource = class { addEventListener(t: string, f: () => void) { if (t === 'connected') setTimeout(f, 0); } close() {} };
(globalThis as any).process ??= { env: {} };
// The shared page has no microphone, so hide what would need it.
for (const k of ['SpeechRecognition', 'webkitSpeechRecognition']) { try { Object.defineProperty(window, k, { value: undefined }); } catch { /* not there */ } }
