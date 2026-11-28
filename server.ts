import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import type {
  LeaderboardEntry,
  OnlinePlayerTelemetry,
  RaceMode,
  RoomSummary,
} from './src/game/types.js';

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(process.cwd(), '.data');
const LEADERBOARD_FILE = path.join(DATA_DIR, 'leaderboard.json');
const MAX_ROOM_PLAYERS = 8;

const VALID_MODES = new Set<RaceMode>([
  'freeroam',
  'circuit',
  'sprint',
  'drag',
  'offroad',
  'mountain',
  'timetrial',
  'drift',
  'championship',
]);

interface RoomMember {
  id: string;
  name: string;
  ws: WebSocket;
  telemetry: OnlinePlayerTelemetry;
}

interface RoomState {
  code: string;
  hostId: string;
  hostName: string;
  mode: RaceMode;
  status: 'lobby' | 'racing';
  isPrivate: boolean;
  createdAt: number;
  members: Map<string, RoomMember>;
}

const rooms = new Map<string, RoomState>();

function loadLeaderboards(): LeaderboardEntry[] {
  try {
    if (!fs.existsSync(LEADERBOARD_FILE)) return [];
    const raw = fs.readFileSync(LEADERBOARD_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

let leaderboards: LeaderboardEntry[] = loadLeaderboards();

function saveLeaderboards(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(LEADERBOARD_FILE, JSON.stringify(leaderboards, null, 2), 'utf8');
  } catch {
    // non-fatal persistence fallback
  }
}

function makeRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? makeRoomCode() : code;
}

function sanitizeName(input: unknown, fallback = 'Driver'): string {
  if (typeof input !== 'string') return fallback;
  const cleaned = input.trim().slice(0, 24);
  return cleaned || fallback;
}

function getRoomSummary(room: RoomState): RoomSummary {
  return {
    code: room.code,
    hostName: room.hostName,
    mode: room.mode,
    playerCount: room.members.size,
    maxPlayers: MAX_ROOM_PLAYERS,
    status: room.status,
  };
}

function sendJson(ws: WebSocket, payload: unknown): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastRoomState(room: RoomState): void {
  const roster = Array.from(room.members.values()).map((m) => ({
    id: m.id,
    name: m.name,
    carId: m.telemetry.carId,
    isHost: m.id === room.hostId,
  }));
  const summary = getRoomSummary(room);
  for (const member of room.members.values()) {
    sendJson(member.ws, {
      type: 'room:state',
      room: summary,
      roster,
    });
  }
}

function broadcastTelemetry(room: RoomState, senderId: string): void {
  const list: OnlinePlayerTelemetry[] = [];
  for (const member of room.members.values()) {
    list.push(member.telemetry);
  }
  for (const member of room.members.values()) {
    const others = list.filter((t) => t.id !== member.id);
    if (others.length === 0 && member.id === senderId) continue;
    sendJson(member.ws, {
      type: 'players:telemetry',
      players: others,
    });
  }
}

function removeFromRoom(memberId: string, currentCode: string | null): void {
  if (!currentCode) return;
  const room = rooms.get(currentCode);
  if (!room) return;
  room.members.delete(memberId);
  if (room.members.size === 0) {
    rooms.delete(currentCode);
    return;
  }
  if (room.hostId === memberId) {
    const nextHost = room.members.values().next().value;
    if (nextHost) {
      room.hostId = nextHost.id;
      room.hostName = nextHost.name;
    }
  }
  broadcastRoomState(room);
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      rooms: rooms.size,
      leaderboards: leaderboards.length,
    });
  });

  app.get('/api/rooms', (_req, res) => {
    const list: RoomSummary[] = [];
    for (const room of rooms.values()) {
      if (!room.isPrivate) {
        list.push(getRoomSummary(room));
      }
    }
    list.sort((a, b) => b.playerCount - a.playerCount);
    res.json({ rooms: list });
  });

  app.get('/api/leaderboard', (req, res) => {
    const mode = typeof req.query.mode === 'string' ? (req.query.mode as RaceMode) : null;
    const filtered = mode && VALID_MODES.has(mode)
      ? leaderboards.filter((e) => e.mode === mode)
      : leaderboards;

    const sorted = [...filtered].sort((a, b) => {
      if (a.mode === 'drift') {
        return b.numericValue - a.numericValue;
      }
      return a.numericValue - b.numericValue;
    });

    res.json({ entries: sorted.slice(0, 40) });
  });

  app.post('/api/leaderboard', (req, res) => {
    const body = req.body as Partial<LeaderboardEntry> | undefined;
    if (!body || !body.mode || !VALID_MODES.has(body.mode)) {
      res.status(400).json({ error: 'Invalid race mode' });
      return;
    }
    const numericValue = Number(body.numericValue);
    if (!Number.isFinite(numericValue) || numericValue <= 0) {
      res.status(400).json({ error: 'Invalid numeric score/time' });
      return;
    }

    const entry: LeaderboardEntry = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      playerName: sanitizeName(body.playerName, 'Horizon Driver'),
      carName: sanitizeName(body.carName, 'Horizon GT').slice(0, 48),
      mode: body.mode,
      scoreLabel: sanitizeName(body.scoreLabel, String(numericValue)).slice(0, 28),
      numericValue,
      createdAt: Date.now(),
    };

    leaderboards.push(entry);
    if (leaderboards.length > 400) {
      leaderboards = leaderboards.slice(-400);
    }
    saveLeaderboards();
    res.status(201).json({ entry });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    const clientId = `drv-${Math.random().toString(36).slice(2, 10)}`;
    let joinedRoomCode: string | null = null;

    sendJson(ws, { type: 'session:welcome', clientId });

    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(raw)) as Record<string, unknown>;
      } catch {
        return;
      }

      const type = typeof msg.type === 'string' ? msg.type : '';

      if (type === 'room:create') {
        removeFromRoom(clientId, joinedRoomCode);
        const code = makeRoomCode();
        const playerName = sanitizeName(msg.playerName, 'Horizon Host');
        const mode = typeof msg.mode === 'string' && VALID_MODES.has(msg.mode as RaceMode)
          ? (msg.mode as RaceMode)
          : 'freeroam';
        const carId = sanitizeName(msg.carId, 'audi-r8-v10');
        const colorHex = typeof msg.colorHex === 'number' ? msg.colorHex : 0xf59e0b;
        const isPrivate = Boolean(msg.isPrivate);

        const room: RoomState = {
          code,
          hostId: clientId,
          hostName: playerName,
          mode,
          status: 'lobby',
          isPrivate,
          createdAt: Date.now(),
          members: new Map(),
        };

        room.members.set(clientId, {
          id: clientId,
          name: playerName,
          ws,
          telemetry: {
            id: clientId,
            name: playerName,
            carId,
            colorHex,
            x: 0,
            y: 0,
            z: 0,
            yaw: 0,
            speed: 0,
            steerAngle: 0,
            nitroActive: false,
            drifting: false,
            lap: 1,
            progress: 0,
          },
        });

        rooms.set(code, room);
        joinedRoomCode = code;
        broadcastRoomState(room);
        return;
      }

      if (type === 'room:join') {
        const rawCode = typeof msg.code === 'string' ? msg.code.trim().toUpperCase() : '';
        const room = rooms.get(rawCode);
        if (!room) {
          sendJson(ws, { type: 'room:error', message: 'Room code not found.' });
          return;
        }
        if (room.members.size >= MAX_ROOM_PLAYERS && !room.members.has(clientId)) {
          sendJson(ws, { type: 'room:error', message: 'Room is full.' });
          return;
        }

        if (joinedRoomCode && joinedRoomCode !== rawCode) {
          removeFromRoom(clientId, joinedRoomCode);
        }

        const playerName = sanitizeName(msg.playerName, 'Horizon Guest');
        const carId = sanitizeName(msg.carId, 'audi-r8-v10');
        const colorHex = typeof msg.colorHex === 'number' ? msg.colorHex : 0x3b82f6;

        room.members.set(clientId, {
          id: clientId,
          name: playerName,
          ws,
          telemetry: {
            id: clientId,
            name: playerName,
            carId,
            colorHex,
            x: 0,
            y: 0,
            z: 0,
            yaw: 0,
            speed: 0,
            steerAngle: 0,
            nitroActive: false,
            drifting: false,
            lap: 1,
            progress: 0,
          },
        });
        joinedRoomCode = rawCode;
        broadcastRoomState(room);
        broadcastTelemetry(room, clientId);
        return;
      }

      if (type === 'room:leave') {
        removeFromRoom(clientId, joinedRoomCode);
        joinedRoomCode = null;
        sendJson(ws, { type: 'room:left' });
        return;
      }

      if (type === 'room:set_mode' && joinedRoomCode) {
        const room = rooms.get(joinedRoomCode);
        if (!room || room.hostId !== clientId) return;
        if (typeof msg.mode === 'string' && VALID_MODES.has(msg.mode as RaceMode)) {
          room.mode = msg.mode as RaceMode;
          broadcastRoomState(room);
        }
        return;
      }

      if (type === 'room:start_race' && joinedRoomCode) {
        const room = rooms.get(joinedRoomCode);
        if (!room || room.hostId !== clientId) return;
        room.status = 'racing';
        broadcastRoomState(room);
        for (const member of room.members.values()) {
          sendJson(member.ws, {
            type: 'room:started',
            mode: room.mode,
          });
        }
        return;
      }

      if (type === 'player:update' && joinedRoomCode) {
        const room = rooms.get(joinedRoomCode);
        if (!room) return;
        const member = room.members.get(clientId);
        if (!member) return;

        member.telemetry = {
          id: clientId,
          name: member.name,
          carId: typeof msg.carId === 'string' ? msg.carId : member.telemetry.carId,
          colorHex: typeof msg.colorHex === 'number' ? msg.colorHex : member.telemetry.colorHex,
          x: typeof msg.x === 'number' ? msg.x : member.telemetry.x,
          y: typeof msg.y === 'number' ? msg.y : member.telemetry.y,
          z: typeof msg.z === 'number' ? msg.z : member.telemetry.z,
          yaw: typeof msg.yaw === 'number' ? msg.yaw : member.telemetry.yaw,
          speed: typeof msg.speed === 'number' ? msg.speed : 0,
          steerAngle: typeof msg.steerAngle === 'number' ? msg.steerAngle : 0,
          nitroActive: Boolean(msg.nitroActive),
          drifting: Boolean(msg.drifting),
          lap: typeof msg.lap === 'number' ? msg.lap : 1,
          progress: typeof msg.progress === 'number' ? msg.progress : 0,
        };
        broadcastTelemetry(room, clientId);
        return;
      }

      if (type === 'room:chat' && joinedRoomCode) {
        const room = rooms.get(joinedRoomCode);
        if (!room) return;
        const member = room.members.get(clientId);
        if (!member) return;
        const text = typeof msg.text === 'string' ? msg.text.trim().slice(0, 120) : '';
        if (!text) return;
        for (const m of room.members.values()) {
          sendJson(m.ws, {
            type: 'room:chat',
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            sender: member.name,
            text,
          });
        }
      }
    });

    ws.on('close', () => {
      removeFromRoom(clientId, joinedRoomCode);
      joinedRoomCode = null;
    });
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`FORZA ULTIMATE 3D server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
