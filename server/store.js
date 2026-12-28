import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const ROOMS_DIR = path.join(DATA_DIR, 'rooms');
export const AUDIO_DIR = path.join(DATA_DIR, 'audio');

function ensureDirs() {
  fs.mkdirSync(ROOMS_DIR, { recursive: true });
  fs.mkdirSync(AUDIO_DIR, { recursive: true });
}

ensureDirs();

export function sanitizeRoomCode(raw) {
  const cleaned = String(raw || 'DUETO-BR-SCO')
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 32);
  return cleaned || 'DUETO-BR-SCO';
}

function getRoomFile(roomCode) {
  return path.join(ROOMS_DIR, `${sanitizeRoomCode(roomCode)}.json`);
}

export function createInitialRoomState(roomCode, seedCards = { p1: [], p2: [] }) {
  const now = new Date().toISOString();
  return {
    roomCode: sanitizeRoomCode(roomCode),
    // Tells browsers that this is a new copy of the room. A free host wipes its disk on every restart,
    // and a browser that remembers another storeId then brings the progress back.
    storeId: crypto.randomUUID(),
    updatedAt: now,
    players: {
      p1: {
        id: 'p1',
        name: 'Nic',
        country: 'Brazil',
        badge: 'BR',
        targetBadge: 'CA',
        nativeLang: 'pt-BR',
        targetLang: 'en-CA',
        startLevel: 'A2',
        goalLevel: 'C1',
        xp: 780,
        rating: 1120,
        skillRatings: { listening: 1090, speaking: 1085, reading: 1150, vocab: 1130, grammar: 1110 },
        levelTests: [],
        ratingHistory: [],
        stats: {
          cardsReviewed: 0,
          storiesCompleted: 0,
          voiceExercises: 0,
          voiceNotesSent: 0,
          challengesDone: 0,
          correctionsGiven: 0,
          sprintBest: 0,
        },
        activeDays: [],
        dailyMinutes: {},
        completedStoryIds: [],
        completedListeningIds: [],
        completedTrailNodeIds: [
          ...Array.from({ length: 18 }, (_, i) => `q-a1-${i + 1}`),
          ...Array.from({ length: 18 }, (_, i) => `q-a2-${i + 19}`),
        ],
      },
      p2: {
        id: 'p2',
        name: 'Struam',
        country: 'Scotland',
        badge: 'SCO',
        targetBadge: 'BR',
        nativeLang: 'en-CA',
        targetLang: 'pt-BR',
        startLevel: 'A1',
        goalLevel: 'C1',
        xp: 0,
        rating: 560,
        skillRatings: { listening: 540, speaking: 535, reading: 580, vocab: 570, grammar: 550 },
        levelTests: [],
        ratingHistory: [],
        stats: {
          cardsReviewed: 0,
          storiesCompleted: 0,
          voiceExercises: 0,
          voiceNotesSent: 0,
          challengesDone: 0,
          correctionsGiven: 0,
          sprintBest: 0,
        },
        activeDays: [],
        dailyMinutes: {},
        completedStoryIds: [],
        completedListeningIds: [],
        completedTrailNodeIds: [],
      },
    },
    cards: {
      p1: seedCards.p1 || [],
      p2: seedCards.p2 || [],
    },
    customStories: [],
    voiceNotes: [],
    dailySubmissions: {},
    sprintScores: [],
    customSlangSwaps: [],
    activity: [],
    friendTips: [],
    bossRaid: {
      bossIndex: 0,
      hp: 1000000,
      maxHp: 1000000,
      damageByPlayer: {},
      battleLog: [],
      defeatedBosses: [],
    },
  };
}

export function loadRoom(roomCode) {
  const file = getRoomFile(roomCode);
  if (!fs.existsSync(file)) {
    return null;
  }
  try {
    const raw = fs.readFileSync(file, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Failed to read room ${roomCode}:`, err);
    return null;
  }
}

// server/remote.js listens here when there is a database.
let roomSaved = () => {};
let audioSaved = () => {};
export const onRoomSaved = (fn) => { roomSaved = fn; };
export const onAudioSaved = (fn) => { audioSaved = fn; };

export function writeRoomFile(code, state) {
  ensureDirs();
  const file = getRoomFile(code);
  const tmpFile = `${file}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tmpFile, file);
}

export function saveRoom(roomCode, state) {
  const code = sanitizeRoomCode(roomCode);
  const nextState = {
    ...state,
    roomCode: code,
    updatedAt: new Date().toISOString(),
  };
  writeRoomFile(code, nextState);
  roomSaved(code, nextState);
  return nextState;
}

export function saveAudioBlob(base64Data, mimeType = 'audio/webm') {
  ensureDirs();
  const ext = mimeType.includes('ogg')
    ? 'ogg'
    : mimeType.includes('mp4') || mimeType.includes('m4a')
      ? 'm4a'
      : mimeType.includes('wav')
        ? 'wav'
        : 'webm';
  const id = `vn_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const filename = `${id}.${ext}`;
  const cleanBase64 = base64Data.includes(',')
    ? base64Data.split(',')[1]
    : base64Data;
  const buf = Buffer.from(cleanBase64, 'base64');
  fs.writeFileSync(path.join(AUDIO_DIR, filename), buf);
  audioSaved(filename, buf);
  return { filename, url: `/api/audio/${filename}` };
}

export function resolveAudioPath(filename) {
  const safe = path.basename(String(filename || ''));
  if (!safe || safe.includes('..')) return null;
  const fullPath = path.join(AUDIO_DIR, safe);
  if (!fs.existsSync(fullPath)) return null;
  return fullPath;
}
