import { RoomState } from '../types';

export interface CoopMilestone {
  id: string;
  title: string;
  description: string;
  target: number;
  getCurrent: (room: RoomState) => number;
  category: 'Streak' | 'Vocabulary' | 'Voice' | 'Reading' | 'Co-op';
}

function countSharedFriendDays(room: RoomState): number {
  const counts = new Map<string, number>();
  for (const p of Object.values(room.players)) {
    for (const d of new Set(p.activeDays || [])) {
      counts.set(d, (counts.get(d) || 0) + 1);
    }
  }
  return Array.from(counts.values()).filter((c) => c >= 2).length;
}

export const COOP_MILESTONES: CoopMilestone[] = [
  {
    id: 'm-first-sync',
    title: 'First Shared Day',
    description: 'Two or more friends complete at least one study session on the same day.',
    target: 1,
    category: 'Streak',
    getCurrent: (room) => countSharedFriendDays(room),
  },
  {
    id: 'm-7-duo-days',
    title: 'Atlantic Rhythm (7 Squad Days)',
    description: 'Log 7 days where friends show up to study together.',
    target: 7,
    category: 'Streak',
    getCurrent: (room) => countSharedFriendDays(room),
  },
  {
    id: 'm-50-cards',
    title: 'Memory Builders',
    description: 'Review 50 flashcards combined across all friends.',
    target: 50,
    category: 'Vocabulary',
    getCurrent: (room) =>
      Object.values(room.players).reduce((s, p) => s + (p.stats?.cardsReviewed || 0), 0),
  },
  {
    id: 'm-voice-exchange',
    title: 'Voice Bridge',
    description: 'Exchange 6 voice notes across the room.',
    target: 6,
    category: 'Voice',
    getCurrent: (room) => room.voiceNotes.length,
  },
  {
    id: 'm-story-club',
    title: 'Bilingual Book Club',
    description: 'Complete 6 graded stories combined across EN-CA and PT-BR.',
    target: 6,
    category: 'Reading',
    getCurrent: (room) =>
      Object.values(room.players).reduce((s, p) => s + (p.stats?.storiesCompleted || 0), 0),
  },
  {
    id: 'm-peer-coaches',
    title: 'Kind Critics',
    description: 'Share 8 helpful tips or voice feedback notes with friends.',
    target: 8,
    category: 'Co-op',
    getCurrent: (room) =>
      Object.values(room.players).reduce((s, p) => s + (p.stats?.correctionsGiven || 0), 0),
  },
];
