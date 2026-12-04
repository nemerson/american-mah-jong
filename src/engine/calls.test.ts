import { describe, it, expect } from 'vitest';
import { callDiscard, canCallDiscard, defaultCallTiles, exchangeJoker, findExposedJokers, getCallOptions, isValidExposure, resolveBotClaims, resolveCallTiles } from './calls';
import { DEFAULT_CARD_ID } from './cardData';
import type { GameState, Player, Tile, Suit, Dragon } from '../types/mahjong';

let nextId = 0;
const suit = (s: Suit, value: number): Tile =>
    ({ type: 'suit', suit: s, value: value as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9, id: `t${nextId++}` });
const dragon = (d: Dragon): Tile => ({ type: 'dragon', dragon: d, id: `t${nextId++}` });
const joker = (): Tile => ({ type: 'joker', id: `t${nextId++}` });
const repeat = (n: number, make: () => Tile): Tile[] => Array.from({ length: n }, make);

const makePlayer = (index: number, hand: Tile[]): Player =>
    ({ id: `player-${index}`, name: `P${index}`, isBot: index !== 0, hand, exposures: [] });

function makeCallState(discarderIndex: number, callerHand: Tile[], discard: Tile): GameState {
    const players = [0, 1, 2, 3].map(i => makePlayer(i, i === 0 ? callerHand : [suit('dots', 9)]));
    return {
        cardId: DEFAULT_CARD_ID,
        wall: [suit('bams', 5)],
        discards: [discard],
        players,
        currentPlayerIndex: discarderIndex,
        eastPlayerIndex: 0,
        handNumber: 1,
        scores: [0, 0, 0, 0],
        phase: 'call',
    };
}

describe('calling discards', () => {
    it('validates exposures: 3-5 matching tiles, jokers allowed, no joker claims', () => {
        const five = suit('bams', 5);
        expect(isValidExposure(five, [suit('bams', 5), suit('bams', 5)])).toBe(true);
        expect(isValidExposure(five, [suit('bams', 5), joker()])).toBe(true);
        expect(isValidExposure(five, [suit('bams', 5)])).toBe(false); // only 2 total
        expect(isValidExposure(five, [suit('bams', 6), suit('bams', 5)])).toBe(false); // mismatch
        expect(isValidExposure(joker(), [suit('bams', 5), suit('bams', 5)])).toBe(false);
    });

    it('builds default call tiles from naturals, topping up with a joker only when needed', () => {
        const five = suit('bams', 5);
        const twoNaturals = makePlayer(0, [suit('bams', 5), suit('bams', 5), joker(), suit('dots', 1)]);
        expect(defaultCallTiles(twoNaturals, five)!.every(t => t.type !== 'joker')).toBe(true);

        const oneNatural = makePlayer(0, [suit('bams', 5), joker(), suit('dots', 1)]);
        const tiles = defaultCallTiles(oneNatural, five)!;
        expect(tiles).toHaveLength(2);
        expect(tiles.some(t => t.type === 'joker')).toBe(true);

        const noNaturals = makePlayer(0, [joker(), joker(), suit('dots', 1)]);
        expect(defaultCallTiles(noNaturals, five)).toBeNull();
    });

    it('detects whether a player can legally call a discard (including 2-joker pungs)', () => {
        const five = suit('bams', 5);
        expect(canCallDiscard(makePlayer(0, [suit('bams', 5), suit('bams', 5)]), five)).toBe(true);
        expect(canCallDiscard(makePlayer(0, [suit('bams', 5), joker()]), five)).toBe(true);
        expect(canCallDiscard(makePlayer(0, [joker(), joker(), suit('dots', 1)]), five)).toBe(true);
        expect(canCallDiscard(makePlayer(0, [suit('bams', 5), suit('dots', 1)]), five)).toBe(false);
        expect(canCallDiscard(makePlayer(0, [suit('bams', 5), suit('bams', 5)]), joker())).toBe(false);
    });

    it('honours explicit tile selection (kongs, quints, partial pungs) and falls back to default', () => {
        const five = suit('bams', 5);
        const n1 = suit('bams', 5);
        const n2 = suit('bams', 5);
        const n3 = suit('bams', 5);
        const j1 = joker();
        const j2 = joker();
        const unrelated = suit('dots', 1);
        const player = makePlayer(0, [n1, n2, n3, j1, j2, unrelated]);

        // Empty selection falls back to defaultCallTiles (all 3 naturals)
        expect(resolveCallTiles(player, five, [])!.map(t => t.id)).toEqual([n1.id, n2.id, n3.id]);

        // Explicit 2-natural Pung instead of taking all 3 naturals
        expect(resolveCallTiles(player, five, [n1.id, n2.id])!.map(t => t.id)).toEqual([n1.id, n2.id]);

        // Explicit Kong with 2 naturals + 1 joker
        expect(resolveCallTiles(player, five, [n1.id, n2.id, j1.id])!.map(t => t.id)).toEqual([n1.id, n2.id, j1.id]);

        // Explicit Quint with 3 naturals + 1 joker
        expect(resolveCallTiles(player, five, [n1.id, n2.id, n3.id, j1.id])!.map(t => t.id)).toEqual([n1.id, n2.id, n3.id, j1.id]);

        // Explicit 2-joker Pung when holding 0 naturals
        const onlyJokers = makePlayer(0, [j1, j2, unrelated]);
        expect(resolveCallTiles(onlyJokers, five, [j1.id, j2.id])!.map(t => t.id)).toEqual([j1.id, j2.id]);

        // Invalid selection falls back to defaultCallTiles
        expect(resolveCallTiles(player, five, [unrelated.id])!.map(t => t.id)).toEqual([n1.id, n2.id, n3.id]);
    });

    it('moves the discard and hand tiles into a new exposure and gives the caller the turn', () => {
        const discard = suit('craks', 3);
        const hand = [suit('craks', 3), suit('craks', 3), suit('dots', 7)];
        const state = makeCallState(2, hand, discard);

        const next = callDiscard(state, 0, [hand[0].id, hand[1].id]);

        expect(next.discards).toHaveLength(0);
        expect(next.players[0].hand).toHaveLength(1);
        expect(next.players[0].exposures).toHaveLength(1);
        expect(next.players[0].exposures[0]).toHaveLength(3);
        expect(next.currentPlayerIndex).toBe(0);
        expect(next.phase).toBe('discard');
    });

    it('rejects calling your own discard', () => {
        const discard = suit('craks', 3);
        const hand = [suit('craks', 3), suit('craks', 3)];
        const state = makeCallState(0, hand, discard); // human is the discarder

        expect(() => callDiscard(state, 0, hand.map(t => t.id))).toThrow();
    });

    it('rejects tiles that do not match the discard', () => {
        const discard = suit('craks', 3);
        const hand = [suit('craks', 4), suit('craks', 4)];
        const state = makeCallState(1, hand, discard);

        expect(() => callDiscard(state, 0, hand.map(t => t.id))).toThrow();
    });
});

describe('resolveBotClaims', () => {
    function makeState(botHand: Tile[], discard: Tile): GameState {
        return {
            cardId: DEFAULT_CARD_ID,
            wall: [suit('bams', 5)],
            discards: [discard],
            players: [
                makePlayer(0, [suit('dots', 9)]),
                makePlayer(1, botHand),
                makePlayer(2, [suit('dots', 9)]),
                makePlayer(3, [suit('dots', 9)]),
            ],
            currentPlayerIndex: 0, // human discarded
            eastPlayerIndex: 0,
            handNumber: 1,
            scores: [0, 0, 0, 0],
            phase: 'call',
        };
    }

    it('returns null when no bot wants the discard', () => {
        const state = makeState([suit('bams', 1), suit('craks', 2)], suit('dots', 5));
        expect(resolveBotClaims(state)).toBeNull();
    });

    it('lets a bot claim a discard that advances its target hand', () => {
        // 12 matching tiles + 1 junk tile; claiming 8 crak advances Classic 2468 #1 (222 4444 6666 888)
        const botHand = [
            ...repeat(3, () => suit('bams', 2)),
            ...repeat(3, () => suit('bams', 4)),
            ...repeat(4, () => suit('craks', 6)),
            ...repeat(2, () => suit('craks', 8)),
            suit('dots', 3),
        ];
        const next = resolveBotClaims(makeState(botHand, suit('craks', 8)));
        expect(next).not.toBeNull();
        expect(next!.players[1].exposures).toHaveLength(1);
        expect(next!.currentPlayerIndex).toBe(1);
        expect(next!.phase).toBe('discard');
    });

    it('lets a bot claim a discard for mahjong, which ends the game', () => {
        // Classic 2026 #1 (222 000 2222 6666) minus one 6 dot
        const botHand = [
            ...repeat(3, () => suit('bams', 2)),
            ...repeat(3, () => dragon('white')),
            ...repeat(4, () => suit('craks', 2)),
            ...repeat(3, () => suit('dots', 6)),
        ];
        const next = resolveBotClaims(makeState(botHand, suit('dots', 6)));
        expect(next).not.toBeNull();
        expect(next!.phase).toBe('end');
        expect(next!.winner).toMatchObject({ playerIndex: 1, points: 25, selfDraw: false, discarderIndex: 0 });
        expect(next!.lastHandDelta).toEqual([-50, 100, -25, -25]);
        expect(next!.scores).toEqual([-50, 100, -25, -25]);
        expect(next!.players[1].hand).toHaveLength(14);
    });
});

describe('joker exchange', () => {
    function makeExchangeState(): GameState {
        const exposedJoker = joker();
        const owner = makePlayer(1, [suit('dots', 9)]);
        owner.exposures = [[suit('bams', 5), suit('bams', 5), exposedJoker]];
        const human = makePlayer(0, [suit('bams', 5), suit('craks', 2)]);
        return {
            cardId: DEFAULT_CARD_ID,
            wall: [],
            discards: [],
            players: [human, owner, makePlayer(2, []), makePlayer(3, [])],
            currentPlayerIndex: 0,
            eastPlayerIndex: 0,
            handNumber: 1,
            scores: [0, 0, 0, 0],
            phase: 'discard',
        };
    }

    it('finds exposed jokers with the kind they stand for', () => {
        const state = makeExchangeState();
        const found = findExposedJokers(state);
        expect(found).toHaveLength(1);
        expect(found[0]).toMatchObject({ ownerIndex: 1, exposureIndex: 0, key: 'suit_bams_5' });
    });

    it('swaps a matching natural for the exposed joker', () => {
        const state = makeExchangeState();
        const matching = state.players[0].hand[0]; // 5 bams

        const next = exchangeJoker(state, 0, matching.id, 1, 0);

        expect(next.players[0].hand.some(t => t.type === 'joker')).toBe(true);
        expect(next.players[0].hand.some(t => t.id === matching.id)).toBe(false);
        const exposure = next.players[1].exposures[0];
        expect(exposure.some(t => t.type === 'joker')).toBe(false);
        expect(exposure.filter(t => t.type === 'suit' && t.value === 5)).toHaveLength(3);
    });

    it('rejects a tile that does not match the exposure', () => {
        const state = makeExchangeState();
        const nonMatching = state.players[0].hand[1]; // 2 craks

        expect(() => exchangeJoker(state, 0, nonMatching.id, 1, 0)).toThrow();
    });

    it('rejects exchanging into an exposure without a joker', () => {
        const state = makeExchangeState();
        state.players[1].exposures = [[suit('bams', 5), suit('bams', 5), suit('bams', 5)]];
        const matching = state.players[0].hand[0];

        expect(() => exchangeJoker(state, 0, matching.id, 1, 0)).toThrow();
    });
});

describe('getCallOptions', () => {
    it('returns Pung and Kong (1J) when holding 2 naturals + 1 joker', () => {
        const player: Player = {
            id: 'p0',
            name: 'You',
            isBot: false,
            exposures: [],
            hand: [suit('dots', 4), suit('dots', 4), joker(), suit('bams', 1)],
        };
        const options = getCallOptions(player, suit('dots', 4));
        expect(options.map(o => o.label)).toEqual(['Call Pung', 'Call Kong (1J)']);
        expect(options[0].handTiles).toHaveLength(2);
        expect(options[0].jokersUsed).toBe(0);
        expect(options[1].handTiles).toHaveLength(3);
        expect(options[1].jokersUsed).toBe(1);
    });

    it('returns Pung, Kong (1J), and Quint (2J) when holding 2 naturals + 2 jokers', () => {
        const player: Player = {
            id: 'p0',
            name: 'You',
            isBot: false,
            exposures: [],
            hand: [suit('dots', 4), suit('dots', 4), joker(), joker()],
        };
        const options = getCallOptions(player, suit('dots', 4));
        expect(options.map(o => o.label)).toEqual(['Call Pung', 'Call Kong (1J)', 'Call Quint (2J)']);
    });
});
