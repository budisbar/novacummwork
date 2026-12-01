import 'dotenv/config';
import { exec } from 'child_process';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import {
  INITIAL_STATS,
  PledgeId,
  STORY_NODES,
  WellBeingStats,
  clampStat,
} from './src/data/storyData.ts';
import { WORKSHOP_AVATARS } from './src/data/avatars.ts';
import type {
  AudienceParticipant,
  ChoiceId,
  ClientMessage,
  ClientRole,
  DecisionRecord,
  PledgeCounts,
  RoomPhase,
  RoomSnapshot,
  VoteResolution,
} from './src/shared/workshopProtocol.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const ROOM_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const DEFAULT_VOTING_SECONDS = 20;

interface ClientMeta {
  ws: WebSocket;
  role: ClientRole;
  clientId: string;
  roomCode: string;
}

interface WorkshopRoom {
  roomCode: string;
  phase: RoomPhase;
  currentNodeId: string;
  stats: WellBeingStats;
  history: DecisionRecord[];
  votes: Map<string, ChoiceId>;
  pledges: Map<string, PledgeId>;
  avatars: Map<string, string>;
  votingEndsAt: number | null;
  votingDurationSec: number;
  voteTimer: ReturnType<typeof setTimeout> | null;
  lastResolution: VoteResolution | null;
  clients: Set<ClientMeta>;
  lastActiveAt: number;
}

const rooms = new Map<string, WorkshopRoom>();

function generateRoomCode(): string {
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += ROOM_ALPHABET[Math.floor(Math.random() * ROOM_ALPHABET.length)];
    }
    if (!rooms.has(code)) return code;
  }
  return `W${Math.floor(100 + Math.random() * 900)}`;
}

function sanitizeRoomCode(raw: string | null | undefined): string {
  const cleaned = (raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  return cleaned;
}

function getOrCreateRoom(roomCode: string): WorkshopRoom {
  let room = rooms.get(roomCode);
  if (!room) {
    room = {
      roomCode,
      phase: 'lobby',
      currentNodeId: 'start',
      stats: { ...INITIAL_STATS },
      history: [],
      votes: new Map(),
      pledges: new Map(),
      avatars: new Map(),
      votingEndsAt: null,
      votingDurationSec: DEFAULT_VOTING_SECONDS,
      voteTimer: null,
      lastResolution: null,
      clients: new Set(),
      lastActiveAt: Date.now(),
    };
    rooms.set(roomCode, room);
  }
  room.lastActiveAt = Date.now();
  return room;
}

function countVotes(room: WorkshopRoom): { option1: number; option2: number } {
  let option1 = 0;
  let option2 = 0;
  for (const vote of room.votes.values()) {
    if (vote === 'option1') option1++;
    else if (vote === 'option2') option2++;
  }
  return { option1, option2 };
}

function countPledges(room: WorkshopRoom): PledgeCounts {
  let disconnect = 0;
  let reset_1on1 = 0;
  let eap_day = 0;
  for (const pledge of room.pledges.values()) {
    if (pledge === 'disconnect') disconnect++;
    else if (pledge === 'reset_1on1') reset_1on1++;
    else if (pledge === 'eap_day') eap_day++;
  }
  return { disconnect, reset_1on1, eap_day };
}

function countAudience(room: WorkshopRoom): number {
  const uniqueAudience = new Set<string>();
  for (const client of room.clients) {
    if (client.role === 'audience' && client.ws.readyState === WebSocket.OPEN) {
      uniqueAudience.add(client.clientId);
    }
  }
  return uniqueAudience.size;
}

function clearVoteTimer(room: WorkshopRoom): void {
  if (room.voteTimer) {
    clearTimeout(room.voteTimer);
    room.voteTimer = null;
  }
}

function defaultAvatarForClient(clientId: string): string {
  let hash = 0;
  for (let i = 0; i < clientId.length; i++) {
    hash = (hash * 31 + clientId.charCodeAt(i)) >>> 0;
  }
  return WORKSHOP_AVATARS[hash % WORKSHOP_AVATARS.length].id;
}

function buildParticipants(room: WorkshopRoom): AudienceParticipant[] {
  const seen = new Set<string>();
  const list: AudienceParticipant[] = [];
  for (const client of room.clients) {
    if (client.role === 'audience' && client.ws.readyState === WebSocket.OPEN) {
      if (seen.has(client.clientId)) continue;
      seen.add(client.clientId);
      const avatarId =
        room.avatars.get(client.clientId) || defaultAvatarForClient(client.clientId);
      list.push({
        clientId: client.clientId,
        avatarId,
        currentVote: room.votes.get(client.clientId) ?? null,
      });
    }
  }
  return list;
}

function buildSnapshot(room: WorkshopRoom, clientId?: string): RoomSnapshot {
  const counts = countVotes(room);
  const pledgeCounts = countPledges(room);
  const participants = buildParticipants(room);
  const myAvatarId = clientId
    ? room.avatars.get(clientId) || defaultAvatarForClient(clientId)
    : WORKSHOP_AVATARS[0].id;
  return {
    roomCode: room.roomCode,
    phase: room.phase,
    currentNodeId: room.currentNodeId,
    stats: { ...room.stats },
    history: [...room.history],
    audienceCount: participants.length,
    participants,
    myAvatarId,
    votes: counts,
    totalVotes: counts.option1 + counts.option2,
    votingEndsAt: room.votingEndsAt,
    votingDurationSec: room.votingDurationSec,
    lastResolution: room.lastResolution ? { ...room.lastResolution } : null,
    myVote: clientId ? room.votes.get(clientId) ?? null : null,
    pledges: pledgeCounts,
    totalPledges: pledgeCounts.disconnect + pledgeCounts.reset_1on1 + pledgeCounts.eap_day,
    myPledge: clientId ? room.pledges.get(clientId) ?? null : null,
    serverNow: Date.now(),
  };
}

function broadcastRoom(room: WorkshopRoom): void {
  room.lastActiveAt = Date.now();
  for (const client of room.clients) {
    if (client.ws.readyState === WebSocket.OPEN) {
      const payload = JSON.stringify({
        type: 'room:state',
        state: buildSnapshot(room, client.clientId),
      });
      client.ws.send(payload);
    }
  }
}

function applyChoiceResolution(
  room: WorkshopRoom,
  choiceId: ChoiceId,
  wasTie: boolean,
  manualOverride: boolean,
): void {
  const node = STORY_NODES[room.currentNodeId];
  if (!node || node.type !== 'scene') return;

  const choice = node.choices.find((c) => c.id === choiceId);
  if (!choice) return;

  clearVoteTimer(room);
  const voteCounts = countVotes(room);

  room.stats = {
    stress: clampStat(room.stats.stress + choice.effects.stress),
    promotion: clampStat(room.stats.promotion + choice.effects.promotion),
  };

  room.history = [
    ...room.history,
    {
      sceneId: node.id,
      sceneTitle: node.title,
      choiceLabel: choice.shortLabel,
      tone: choice.tone,
      voteCounts,
    },
  ];

  room.lastResolution = {
    choiceId,
    voteCounts,
    wasTie,
    manualOverride,
  };
  room.votingEndsAt = null;
  room.phase = 'consequence';
  broadcastRoom(room);
}

function resolveVotingByMajority(
  room: WorkshopRoom,
  fallbackChoice?: ChoiceId,
  fromTimer = false,
): void {
  if (room.phase !== 'voting') return;
  const counts = countVotes(room);
  const total = counts.option1 + counts.option2;

  if (total === 0) {
    if (fallbackChoice) {
      applyChoiceResolution(room, fallbackChoice, false, true);
    } else if (fromTimer) {
      // No votes came in before timer hit 0: keep voting screen open so host can wait or pick directly
      clearVoteTimer(room);
      room.votingEndsAt = null;
      broadcastRoom(room);
    }
    return;
  }

  if (counts.option1 > counts.option2) {
    applyChoiceResolution(room, 'option1', false, false);
  } else if (counts.option2 > counts.option1) {
    applyChoiceResolution(room, 'option2', false, false);
  } else {
    // Exact tie: use host fallback if given, otherwise break tie cleanly
    const winner: ChoiceId = fallbackChoice || (Math.random() < 0.5 ? 'option1' : 'option2');
    applyChoiceResolution(room, winner, true, Boolean(fallbackChoice));
  }
}

function openVoting(room: WorkshopRoom, durationSec = DEFAULT_VOTING_SECONDS): void {
  const node = STORY_NODES[room.currentNodeId];
  if (!node || node.type !== 'scene') return;

  clearVoteTimer(room);
  const safeDuration = Math.max(5, Math.min(60, Math.round(durationSec)));
  room.votes.clear();
  room.lastResolution = null;
  room.phase = 'voting';
  room.votingDurationSec = safeDuration;
  room.votingEndsAt = Date.now() + safeDuration * 1000;

  room.voteTimer = setTimeout(() => {
    resolveVotingByMajority(room, undefined, true);
  }, safeDuration * 1000);

  broadcastRoom(room);
}

function extendVoting(room: WorkshopRoom, extraSec = 10): void {
  if (room.phase !== 'voting') return;
  clearVoteTimer(room);
  const base = Math.max(Date.now(), room.votingEndsAt ?? Date.now());
  const nextEnd = base + Math.max(5, Math.min(30, extraSec)) * 1000;
  room.votingEndsAt = nextEnd;
  room.votingDurationSec = Math.max(
    room.votingDurationSec,
    Math.ceil((nextEnd - Date.now()) / 1000),
  );
  room.voteTimer = setTimeout(() => {
    resolveVotingByMajority(room, undefined, true);
  }, Math.max(500, nextEnd - Date.now()));
  broadcastRoom(room);
}

function advanceToNextScene(room: WorkshopRoom): void {
  if (room.phase !== 'consequence' || !room.lastResolution) return;
  const current = STORY_NODES[room.currentNodeId];
  if (!current || current.type !== 'scene') return;

  const chosen = current.choices.find((c) => c.id === room.lastResolution?.choiceId);
  if (!chosen) return;

  const nextNode = STORY_NODES[chosen.nextNodeId];
  if (!nextNode) return;

  clearVoteTimer(room);
  room.votes.clear();
  room.votingEndsAt = null;
  room.lastResolution = null;
  room.currentNodeId = nextNode.id;
  room.phase = nextNode.type === 'ending' ? 'ending' : 'watching';
  broadcastRoom(room);
}

function restartRoom(room: WorkshopRoom, toLobby = false): void {
  clearVoteTimer(room);
  room.currentNodeId = 'start';
  room.stats = { ...INITIAL_STATS };
  room.history = [];
  room.votes.clear();
  room.pledges.clear();
  room.votingEndsAt = null;
  room.lastResolution = null;
  room.phase = toLobby ? 'lobby' : 'watching';
  broadcastRoom(room);
}

function handleClientMessage(client: ClientMeta, raw: string): void {
  let msg: ClientMessage;
  try {
    msg = JSON.parse(raw) as ClientMessage;
  } catch {
    return;
  }

  const room = rooms.get(client.roomCode);
  if (!room) return;

  if (msg.type === 'audience:vote') {
    if (room.phase !== 'voting') return;
    if (msg.choiceId !== 'option1' && msg.choiceId !== 'option2') return;
    room.votes.set(client.clientId, msg.choiceId);
    broadcastRoom(room);
    return;
  }

  if (msg.type === 'audience:pledge') {
    if (
      msg.pledgeId !== 'disconnect' &&
      msg.pledgeId !== 'reset_1on1' &&
      msg.pledgeId !== 'eap_day'
    ) {
      return;
    }
    room.pledges.set(client.clientId, msg.pledgeId);
    broadcastRoom(room);
    return;
  }

  if (msg.type === 'audience:avatar') {
    if (WORKSHOP_AVATARS.some((a) => a.id === msg.avatarId)) {
      room.avatars.set(client.clientId, msg.avatarId);
      broadcastRoom(room);
    }
    return;
  }

  // Host-only controls
  if (client.role !== 'host') return;

  switch (msg.type) {
    case 'host:start': {
      clearVoteTimer(room);
      room.currentNodeId = 'start';
      room.stats = { ...INITIAL_STATS };
      room.history = [];
      room.votes.clear();
      room.pledges.clear();
      room.lastResolution = null;
      room.votingEndsAt = null;
      room.phase = 'watching';
      broadcastRoom(room);
      break;
    }
    case 'host:open_voting': {
      if (room.phase === 'watching') {
        openVoting(room, msg.durationSec ?? DEFAULT_VOTING_SECONDS);
      }
      break;
    }
    case 'host:extend_voting': {
      extendVoting(room, msg.extraSec ?? 10);
      break;
    }
    case 'host:close_voting': {
      resolveVotingByMajority(room, msg.fallbackChoice, false);
      break;
    }
    case 'host:manual_choose': {
      if (
        (room.phase === 'watching' || room.phase === 'voting') &&
        (msg.choiceId === 'option1' || msg.choiceId === 'option2')
      ) {
        applyChoiceResolution(room, msg.choiceId, false, true);
      }
      break;
    }
    case 'host:next_scene': {
      advanceToNextScene(room);
      break;
    }
    case 'host:restart': {
      restartRoom(room, Boolean(msg.toLobby));
      break;
    }
  }
}

// Periodically clean up inactive empty rooms (> 6 hours)
setInterval(() => {
  const cutoff = Date.now() - 6 * 60 * 60 * 1000;
  for (const [code, room] of rooms.entries()) {
    if (room.clients.size === 0 && room.lastActiveAt < cutoff) {
      clearVoteTimer(room);
      rooms.delete(code);
    }
  }
}, 15 * 60 * 1000);

async function startServer() {
  const app = express();
  app.use(express.json());

  // Create a fresh workshop room code
  app.post('/api/rooms', (_req, res) => {
    const code = generateRoomCode();
    const room = getOrCreateRoom(code);
    res.json({ roomCode: room.roomCode, state: buildSnapshot(room) });
  });

  // Check if a room exists before audience joins
  app.get('/api/rooms/:code', (req, res) => {
    const code = sanitizeRoomCode(req.params.code);
    const room = rooms.get(code);
    if (!room) {
      res.status(404).json({ error: 'Workshop room not found.' });
      return;
    }
    res.json({ roomCode: room.roomCode, state: buildSnapshot(room) });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws, req) => {
    const url = new URL(req.url || '/ws', `http://${req.headers.host || 'localhost'}`);
    const roleParam = url.searchParams.get('role');
    const role: ClientRole = roleParam === 'host' ? 'host' : 'audience';
    const rawCode = sanitizeRoomCode(url.searchParams.get('room'));
    const clientId = (url.searchParams.get('clientId') || '').slice(0, 64) || `c-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    if (!rawCode) {
      ws.send(JSON.stringify({ type: 'error', message: 'Missing workshop room code.' }));
      ws.close();
      return;
    }

    // Audience can only join existing rooms; host creates room if needed
    if (role === 'audience' && !rooms.has(rawCode)) {
      ws.send(JSON.stringify({ type: 'error', message: 'Workshop room not found. Check the code on screen.' }));
      ws.close();
      return;
    }

    const room = getOrCreateRoom(rawCode);
    const meta: ClientMeta = { ws, role, clientId, roomCode: rawCode };
    room.clients.add(meta);

    // Send initial authoritative state immediately and update audience counts
    broadcastRoom(room);

    ws.on('message', (data) => {
      handleClientMessage(meta, data.toString());
    });

    ws.on('close', () => {
      room.clients.delete(meta);
      broadcastRoom(room);
    });

    ws.on('error', () => {
      room.clients.delete(meta);
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    const url = `http://localhost:${PORT}`;
    console.log(`\n  ➜  Local:   ${url}\n`);
    if (!IS_PROD && process.env.NO_OPEN !== 'true') {
      exec(`start "" "${url}"`);
    }
  });
}

startServer().catch((err) => {
  console.error('Failed to start workshop server:', err);
  process.exit(1);
});
