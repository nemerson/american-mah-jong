import { describe, it, expect, vi, afterEach } from 'vitest';
import { GameSession } from './gameSession';

// GameSession owns the two table-wide collection windows added in Phase 2:
// multi-human Charleston (gather all four passes before resolving) and the
// unified call window. These exercise that collection logic while keeping
// single-player's "resolve at once" behaviour intact.

afterEach(() => vi.useRealTimers());

const ids = (session: GameSession, seat: number, n: number) =>
    session.getState().players[seat].hand.filter(t => t.type !== 'joker').slice(0, n).map(t => t.id);

describe('GameSession Charleston collection', () => {
    it('single-player: one human pass resolves the whole phase at once', () => {
        const session = new GameSession(); // seat 0 human, 1-3 bots
        expect(session.getState().charlestonPhase).toBe('firstRight');

        session.applyIntent(0, { type: 'charlestonPass', tileIds: ids(session, 0, 3) });

        // Bots auto-submitted, so the phase advances immediately.
        expect(session.getState().charlestonPhase).toBe('firstAcross');
        session.dispose();
    });

    it('multi-human: waits for every human before resolving', () => {
        const session = new GameSession({
            names: ['H0', 'H1', 'B2', 'B3'],
            init: { isBot: [false, false, true, true] },
        });
        expect(session.getState().charlestonPhase).toBe('firstRight');

        // First human passes: still firstRight, waiting on the other human.
        session.applyIntent(0, { type: 'charlestonPass', tileIds: ids(session, 0, 3) });
        expect(session.getState().charlestonPhase).toBe('firstRight');

        // Second human passes: now all four are in, phase advances.
        session.applyIntent(1, { type: 'charlestonPass', tileIds: ids(session, 1, 3) });
        expect(session.getState().charlestonPhase).toBe('firstAcross');
        session.dispose();
    });

    it('a human stopping at secondLeft is a table decision', () => {
        const session = new GameSession();
        // Fast-forward to secondLeft by passing through the first three phases.
        for (let i = 0; i < 3; i++) {
            session.applyIntent(0, { type: 'charlestonPass', tileIds: ids(session, 0, 3) });
        }
        expect(session.getState().charlestonPhase).toBe('secondLeft');

        session.applyIntent(0, { type: 'stopCharleston' });
        expect(session.getState().charlestonPhase).toBe('courtesy');
        session.dispose();
    });
    it('rejects passing a joker in the Charleston', () => {
        const session = new GameSession();
        const hand = session.getState().players[0].hand;
        // Ensure a joker is present in seat 0's hand for a deterministic test.
        const joker = hand.find(t => t.type === 'joker') ?? (() => {
            const j = { type: 'joker' as const, id: 'test-joker' };
            hand[0] = j;
            return j;
        })();
        const twoOthers = hand.filter(t => t.type !== 'joker').slice(0, 2).map(t => t.id);

        expect(() => session.applyIntent(0, { type: 'charlestonPass', tileIds: [joker.id, ...twoOthers] })).toThrow();
        expect(session.getState().charlestonPhase).toBe('firstRight');
        session.dispose();
    });
});

// Run the whole Charleston in single-player to reach live play, where seat 0
// (East) is on a 14-tile hand ready to discard.
function playToDiscard(session: GameSession): void {
    const passOwnThree = () => {
        const seat0 = session.getState().players[0];
        session.applyIntent(0, {
            type: 'charlestonPass',
            tileIds: seat0.hand.filter(t => t.type !== 'joker').slice(0, 3).map(t => t.id),
        });
    };
    // firstRight, firstAcross, firstLeft, secondLeft, secondAcross, secondRight, courtesy
    for (let i = 0; i < 6; i++) passOwnThree();
    // courtesy pass (0-3 tiles); pass 0 to keep it simple.
    session.applyIntent(0, { type: 'charlestonPass', tileIds: [] });
}

describe('GameSession call window', () => {
    it('closes the window immediately when no seat can claim a discard', () => {
        vi.useFakeTimers();
        const session = new GameSession(); // seat 0 human, 1-3 bots
        playToDiscard(session);

        expect(session.getState().phase).toBe('discard');
        expect(session.getState().currentPlayerIndex).toBe(0);

        // East discards. Bots pre-submit their (auto) claims the moment the call
        // window opens; with nobody wanting the tile the window resolves at once
        // rather than making the table wait out a countdown — play moves on.
        const firstTile = session.getState().players[0].hand[0].id;
        session.applyIntent(0, { type: 'discard', tileId: firstTile });

        expect(session.getState().phase).not.toBe('call');
        expect(session.getState().discards).toHaveLength(1);
        session.dispose();
    });

    it('does not fire timers after dispose', () => {
        vi.useFakeTimers();
        const session = new GameSession();
        const phaseBefore = session.getState().phase;
        session.dispose();
        vi.advanceTimersByTime(20000);
        expect(session.getState().phase).toBe(phaseBefore);
    });

    it('gives a human 7 seconds to decide when they can call a discard (including with 2 jokers) and honors pause', () => {
        vi.useFakeTimers();
        vi.setSystemTime(0);
        const session = new GameSession();
        playToDiscard(session);

        // Force a callable non-joker discard from seat 1 via exact phase-by-phase
        // timer steps so we land at 0ms elapsed in 'call' with 7000ms remaining.
        const state = session.getState();
        state.players[0].hand[0] = { type: 'joker', id: 'human-j1' };
        state.players[0].hand[1] = { type: 'joker', id: 'human-j2' };
        const discardId = state.players[0].hand[2].id;
        session.applyIntent(0, { type: 'discard', tileId: discardId });

        for (let step = 0; step < 12; step++) {
            const s = session.getState();
            const top = s.discards[s.discards.length - 1];
            if (s.phase === 'call' && s.currentPlayerIndex !== 0 && top && top.type !== 'joker') {
                break;
            }
            if (s.phase === 'draw') vi.advanceTimersByTime(600);
            else if (s.phase === 'discard') vi.advanceTimersByTime(1000);
            else if (s.phase === 'call') vi.advanceTimersByTime(7000);
            else break;
        }
        expect(session.getState().phase).toBe('call');
        expect(session.getCallWindowRemainingMs()).toBe(7000);

        const listener = vi.fn();
        session.onChange(listener);

        vi.advanceTimersByTime(2000);
        expect(session.getCallWindowRemainingMs()).toBe(5000);

        // Pausing notifies listeners immediately and freezes both the timer and phase.
        session.setPaused(true);
        expect(listener).toHaveBeenCalledTimes(1);
        vi.advanceTimersByTime(15000);
        expect(session.getState().phase).toBe('call');
        expect(session.getCallWindowRemainingMs()).toBe(5000);

        // Resuming restores the 5000ms remainder and resolves after 5000ms.
        session.setPaused(false);
        expect(listener).toHaveBeenCalledTimes(2);
        vi.advanceTimersByTime(4999);
        expect(session.getState().phase).toBe('call');
        vi.advanceTimersByTime(1);
        expect(session.getState().phase).not.toBe('call');
        session.dispose();
    });
});

describe('GameSession newGame guard', () => {
    it('ignores newGame mid-hand and allows it once the game has ended', () => {
        vi.useFakeTimers();
        const session = new GameSession(); // seat 0 human, 1-3 bots
        const initialWall = session.getState().wall;

        // Mid-Charleston: ignored
        session.applyIntent(0, { type: 'newGame' });
        expect(session.getState().phase).toBe('charleston');
        expect(session.getState().wall).toBe(initialWall);

        // Mid-discard: ignored
        playToDiscard(session);
        expect(session.getState().phase).toBe('discard');
        session.applyIntent(1, { type: 'newGame' });
        expect(session.getState().phase).toBe('discard');
        session.dispose();

        // All-bot game played to completion: allowed once phase === 'end'
        const botSession = new GameSession({
            names: ['B0', 'B1', 'B2', 'B3'],
            init: { isBot: [true, true, true, true] },
        });
        for (let i = 0; i < 200 && botSession.getState().phase !== 'end'; i++) {
            vi.advanceTimersByTime(5000);
        }
        expect(botSession.getState().phase).toBe('end');

        // All-bot table resolves the entire Charleston synchronously on reset and
        // lands directly on East's opening discard with a fresh 99-tile wall.
        const scoresBefore = [...botSession.getState().scores];
        botSession.applyIntent(0, { type: 'newGame' });
        expect(botSession.getState().phase).toBe('discard');
        expect(botSession.getState().handNumber).toBe(2);
        expect(botSession.getState().eastPlayerIndex).toBe(1);
        expect(botSession.getState().scores).toEqual(scoresBefore);
        expect(botSession.getState().wall).toHaveLength(99);
        expect(botSession.getState().discards).toHaveLength(0);
        expect(botSession.getState().winner).toBeUndefined();

        // resetSession is ignored mid-hand, and resets handNumber/scores/East after end.
        botSession.applyIntent(0, { type: 'resetSession' });
        expect(botSession.getState().handNumber).toBe(2);

        for (let i = 0; i < 200 && botSession.getState().phase !== 'end'; i++) {
            vi.advanceTimersByTime(5000);
        }
        expect(botSession.getState().phase).toBe('end');
        botSession.applyIntent(0, { type: 'resetSession' });
        expect(botSession.getState().handNumber).toBe(1);
        expect(botSession.getState().eastPlayerIndex).toBe(0);
        expect(botSession.getState().scores).toEqual([0, 0, 0, 0]);
        botSession.dispose();
    });
});
