import { describe, it, expect, afterEach, vi } from 'vitest';
import type { Socket } from 'socket.io';
import type { LobbyRequest, LobbyState, PlayerView } from '../src/net/types';
import { GameRoom } from './room';
import { Lobby } from './lobby';

// GameRoom is the per-table waiting room and, once started, the per-seat view
// broadcaster. These tests cover the pre-game seating logic that's pure enough
// to exercise with a fake socket: the discriminated start() result, the
// lobby-snapshot-on-start handoff, and the "East always references an occupied
// seat" invariant. A fake socket is sufficient because the room only ever
// calls socket.emit and compares socket identity.

interface Emitted { event: string; payload: unknown; }

class FakeSocket {
    readonly emitted: Emitted[] = [];
    readonly data: Record<string, unknown> = {};
    readonly joinedRooms = new Set<string>();
    private handlers = new Map<string, Array<(...args: unknown[]) => void>>();

    emit(event: string, payload: unknown): void {
        this.emitted.push({ event, payload });
    }
    on(event: string, cb: (...args: unknown[]) => void): void {
        const list = this.handlers.get(event) ?? [];
        list.push(cb);
        this.handlers.set(event, list);
    }
    join(room: string): void {
        this.joinedRooms.add(room);
    }
    /** Simulate an incoming client event on this socket (for Lobby tests). */
    receive(event: string, ...args: unknown[]): void {
        for (const cb of this.handlers.get(event) ?? []) cb(...args);
    }
    /** The last lobby snapshot this socket received, if any. */
    lastLobby(): LobbyState | undefined {
        for (let i = this.emitted.length - 1; i >= 0; i--) {
            if (this.emitted[i].event === 'lobby') return this.emitted[i].payload as LobbyState;
        }
        return undefined;
    }
    events(name: string): unknown[] {
        return this.emitted.filter(e => e.event === name).map(e => e.payload);
    }
}

const asSocket = (f: FakeSocket): Socket => f as unknown as Socket;

const rooms: GameRoom[] = [];
function makeRoom(onEmpty: (code: string) => void = () => {}, seatHoldMs?: number): GameRoom {
    const room = new GameRoom('TEST', onEmpty, seatHoldMs);
    rooms.push(room);
    return room;
}

afterEach(() => {
    for (const r of rooms.splice(0)) r.dispose();
    vi.useRealTimers();
});

describe('GameRoom.start discriminated result', () => {
    it('rejects with reason "seats" when a seat is empty', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host'); // seat 0 only
        expect(room.start()).toEqual({ ok: false, reason: 'seats' });
        expect(room.started).toBe(false);
    });

    it('starts (ok) once every seat is filled with humans/bots', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host');
        room.addBot(1);
        room.addBot(2);
        room.addBot(3);
        expect(room.start()).toEqual({ ok: true });
        expect(room.started).toBe(true);
    });

    it('rejects a second start with reason "already" (never the seat error)', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host');
        room.addBot(1);
        room.addBot(2);
        room.addBot(3);
        expect(room.start()).toEqual({ ok: true });
        expect(room.start()).toEqual({ ok: false, reason: 'already' });
    });
});

describe('GameRoom start handoff', () => {
    it('emits a lobby snapshot with started:true to seated humans on start', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host');
        room.addBot(1);
        room.addBot(2);
        room.addBot(3);

        host.emitted.length = 0; // ignore pre-start lobby pushes
        expect(room.start()).toEqual({ ok: true });

        const startedLobbies = host.events('lobby').filter(l => (l as LobbyState).started);
        expect(startedLobbies.length).toBeGreaterThan(0);
        // And a first game view follows so the board can replay it.
        const views = host.events('view') as PlayerView[];
        expect(views.length).toBeGreaterThan(0);
    });
});

describe('GameRoom East invariant on seat clear', () => {
    it('reassigns East to an occupied seat when East is removed (removeSeat)', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host'); // seat 0 human
        room.addBot(1);
        room.addBot(2);
        room.setEast(1); // East = bot seat 1
        expect(room.start()).toEqual({ ok: false, reason: 'seats' }); // seat 3 empty
        room.removeSeat(1, asSocket(host)); // remove the East bot

        // East must no longer point at the now-empty seat 1.
        room.pushTo(asSocket(host));
        const snap = host.lastLobby()!;
        const east = snap.seats.find(s => s.isEast)!;
        expect(snap.seats[east.index].occupant).not.toBe('empty');
        expect(east.index).toBe(0); // first still-occupied seat
    });

    it('reassigns East when the East human leaves pre-game', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        const guest = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host');  // seat 0
        room.seatHuman(asSocket(guest), 'Guest'); // seat 1
        room.setEast(1); // East = guest (seat 1)
        room.leave(asSocket(guest)); // guest vacates East seat

        room.pushTo(asSocket(host));
        const snap = host.lastLobby()!;
        const east = snap.seats.find(s => s.isEast)!;
        expect(snap.seats[east.index].occupant).not.toBe('empty');
        expect(east.index).toBe(0);
    });
});

describe('GameRoom reconnection token', () => {
    it('delivers a token to a seated human in their own lobby snapshot', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host');

        room.pushTo(asSocket(host));
        const snap = host.lastLobby()!;
        expect(snap.token).toBeTruthy();
        expect(typeof snap.token).toBe('string');
    });

    it('keeps the same token stable across repeated pushes', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host');

        room.pushTo(asSocket(host));
        const first = host.lastLobby()!.token;
        room.pushTo(asSocket(host));
        const second = host.lastLobby()!.token;
        expect(first).toBe(second);
    });

    it('gives different seats different tokens and never leaks another seat\'s token', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        const guest = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host');   // seat 0
        room.seatHuman(asSocket(guest), 'Guest'); // seat 1

        room.pushTo(asSocket(host));
        room.pushTo(asSocket(guest));
        const hostToken = host.lastLobby()!.token;
        const guestToken = guest.lastLobby()!.token;
        // Each gets their own, and the two are distinct.
        expect(hostToken).toBeTruthy();
        expect(guestToken).toBeTruthy();
        expect(hostToken).not.toBe(guestToken);
    });

    it('does not include a token for a bot-only seat snapshot', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host'); // seat 0 (human)
        room.addBot(1);

        // The bot seat has no socket and no token; the human's snapshot still
        // carries only their own.
        room.pushTo(asSocket(host));
        const snap = host.lastLobby()!;
        expect(snap.token).toBeTruthy();
        expect(snap.seats[1].occupant).toBe('bot');
    });

    /** Seat one human + three bots and start the game; returns the seat token. */
    function startSoloGame(room: GameRoom, host: FakeSocket): string {
        room.seatHuman(asSocket(host), 'Host');
        room.addBot(1);
        room.addBot(2);
        room.addBot(3);
        room.pushTo(asSocket(host));
        const token = host.lastLobby()!.token!;
        expect(room.start()).toEqual({ ok: true });
        return token;
    }

    it('rejoins a held seat mid-game with the right token and delivers a view', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        const token = startSoloGame(room, host);

        room.leave(asSocket(host)); // disconnect mid-game: seat 0 is held
        const reconnect = new FakeSocket();
        const seat = room.rejoin(asSocket(reconnect), token);

        expect(seat).toBe(0);
        room.pushTo(asSocket(reconnect));
        expect((reconnect.events('view') as PlayerView[]).length).toBeGreaterThan(0);
    });

    it('rejects a rejoin with an unknown token', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        startSoloGame(room, host);
        room.leave(asSocket(host));

        const reconnect = new FakeSocket();
        expect(room.rejoin(asSocket(reconnect), 'not-a-real-token')).toBe(-1);
    });

    it('swaps the socket on a double rejoin without duplicating the seat', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        const token = startSoloGame(room, host);

        // Rejoin while the original socket is still attached (e.g. a second tab).
        const second = new FakeSocket();
        expect(room.rejoin(asSocket(second), token)).toBe(0);

        // The new socket now owns the seat; a broadcast reaches it, not a phantom.
        second.emitted.length = 0;
        room.pushAll();
        expect((second.events('view') as PlayerView[]).length).toBeGreaterThan(0);
    });
});

describe('GameRoom card selection', () => {
    it('defaults to classic, updates cardId pre-game, and threads it into the started game view', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host');
        room.addBot(1);
        room.addBot(2);
        room.addBot(3);

        room.pushTo(asSocket(host));
        expect(host.lastLobby()!.cardId).toBe('classic');

        room.setCard('high-stakes');
        room.pushTo(asSocket(host));
        expect(host.lastLobby()!.cardId).toBe('high-stakes');

        // Unknown card ids are ignored.
        room.setCard('not-a-card' as never);
        room.pushTo(asSocket(host));
        expect(host.lastLobby()!.cardId).toBe('high-stakes');

        expect(room.start()).toEqual({ ok: true });
        const views = host.events('view') as PlayerView[];
        expect(views[views.length - 1].cardId).toBe('high-stakes');

        // Switching card after start is ignored.
        room.setCard('beginner');
        room.pushTo(asSocket(host));
        const after = host.events('view') as PlayerView[];
        expect(after[after.length - 1].cardId).toBe('high-stakes');
    });
});

describe('GameRoom setPaused intent', () => {
    it('pauses and resumes the room session and broadcasts paused state to seated humans', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        const guest = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host');
        room.seatHuman(asSocket(guest), 'Guest');
        room.addBot(2);
        room.addBot(3);
        expect(room.start()).toEqual({ ok: true });

        host.emitted.length = 0;
        guest.emitted.length = 0;

        room.applyIntent(asSocket(guest), { type: 'setPaused', paused: true });
        const hostPaused = host.events('view') as PlayerView[];
        const guestPaused = guest.events('view') as PlayerView[];
        expect(hostPaused.at(-1)?.paused).toBe(true);
        expect(hostPaused.at(-1)?.pausedBySeat).toBe(1);
        expect(guestPaused.at(-1)?.paused).toBe(true);
        expect(guestPaused.at(-1)?.pausedBySeat).toBe(1);

        room.applyIntent(asSocket(host), { type: 'setPaused', paused: false });
        const hostResumed = host.events('view') as PlayerView[];
        const guestResumed = guest.events('view') as PlayerView[];
        expect(hostResumed.at(-1)?.paused).toBe(false);
        expect(hostResumed.at(-1)?.pausedBySeat).toBeUndefined();
        expect(guestResumed.at(-1)?.paused).toBe(false);
    });
});

describe('GameRoom seat-hold timeout, bot takeover & room reaping', () => {
    it('promotes an unreclaimed mid-game seat to a bot after timeout and rejects late rejoin', () => {
        vi.useFakeTimers();
        const onEmpty = vi.fn();
        const room = makeRoom(onEmpty, 5_000);
        const host = new FakeSocket();
        const guest = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host');
        room.seatHuman(asSocket(guest), 'Guest');
        room.addBot(2);
        room.addBot(3);
        room.pushTo(asSocket(guest));
        const guestToken = guest.lastLobby()!.token!;
        expect(room.start()).toEqual({ ok: true });

        host.emitted.length = 0;
        room.leave(asSocket(guest));

        // Before timeout expires, seat 1 is still human and room is alive.
        vi.advanceTimersByTime(4_000);
        expect(onEmpty).not.toHaveBeenCalled();

        // After timeout expires, seat 1 becomes a bot; host gets updated view; room stays alive.
        vi.advanceTimersByTime(1_500);
        expect(onEmpty).not.toHaveBeenCalled();
        const hostViews = host.events('view') as PlayerView[];
        expect(hostViews.at(-1)?.seats[1].isBot).toBe(true);

        // Late rejoin after bot takeover is rejected.
        const late = new FakeSocket();
        expect(room.rejoin(asSocket(late), guestToken)).toBe(-1);
    });

    it('cancels the hold timer when a player rejoins in time and sends lobby+view handoff', () => {
        vi.useFakeTimers();
        const onEmpty = vi.fn();
        const room = makeRoom(onEmpty, 5_000);
        const host = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host');
        room.addBot(1);
        room.addBot(2);
        room.addBot(3);
        room.pushTo(asSocket(host));
        const token = host.lastLobby()!.token!;
        expect(room.start()).toEqual({ ok: true });

        room.leave(asSocket(host));
        vi.advanceTimersByTime(3_000);
        expect(onEmpty).not.toHaveBeenCalled();

        const reconnect = new FakeSocket();
        expect(room.rejoin(asSocket(reconnect), token)).toBe(0);
        room.pushTo(asSocket(reconnect));

        // Freshly-mounted clients need `lobby` (started:true) + `view` to mount GameBoard.
        expect(reconnect.lastLobby()?.started).toBe(true);
        expect(reconnect.lastLobby()?.token).toBe(token);
        expect((reconnect.events('view') as PlayerView[]).length).toBeGreaterThan(0);

        // Advancing well past the original hold timeout does NOT reap or bot the seat.
        vi.advanceTimersByTime(10_000);
        expect(onEmpty).not.toHaveBeenCalled();
        expect((reconnect.events('view') as PlayerView[]).at(-1)?.seats[0].isBot).toBe(false);
    });

    it('reaps an abandoned solo mid-game room when the hold timer expires', () => {
        vi.useFakeTimers();
        const onEmpty = vi.fn();
        const room = makeRoom(onEmpty, 5_000);
        const host = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host');
        room.addBot(1);
        room.addBot(2);
        room.addBot(3);
        expect(room.start()).toEqual({ ok: true });

        room.leave(asSocket(host));
        expect(onEmpty).not.toHaveBeenCalled();

        vi.advanceTimersByTime(5_000);
        expect(onEmpty).toHaveBeenCalledWith('TEST');
        expect(room.started).toBe(false);
    });

    it('waits for ALL held human timers to expire before reaping a multi-human room', () => {
        vi.useFakeTimers();
        const onEmpty = vi.fn();
        const room = makeRoom(onEmpty, 5_000);
        const host = new FakeSocket();
        const guest = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host');
        room.seatHuman(asSocket(guest), 'Guest');
        room.addBot(2);
        room.addBot(3);
        expect(room.start()).toEqual({ ok: true });

        // Host disconnects at t=0, Guest disconnects at t=3s.
        room.leave(asSocket(host));
        vi.advanceTimersByTime(3_000);
        room.leave(asSocket(guest));

        // At t=5s Host's timer expires, but Guest still has 3s left — must NOT reap yet.
        vi.advanceTimersByTime(2_000);
        expect(onEmpty).not.toHaveBeenCalled();

        // At t=8s Guest's timer also expires — now all seats are bots, so reap!
        vi.advanceTimersByTime(3_000);
        expect(onEmpty).toHaveBeenCalledWith('TEST');
    });

    it('keeps pre-start disconnect freeing the seat and reaping immediately', () => {
        const onEmpty = vi.fn();
        const room = makeRoom(onEmpty, 5_000);
        const host = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host');
        room.leave(asSocket(host));
        expect(onEmpty).toHaveBeenCalledWith('TEST');
    });

    it('closing the old tab after a double rejoin does not start a hold timer or drop the new tab', () => {
        vi.useFakeTimers();
        const onEmpty = vi.fn();
        const room = makeRoom(onEmpty, 5_000);
        const tab1 = new FakeSocket();
        room.seatHuman(asSocket(tab1), 'Host');
        room.addBot(1);
        room.addBot(2);
        room.addBot(3);
        room.pushTo(asSocket(tab1));
        const token = tab1.lastLobby()!.token!;
        expect(room.start()).toEqual({ ok: true });

        const tab2 = new FakeSocket();
        expect(room.rejoin(asSocket(tab2), token)).toBe(0);

        // Old tab disconnects after tab2 took over.
        room.leave(asSocket(tab1));
        vi.advanceTimersByTime(10_000);
        expect(onEmpty).not.toHaveBeenCalled();

        tab2.emitted.length = 0;
        room.pushAll();
        expect((tab2.events('view') as PlayerView[]).length).toBeGreaterThan(0);
    });
});

describe('Lobby rejoin edge cases', () => {
    it('emits "That game has ended." when rejoining a disposed or unknown room', () => {
        const lobby = new Lobby();
        const client = new FakeSocket();
        lobby.handleConnection(asSocket(client));

        client.receive('lobby', { type: 'rejoin', code: 'ZZZZ', token: 'dead-token' } satisfies LobbyRequest);
        expect(client.events('lobbyError')).toEqual(['That game has ended.']);
    });

    it('emits an error when rejoining a live room with an invalid or taken-over token', () => {
        const lobby = new Lobby();
        const host = new FakeSocket();
        lobby.handleConnection(asSocket(host));
        host.receive('lobby', { type: 'create', name: 'Host' } satisfies LobbyRequest);
        const code = host.lastLobby()!.code;

        const intruder = new FakeSocket();
        lobby.handleConnection(asSocket(intruder));
        intruder.receive('lobby', { type: 'rejoin', code, token: 'wrong-token' } satisfies LobbyRequest);
        expect(intruder.events('lobbyError').length).toBe(1);
    });
});

describe('GameRoom custom card sync', () => {
    const customCard = {
        id: 'house-2026',
        name: 'House 2026',
        shortName: 'House 2026',
        subtitle: '1 Hand · Custom',
        description: 'Test custom card',
        badge: '🃏',
        sections: [
            {
                name: 'Test Section',
                hands: [
                    {
                        segments: [
                            { text: 'FFFF', suit: 'n' as const },
                            { text: 'DDDD', suit: 'a' as const },
                            { text: 'DDDD', suit: 'b' as const },
                            { text: 'NN', suit: 'n' as const },
                        ],
                        description: '4 Flowers, 2 Dragon Kongs, Pair of Norths',
                        points: 30,
                        variants: [
                            {
                                groups: [
                                    { size: 4, tile: { t: 'flower' as const } },
                                    { size: 4, tile: { t: 'dragon' as const, suit: 'A' as const } },
                                    { size: 4, tile: { t: 'dragon' as const, suit: 'B' as const } },
                                    { size: 2, tile: { t: 'wind' as const, wind: 'N' as const } },
                                ],
                            },
                        ],
                    },
                ],
            },
        ],
    };

    it('validates, broadcasts customCard to all seats in lobby + game views, and rejects invalid cards', () => {
        const room = makeRoom();
        const host = new FakeSocket();
        const guest = new FakeSocket();
        room.seatHuman(asSocket(host), 'Host');
        room.seatHuman(asSocket(guest), 'Guest');
        room.addBot(2);
        room.addBot(3);

        expect(room.setCustomCard({ name: 'Broken', sections: [] }).ok).toBe(false);

        const res = room.setCustomCard(customCard);
        expect(res).toEqual({ ok: true });
        room.pushAll();

        expect(guest.lastLobby()?.customCard?.name).toBe('House 2026');
        expect(guest.lastLobby()?.cardId).toBe(guest.lastLobby()?.customCard?.id);

        expect(room.start()).toEqual({ ok: true });
        const guestViews = guest.events('view') as PlayerView[];
        expect(guestViews.at(-1)?.customCard?.name).toBe('House 2026');
        expect(guestViews.at(-1)?.cardId).toBe(guestViews.at(-1)?.customCard?.id);
    });
});
