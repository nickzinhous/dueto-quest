import { RoomState } from '../types';

export async function fetchRoom(roomCode: string): Promise<RoomState> {
  const res = await fetch(`/api/rooms/${encodeURIComponent(roomCode)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function putRoom(roomCode: string, state: RoomState): Promise<RoomState> {
  const res = await fetch(`/api/rooms/${encodeURIComponent(roomCode)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(state),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export async function dispatchRoomAction(
  roomCode: string,
  type: string,
  payload: Record<string, unknown>,
  /** The copy of the room this browser last saw; null when that copy has no id. */
  storeId: string | null = null
): Promise<RoomState> {
  const res = await fetch(`/api/rooms/${encodeURIComponent(roomCode)}/action`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, payload, storeId }),
  });
  if (res.status === 409) throw new RoomLostError();
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** The server started over with an empty room. */
export class RoomLostError extends Error {}

export async function uploadAudioBlob(
  blob: Blob
): Promise<{ filename: string; url: string }> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

  try {
    const res = await fetch('/api/audio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ audioBase64: dataUrl, mimeType: blob.type || 'audio/webm' }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  } catch {
    // Graceful offline fallback: keep inline data URL
    return { filename: `local_${Date.now()}.webm`, url: dataUrl };
  }
}
