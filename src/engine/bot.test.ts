import { describe, it, expect } from 'vitest';
import {
    findBestTarget,
    decideBotDiscard,
    decideBotCall,
    chooseBotCallTiles,
    decideBotJokerSwap,
    decideBotCourtesyCount,
    decideBotStopCharleston,
    decideBotCharlestonPass,
    scoreDiscardSafety,
    type BotTableContext,
} from './bot';
import { getCardById, type CardSection } from './cardData';
import type { GameState, Player, Tile, Suit } from '../types/mahjong';

let nextId = 0;
const suit = (s: Suit, value: number): Tile =>
    ({ type: 'suit', suit: s, value: value as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9, id: `t${nextId++}` });
const joker = (): Tile => ({ type: 'joker', id: `t${nextId++}` });

const repeat = (n: number, make: () => Tile): Tile[] => Array.from({ length: n }, make);

const makeBot = (hand: Tile[], exposures: Tile[][] = []): Player =>
    ({ id: 'bot', name: 'Bot', isBot: true, hand, exposures });

// One tile away from Classic 2468 #1 (222 4444 6666 888 in two suits),
// holding one junk tile
const near2468 = () => {
    const junk = suit('dots', 3);
    const hand = [
        ...repeat(3, () => suit('bams', 2)),
        ...repeat(4, () => suit('bams', 4)),
        ...repeat(4, () => suit('craks', 6)),
        ...repeat(2, () => suit('craks', 8)),
        junk,
    ];
    return { hand, junk };
};

describe('card-aware bot', () => {
    it('finds a target hand that uses everything except junk', () => {
        const { hand, junk } = near2468();
        const target = findBestTarget(hand);
        expect(target.score).toBe(13);
        expect(target.usedTileIds.has(junk.id)).toBe(false);
    });

    it('discards the tile that does not serve the target hand', () => {
        const { hand, junk } = near2468();
        const bot = makeBot(hand);
        expect(decideBotDiscard(bot).id).toBe(junk.id);
    });

    it('never voluntarily discards a joker', () => {
        const { hand } = near2468();
        const withJoker = [...hand.slice(0, 13), joker()];
        const bot = makeBot(withJoker);
        expect(decideBotDiscard(bot).type).not.toBe('joker');
    });

    it('calls a discard that completes a target group', () => {
        // 13 tiles needing one more 8 crak for Classic 2468 #1
        const hand = [
            ...repeat(3, () => suit('bams', 2)),
            ...repeat(4, () => suit('bams', 4)),
            ...repeat(4, () => suit('craks', 6)),
            ...repeat(2, () => suit('craks', 8)),
        ];
        const bot = makeBot(hand);
        expect(decideBotCall(bot, suit('craks', 8))).toBe(true);
    });

    it('does not call without two natural matches', () => {
        const { hand } = near2468();
        const bot = makeBot(hand.slice(0, 13));
        expect(decideBotCall(bot, suit('dots', 9))).toBe(false);
    });

    it('does not call a tile that does not advance the target', () => {
        const { hand } = near2468();
        const withNines = [...hand.slice(0, 11), suit('dots', 9), suit('dots', 9)];
        const bot = makeBot(withNines);
        const targetBefore = findBestTarget(withNines);
        const decision = decideBotCall(bot, suit('dots', 9));
        const targetAfter = findBestTarget([...withNines, suit('dots', 9)]);
        expect(decision).toBe(targetAfter.score > targetBefore.score);
    });

    it('passes junk first in the Charleston and never passes jokers', () => {
        const { hand, junk } = near2468();
        const withJoker = [...hand.slice(0, 12), junk, joker()];
        const bot = makeBot(withJoker);
        const pass = decideBotCharlestonPass(bot, 3);
        expect(pass).toHaveLength(3);
        expect(pass.some(t => t.type === 'joker')).toBe(false);
        expect(pass.some(t => t.id === junk.id)).toBe(true);
    });

    it('counts exposures toward the target', () => {
        const exposure = repeat(3, () => suit('bams', 2));
        const hand = [
            ...repeat(4, () => suit('bams', 4)),
            ...repeat(4, () => suit('craks', 6)),
            ...repeat(2, () => suit('craks', 8)),
            suit('dots', 3),
        ];
        const bot = makeBot(hand, [exposure]);
        expect(decideBotDiscard(bot).type).toBe('suit');
        expect((decideBotDiscard(bot) as Extract<Tile, { type: 'suit' }>).suit).toBe('dots');
    });

    it('targets hands on the active card and skips concealed hands when considering a call', () => {
        // Card with only one concealed hand matching 222 4444 6666 888
        const classic = getCardById('classic');
        const concealedOnly: CardSection[] = [{
            name: 'OnlyConcealed',
            hands: [{ ...classic.sections[1].hands[0], concealed: true }],
        }];
        const hand = [
            ...repeat(3, () => suit('bams', 2)),
            ...repeat(4, () => suit('bams', 4)),
            ...repeat(4, () => suit('craks', 6)),
            ...repeat(2, () => suit('craks', 8)),
        ];
        const bot = makeBot(hand);
        // Calling would forfeit concealed, so bot must decline on a concealed-only card
        expect(decideBotCall(bot, suit('craks', 8), concealedOnly)).toBe(false);
        // On Blitz (non-concealed), the bot calls when a hand on Blitz fits
        const blitzHand = [
            ...repeat(3, () => suit('bams', 2)),
            ...repeat(3, () => suit('bams', 4)),
            ...repeat(3, () => suit('craks', 6)),
            ...repeat(2, () => suit('craks', 8)),
            suit('dots', 1), suit('dots', 9),
        ];
        expect(decideBotCall(makeBot(blitzHand), suit('craks', 8), getCardById('blitz').sections)).toBe(true);
    });

    it('performs a legal joker swap on its turn when holding the matching natural tile', () => {
        const naturalFiveBam = suit('bams', 5);
        const bot = makeBot([
            ...repeat(3, () => suit('bams', 2)),
            ...repeat(4, () => suit('bams', 4)),
            ...repeat(4, () => suit('craks', 6)),
            ...repeat(2, () => suit('craks', 8)),
            naturalFiveBam,
        ]);
        const opponent = makeBot([], [[suit('bams', 5), suit('bams', 5), joker()]]);
        const state: GameState = {
            cardId: 'classic',
            players: [opponent, bot, makeBot([]), makeBot([])],
            wall: [],
            discards: [],
            currentPlayerIndex: 1,
            eastPlayerIndex: 0,
            phase: 'discard',
            handNumber: 1,
            scores: [0, 0, 0, 0],
        };
        const swap = decideBotJokerSwap(state, 1);
        expect(swap).toEqual({
            handTileId: naturalFiveBam.id,
            ownerIndex: 0,
            exposureIndex: 0,
        });
    });

    it('uses a joker to call a Kong or Pung when it advances a live exposable target', () => {
        // 222 4444 6666 888 (Classic 2468 #1): holding 2x 4-Bam + 1 Joker -> calling 4-Bam forms a 4-tile Kong!
        const hand = [
            ...repeat(3, () => suit('bams', 2)),
            ...repeat(2, () => suit('bams', 4)),
            joker(),
            ...repeat(4, () => suit('craks', 6)),
            ...repeat(3, () => suit('craks', 8)),
        ];
        const bot = makeBot(hand);
        const callTiles = chooseBotCallTiles(bot, suit('bams', 4));
        expect(callTiles).not.toBeNull();
        expect(callTiles).toHaveLength(3); // 2 naturals + 1 joker -> 4-tile Kong with discard
        expect(callTiles!.some(t => t.type === 'joker')).toBe(true);
    });

    it('prefers discarding safe already-discarded tiles over tiles matching opponent exposures', () => {
        const safeJunk = suit('dots', 9);
        const dangerousJunk = suit('dots', 5);
        const hand = [
            ...repeat(3, () => suit('bams', 2)),
            ...repeat(3, () => suit('bams', 4)),
            ...repeat(3, () => suit('craks', 6)),
            ...repeat(3, () => suit('craks', 8)),
            dangerousJunk,
            safeJunk,
        ];
        const bot = makeBot(hand);
        const opponent = makeBot([], [[suit('dots', 5), suit('dots', 5), suit('dots', 5)]]);
        const ctx: BotTableContext = {
            discards: [suit('dots', 9), suit('dots', 9)],
            players: [bot, opponent, makeBot([]), makeBot([])],
            botIndex: 0,
            wallCount: 20,
        };
        expect(scoreDiscardSafety(safeJunk, ctx)).toBeGreaterThan(scoreDiscardSafety(dangerousJunk, ctx));
        expect(decideBotDiscard(bot, getCardById('classic').sections, ctx).id).toBe(safeJunk.id);
    });

    it('pivots away from a hand whose required pair is dead in the discard pile', () => {
        // Two-hand custom card: Hand A needs a pair of 1-Dots; Hand B needs a pair of 9-Dots.
        const customCard: CardSection[] = [{
            name: 'PivotTest',
            hands: [
                {
                    points: 50,
                    description: 'Dead pair hand',
                    segments: [],
                    variants: [{
                        groups: [
                            { size: 2, tile: { t: 'num', v: { lit: 1 }, suit: 'A' } },
                            { size: 4, tile: { t: 'num', v: { lit: 2 }, suit: 'A' } },
                            { size: 4, tile: { t: 'num', v: { lit: 4 }, suit: 'A' } },
                            { size: 4, tile: { t: 'num', v: { lit: 6 }, suit: 'A' } },
                        ],
                    }],
                },
                {
                    points: 25,
                    description: 'Live pair hand',
                    segments: [],
                    variants: [{
                        groups: [
                            { size: 2, tile: { t: 'num', v: { lit: 9 }, suit: 'A' } },
                            { size: 4, tile: { t: 'num', v: { lit: 2 }, suit: 'A' } },
                            { size: 4, tile: { t: 'num', v: { lit: 4 }, suit: 'A' } },
                            { size: 4, tile: { t: 'num', v: { lit: 6 }, suit: 'A' } },
                        ],
                    }],
                },
            ],
        }];
        const oneDot = suit('dots', 1);
        const nineDot = suit('dots', 9);
        const hand = [
            ...repeat(4, () => suit('dots', 2)),
            ...repeat(4, () => suit('dots', 4)),
            ...repeat(4, () => suit('dots', 6)),
            oneDot,
            nineDot,
        ];
        const bot = makeBot(hand);
        // 3 copies of 1-Dot are already dead in discards -> pair of 1-Dots is impossible!
        const ctx: BotTableContext = {
            discards: [suit('dots', 1), suit('dots', 1), suit('dots', 1)],
            players: [bot, makeBot([]), makeBot([]), makeBot([])],
            botIndex: 0,
        };
        // Bot should pivot to Hand B (9-Dot) and shed the dead 1-Dot
        expect(decideBotDiscard(bot, customCard, ctx).id).toBe(oneDot.id);
    });

    it('chooses Charleston courtesy count and stop decision from hand strength', () => {
        const { hand } = near2468(); // score 13, only 1 junk tile
        const strongBot = makeBot(hand);
        expect(decideBotCourtesyCount(strongBot)).toBe(1);
        expect(decideBotStopCharleston(strongBot)).toBe(true);
    });
});
