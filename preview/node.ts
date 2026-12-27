// Browser stand-ins for the Node modules the server imports. "Files" live in this browser's storage.
const KEY = 'dueto_preview_files';
let files: Record<string, string> = {};
try { files = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* start empty */ }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(files)); } catch { /* memory only */ } };
const last = (p: string) => p.split('/').pop() || '';
export default {
  existsSync: (p: string) => p in files, mkdirSync() {}, readFileSync: (p: string) => files[p],
  writeFileSync(p: string, d: string) { files[p] = d; }, renameSync(a: string, b: string) { files[b] = files[a]; delete files[a]; keep(); },
  dirname: (p: string) => p.split('/').slice(0, -1).join('/'), basename: last, extname: (p: string) => (/\.\w+$/.exec(p) || [''])[0],
  resolve: (...a: string[]) => a.join('/'), join: (...a: string[]) => a.join('/'),
  randomBytes: () => ({ toString: () => Math.random().toString(16).slice(2, 10) }),
};
export const fileURLToPath = () => 'app/server/index.js';
