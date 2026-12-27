import { PlayerId, RoomState } from '../types';

const byId = <T extends { id: string }>(a: T[] = [], b: T[] = []): T[] => {
  const seen = new Set(a.map((x) => x.id));
  return [...a, ...b.filter((x) => !seen.has(x.id))];
};
const total = (r: RoomState) => Object.values(r.players).reduce((n, p) => n + (p.xp || 0), 0);

/**
 * Joins the copy kept in this browser with a room the server had to start again.
 * XP never goes down, so for each player the copy with more XP is the newer one.
 */
export function joinRooms(server: RoomState, mine: RoomState): RoomState {
  const [base, other] = total(mine) > total(server) ? [mine, server] : [server, mine];
  const out: RoomState = {
    ...base,
    storeId: server.storeId,
    players: { ...base.players },
    cards: { ...base.cards },
    customStories: byId(base.customStories, other.customStories),
    friendTips: byId(base.friendTips, other.friendTips),
  };
  for (const id of Object.keys(other.players) as PlayerId[]) {
    if (base.players[id] && (base.players[id].xp || 0) >= (other.players[id].xp || 0)) continue;
    out.players[id] = other.players[id];
    out.cards[id] = other.cards[id] || [];
  }
  return out;
}
