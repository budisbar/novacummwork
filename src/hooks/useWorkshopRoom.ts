import { useCallback, useEffect, useRef, useState } from 'react';
import type { PledgeId } from '../data/storyData';
import type {
  ChoiceId,
  ClientMessage,
  ClientRole,
  RoomSnapshot,
  ServerMessage,
} from '../shared/workshopProtocol';

function getOrCreateClientId(role: ClientRole): string {
  const storageKey = `rtci_client_${role}`;
  try {
    const existing = window.sessionStorage.getItem(storageKey);
    if (existing) return existing;
    const created = `${role}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    window.sessionStorage.setItem(storageKey, created);
    return created;
  } catch {
    return `${role}-${Math.random().toString(36).slice(2, 10)}`;
  }
}

export interface UseWorkshopRoomResult {
  room: RoomSnapshot | null;
  connected: boolean;
  error: string | null;
  send: (msg: ClientMessage) => void;
  castVote: (choiceId: ChoiceId) => void;
  castPledge: (pledgeId: PledgeId) => void;
  selectAvatar: (avatarId: string) => void;
}

export function useWorkshopRoom(
  roomCode: string | null,
  role: ClientRole,
): UseWorkshopRoomResult {
  const [room, setRoom] = useState<RoomSnapshot | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const clientIdRef = useRef<string>('');

  if (!clientIdRef.current && typeof window !== 'undefined') {
    clientIdRef.current = getOrCreateClientId(role);
  }

  useEffect(() => {
    if (!roomCode) {
      setRoom(null);
      setConnected(false);
      return;
    }

    let cancelled = false;
    let attempt = 0;

    const connect = () => {
      if (cancelled) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const url = `${protocol}//${window.location.host}/ws?room=${encodeURIComponent(
        roomCode,
      )}&role=${role}&clientId=${encodeURIComponent(clientIdRef.current)}`;

      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        if (cancelled) return;
        attempt = 0;
        setConnected(true);
        setError(null);
      };

      ws.onmessage = (event) => {
        if (cancelled) return;
        try {
          const msg = JSON.parse(event.data) as ServerMessage;
          if (msg.type === 'room:state') {
            setRoom(msg.state);
            setError(null);
          } else if (msg.type === 'error') {
            setError(msg.message);
          }
        } catch {
          // Ignore malformed messages
        }
      };

      ws.onclose = () => {
        if (cancelled) return;
        setConnected(false);
        wsRef.current = null;
        // Do not endlessly reconnect if room was explicitly reported not found
        attempt += 1;
        const delay = Math.min(4000, 600 * attempt);
        reconnectTimerRef.current = window.setTimeout(connect, delay);
      };

      ws.onerror = () => {
        // Handled by onclose reconnect
      };
    };

    connect();

    return () => {
      cancelled = true;
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [roomCode, role]);

  const send = useCallback((msg: ClientMessage) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }, []);

  const castVote = useCallback(
    (choiceId: ChoiceId) => {
      // Optimistic local feedback while server broadcasts authoritative count
      setRoom((prev) => (prev ? { ...prev, myVote: choiceId } : prev));
      send({ type: 'audience:vote', choiceId });
    },
    [send],
  );

  const castPledge = useCallback(
    (pledgeId: PledgeId) => {
      setRoom((prev) => (prev ? { ...prev, myPledge: pledgeId } : prev));
      send({ type: 'audience:pledge', pledgeId });
    },
    [send],
  );

  const selectAvatar = useCallback(
    (avatarId: string) => {
      setRoom((prev) => (prev ? { ...prev, myAvatarId: avatarId } : prev));
      send({ type: 'audience:avatar', avatarId });
    },
    [send],
  );

  return { room, connected, error, send, castVote, castPledge, selectAvatar };
}
