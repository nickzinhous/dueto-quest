import { useCallback, useEffect, useRef, useState } from 'react';
import { PlayerId, RoomState } from '../types';
import { buildSeedCards } from '../data/flashcards';
import { createInitialBossRaidState } from '../data/bosses';
import { dispatchRoomAction, fetchRoom, putRoom, RoomLostError } from '../utils/api';
import { joinRooms } from '../utils/roomRescue';
import { getTodayKey } from '../utils/srs';

const DEFAULT_ROOM = 'DUETO-BR-SCO';
const LS_ROOM_KEY = 'dueto_room_code';
const LS_PLAYER_KEY = 'dueto_active_player';
const LS_STATE_PREFIX = 'dueto_room_cache_';

function makeOfflineFallbackRoom(roomCode: string): RoomState {
  return {
    roomCode,
    updatedAt: new Date().toISOString(),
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
      },
    },
    cards: {
      p1: buildSeedCards('en-CA'),
      p2: buildSeedCards('pt-BR'),
    },
    customStories: [],
    voiceNotes: [],
    dailySubmissions: {},
    sprintScores: [],
    customSlangSwaps: [],
    activity: [],
    friendTips: [],
    bossRaid: createInitialBossRaidState(),
  };
}

function getInitialRoomCode(): string {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get('room');
  if (fromUrl) {
    const clean = fromUrl.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32);
    if (clean) {
      localStorage.setItem(LS_ROOM_KEY, clean);
      return clean;
    }
  }
  return localStorage.getItem(LS_ROOM_KEY) || DEFAULT_ROOM;
}

function getInitialPlayer(): PlayerId | null {
  const params = new URLSearchParams(window.location.search);
  const fromUrl = params.get('player');
  if (fromUrl && /^[a-z0-9_-]{2,28}$/i.test(fromUrl)) {
    localStorage.setItem(LS_PLAYER_KEY, fromUrl);
    return fromUrl;
  }
  const saved = localStorage.getItem(LS_PLAYER_KEY);
  return saved && saved.trim() ? saved : null;
}

function readCache(roomCode: string): RoomState | null {
  try {
    const cached = JSON.parse(localStorage.getItem(LS_STATE_PREFIX + roomCode) || 'null') as RoomState | null;
    return cached?.players ? cached : null;
  } catch {
    return null;
  }
}

/** The room from the server. If the server lost it, this browser's copy goes back first. */
async function loadSafely(roomCode: string): Promise<RoomState> {
  const data = await fetchRoom(roomCode);
  const mine = readCache(roomCode);
  if (!mine || mine.storeId === data.storeId) return data;
  return putRoom(roomCode, joinRooms(data, mine));
}

export function useRoom() {
  const [roomCode, setRoomCodeState] = useState<string>(getInitialRoomCode);
  const [activePlayer, setActivePlayerState] = useState<PlayerId | null>(getInitialPlayer);
  const [room, setRoom] = useState<RoomState>(() => readCache(getInitialRoomCode()) || makeOfflineFallbackRoom(getInitialRoomCode()));
  const [syncStatus, setSyncStatus] = useState<'connecting' | 'live' | 'offline'>('connecting');
  const seededRef = useRef<string>('');

  const persistCache = useCallback((state: RoomState) => {
    try {
      localStorage.setItem(LS_STATE_PREFIX + state.roomCode, JSON.stringify(state));
    } catch {
      // storage full, ignore
    }
  }, []);

  const setActivePlayer = useCallback((id: PlayerId) => {
    setActivePlayerState(id);
    localStorage.setItem(LS_PLAYER_KEY, id);
  }, []);

  const logoutProfile = useCallback(() => {
    setActivePlayerState(null);
    localStorage.removeItem(LS_PLAYER_KEY);
  }, []);

  const setRoomCode = useCallback((nextCode: string) => {
    const clean = nextCode.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32) || DEFAULT_ROOM;
    localStorage.setItem(LS_ROOM_KEY, clean);
    setRoomCodeState(clean);
  }, []);

  // Load room from sync server & seed starter decks if missing for any profile
  useEffect(() => {
    let cancelled = false;
    setSyncStatus('connecting');

    async function load() {
      try {
        let data = await loadSafely(roomCode);
        if (cancelled) return;

        if (seededRef.current !== roomCode) {
          seededRef.current = roomCode;
          const enSeed = buildSeedCards('en-CA');
          const ptSeed = buildSeedCards('pt-BR');
          for (const p of Object.values(data.players)) {
            const seed = p.targetLang === 'en-CA' ? enSeed : ptSeed;
            const existingIds = new Set((data.cards[p.id] || []).map((c) => c.id));
            if (seed.some((c) => !existingIds.has(c.id))) {
              data = await dispatchRoomAction(roomCode, 'SEED_CARDS', {
                playerId: p.id,
                cards: seed,
                todayKey: getTodayKey(),
              }, data.storeId ?? null);
            }
          }
        }
        if (cancelled) return;
        setRoom(data);
        persistCache(data);
        setSyncStatus('live');
      } catch {
        if (cancelled) return;
        setSyncStatus('offline');
      }
    }

    load();

    // Live SSE listener so all friends stay synced in real time
    let es: EventSource | null = null;
    let opened = false;
    try {
      es = new EventSource(`/api/rooms/${encodeURIComponent(roomCode)}/events`);
      es.addEventListener('connected', () => {
        if (cancelled) return;
        setSyncStatus('live');
        // After a dropped connection the server may have restarted, or others may have moved on.
        if (opened) load();
        opened = true;
      });
      es.addEventListener('room_update', (evt) => {
        try {
          const updated = JSON.parse((evt as MessageEvent).data) as RoomState;
          if (cancelled) return;
          if (updated.storeId !== readCache(roomCode)?.storeId) load();
          else {
            setRoom(updated);
            persistCache(updated);
          }
        } catch {
          // ignore malformed event
        }
      });
      es.onerror = () => {
        if (!cancelled) setSyncStatus((prev) => (prev === 'live' ? 'connecting' : 'offline'));
      };
    } catch {
      // EventSource not available
    }

    return () => {
      cancelled = true;
      es?.close();
    };
  }, [roomCode, persistCache]);

  // If saved activePlayer no longer exists in room, drop cleanly back to Profile Gate
  const validActivePlayer =
    activePlayer && room.players[activePlayer] ? activePlayer : null;

  const friends = Object.values(room.players).filter((p) => p.id !== validActivePlayer);

  const sendAction = useCallback(
    async (type: string, payload: Record<string, unknown>) => {
      const fullPayload = { ...payload, todayKey: getTodayKey() };
      try {
        const storeId = () => readCache(roomCode)?.storeId ?? null;
        const updated = await dispatchRoomAction(roomCode, type, fullPayload, storeId()).catch(async (e) => {
          if (!(e instanceof RoomLostError)) throw e;
          const back = await loadSafely(roomCode);
          persistCache(back);
          return dispatchRoomAction(roomCode, type, fullPayload, back.storeId ?? null);
        });
        setRoom(updated);
        persistCache(updated);
        setSyncStatus('live');
        return updated;
      } catch {
        setSyncStatus('offline');
        return null;
      }
    },
    [roomCode, persistCache]
  );

  return {
    room,
    roomCode,
    activePlayer: validActivePlayer,
    friends,
    syncStatus,
    setActivePlayer,
    logoutProfile,
    setRoomCode,
    sendAction,
  };
}
