import { randomUUID } from 'node:crypto';
import type { Socket } from 'socket.io';
import type { CardId } from '../src/types/mahjong';
import type { Intent, LobbySeat, LobbyState, StartResult } from '../src/net/types';
import {
    CARDS,
    DEFAULT_CARD_ID,
    registerCustomCard,
    unregisterCustomCard,
    type MahjongCard,
} from '../src/engine/cardData';
import { validateCustomCard } from '../src/engine/customCardLoader';
import { GameSession } from '../src/net/gameSession';
import { viewFor } from '../src/net/viewFor';

// One table. Before the game starts it is a waiting room with four seats, each
// empty, held by a connected human, or filled by a bot. "start" freezes the
// seating into a GameSession (the same authoritative core single-player uses)
// and from then on every connected human is broadcast only their own seat's
// view — the hidden-information boundary that protects multiple humans.

const SEATS = 4;

/** How long a disconnected human's mid-game seat is held before a bot takes over. */
export const DEFAULT_SEAT_HOLD_MS = 90_000;

interface Seat {
    socket?: Socket;   // a connected human controls this seat
    bot: boolean;      // filled by a bot
    name: string;
    token?: string;    // secret reconnection token for a human seat
}

export class GameRoom {
    readonly code: string;
    private seats: Seat[] = Array.from({ length: SEATS }, (_, i) => ({ bot: false, name: `Seat ${i + 1}` }));
    private eastIndex = 0;
    private cardId: CardId = DEFAULT_CARD_ID;
    private customCard?: MahjongCard;
    private session?: GameSession;
    private unsubscribe?: () => void;
    private holdTimers = new Map<number, ReturnType<typeof setTimeout>>();

    constructor(
        code: string,
        private onEmpty: (code: string) => void,
        private seatHoldMs: number = DEFAULT_SEAT_HOLD_MS,
    ) {
        this.code = code;
    }

    get started(): boolean {
        return this.session !== undefined;
    }

    /** Whether the room has no connected humans (eligible for cleanup). */
    get isEmpty(): boolean {
        return this.seats.every(s => s.socket === undefined);
    }

    /**
     * Seat a newly connected human in the first free seat. Returns it, or -1.
     * Mints a secret reconnection token, delivered to that client in their own
     * lobby snapshot so they can later `rejoin` the seat if their socket drops.
     */
    seatHuman(socket: Socket, name?: string): number {
        if (this.started) return -1;
        const seat = this.seats.findIndex(s => !s.socket && !s.bot);
        if (seat === -1) return -1;
        this.seats[seat] = { socket, bot: false, name: name?.trim() || `Player ${seat + 1}`, token: randomUUID() };
        return seat;
    }

    addBot(seat: number): void {
        if (this.started) return;
        if (seat < 0 || seat >= SEATS) return;
        if (this.seats[seat].socket || this.seats[seat].bot) return;
        this.seats[seat] = { bot: true, name: `Bot ${seat + 1}` };
    }

    /** Clear a seat (a bot is removed; a human seat is only cleared on leave). */
    removeSeat(seat: number, by: Socket): void {
        if (this.started) return;
        if (seat < 0 || seat >= SEATS) return;
        const target = this.seats[seat];
        // Only let a human remove a bot, or vacate their own seat.
        if (target.socket && target.socket !== by) return;
        this.seats[seat] = { bot: false, name: `Seat ${seat + 1}` };
        this.ensureEastOccupied();
    }

    setEast(seat: number): void {
        if (this.started) return;
        if (seat < 0 || seat >= SEATS) return;
        if (!this.seats[seat].socket && !this.seats[seat].bot) return;
        this.eastIndex = seat;
    }

    setCard(cardId: CardId): void {
        if (this.started) return;
        if (!CARDS.some(c => c.id === cardId)) return;
        if (this.customCard) {
            unregisterCustomCard(this.customCard.id);
            this.customCard = undefined;
        }
        this.cardId = cardId;
    }

    /**
     * Validate and attach a host-uploaded custom card to this room before the
     * game starts. Scopes its registry ID to this room so concurrent tables
     * with different custom cards never collide.
     */
    setCustomCard(rawCard: unknown): { ok: true } | { ok: false; error: string } {
        if (this.started) return { ok: false, error: 'Cannot change the card after the game has started.' };
        const res = validateCustomCard(rawCard);
        if (!res.ok) return res;

        if (this.customCard) {
            unregisterCustomCard(this.customCard.id);
        }
        const scoped: MahjongCard = {
            ...res.card,
            id: `room-${this.code.toLowerCase()}-${res.card.id}`,
        };
        registerCustomCard(scoped);
        this.customCard = scoped;
        this.cardId = scoped.id;
        return { ok: true };
    }

    /**
     * Keep the invariant "eastIndex always references an occupied seat". Called
     * after clearing a seat: if East was just emptied, move it to the first
     * still-occupied seat (none occupied leaves it as-is; start() will reject).
     */
    private ensureEastOccupied(): void {
        const east = this.seats[this.eastIndex];
        if (east.socket || east.bot) return;
        const next = this.seats.findIndex(s => s.socket || s.bot);
        if (next !== -1) this.eastIndex = next;
    }

    /**
     * Begin the game once every seat is filled (by a human or a bot). Returns a
     * discriminated result so the caller can report exactly why a start was
     * refused (an empty seat vs. an empty East vs. an already-running game)
     * instead of one overloaded message.
     */
    start(): StartResult {
        if (this.started) return { ok: false, reason: 'already' };
        if (!this.seats.every(s => s.socket || s.bot)) return { ok: false, reason: 'seats' };
        // East must be an occupied seat.
        if (!this.seats[this.eastIndex].socket && !this.seats[this.eastIndex].bot) {
            return { ok: false, reason: 'east' };
        }

        const names = this.seats.map(s => s.name);
        const isBot = this.seats.map(s => s.bot);
        this.session = new GameSession({ names, init: { eastIndex: this.eastIndex, isBot, cardId: this.cardId } });
        this.unsubscribe = this.session.onChange(() => this.broadcastGame());
        // Tell every seated human the game has started so their lobby UI hands
        // off to the board. The board then subscribes and RemoteTransport
        // replays the latest `view` it captured below.
        this.broadcastLobby();
        this.broadcastGame();
        return { ok: true };
    }

    /** Apply a human's in-game intent for their own seat. */
    applyIntent(socket: Socket, intent: Intent): void {
        if (!this.session) return;
        const seat = this.seatOf(socket);
        if (seat === -1) return;
        try {
            this.session.applyIntent(seat, intent);
        } catch {
            // Reject forged/illegal intents silently, like the local path.
        }
    }

    /** Free a leaving human's seat (pre-game) or hold it for reconnection (mid-game). */
    leave(socket: Socket): void {
        const seat = this.seatOf(socket);
        if (seat === -1) return;
        if (!this.started) {
            // Pre-game: free the seat outright, and reap the room if it empties —
            // there's no game state worth preserving.
            this.seats[seat] = { bot: false, name: `Seat ${seat + 1}` };
            this.ensureEastOccupied();
            if (this.isEmpty) {
                this.dispose();
                this.onEmpty(this.code);
            }
        } else {
            // Mid-game: hold the seat and keep its token for up to `seatHoldMs`
            // so the player can `rejoin`. If the timer expires without a rejoin,
            // a bot takes over the seat (and if no human seats remain — neither
            // connected nor held — the room is disposed and reaped).
            this.seats[seat] = { ...this.seats[seat], socket: undefined };
            this.startHoldTimer(seat);
        }
    }

    /**
     * Re-attach a reconnecting human to the seat they still hold, identified by
     * the secret token minted at `seatHuman` — the socket id changes across a
     * reconnect, so identity can't be by socket. Returns the seat index, or -1
     * if no seat matches the token (including after a bot takeover cleared it).
     * This is the one path allowed to seat a human into an already-started room
     * (normal `join` is rejected once `started`).
     */
    rejoin(socket: Socket, token: string): number {
        if (!token) return -1;
        const seat = this.seats.findIndex(s => s.token === token);
        if (seat === -1) return -1;
        this.clearHoldTimer(seat);
        // Replace whatever socket the seat had — none if disconnected, or a
        // stale one on a double rejoin (two tabs). Seat membership is by socket
        // identity, so swapping the reference never duplicates the seat.
        this.seats[seat] = { ...this.seats[seat], socket };
        return seat;
    }

    dispose(): void {
        for (const timer of this.holdTimers.values()) clearTimeout(timer);
        this.holdTimers.clear();
        this.unsubscribe?.();
        this.session?.dispose();
        this.session = undefined;
        if (this.customCard) {
            unregisterCustomCard(this.customCard.id);
            this.customCard = undefined;
        }
    }

    private startHoldTimer(seat: number): void {
        this.clearHoldTimer(seat);
        const timer = setTimeout(() => {
            this.holdTimers.delete(seat);
            this.onSeatHoldExpired(seat);
        }, this.seatHoldMs);
        this.holdTimers.set(seat, timer);
    }

    private clearHoldTimer(seat: number): void {
        const timer = this.holdTimers.get(seat);
        if (timer !== undefined) {
            clearTimeout(timer);
            this.holdTimers.delete(seat);
        }
    }

    private onSeatHoldExpired(seat: number): void {
        if (!this.session) return;
        const target = this.seats[seat];
        if (!target || target.socket || target.bot) return;

        // Bot takes over permanently for this game; clearing `token` ensures
        // late `rejoin` attempts are rejected.
        this.seats[seat] = { bot: true, name: target.name };

        // If every seat is now a bot (no human connected AND no human seat
        // still held with a pending reclaim timer), reap the abandoned room.
        const anyHumanRemaining = this.seats.some(s => s.socket !== undefined || s.token !== undefined);
        if (!anyHumanRemaining) {
            this.dispose();
            this.onEmpty(this.code);
            return;
        }

        this.session.promoteToBot(seat);
    }

    /** Push the right snapshot (lobby or game view) to every connected human. */
    pushAll(): void {
        if (this.started) this.broadcastGame();
        else this.broadcastLobby();
    }

    /** Push a snapshot to one connected human (e.g. right after they join/rejoin). */
    pushTo(socket: Socket): void {
        const seat = this.seatOf(socket);
        if (seat === -1) return;
        if (this.started && this.session) {
            // Send the started lobby snapshot first so a freshly-mounted client
            // rejoining mid-game hands off from Lobby to GameBoard, then send
            // the live PlayerView for immediate replay.
            socket.emit('lobby', this.lobbyStateFor(seat));
            socket.emit('view', viewFor(
                this.session.getState(),
                seat,
                this.session.getCallWindowRemainingMs(),
                this.session.isPaused(),
                this.session.getPausedBySeat(),
                this.customCard,
            ));
        } else {
            socket.emit('lobby', this.lobbyStateFor(seat));
        }
    }

    private broadcastLobby(): void {
        for (const s of this.seats) {
            if (s.socket) s.socket.emit('lobby', this.lobbyStateFor(this.seatOf(s.socket)));
        }
    }

    private broadcastGame(): void {
        if (!this.session) return;
        const state = this.session.getState();
        const callWindowMs = this.session.getCallWindowRemainingMs();
        const paused = this.session.isPaused();
        const pausedBySeat = this.session.getPausedBySeat();
        for (const s of this.seats) {
            if (s.socket) s.socket.emit('view', viewFor(state, this.seatOf(s.socket), callWindowMs, paused, pausedBySeat, this.customCard));
        }
    }

    private lobbyStateFor(mySeat: number): LobbyState {
        const seats: LobbySeat[] = this.seats.map((s, index) => ({
            index,
            name: s.name,
            occupant: s.socket ? 'human' : s.bot ? 'bot' : 'empty',
            isYou: index === mySeat,
            isEast: index === this.eastIndex,
        }));
        // The token is the recipient's own secret — only ever in their snapshot.
        const token = mySeat >= 0 ? this.seats[mySeat].token : undefined;
        return {
            code: this.code,
            cardId: this.cardId,
            ...(this.customCard ? { customCard: this.customCard } : {}),
            mySeat,
            seats,
            started: this.started,
            token,
        };
    }

    private seatOf(socket: Socket): number {
        return this.seats.findIndex(s => s.socket === socket);
    }
}
