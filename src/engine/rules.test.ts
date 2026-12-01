import { describe, it, expect } from 'vitest';
import { applyWin, calculateHandPayout, checkPattern, countTiles } from './rules';
import { initializeGame } from './game';
import type { Tile, Suit, Wind, Dragon, FlowerTile, SuitedTile } from '../types/mahjong';

describe('Mah Jong Win Condition Engine', () => {

    type TileExtra = string | number | { suit?: string; value?: number };

    const createTile = (type: Tile['type'], id: string, extra?: TileExtra): Tile => {
        if (type === 'joker') return { id, type };
        if (type === 'flower') return { id, type, value: (extra as FlowerTile['value']) || 1 };
        if (type === 'dragon') return { id, type, dragon: (extra as Dragon) || 'red' };
        if (type === 'wind') return { id, type, wind: (extra as Wind) || 'east' };
        const e = extra as { suit?: string; value?: number } | undefined;
        return { id, type: 'suit', suit: (e?.suit || 'bam') as Suit, value: (e?.value || 1) as SuitedTile['value'] };
    };

    describe('countTiles helper', () => {
        it('should correctly organize natural tiles and jokers', () => {
            const hand: Tile[] = [
                createTile('suit', '1', { suit: 'bam', value: 1 }),
                createTile('suit', '2', { suit: 'bam', value: 1 }),
                createTile('dragon', '3', 'red'),
                createTile('joker', '4'),
                createTile('joker', '5'),
            ];

            const result = countTiles(hand);
            expect(result.jokers).toBe(2);
            expect(result.counts.get('suit_bam_1')).toBe(2);
            expect(result.counts.get('dragon_red')).toBe(1);
        });
    });

    describe('checkPattern algorithm', () => {
        it('should match a full standard structure (4-3-3-2-2) with no jokers', () => {
            const counts = new Map<string, number>();
            counts.set('A', 4);
            counts.set('B', 3);
            counts.set('C', 3);
            counts.set('D', 2);
            counts.set('E', 2);

            const result = checkPattern(counts, 0, [4, 3, 3, 2, 2]);
            expect(result).toBe(true);
        });

        it('should match a standard structure with jokers filling in Pungs/Kongs', () => {
            const counts = new Map<string, number>();
            counts.set('A', 2); // needs 2 jokers for Kong
            counts.set('B', 2); // needs 1 joker for Pung
            counts.set('C', 3); // Pung complete
            counts.set('D', 2); // Pair complete
            counts.set('E', 2); // Pair complete

            const result = checkPattern(counts, 3, [4, 3, 3, 2, 2]);
            expect(result).toBe(true);
        });

        it('should FAIL if jokers are used to fill a Pair constraint', () => {
            const counts = new Map<string, number>();
            counts.set('A', 4);
            counts.set('B', 3);
            counts.set('C', 3);
            counts.set('D', 2);
            counts.set('E', 1); // Only 1, needs joker for pair

            const result = checkPattern(counts, 1, [4, 3, 3, 2, 2]);
            expect(result).toBe(false); // Jokers can't be pairs
        });

        it('should match a pairs structure (2-2-2-2-2-2-2) with no jokers', () => {
            const counts = new Map<string, number>();
            counts.set('A', 2); counts.set('B', 2); counts.set('C', 2); counts.set('D', 2);
            counts.set('E', 2); counts.set('F', 2); counts.set('G', 2);

            const result = checkPattern(counts, 0, [2, 2, 2, 2, 2, 2, 2]);
            expect(result).toBe(true);
        });

        it('should FAIL a pairs structure if any jokers are present', () => {
            const counts = new Map<string, number>();
            counts.set('A', 2); counts.set('B', 2); counts.set('C', 2); counts.set('D', 2);
            counts.set('E', 2); counts.set('F', 2); counts.set('G', 1);

            // Even though we have 1 joker, we are strictly forbidding jokers in pairs structure
            const result = checkPattern(counts, 1, [2, 2, 2, 2, 2, 2, 2]);
            expect(result).toBe(false);
        });

        it('should match a Quint structure (5-4-3-2)', () => {
            const counts = new Map<string, number>();
            counts.set('A', 3); // needs 2 jokers for Quint (max 4 identical tiles in a real deck)
            counts.set('B', 4);
            counts.set('C', 3);
            counts.set('D', 2);

            const result = checkPattern(counts, 2, [5, 4, 3, 2]);
            expect(result).toBe(true);
        });
    });

    describe('multi-hand payouts (calculateHandPayout & applyWin)', () => {
        it('pays 2x from all three opponents on a self-draw win', () => {
            const delta = calculateHandPayout(25, 1);
            expect(delta).toEqual([-50, 150, -50, -50]);
            expect(delta.reduce((a, b) => a + b, 0)).toBe(0);
        });

        it('pays 2x from the discarder and 1x from other opponents on a discard win', () => {
            const delta = calculateHandPayout(25, 0, 2);
            expect(delta).toEqual([100, -25, -50, -25]);
            expect(delta.reduce((a, b) => a + b, 0)).toBe(0);
        });

        it('accumulates onto prior session scores and records winner details', () => {
            const state = initializeGame(['P0', 'B1', 'B2', 'B3'], {
                handNumber: 2,
                scores: [100, -25, -50, -25],
            });
            const win = { section: '2026', handNumber: 1, description: 'Any 3 suits', points: 30 };

            const next = applyWin(state, 2, win, 0);
            expect(next.phase).toBe('end');
            expect(next.lastHandDelta).toEqual([-60, -30, 120, -30]);
            expect(next.scores).toEqual([40, -55, 70, -55]);
            expect(next.winner).toMatchObject({
                playerIndex: 2,
                points: 30,
                selfDraw: false,
                discarderIndex: 0,
            });
        });
    });
});
