// A sandboxed page may refuse storage, and the site reads it while starting.
try {
  localStorage.getItem('x');
} catch {
  const m = new Map<string, string>();
  Object.defineProperty(window, 'localStorage', { value: { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) } });
}
export {};
