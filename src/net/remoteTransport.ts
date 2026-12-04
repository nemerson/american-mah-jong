import { io, type Socket } from 'socket.io-client';
import { registerCustomCard } from '../engine/cardData';
import type { GameTransport, Intent, LobbyRequest, LobbyState, PlayerView } from './types';

// Client side of multiplayer over a Socket.IO connection to the authoritative
// server. The one socket carries both lobby traffic (waiting room) and, once
// the game starts, per-seat `view` snapshots. RemoteTransport implements the
// in-game GameTransport; RemoteConnection wraps the same socket to also drive
// the lobby, so the App can move from waiting room to board without
// reconnecting. Pause/Hold (`setPaused`) forwards to the server's GameSession
// so browser/server play matches local desktop play identically.

export class RemoteTransport implements GameTransport {
    private socket: Socket;
    private subscribers = new Set<(view: PlayerView) => void>();
    private lastView?: PlayerView;

    constructor(socket: Socket) {
        this.socket = socket;
        this.socket.on('view', (view: PlayerView) => {
            if (view.customCard) registerCustomCard(view.customCard);
            this.lastView = view;
            for (const cb of this.subscribers) cb(view);
        });
    }

    subscribe(cb: (view: PlayerView) => void): () => void {
        this.subscribers.add(cb);
        if (this.lastView) cb(this.lastView); // replay latest for late subscribers
        return () => { this.subscribers.delete(cb); };
    }

    send(intent: Intent): void {
        this.socket.emit('intent', intent);
    }

    setPaused(paused: boolean): void {
        this.send({ type: 'setPaused', paused });
    }

    dispose(): void {
        // The socket is owned by RemoteConnection; just stop listening.
        this.subscribers.clear();
    }
}

const SESSION_STORAGE_KEY = 'amj-remote-session';

export interface StoredRemoteSession {
    code: string;
    token: string;
}

export function loadStoredSession(): StoredRemoteSession | null {
    try {
        if (typeof sessionStorage === 'undefined') return null;
        const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as Partial<StoredRemoteSession>;
        if (typeof parsed.code === 'string' && parsed.code && typeof parsed.token === 'string' && parsed.token) {
            return { code: parsed.code, token: parsed.token };
        }
        return null;
    } catch {
        return null;
    }
}

export function saveStoredSession(session: StoredRemoteSession): void {
    try {
        if (typeof sessionStorage === 'undefined') return;
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } catch {
        // Storage can be blocked in private browsing; reconnection degrades gracefully.
    }
}

export function clearStoredSession(): void {
    try {
        if (typeof sessionStorage === 'undefined') return;
        sessionStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
        // Ignore storage errors.
    }
}

/**
 * Owns the Socket.IO connection and exposes the lobby surface plus a
 * GameTransport over the same socket. The App subscribes to lobby state, sends
 * lobby requests, and once `started` flips, hands the transport to GameBoard.
 *
 * Also persists `{ code, token }` in `sessionStorage` and automatically sends
 * `rejoin` whenever the socket connects (both on page-refresh mount and on
 * Socket.IO auto-reconnect after a network blip).
 */
export class RemoteConnection {
    readonly socket: Socket;
    readonly transport: RemoteTransport;
    private lobbyListeners = new Set<(state: LobbyState) => void>();
    private errorListeners = new Set<(message: string) => void>();
    private rejoinFailedListeners = new Set<(message: string) => void>();
    private lastLobby?: LobbyState;
    private rejoinPending = false;

    constructor(url?: string) {
        // Default to same-origin (the server that served this page).
        this.socket = io(url ?? undefined, { transports: ['websocket', 'polling'] });
        this.transport = new RemoteTransport(this.socket);

        this.socket.on('connect', () => {
            const saved = loadStoredSession();
            if (!saved) return;
            this.rejoinPending = true;
            this.socket.emit('lobby', { type: 'rejoin', code: saved.code, token: saved.token } satisfies LobbyRequest);
        });

        this.socket.on('lobby', (state: LobbyState) => {
            this.rejoinPending = false;
            if (state.customCard) registerCustomCard(state.customCard);
            this.lastLobby = state;
            if (state.code && state.token) {
                saveStoredSession({ code: state.code, token: state.token });
            }
            for (const cb of this.lobbyListeners) cb(state);
        });

        this.socket.on('view', (view: PlayerView) => {
            this.rejoinPending = false;
            if (view.phase === 'end') {
                clearStoredSession();
            } else if (this.lastLobby?.code && this.lastLobby.token) {
                // Re-arm persistence if players start a Next Hand after an ended hand.
                saveStoredSession({ code: this.lastLobby.code, token: this.lastLobby.token });
            }
        });

        this.socket.on('lobbyError', (message: string) => {
            if (this.rejoinPending) {
                this.rejoinPending = false;
                clearStoredSession();
                for (const cb of this.rejoinFailedListeners) cb(message);
            }
            for (const cb of this.errorListeners) cb(message);
        });
    }

    onLobby(cb: (state: LobbyState) => void): () => void {
        this.lobbyListeners.add(cb);
        if (this.lastLobby) cb(this.lastLobby);
        return () => { this.lobbyListeners.delete(cb); };
    }

    onError(cb: (message: string) => void): () => void {
        this.errorListeners.add(cb);
        return () => { this.errorListeners.delete(cb); };
    }

    onRejoinFailed(cb: (message: string) => void): () => void {
        this.rejoinFailedListeners.add(cb);
        return () => { this.rejoinFailedListeners.delete(cb); };
    }

    sendLobby(req: LobbyRequest): void {
        this.socket.emit('lobby', req);
    }

    dispose(): void {
        this.lobbyListeners.clear();
        this.errorListeners.clear();
        this.rejoinFailedListeners.clear();
        this.transport.dispose();
        this.socket.disconnect();
    }
}
