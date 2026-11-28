import type {
  LeaderboardEntry,
  OnlinePlayerTelemetry,
  RaceMode,
  RoomSummary,
} from './types';

export interface RoomRosterMember {
  id: string;
  name: string;
  carId: string;
  isHost: boolean;
}

export interface RoomChatMessage {
  id: string;
  sender: string;
  text: string;
}

export interface OnlineClientCallbacks {
  onConnectionChange?: (connected: boolean, unavailableReason: string | null) => void;
  onRoomState?: (room: RoomSummary | null, roster: RoomRosterMember[]) => void;
  onRemotePlayers?: (players: OnlinePlayerTelemetry[]) => void;
  onRaceStart?: (mode: RaceMode) => void;
  onChatMessage?: (msg: RoomChatMessage) => void;
  onError?: (message: string) => void;
}

export class OnlineClient {
  private ws: WebSocket | null = null;
  private clientId: string | null = null;
  private currentRoom: RoomSummary | null = null;
  private callbacks: OnlineClientCallbacks = {};
  private manualClose = false;

  public setCallbacks(cb: OnlineClientCallbacks): void {
    this.callbacks = cb;
  }

  public getClientId(): string | null {
    return this.clientId;
  }

  public getCurrentRoom(): RoomSummary | null {
    return this.currentRoom;
  }

  public isHost(): boolean {
    return Boolean(this.currentRoom);
  }

  public connect(): void {
    if (typeof window === 'undefined') return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    // In Capacitor / file:// static runtime there is no local server on same host unless served via http/https
    const proto = window.location.protocol;
    if (proto !== 'http:' && proto !== 'https:') {
      this.callbacks.onConnectionChange?.(
        false,
        'Online multiplayer requires an HTTP/HTTPS server connection.',
      );
      return;
    }

    this.manualClose = false;
    const wsProto = proto === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${wsProto}//${window.location.host}/ws`;

    try {
      const ws = new WebSocket(wsUrl);
      this.ws = ws;

      ws.onopen = () => {
        this.callbacks.onConnectionChange?.(true, null);
      };

      ws.onmessage = (event) => {
        let data: Record<string, unknown>;
        try {
          data = JSON.parse(String(event.data)) as Record<string, unknown>;
        } catch {
          return;
        }
        const type = typeof data.type === 'string' ? data.type : '';

        if (type === 'session:welcome' && typeof data.clientId === 'string') {
          this.clientId = data.clientId;
        } else if (type === 'room:state') {
          const room = (data.room as RoomSummary) ?? null;
          const roster = Array.isArray(data.roster) ? (data.roster as RoomRosterMember[]) : [];
          this.currentRoom = room;
          this.callbacks.onRoomState?.(room, roster);
        } else if (type === 'room:left') {
          this.currentRoom = null;
          this.callbacks.onRoomState?.(null, []);
          this.callbacks.onRemotePlayers?.([]);
        } else if (type === 'players:telemetry' && Array.isArray(data.players)) {
          this.callbacks.onRemotePlayers?.(data.players as OnlinePlayerTelemetry[]);
        } else if (type === 'room:started' && typeof data.mode === 'string') {
          this.callbacks.onRaceStart?.(data.mode as RaceMode);
        } else if (type === 'room:chat' && typeof data.text === 'string') {
          this.callbacks.onChatMessage?.({
            id: String(data.id ?? Date.now()),
            sender: String(data.sender ?? 'Driver'),
            text: data.text,
          });
        } else if (type === 'room:error' && typeof data.message === 'string') {
          this.callbacks.onError?.(data.message);
        }
      };

      ws.onerror = () => {
        this.callbacks.onConnectionChange?.(false, 'Multiplayer server unreachable.');
      };

      ws.onclose = () => {
        this.ws = null;
        if (!this.manualClose) {
          this.callbacks.onConnectionChange?.(false, 'Disconnected from multiplayer server.');
        }
      };
    } catch {
      this.callbacks.onConnectionChange?.(false, 'WebSocket unavailable.');
    }
  }

  public disconnect(): void {
    this.manualClose = true;
    this.currentRoom = null;
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  private send(payload: unknown): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      this.callbacks.onError?.('Not connected to multiplayer server.');
      return false;
    }
    this.ws.send(JSON.stringify(payload));
    return true;
  }

  public createRoom(params: {
    playerName: string;
    mode: RaceMode;
    carId: string;
    colorHex: number;
    isPrivate: boolean;
  }): void {
    this.connect();
    this.send({ type: 'room:create', ...params });
  }

  public joinRoom(params: {
    code: string;
    playerName: string;
    carId: string;
    colorHex: number;
  }): void {
    this.connect();
    this.send({ type: 'room:join', ...params });
  }

  public leaveRoom(): void {
    this.send({ type: 'room:leave' });
    this.currentRoom = null;
    this.callbacks.onRoomState?.(null, []);
    this.callbacks.onRemotePlayers?.([]);
  }

  public setRoomMode(mode: RaceMode): void {
    this.send({ type: 'room:set_mode', mode });
  }

  public startRoomRace(): void {
    this.send({ type: 'room:start_race' });
  }

  public sendChat(text: string): void {
    this.send({ type: 'room:chat', text });
  }

  public sendTelemetry(data: Omit<OnlinePlayerTelemetry, 'id' | 'name'>): void {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN || !this.currentRoom) return;
    this.ws.send(JSON.stringify({ type: 'player:update', ...data }));
  }

  public async fetchRooms(): Promise<{ rooms: RoomSummary[]; offline: boolean }> {
    try {
      const res = await fetch('/api/rooms');
      if (!res.ok) return { rooms: [], offline: true };
      const data = (await res.json()) as { rooms?: RoomSummary[] };
      return { rooms: Array.isArray(data.rooms) ? data.rooms : [], offline: false };
    } catch {
      return { rooms: [], offline: true };
    }
  }

  public async fetchLeaderboard(mode?: RaceMode): Promise<{ entries: LeaderboardEntry[]; offline: boolean }> {
    try {
      const url = mode ? `/api/leaderboard?mode=${encodeURIComponent(mode)}` : '/api/leaderboard';
      const res = await fetch(url);
      if (!res.ok) return { entries: [], offline: true };
      const data = (await res.json()) as { entries?: LeaderboardEntry[] };
      return { entries: Array.isArray(data.entries) ? data.entries : [], offline: false };
    } catch {
      return { entries: [], offline: true };
    }
  }

  public async submitLeaderboardScore(payload: {
    playerName: string;
    carName: string;
    mode: RaceMode;
    scoreLabel: string;
    numericValue: number;
  }): Promise<boolean> {
    try {
      const res = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return res.ok;
    } catch {
      return false;
    }
  }
}
