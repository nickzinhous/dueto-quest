import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import { AUDIO_DIR, loadRoom, onAudioSaved, onRoomSaved, sanitizeRoomCode, writeRoomFile } from './store.js';

/**
 * Keeps the rooms and the voice notes in Postgres when DATABASE_URL is set.
 *
 * The files on disk stay the working copy. A room is fetched from the database the first time this process
 * needs it, and every change is sent back. Without DATABASE_URL nothing here runs and the files are all there is.
 */
const url = process.env.DATABASE_URL || '';
const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
const pool = url && new pg.Pool({
  // pg reads sslmode from the address and lets it win over the ssl option, so it is taken out here.
  connectionString: url.replace(/([?&])(sslmode|channel_binding)=[^&]*/g, '$1').replace(/[?&]+$/, ''),
  ssl: local ? false : { rejectUnauthorized: true },
  max: 3,
  connectionTimeoutMillis: 12000,
  idleTimeoutMillis: 30000,
});
// A free database goes to sleep and drops its idle connections. Without a listener that would end the process.
pool && pool.on('error', (err) => console.error('[db] idle connection lost:', err.message));

let tables;
const prepare = () => (tables ??= pool.query(`
  CREATE TABLE IF NOT EXISTS rooms (code text PRIMARY KEY, state jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
  CREATE TABLE IF NOT EXISTS audio (name text PRIMARY KEY, data bytea NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
`).catch((err) => { tables = undefined; throw err; }));

let problem = '';
export const databaseStatus = () => (!pool ? 'off' : problem ? 'error' : 'on');

/** Rooms waiting to be written. Only the newest state of each one matters. */
const waiting = new Map();
let writing = null;
async function drain() {
  let pause = 500;
  while (waiting.size) {
    const [code, state] = waiting.entries().next().value;
    try {
      await prepare();
      await pool.query('INSERT INTO rooms (code, state, updated_at) VALUES ($1, $2, $3) ON CONFLICT (code) DO UPDATE SET state = EXCLUDED.state, updated_at = EXCLUDED.updated_at', [code, JSON.stringify(state), state.updatedAt]);
      if (waiting.get(code) === state) waiting.delete(code);
      problem = '';
      pause = 500;
    } catch (err) {
      problem = err.message;
      console.error(`[db] could not save room ${code}, trying again:`, err.message);
      await new Promise((r) => setTimeout(r, pause));
      pause = Math.min(30000, pause * 2);
    }
  }
}
const flush = () => (writing ??= drain().finally(() => { writing = null; }));

const fetched = new Map();
async function fetchOnce(code) {
  await prepare();
  const { rows } = await pool.query('SELECT state FROM rooms WHERE code = $1', [code]);
  const here = loadRoom(code);
  const there = rows[0]?.state;
  if (there && (!here || here.updatedAt < there.updatedAt)) writeRoomFile(code, there);
  else if (here) { waiting.set(code, here); void flush(); }
}

/** Runs before any request about a room. If the database is out of reach it says so, and never starts an empty room over real progress. */
export async function roomFromDatabase(req, res, next) {
  if (!pool) return next();
  const code = sanitizeRoomCode(req.params.code);
  if (!fetched.has(code)) fetched.set(code, fetchOnce(code));
  try {
    await fetched.get(code);
    problem = '';
    next();
  } catch (err) {
    fetched.delete(code);
    problem = err.message;
    console.error(`[db] could not load room ${code}:`, err.message);
    res.status(503).json({ error: 'The database is not answering. Try again in a moment.' });
  }
}

/** Brings a voice note back to the disk if only the database has it. */
export async function audioFromDatabase(req, _res, next) {
  const name = path.basename(String(req.params.filename || ''));
  const file = path.join(AUDIO_DIR, name);
  if (pool && /^vn_[\w.]+$/.test(name) && !fs.existsSync(file)) {
    try {
      await prepare();
      const { rows } = await pool.query('SELECT data FROM audio WHERE name = $1', [name]);
      if (rows[0]) fs.writeFileSync(file, rows[0].data);
    } catch (err) {
      console.error('[db] could not load a voice note:', err.message);
    }
  }
  next();
}

if (pool) {
  onRoomSaved((code, state) => { waiting.set(code, state); void flush(); });
  onAudioSaved((name, data) => prepare()
    .then(() => pool.query('INSERT INTO audio (name, data) VALUES ($1, $2) ON CONFLICT DO NOTHING', [name, data]))
    .catch((err) => console.error('[db] could not save a voice note:', err.message)));
  // The host stops the process at every deploy: write what is left first.
  process.on('SIGTERM', () => {
    const giveUp = new Promise((r) => setTimeout(r, 8000));
    Promise.race([flush(), giveUp]).finally(() => process.exit(0));
  });
  prepare().then(() => console.log('[db] connected')).catch((err) => { problem = err.message; console.error('[db] could not connect:', err.message); });
}
