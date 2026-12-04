// Custom American Mah Jong Card Catalog
// Four distinct, original cards tuned for different playstyles:
//   - classic:     Classic Competitive (50 hands across 9 sections, with 369, Quints, Concealed, Singles & Pairs)
//   - beginner:    Beginner Friendly (24 compact, joker-friendly hands, no concealed traps)
//   - blitz:       Blitz (30 pung/kong-heavy hands with high overlap for rapid calling)
//   - high-stakes: High Stakes (32 high-payout hands with Quints, 3-suit locks, and Concealed Vaults)
//
// Each hand carries two representations kept side by side:
//   - segments: colored pattern text shown in the reference panel ('a'/'b'/'c' = suit variables, 'n' = neutral)
//   - variants: machine-readable specs validated by handMatcher.ts

import type { CardId } from '../types/mahjong';
import type { GroupSpec, HandVariant, SuitVar, TileSpec } from './handMatcher';

export type { CardId } from '../types/mahjong';

export type SuitColor = 'a' | 'b' | 'c' | 'n';

export interface PatternSegment {
    text: string;
    suit: SuitColor;
}

export interface CardHand {
    segments: PatternSegment[];
    description: string;
    points: number;
    variants: HandVariant[];
    concealed?: boolean;
}

export interface CardSection {
    name: string;
    hands: CardHand[];
}

export interface MahjongCard {
    id: CardId;
    name: string;
    shortName: string;
    subtitle: string;
    description: string;
    badge: string;
    sections: CardSection[];
}

// --- Builders -------------------------------------------------------------

const S = (text: string, suit: SuitColor): PatternSegment => ({ text, suit });

const G = (size: number, tile: TileSpec): GroupSpec => ({ size, tile });
const num = (size: number, lit: number, suit: SuitVar): GroupSpec => G(size, { t: 'num', v: { lit }, suit });
const run = (size: number, off: number, suit: SuitVar): GroupSpec => G(size, { t: 'num', v: { off }, suit });
const drg = (size: number, suit: SuitVar | 'any'): GroupSpec => G(size, { t: 'dragon', suit });
const soap = (size: number): GroupSpec => G(size, { t: 'soap' });
const wnd = (size: number, wind: 'N' | 'E' | 'W' | 'S' | 'any'): GroupSpec => G(size, { t: 'wind', wind });
const flo = (size: number): GroupSpec => G(size, { t: 'flower' });

const NEWS: GroupSpec[] = [wnd(1, 'N'), wnd(1, 'E'), wnd(1, 'W'), wnd(1, 'S')];
const singles = (values: number[], suit: SuitVar): GroupSpec[] => values.map(v => num(1, v, suit));
const runSingles = (offs: number[], suit: SuitVar): GroupSpec[] => offs.map(o => run(1, o, suit));

const V = (groups: GroupSpec[], base?: 'even' | 'odd'): HandVariant => ({ groups, base });

// "2026" in a year hand: 2 in one suit, soap as 0, 2 in another, 6 in a third
const year2026 = (a: SuitVar, b: SuitVar, c: SuitVar): GroupSpec[] =>
    [num(1, 2, a), soap(1), num(1, 2, b), num(1, 6, c)];

// --- 1. Classic Competitive (50 hands, 9 sections) -------------------------

const classicCompetitiveCard: MahjongCard = {
    id: 'classic',
    name: 'Classic Competitive',
    shortName: 'Classic',
    subtitle: '50 Hands · Balanced & Concealed',
    description: 'Full strategic depth with 369, Quints, Concealed hands, and Singles & Pairs.',
    badge: '🏆',
    sections: [
        {
            name: '2026',
            hands: [
                {
                    segments: [S('222', 'a'), S(' 000', 'n'), S(' 2222', 'b'), S(' 6666', 'c')],
                    description: 'Any 3 suits', points: 25,
                    variants: [V([num(3, 2, 'A'), soap(3), num(4, 2, 'B'), num(4, 6, 'C')])],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 2222', 'a'), S(' 00', 'n'), S(' 6666', 'b')],
                    description: 'Any 2 suits', points: 25,
                    variants: [V([flo(4), num(4, 2, 'A'), soap(2), num(4, 6, 'B')])],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 2', 'a'), S('0', 'n'), S('2', 'b'), S('6', 'c'), S(' DDD', 'a'), S(' DDD', 'b')],
                    description: 'Any 3 suits, dragons match 2s', points: 30,
                    variants: [V([flo(4), ...year2026('A', 'B', 'C'), drg(3, 'A'), drg(3, 'B')])],
                },
                {
                    segments: [S('NEWS', 'n'), S(' 2', 'c'), S('0', 'n'), S('2', 'c'), S('6', 'c'), S(' 222', 'a'), S(' 666', 'b')],
                    description: 'Any 3 suits, 2026 in 3rd suit (Concealed)', points: 35, concealed: true,
                    variants: [V([...NEWS, ...year2026('C', 'C', 'C'), num(3, 2, 'A'), num(3, 6, 'B')])],
                },
            ],
        },
        {
            name: '2468',
            hands: [
                {
                    segments: [S('222', 'a'), S(' 4444', 'a'), S(' 6666', 'b'), S(' 888', 'b')],
                    description: 'Any 2 suits', points: 25,
                    variants: [V([num(3, 2, 'A'), num(4, 4, 'A'), num(4, 6, 'B'), num(3, 8, 'B')])],
                },
                {
                    segments: [S('FF', 'n'), S(' 2222', 'a'), S(' 44', 'b'), S(' 66', 'c'), S(' 8888', 'a')],
                    description: 'Any 1 or 3 suits', points: 25,
                    variants: [
                        V([flo(2), num(4, 2, 'A'), num(2, 4, 'A'), num(2, 6, 'A'), num(4, 8, 'A')]),
                        V([flo(2), num(4, 2, 'A'), num(2, 4, 'B'), num(2, 6, 'C'), num(4, 8, 'A')]),
                    ],
                },
                {
                    segments: [S('22', 'a'), S(' 444', 'a'), S(' 666', 'b'), S(' 8888', 'b'), S(' DD', 'b')],
                    description: 'Any 2 suits, dragon matches 8s', points: 25,
                    variants: [V([num(2, 2, 'A'), num(3, 4, 'A'), num(3, 6, 'B'), num(4, 8, 'B'), drg(2, 'B')])],
                },
                {
                    segments: [S('FF', 'n'), S(' 222', 'a'), S(' 444', 'a'), S(' 666', 'b'), S(' 888', 'b')],
                    description: 'Any 1 or 2 suits', points: 25,
                    variants: [
                        V([flo(2), num(3, 2, 'A'), num(3, 4, 'A'), num(3, 6, 'A'), num(3, 8, 'A')]),
                        V([flo(2), num(3, 2, 'A'), num(3, 4, 'A'), num(3, 6, 'B'), num(3, 8, 'B')]),
                    ],
                },
                {
                    segments: [S('2222', 'a'), S(' 4444', 'b'), S(' 66', 'c'), S(' 88', 'c'), S(' DD', 'c')],
                    description: 'Any 3 suits, dragon matches 6/8', points: 30,
                    variants: [V([num(4, 2, 'A'), num(4, 4, 'B'), num(2, 6, 'C'), num(2, 8, 'C'), drg(2, 'C')])],
                },
                {
                    segments: [S('22', 'a'), S(' 44', 'a'), S(' 666', 'b'), S(' 888', 'b'), S(' DDDD', 'c')],
                    description: 'Any 3 suits, opp. dragon (Concealed)', points: 35, concealed: true,
                    variants: [V([num(2, 2, 'A'), num(2, 4, 'A'), num(3, 6, 'B'), num(3, 8, 'B'), drg(4, 'C')])],
                },
            ],
        },
        {
            name: 'Any Like Numbers',
            hands: [
                {
                    segments: [S('FF', 'n'), S(' 1111', 'a'), S(' 1111', 'b'), S(' 1111', 'c')],
                    description: 'Any 3 suits, any same no.', points: 25,
                    variants: [V([flo(2), run(4, 0, 'A'), run(4, 0, 'B'), run(4, 0, 'C')])],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 111', 'a'), S(' 111', 'b'), S(' 1111', 'c')],
                    description: 'Any 3 suits, any same no.', points: 25,
                    variants: [V([flo(4), run(3, 0, 'A'), run(3, 0, 'B'), run(4, 0, 'C')])],
                },
                {
                    segments: [S('1111', 'a'), S(' DDD', 'a'), S(' 1111', 'b'), S(' DDD', 'b')],
                    description: 'Any 2 suits, any same no., matching dragons', points: 30,
                    variants: [V([run(4, 0, 'A'), drg(3, 'A'), run(4, 0, 'B'), drg(3, 'B')])],
                },
                {
                    segments: [S('FF', 'n'), S(' 111', 'a'), S(' DDD', 'a'), S(' 111', 'b'), S(' DDD', 'b')],
                    description: 'Any 2 suits, matching dragons (Concealed)', points: 35, concealed: true,
                    variants: [V([flo(2), run(3, 0, 'A'), drg(3, 'A'), run(3, 0, 'B'), drg(3, 'B')])],
                },
            ],
        },
        {
            name: 'Quints',
            hands: [
                {
                    segments: [S('FF', 'n'), S(' 11111', 'a'), S(' 22', 'b'), S(' 33333', 'c')],
                    description: 'Any 1 or 3 suits, any 3 consec. nos.', points: 40,
                    variants: [
                        V([flo(2), run(5, 0, 'A'), run(2, 1, 'A'), run(5, 2, 'A')]),
                        V([flo(2), run(5, 0, 'A'), run(2, 1, 'B'), run(5, 2, 'C')]),
                    ],
                },
                {
                    segments: [S('11111', 'a'), S(' NNNN', 'n'), S(' 11111', 'b')],
                    description: 'Any 2 suits, any same no., kong any wind', points: 40,
                    variants: [V([run(5, 0, 'A'), wnd(4, 'any'), run(5, 0, 'B')])],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 11111', 'a'), S(' 22222', 'b')],
                    description: 'Any 2 suits, any 2 consec. nos.', points: 40,
                    variants: [V([flo(4), run(5, 0, 'A'), run(5, 1, 'B')])],
                },
                {
                    segments: [S('11111', 'a'), S(' 222', 'a'), S(' 333', 'b'), S(' 444', 'b')],
                    description: 'Any 2 suits, any 4 consec. nos.', points: 45,
                    variants: [V([run(5, 0, 'A'), run(3, 1, 'A'), run(3, 2, 'B'), run(3, 3, 'B')])],
                },
            ],
        },
        {
            name: 'Consecutive Run',
            hands: [
                {
                    segments: [S('11', 'a'), S(' 222', 'a'), S(' 3333', 'b'), S(' 444', 'a'), S(' 55', 'a')],
                    description: 'Any 1 or 2 suits, any 5 consec. nos.', points: 25,
                    variants: [
                        V([run(2, 0, 'A'), run(3, 1, 'A'), run(4, 2, 'A'), run(3, 3, 'A'), run(2, 4, 'A')]),
                        V([run(2, 0, 'A'), run(3, 1, 'A'), run(4, 2, 'B'), run(3, 3, 'A'), run(2, 4, 'A')]),
                    ],
                },
                {
                    segments: [S('FF', 'n'), S(' 1111', 'a'), S(' 2222', 'b'), S(' 3333', 'c')],
                    description: 'Any 1 or 3 suits, any 3 consec. nos.', points: 25,
                    variants: [
                        V([flo(2), run(4, 0, 'A'), run(4, 1, 'A'), run(4, 2, 'A')]),
                        V([flo(2), run(4, 0, 'A'), run(4, 1, 'B'), run(4, 2, 'C')]),
                    ],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 111', 'a'), S(' 222', 'b'), S(' 3333', 'b')],
                    description: 'Any 1 or 2 suits, any 3 consec. nos.', points: 25,
                    variants: [
                        V([flo(4), run(3, 0, 'A'), run(3, 1, 'A'), run(4, 2, 'A')]),
                        V([flo(4), run(3, 0, 'A'), run(3, 1, 'B'), run(4, 2, 'B')]),
                    ],
                },
                {
                    segments: [S('111', 'a'), S(' 222', 'a'), S(' 333', 'b'), S(' 444', 'b'), S(' DD', 'b')],
                    description: 'Any 2 suits, any 4 consec. nos., dragon matches 3/4', points: 25,
                    variants: [V([run(3, 0, 'A'), run(3, 1, 'A'), run(3, 2, 'B'), run(3, 3, 'B'), drg(2, 'B')])],
                },
                {
                    segments: [S('FF', 'n'), S(' 123', 'a'), S(' 1111', 'b'), S(' 2222', 'c'), S(' D', 'a')],
                    description: 'Any 3 suits, any 3 consec. nos., dragon matches run', points: 30,
                    variants: [V([flo(2), ...runSingles([0, 1, 2], 'A'), run(4, 0, 'B'), run(4, 1, 'C'), drg(1, 'A')])],
                },
                {
                    segments: [S('1111', 'a'), S(' 22', 'b'), S(' 33', 'b'), S(' 4444', 'a'), S(' DD', 'c')],
                    description: 'Any 3 suits, any 4 consec. nos., opp. dragon', points: 30,
                    variants: [V([run(4, 0, 'A'), run(2, 1, 'B'), run(2, 2, 'B'), run(4, 3, 'A'), drg(2, 'C')])],
                },
                {
                    segments: [S('FF', 'n'), S(' 11', 'a'), S(' 222', 'b'), S(' 333', 'a'), S(' 4444', 'b')],
                    description: 'Any 2 suits, any 4 consec. nos.', points: 25,
                    variants: [V([flo(2), run(2, 0, 'A'), run(3, 1, 'B'), run(3, 2, 'A'), run(4, 3, 'B')])],
                },
                {
                    segments: [S('11', 'a'), S(' 22', 'a'), S(' 333', 'b'), S(' 444', 'b'), S(' DDDD', 'c')],
                    description: 'Any 3 suits, any 4 consec. nos., opp. dragon (Concealed)', points: 35, concealed: true,
                    variants: [V([run(2, 0, 'A'), run(2, 1, 'A'), run(3, 2, 'B'), run(3, 3, 'B'), drg(4, 'C')])],
                },
            ],
        },
        {
            name: '13579',
            hands: [
                {
                    segments: [S('11', 'a'), S(' 333', 'b'), S(' 5555', 'c'), S(' 777', 'b'), S(' 99', 'a')],
                    description: 'Any 1 or 3 suits', points: 25,
                    variants: [
                        V([num(2, 1, 'A'), num(3, 3, 'A'), num(4, 5, 'A'), num(3, 7, 'A'), num(2, 9, 'A')]),
                        V([num(2, 1, 'A'), num(3, 3, 'B'), num(4, 5, 'C'), num(3, 7, 'B'), num(2, 9, 'A')]),
                    ],
                },
                {
                    segments: [S('111', 'a'), S(' 3333', 'a'), S(' 5555', 'b'), S(' 777', 'b')],
                    description: 'Any 2 suits', points: 25,
                    variants: [V([num(3, 1, 'A'), num(4, 3, 'A'), num(4, 5, 'B'), num(3, 7, 'B')])],
                },
                {
                    segments: [S('333', 'a'), S(' 5555', 'a'), S(' 7777', 'b'), S(' 999', 'b')],
                    description: 'Any 2 suits', points: 25,
                    variants: [V([num(3, 3, 'A'), num(4, 5, 'A'), num(4, 7, 'B'), num(3, 9, 'B')])],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 1111', 'a'), S(' 55', 'b'), S(' 9999', 'c')],
                    description: 'Any 1 or 3 suits', points: 25,
                    variants: [
                        V([flo(4), num(4, 1, 'A'), num(2, 5, 'A'), num(4, 9, 'A')]),
                        V([flo(4), num(4, 1, 'A'), num(2, 5, 'B'), num(4, 9, 'C')]),
                    ],
                },
                {
                    segments: [S('1111', 'a'), S(' 33', 'b'), S(' 555', 'a'), S(' 77', 'b'), S(' 999', 'a')],
                    description: 'Any 2 suits', points: 30,
                    variants: [V([num(4, 1, 'A'), num(2, 3, 'B'), num(3, 5, 'A'), num(2, 7, 'B'), num(3, 9, 'A')])],
                },
                {
                    segments: [S('FF', 'n'), S(' 11', 'a'), S(' 333', 'a'), S(' 555', 'b'), S(' 77', 'b'), S(' 99', 'b')],
                    description: 'Any 2 suits (Concealed)', points: 35, concealed: true,
                    variants: [V([flo(2), num(2, 1, 'A'), num(3, 3, 'A'), num(3, 5, 'B'), num(2, 7, 'B'), num(2, 9, 'B')])],
                },
            ],
        },
        {
            name: 'Winds & Dragons',
            hands: [
                {
                    segments: [S('NNNN', 'n'), S(' EEE', 'n'), S(' WWW', 'n'), S(' SSSS', 'n')],
                    description: 'All 4 winds', points: 25,
                    variants: [V([wnd(4, 'N'), wnd(3, 'E'), wnd(3, 'W'), wnd(4, 'S')])],
                },
                {
                    segments: [S('FF', 'n'), S(' NNN', 'n'), S(' EEE', 'n'), S(' WWW', 'n'), S(' SSS', 'n')],
                    description: 'All 4 winds', points: 25,
                    variants: [V([flo(2), wnd(3, 'N'), wnd(3, 'E'), wnd(3, 'W'), wnd(3, 'S')])],
                },
                {
                    segments: [S('NEWS', 'n'), S(' 1111', 'a'), S(' 2222', 'b'), S(' DD', 'a')],
                    description: 'Any 2 suits, any 2 consec. nos., dragon matches 1st suit', points: 25,
                    variants: [V([...NEWS, run(4, 0, 'A'), run(4, 1, 'B'), drg(2, 'A')])],
                },
                {
                    segments: [S('NNNN', 'n'), S(' SSSS', 'n'), S(' 222', 'a'), S(' 222', 'b')],
                    description: 'Any 2 suits, any same even no.', points: 25,
                    variants: [V([wnd(4, 'N'), wnd(4, 'S'), run(3, 0, 'A'), run(3, 0, 'B')], 'even')],
                },
                {
                    segments: [S('EEEE', 'n'), S(' WWWW', 'n'), S(' 111', 'a'), S(' 111', 'b')],
                    description: 'Any 2 suits, any same odd no.', points: 25,
                    variants: [V([wnd(4, 'E'), wnd(4, 'W'), run(3, 0, 'A'), run(3, 0, 'B')], 'odd')],
                },
                {
                    segments: [S('NN', 'n'), S(' EE', 'n'), S(' WW', 'n'), S(' SS', 'n'), S(' DDD', 'a'), S(' DDD', 'b')],
                    description: 'Any 2 dragons (Concealed)', points: 35, concealed: true,
                    variants: [V([wnd(2, 'N'), wnd(2, 'E'), wnd(2, 'W'), wnd(2, 'S'), drg(3, 'A'), drg(3, 'B')])],
                },
            ],
        },
        {
            name: '369',
            hands: [
                {
                    segments: [S('333', 'a'), S(' 6666', 'a'), S(' 6666', 'b'), S(' 999', 'b')],
                    description: 'Any 2 suits', points: 25,
                    variants: [V([num(3, 3, 'A'), num(4, 6, 'A'), num(4, 6, 'B'), num(3, 9, 'B')])],
                },
                {
                    segments: [S('FF', 'n'), S(' 3333', 'a'), S(' 6666', 'b'), S(' 9999', 'c')],
                    description: 'Any 1 or 3 suits', points: 25,
                    variants: [
                        V([flo(2), num(4, 3, 'A'), num(4, 6, 'A'), num(4, 9, 'A')]),
                        V([flo(2), num(4, 3, 'A'), num(4, 6, 'B'), num(4, 9, 'C')]),
                    ],
                },
                {
                    segments: [S('3333', 'a'), S(' 66', 'b'), S(' 9999', 'a'), S(' DDDD', 'a')],
                    description: 'Any 2 suits, dragon matches 3s & 9s', points: 25,
                    variants: [V([num(4, 3, 'A'), num(2, 6, 'B'), num(4, 9, 'A'), drg(4, 'A')])],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 333', 'a'), S(' 666', 'b'), S(' 9999', 'a')],
                    description: 'Any 2 suits', points: 25,
                    variants: [V([flo(4), num(3, 3, 'A'), num(3, 6, 'B'), num(4, 9, 'A')])],
                },
                {
                    segments: [S('33', 'a'), S(' 66', 'a'), S(' 99', 'a'), S(' 3333', 'b'), S(' 9999', 'b')],
                    description: 'Any 2 suits', points: 30,
                    variants: [V([num(2, 3, 'A'), num(2, 6, 'A'), num(2, 9, 'A'), num(4, 3, 'B'), num(4, 9, 'B')])],
                },
                {
                    segments: [S('FF', 'n'), S(' 33', 'a'), S(' 666', 'b'), S(' 999', 'b'), S(' DDDD', 'a')],
                    description: 'Any 2 suits, dragon matches 3s (Concealed)', points: 35, concealed: true,
                    variants: [V([flo(2), num(2, 3, 'A'), num(3, 6, 'B'), num(3, 9, 'B'), drg(4, 'A')])],
                },
            ],
        },
        {
            name: 'Singles & Pairs',
            hands: [
                {
                    segments: [S('FF', 'n'), S(' 22', 'a'), S(' 44', 'a'), S(' 66', 'a'), S(' 88', 'a'), S(' 22', 'b'), S(' 88', 'b')],
                    description: 'Any 2 suits (Concealed)', points: 50, concealed: true,
                    variants: [V([flo(2), num(2, 2, 'A'), num(2, 4, 'A'), num(2, 6, 'A'), num(2, 8, 'A'), num(2, 2, 'B'), num(2, 8, 'B')])],
                },
                {
                    segments: [S('FF', 'n'), S(' 11', 'a'), S(' 33', 'a'), S(' 55', 'a'), S(' 77', 'a'), S(' 99', 'a'), S(' DD', 'a')],
                    description: 'Any 1 suit, matching dragon (Concealed)', points: 50, concealed: true,
                    variants: [V([flo(2), num(2, 1, 'A'), num(2, 3, 'A'), num(2, 5, 'A'), num(2, 7, 'A'), num(2, 9, 'A'), drg(2, 'A')])],
                },
                {
                    segments: [S('NN', 'n'), S(' EE', 'n'), S(' WW', 'n'), S(' SS', 'n'), S(' 11', 'a'), S(' 22', 'a'), S(' 33', 'a')],
                    description: 'Any 1 suit, any 3 consec. nos. (Concealed)', points: 50, concealed: true,
                    variants: [V([wnd(2, 'N'), wnd(2, 'E'), wnd(2, 'W'), wnd(2, 'S'), run(2, 0, 'A'), run(2, 1, 'A'), run(2, 2, 'A')])],
                },
                {
                    segments: [S('33', 'a'), S(' 66', 'a'), S(' 99', 'a'), S(' 33', 'b'), S(' 66', 'b'), S(' 99', 'b'), S(' FF', 'n')],
                    description: 'Any 2 suits (Concealed)', points: 50, concealed: true,
                    variants: [V([num(2, 3, 'A'), num(2, 6, 'A'), num(2, 9, 'A'), num(2, 3, 'B'), num(2, 6, 'B'), num(2, 9, 'B'), flo(2)])],
                },
                {
                    segments: [S('FF', 'n'), S(' 123456789', 'a'), S(' D', 'a'), S(' FF', 'n')],
                    description: 'Any 1 suit, matching dragon (Concealed)', points: 75, concealed: true,
                    variants: [V([flo(2), ...singles([1, 2, 3, 4, 5, 6, 7, 8, 9], 'A'), drg(1, 'A'), flo(2)])],
                },
                {
                    segments: [S('NEWS', 'n'), S(' 2', 'a'), S('0', 'n'), S('2', 'b'), S('6', 'c'), S(' 2', 'a'), S('0', 'n'), S('2', 'b'), S('6', 'c'), S(' DD', 'a')],
                    description: 'Any 3 suits, dragon matches 1st suit (Concealed)', points: 75, concealed: true,
                    variants: [V([...NEWS, ...year2026('A', 'B', 'C'), ...year2026('A', 'B', 'C'), drg(2, 'A')])],
                },
            ],
        },
    ],
};

// --- 2. Beginner Friendly (24 hands, 6 sections) --------------------------

const beginnerFriendlyCard: MahjongCard = {
    id: 'beginner',
    name: 'Beginner Friendly',
    shortName: 'Beginner',
    subtitle: '24 Hands · Easy to Scan',
    description: 'Compact, joker-friendly hands with flexible suits and zero concealed traps.',
    badge: '🌱',
    sections: [
        {
            name: 'Consecutive Runs',
            hands: [
                {
                    segments: [S('FF', 'n'), S(' 1111', 'a'), S(' 2222', 'b'), S(' 3333', 'c')],
                    description: 'Any 1 or 3 suits, any 3 consec. nos.', points: 25,
                    variants: [
                        V([flo(2), run(4, 0, 'A'), run(4, 1, 'A'), run(4, 2, 'A')]),
                        V([flo(2), run(4, 0, 'A'), run(4, 1, 'B'), run(4, 2, 'C')]),
                    ],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 111', 'a'), S(' 222', 'b'), S(' 3333', 'b')],
                    description: 'Any 1 or 2 suits, any 3 consec. nos.', points: 25,
                    variants: [
                        V([flo(4), run(3, 0, 'A'), run(3, 1, 'A'), run(4, 2, 'A')]),
                        V([flo(4), run(3, 0, 'A'), run(3, 1, 'B'), run(4, 2, 'B')]),
                    ],
                },
                {
                    segments: [S('111', 'a'), S(' 222', 'a'), S(' 333', 'b'), S(' 444', 'b'), S(' FF', 'n')],
                    description: 'Any 1 or 2 suits, any 4 consec. nos.', points: 25,
                    variants: [
                        V([run(3, 0, 'A'), run(3, 1, 'A'), run(3, 2, 'A'), run(3, 3, 'A'), flo(2)]),
                        V([run(3, 0, 'A'), run(3, 1, 'A'), run(3, 2, 'B'), run(3, 3, 'B'), flo(2)]),
                    ],
                },
                {
                    segments: [S('111', 'a'), S(' 2222', 'a'), S(' 3333', 'b'), S(' 444', 'b')],
                    description: 'Any 1 or 2 suits, any 4 consec. nos.', points: 25,
                    variants: [
                        V([run(3, 0, 'A'), run(4, 1, 'A'), run(4, 2, 'A'), run(3, 3, 'A')]),
                        V([run(3, 0, 'A'), run(4, 1, 'A'), run(4, 2, 'B'), run(3, 3, 'B')]),
                    ],
                },
                {
                    segments: [S('11', 'a'), S(' 222', 'a'), S(' 3333', 'a'), S(' 444', 'a'), S(' 55', 'a')],
                    description: 'Any 1 suit, any 5 consec. nos.', points: 30,
                    variants: [V([run(2, 0, 'A'), run(3, 1, 'A'), run(4, 2, 'A'), run(3, 3, 'A'), run(2, 4, 'A')])],
                },
            ],
        },
        {
            name: 'All Evens (2468)',
            hands: [
                {
                    segments: [S('FF', 'n'), S(' 222', 'a'), S(' 444', 'a'), S(' 666', 'b'), S(' 888', 'b')],
                    description: 'Any 1 or 2 suits', points: 25,
                    variants: [
                        V([flo(2), num(3, 2, 'A'), num(3, 4, 'A'), num(3, 6, 'A'), num(3, 8, 'A')]),
                        V([flo(2), num(3, 2, 'A'), num(3, 4, 'A'), num(3, 6, 'B'), num(3, 8, 'B')]),
                    ],
                },
                {
                    segments: [S('222', 'a'), S(' 4444', 'a'), S(' 6666', 'b'), S(' 888', 'b')],
                    description: 'Any 1 or 2 suits', points: 25,
                    variants: [
                        V([num(3, 2, 'A'), num(4, 4, 'A'), num(4, 6, 'A'), num(3, 8, 'A')]),
                        V([num(3, 2, 'A'), num(4, 4, 'A'), num(4, 6, 'B'), num(3, 8, 'B')]),
                    ],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 2222', 'a'), S(' 6666', 'b'), S(' 88', 'b')],
                    description: 'Any 1 or 2 suits', points: 25,
                    variants: [
                        V([flo(4), num(4, 2, 'A'), num(4, 6, 'A'), num(2, 8, 'A')]),
                        V([flo(4), num(4, 2, 'A'), num(4, 6, 'B'), num(2, 8, 'B')]),
                    ],
                },
                {
                    segments: [S('FF', 'n'), S(' 2222', 'a'), S(' 4444', 'b'), S(' 8888', 'c')],
                    description: 'Any 1 or 3 suits', points: 25,
                    variants: [
                        V([flo(2), num(4, 2, 'A'), num(4, 4, 'A'), num(4, 8, 'A')]),
                        V([flo(2), num(4, 2, 'A'), num(4, 4, 'B'), num(4, 8, 'C')]),
                    ],
                },
            ],
        },
        {
            name: 'All Odds (13579)',
            hands: [
                {
                    segments: [S('FF', 'n'), S(' 111', 'a'), S(' 333', 'a'), S(' 555', 'b'), S(' 777', 'b')],
                    description: 'Any 1 or 2 suits', points: 25,
                    variants: [
                        V([flo(2), num(3, 1, 'A'), num(3, 3, 'A'), num(3, 5, 'A'), num(3, 7, 'A')]),
                        V([flo(2), num(3, 1, 'A'), num(3, 3, 'A'), num(3, 5, 'B'), num(3, 7, 'B')]),
                    ],
                },
                {
                    segments: [S('FF', 'n'), S(' 333', 'a'), S(' 555', 'a'), S(' 777', 'b'), S(' 999', 'b')],
                    description: 'Any 1 or 2 suits', points: 25,
                    variants: [
                        V([flo(2), num(3, 3, 'A'), num(3, 5, 'A'), num(3, 7, 'A'), num(3, 9, 'A')]),
                        V([flo(2), num(3, 3, 'A'), num(3, 5, 'A'), num(3, 7, 'B'), num(3, 9, 'B')]),
                    ],
                },
                {
                    segments: [S('111', 'a'), S(' 3333', 'a'), S(' 5555', 'b'), S(' 777', 'b')],
                    description: 'Any 1 or 2 suits', points: 25,
                    variants: [
                        V([num(3, 1, 'A'), num(4, 3, 'A'), num(4, 5, 'A'), num(3, 7, 'A')]),
                        V([num(3, 1, 'A'), num(4, 3, 'A'), num(4, 5, 'B'), num(3, 7, 'B')]),
                    ],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 1111', 'a'), S(' 5555', 'b'), S(' 99', 'c')],
                    description: 'Any 1 or 3 suits', points: 25,
                    variants: [
                        V([flo(4), num(4, 1, 'A'), num(4, 5, 'A'), num(2, 9, 'A')]),
                        V([flo(4), num(4, 1, 'A'), num(4, 5, 'B'), num(2, 9, 'C')]),
                    ],
                },
            ],
        },
        {
            name: 'Same Number',
            hands: [
                {
                    segments: [S('FF', 'n'), S(' 1111', 'a'), S(' 1111', 'b'), S(' 1111', 'c')],
                    description: 'Any 3 suits, any same no.', points: 25,
                    variants: [V([flo(2), run(4, 0, 'A'), run(4, 0, 'B'), run(4, 0, 'C')])],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 111', 'a'), S(' 111', 'b'), S(' 1111', 'c')],
                    description: 'Any 3 suits, any same no.', points: 25,
                    variants: [V([flo(4), run(3, 0, 'A'), run(3, 0, 'B'), run(4, 0, 'C')])],
                },
                {
                    segments: [S('1111', 'a'), S(' DDD', 'a'), S(' 1111', 'b'), S(' DDD', 'b')],
                    description: 'Any 2 suits, any same no., matching dragons', points: 30,
                    variants: [V([run(4, 0, 'A'), drg(3, 'A'), run(4, 0, 'B'), drg(3, 'B')])],
                },
                {
                    segments: [S('111', 'a'), S(' 1111', 'b'), S(' 111', 'c'), S(' NNNN', 'n')],
                    description: 'Any 3 suits, any same no., any wind', points: 30,
                    variants: [V([run(3, 0, 'A'), run(4, 0, 'B'), run(3, 0, 'C'), wnd(4, 'any')])],
                },
            ],
        },
        {
            name: '3-6-9',
            hands: [
                {
                    segments: [S('FF', 'n'), S(' 3333', 'a'), S(' 6666', 'b'), S(' 9999', 'c')],
                    description: 'Any 1 or 3 suits', points: 25,
                    variants: [
                        V([flo(2), num(4, 3, 'A'), num(4, 6, 'A'), num(4, 9, 'A')]),
                        V([flo(2), num(4, 3, 'A'), num(4, 6, 'B'), num(4, 9, 'C')]),
                    ],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 333', 'a'), S(' 666', 'b'), S(' 9999', 'b')],
                    description: 'Any 1 or 2 suits', points: 25,
                    variants: [
                        V([flo(4), num(3, 3, 'A'), num(3, 6, 'A'), num(4, 9, 'A')]),
                        V([flo(4), num(3, 3, 'A'), num(3, 6, 'B'), num(4, 9, 'B')]),
                    ],
                },
                {
                    segments: [S('333', 'a'), S(' 6666', 'a'), S(' 6666', 'b'), S(' 999', 'b')],
                    description: 'Any 2 suits', points: 25,
                    variants: [V([num(3, 3, 'A'), num(4, 6, 'A'), num(4, 6, 'B'), num(3, 9, 'B')])],
                },
            ],
        },
        {
            name: 'Winds & Dragons',
            hands: [
                {
                    segments: [S('FF', 'n'), S(' NNN', 'n'), S(' EEE', 'n'), S(' WWW', 'n'), S(' SSS', 'n')],
                    description: 'All 4 winds', points: 30,
                    variants: [V([flo(2), wnd(3, 'N'), wnd(3, 'E'), wnd(3, 'W'), wnd(3, 'S')])],
                },
                {
                    segments: [S('NNNN', 'n'), S(' EEE', 'n'), S(' WWW', 'n'), S(' SSSS', 'n')],
                    description: 'All 4 winds', points: 30,
                    variants: [V([wnd(4, 'N'), wnd(3, 'E'), wnd(3, 'W'), wnd(4, 'S')])],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 1111', 'a'), S(' DDD', 'b'), S(' DDD', 'c')],
                    description: 'Any 3 suits, any no., pungs opp. dragons', points: 30,
                    variants: [V([flo(4), run(4, 0, 'A'), drg(3, 'B'), drg(3, 'C')])],
                },
                {
                    segments: [S('DDDD', 'b'), S(' DDDD', 'c'), S(' 1111', 'a'), S(' FF', 'n')],
                    description: 'Any 3 suits, any no., kongs opp. dragons', points: 35,
                    variants: [V([drg(4, 'B'), drg(4, 'C'), run(4, 0, 'A'), flo(2)])],
                },
            ],
        },
    ],
};

// --- 3. Blitz (30 hands, 6 sections) --------------------------------------

const blitzCard: MahjongCard = {
    id: 'blitz',
    name: 'Blitz',
    shortName: 'Blitz',
    subtitle: '30 Hands · Fast Calling',
    description: 'Pung- and kong-heavy hands with huge overlap for rapid calls and quick games.',
    badge: '⚡',
    sections: [
        {
            name: 'Triple Pung Runs',
            hands: [
                {
                    segments: [S('111', 'a'), S(' 222', 'a'), S(' 333', 'b'), S(' 444', 'b'), S(' FF', 'n')],
                    description: 'Any 1 or 2 suits, any 4 consec. nos.', points: 25,
                    variants: [
                        V([run(3, 0, 'A'), run(3, 1, 'A'), run(3, 2, 'A'), run(3, 3, 'A'), flo(2)]),
                        V([run(3, 0, 'A'), run(3, 1, 'A'), run(3, 2, 'B'), run(3, 3, 'B'), flo(2)]),
                    ],
                },
                {
                    segments: [S('111', 'a'), S(' 222', 'a'), S(' 333', 'b'), S(' 444', 'b'), S(' DD', 'n')],
                    description: 'Any 1 or 2 suits, any 4 consec. nos., any dragon', points: 25,
                    variants: [
                        V([run(3, 0, 'A'), run(3, 1, 'A'), run(3, 2, 'A'), run(3, 3, 'A'), drg(2, 'any')]),
                        V([run(3, 0, 'A'), run(3, 1, 'A'), run(3, 2, 'B'), run(3, 3, 'B'), drg(2, 'any')]),
                    ],
                },
                {
                    segments: [S('111', 'a'), S(' 222', 'a'), S(' 333', 'b'), S(' 444', 'b'), S(' NN', 'n')],
                    description: 'Any 1 or 2 suits, any 4 consec. nos., any wind', points: 25,
                    variants: [
                        V([run(3, 0, 'A'), run(3, 1, 'A'), run(3, 2, 'A'), run(3, 3, 'A'), wnd(2, 'any')]),
                        V([run(3, 0, 'A'), run(3, 1, 'A'), run(3, 2, 'B'), run(3, 3, 'B'), wnd(2, 'any')]),
                    ],
                },
                {
                    segments: [S('FFF', 'n'), S(' 111', 'a'), S(' 222', 'a'), S(' 333', 'b'), S(' 44', 'b')],
                    description: 'Any 1 or 2 suits, any 4 consec. nos.', points: 25,
                    variants: [
                        V([flo(3), run(3, 0, 'A'), run(3, 1, 'A'), run(3, 2, 'A'), run(2, 3, 'A')]),
                        V([flo(3), run(3, 0, 'A'), run(3, 1, 'A'), run(3, 2, 'B'), run(2, 3, 'B')]),
                    ],
                },
                {
                    segments: [S('111', 'a'), S(' 222', 'a'), S(' 333', 'a'), S(' 111', 'b'), S(' 22', 'b')],
                    description: 'Any 2 suits, any 3 consec. nos.', points: 25,
                    variants: [V([run(3, 0, 'A'), run(3, 1, 'A'), run(3, 2, 'A'), run(3, 0, 'B'), run(2, 1, 'B')])],
                },
                {
                    segments: [S('111', 'a'), S(' 111', 'b'), S(' 222', 'a'), S(' 222', 'b'), S(' FF', 'n')],
                    description: 'Any 2 suits, any 2 consec. nos.', points: 25,
                    variants: [V([run(3, 0, 'A'), run(3, 0, 'B'), run(3, 1, 'A'), run(3, 1, 'B'), flo(2)])],
                },
            ],
        },
        {
            name: 'Power Kongs',
            hands: [
                {
                    segments: [S('1111', 'a'), S(' 2222', 'b'), S(' 3333', 'c'), S(' FF', 'n')],
                    description: 'Any 1 or 3 suits, any 3 consec. nos.', points: 25,
                    variants: [
                        V([run(4, 0, 'A'), run(4, 1, 'A'), run(4, 2, 'A'), flo(2)]),
                        V([run(4, 0, 'A'), run(4, 1, 'B'), run(4, 2, 'C'), flo(2)]),
                    ],
                },
                {
                    segments: [S('1111', 'a'), S(' 2222', 'b'), S(' 3333', 'c'), S(' DD', 'n')],
                    description: 'Any 1 or 3 suits, any 3 consec. nos., any dragon', points: 25,
                    variants: [
                        V([run(4, 0, 'A'), run(4, 1, 'A'), run(4, 2, 'A'), drg(2, 'any')]),
                        V([run(4, 0, 'A'), run(4, 1, 'B'), run(4, 2, 'C'), drg(2, 'any')]),
                    ],
                },
                {
                    segments: [S('1111', 'a'), S(' 2222', 'b'), S(' 3333', 'c'), S(' NN', 'n')],
                    description: 'Any 1 or 3 suits, any 3 consec. nos., any wind', points: 25,
                    variants: [
                        V([run(4, 0, 'A'), run(4, 1, 'A'), run(4, 2, 'A'), wnd(2, 'any')]),
                        V([run(4, 0, 'A'), run(4, 1, 'B'), run(4, 2, 'C'), wnd(2, 'any')]),
                    ],
                },
                {
                    segments: [S('1111', 'a'), S(' 1111', 'b'), S(' 2222', 'a'), S(' FF', 'n')],
                    description: 'Any 2 suits, any 2 consec. nos.', points: 25,
                    variants: [V([run(4, 0, 'A'), run(4, 0, 'B'), run(4, 1, 'A'), flo(2)])],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 1111', 'a'), S(' 2222', 'b'), S(' 33', 'b')],
                    description: 'Any 1 or 2 suits, any 3 consec. nos.', points: 25,
                    variants: [
                        V([flo(4), run(4, 0, 'A'), run(4, 1, 'A'), run(2, 2, 'A')]),
                        V([flo(4), run(4, 0, 'A'), run(4, 1, 'B'), run(2, 2, 'B')]),
                    ],
                },
            ],
        },
        {
            name: 'Rapid Evens',
            hands: [
                {
                    segments: [S('222', 'a'), S(' 444', 'a'), S(' 666', 'b'), S(' 888', 'b'), S(' FF', 'n')],
                    description: 'Any 1 or 2 suits', points: 25,
                    variants: [
                        V([num(3, 2, 'A'), num(3, 4, 'A'), num(3, 6, 'A'), num(3, 8, 'A'), flo(2)]),
                        V([num(3, 2, 'A'), num(3, 4, 'A'), num(3, 6, 'B'), num(3, 8, 'B'), flo(2)]),
                    ],
                },
                {
                    segments: [S('222', 'a'), S(' 444', 'a'), S(' 666', 'b'), S(' 888', 'b'), S(' DD', 'n')],
                    description: 'Any 1 or 2 suits, any dragon', points: 25,
                    variants: [
                        V([num(3, 2, 'A'), num(3, 4, 'A'), num(3, 6, 'A'), num(3, 8, 'A'), drg(2, 'any')]),
                        V([num(3, 2, 'A'), num(3, 4, 'A'), num(3, 6, 'B'), num(3, 8, 'B'), drg(2, 'any')]),
                    ],
                },
                {
                    segments: [S('2222', 'a'), S(' 4444', 'b'), S(' 6666', 'c'), S(' FF', 'n')],
                    description: 'Any 1 or 3 suits', points: 25,
                    variants: [
                        V([num(4, 2, 'A'), num(4, 4, 'A'), num(4, 6, 'A'), flo(2)]),
                        V([num(4, 2, 'A'), num(4, 4, 'B'), num(4, 6, 'C'), flo(2)]),
                    ],
                },
                {
                    segments: [S('4444', 'a'), S(' 6666', 'b'), S(' 8888', 'c'), S(' FF', 'n')],
                    description: 'Any 1 or 3 suits', points: 25,
                    variants: [
                        V([num(4, 4, 'A'), num(4, 6, 'A'), num(4, 8, 'A'), flo(2)]),
                        V([num(4, 4, 'A'), num(4, 6, 'B'), num(4, 8, 'C'), flo(2)]),
                    ],
                },
                {
                    segments: [S('222', 'a'), S(' 222', 'b'), S(' 888', 'a'), S(' 888', 'b'), S(' FF', 'n')],
                    description: 'Any 2 suits', points: 25,
                    variants: [V([num(3, 2, 'A'), num(3, 2, 'B'), num(3, 8, 'A'), num(3, 8, 'B'), flo(2)])],
                },
            ],
        },
        {
            name: 'Rapid Odds',
            hands: [
                {
                    segments: [S('111', 'a'), S(' 333', 'a'), S(' 555', 'b'), S(' 777', 'b'), S(' FF', 'n')],
                    description: 'Any 1 or 2 suits', points: 25,
                    variants: [
                        V([num(3, 1, 'A'), num(3, 3, 'A'), num(3, 5, 'A'), num(3, 7, 'A'), flo(2)]),
                        V([num(3, 1, 'A'), num(3, 3, 'A'), num(3, 5, 'B'), num(3, 7, 'B'), flo(2)]),
                    ],
                },
                {
                    segments: [S('333', 'a'), S(' 555', 'a'), S(' 777', 'b'), S(' 999', 'b'), S(' FF', 'n')],
                    description: 'Any 1 or 2 suits', points: 25,
                    variants: [
                        V([num(3, 3, 'A'), num(3, 5, 'A'), num(3, 7, 'A'), num(3, 9, 'A'), flo(2)]),
                        V([num(3, 3, 'A'), num(3, 5, 'A'), num(3, 7, 'B'), num(3, 9, 'B'), flo(2)]),
                    ],
                },
                {
                    segments: [S('1111', 'a'), S(' 5555', 'b'), S(' 9999', 'c'), S(' FF', 'n')],
                    description: 'Any 1 or 3 suits', points: 25,
                    variants: [
                        V([num(4, 1, 'A'), num(4, 5, 'A'), num(4, 9, 'A'), flo(2)]),
                        V([num(4, 1, 'A'), num(4, 5, 'B'), num(4, 9, 'C'), flo(2)]),
                    ],
                },
                {
                    segments: [S('111', 'a'), S(' 111', 'b'), S(' 999', 'a'), S(' 999', 'b'), S(' FF', 'n')],
                    description: 'Any 2 suits', points: 25,
                    variants: [V([num(3, 1, 'A'), num(3, 1, 'B'), num(3, 9, 'A'), num(3, 9, 'B'), flo(2)])],
                },
                {
                    segments: [S('333', 'a'), S(' 666', 'a'), S(' 999', 'a'), S(' 333', 'b'), S(' FF', 'n')],
                    description: 'Any 2 suits', points: 25,
                    variants: [V([num(3, 3, 'A'), num(3, 6, 'A'), num(3, 9, 'A'), num(3, 3, 'B'), flo(2)])],
                },
            ],
        },
        {
            name: 'Like-Number Rush',
            hands: [
                {
                    segments: [S('111', 'a'), S(' 111', 'b'), S(' 111', 'c'), S(' DDD', 'n'), S(' FF', 'n')],
                    description: 'Any 3 suits, any same no., any dragon', points: 25,
                    variants: [V([run(3, 0, 'A'), run(3, 0, 'B'), run(3, 0, 'C'), drg(3, 'any'), flo(2)])],
                },
                {
                    segments: [S('111', 'a'), S(' 111', 'b'), S(' 111', 'c'), S(' NNN', 'n'), S(' FF', 'n')],
                    description: 'Any 3 suits, any same no., any wind', points: 25,
                    variants: [V([run(3, 0, 'A'), run(3, 0, 'B'), run(3, 0, 'C'), wnd(3, 'any'), flo(2)])],
                },
                {
                    segments: [S('1111', 'a'), S(' 1111', 'b'), S(' 1111', 'c'), S(' FF', 'n')],
                    description: 'Any 3 suits, any same no.', points: 25,
                    variants: [V([run(4, 0, 'A'), run(4, 0, 'B'), run(4, 0, 'C'), flo(2)])],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 1111', 'a'), S(' 1111', 'b'), S(' 11', 'c')],
                    description: 'Any 3 suits, any same no.', points: 25,
                    variants: [V([flo(4), run(4, 0, 'A'), run(4, 0, 'B'), run(2, 0, 'C')])],
                },
            ],
        },
        {
            name: 'Dragon & Wind Blitz',
            hands: [
                {
                    segments: [S('DDD', 'a'), S(' DDD', 'b'), S(' DDD', 'c'), S(' NNN', 'n'), S(' FF', 'n')],
                    description: 'All 3 dragons, any wind', points: 30,
                    variants: [V([drg(3, 'A'), drg(3, 'B'), drg(3, 'C'), wnd(3, 'any'), flo(2)])],
                },
                {
                    segments: [S('NNN', 'n'), S(' EEE', 'n'), S(' WWW', 'n'), S(' SSS', 'n'), S(' FF', 'n')],
                    description: 'All 4 winds', points: 30,
                    variants: [V([wnd(3, 'N'), wnd(3, 'E'), wnd(3, 'W'), wnd(3, 'S'), flo(2)])],
                },
                {
                    segments: [S('DDD', 'a'), S(' DDD', 'b'), S(' 111', 'a'), S(' 111', 'b'), S(' FF', 'n')],
                    description: 'Any 2 suits, any same no., matching dragons', points: 30,
                    variants: [V([drg(3, 'A'), drg(3, 'B'), run(3, 0, 'A'), run(3, 0, 'B'), flo(2)])],
                },
                {
                    segments: [S('NNN', 'n'), S(' SSS', 'n'), S(' 1111', 'a'), S(' 1111', 'b')],
                    description: 'Any 2 suits, any same no.', points: 30,
                    variants: [V([wnd(3, 'N'), wnd(3, 'S'), run(4, 0, 'A'), run(4, 0, 'B')])],
                },
                {
                    segments: [S('EEE', 'n'), S(' WWW', 'n'), S(' 1111', 'a'), S(' 1111', 'b')],
                    description: 'Any 2 suits, any same no.', points: 30,
                    variants: [V([wnd(3, 'E'), wnd(3, 'W'), run(4, 0, 'A'), run(4, 0, 'B')])],
                },
            ],
        },
    ],
};

// --- 4. High Stakes (32 hands, 7 sections) --------------------------------

const highStakesCard: MahjongCard = {
    id: 'high-stakes',
    name: 'High Stakes',
    shortName: 'High Stakes',
    subtitle: '32 Hands · Master & Big Points',
    description: 'Quints, strict 3-suit locks, Concealed Vaults, and massive payouts.',
    badge: '🔥',
    sections: [
        {
            name: 'Grand Quints',
            hands: [
                {
                    segments: [S('11111', 'a'), S(' 22222', 'b'), S(' DDDD', 'c')],
                    description: 'Any 3 suits, any 2 consec. nos., opp. dragon', points: 60,
                    variants: [V([run(5, 0, 'A'), run(5, 1, 'B'), drg(4, 'C')])],
                },
                {
                    segments: [S('11111', 'a'), S(' NEWS', 'n'), S(' 11111', 'b')],
                    description: 'Any 2 suits, any same no.', points: 75,
                    variants: [V([run(5, 0, 'A'), ...NEWS, run(5, 0, 'B')])],
                },
                {
                    segments: [S('FF', 'n'), S(' 22222', 'a'), S(' 66', 'b'), S(' 88888', 'c')],
                    description: 'Any 3 suits', points: 60,
                    variants: [V([flo(2), num(5, 2, 'A'), num(2, 6, 'B'), num(5, 8, 'C')])],
                },
                {
                    segments: [S('FF', 'n'), S(' 11111', 'a'), S(' 55', 'b'), S(' 99999', 'c')],
                    description: 'Any 3 suits', points: 60,
                    variants: [V([flo(2), num(5, 1, 'A'), num(2, 5, 'B'), num(5, 9, 'C')])],
                },
                {
                    segments: [S('DDDDD', 'c'), S(' 11111', 'a'), S(' 2222', 'b')],
                    description: 'Any 3 suits, any 2 consec. nos., opp. dragon quint', points: 75,
                    variants: [V([drg(5, 'C'), run(5, 0, 'A'), run(4, 1, 'B')])],
                },
            ],
        },
        {
            name: 'Royal Dragons & Winds',
            hands: [
                {
                    segments: [S('DDDD', 'a'), S(' DDDD', 'b'), S(' DDDD', 'c'), S(' FF', 'n')],
                    description: 'All 3 dragons', points: 75,
                    variants: [V([drg(4, 'A'), drg(4, 'B'), drg(4, 'C'), flo(2)])],
                },
                {
                    segments: [S('NEWS', 'n'), S(' DDD', 'a'), S(' DDD', 'b'), S(' FFFF', 'n')],
                    description: 'Any 2 dragons', points: 60,
                    variants: [V([...NEWS, drg(3, 'A'), drg(3, 'B'), flo(4)])],
                },
                {
                    segments: [S('NNNN', 'n'), S(' SSSS', 'n'), S(' DDD', 'a'), S(' DDD', 'b')],
                    description: 'Any 2 dragons', points: 60,
                    variants: [V([wnd(4, 'N'), wnd(4, 'S'), drg(3, 'A'), drg(3, 'B')])],
                },
                {
                    segments: [S('EEEE', 'n'), S(' WWWW', 'n'), S(' DDD', 'a'), S(' DDD', 'b')],
                    description: 'Any 2 dragons', points: 60,
                    variants: [V([wnd(4, 'E'), wnd(4, 'W'), drg(3, 'A'), drg(3, 'B')])],
                },
                {
                    segments: [S('NN', 'n'), S(' EE', 'n'), S(' WW', 'n'), S(' SS', 'n'), S(' DDD', 'a'), S(' DDD', 'b')],
                    description: 'Any 2 dragons (Concealed)', points: 85, concealed: true,
                    variants: [V([wnd(2, 'N'), wnd(2, 'E'), wnd(2, 'W'), wnd(2, 'S'), drg(3, 'A'), drg(3, 'B')])],
                },
            ],
        },
        {
            name: 'Three-Suit Locks',
            hands: [
                {
                    segments: [S('FF', 'n'), S(' 123', 'a'), S(' 4444', 'b'), S(' 567', 'c'), S(' DD', 'b')],
                    description: 'Any 3 suits, any 7 consec. nos., dragon matches 4s', points: 65,
                    variants: [V([flo(2), ...runSingles([0, 1, 2], 'A'), run(4, 3, 'B'), ...runSingles([4, 5, 6], 'C'), drg(2, 'B')])],
                },
                {
                    segments: [S('11', 'a'), S(' 222', 'b'), S(' 3333', 'c'), S(' 444', 'b'), S(' 55', 'a')],
                    description: 'Any 3 suits, any 5 consec. nos. (Concealed)', points: 75, concealed: true,
                    variants: [V([run(2, 0, 'A'), run(3, 1, 'B'), run(4, 2, 'C'), run(3, 3, 'B'), run(2, 4, 'A')])],
                },
                {
                    segments: [S('22', 'a'), S(' 444', 'b'), S(' 666', 'c'), S(' 8888', 'a'), S(' DD', 'b')],
                    description: 'Any 3 suits, dragon matches 4s', points: 60,
                    variants: [V([num(2, 2, 'A'), num(3, 4, 'B'), num(3, 6, 'C'), num(4, 8, 'A'), drg(2, 'B')])],
                },
                {
                    segments: [S('111', 'a'), S(' 33', 'b'), S(' 555', 'c'), S(' 77', 'b'), S(' 9999', 'a')],
                    description: 'Any 3 suits', points: 65,
                    variants: [V([num(3, 1, 'A'), num(2, 3, 'B'), num(3, 5, 'C'), num(2, 7, 'B'), num(4, 9, 'A')])],
                },
                {
                    segments: [S('3333', 'a'), S(' 66', 'b'), S(' 9999', 'c'), S(' DD', 'b'), S(' FF', 'n')],
                    description: 'Any 3 suits, dragon matches 6s (Concealed)', points: 80, concealed: true,
                    variants: [V([num(4, 3, 'A'), num(2, 6, 'B'), num(4, 9, 'C'), drg(2, 'B'), flo(2)])],
                },
            ],
        },
        {
            name: 'Year 2026 High-Roller',
            hands: [
                {
                    segments: [S('NEWS', 'n'), S(' 2', 'a'), S('0', 'n'), S('2', 'b'), S('6', 'c'), S(' DDD', 'a'), S(' DDD', 'b')],
                    description: 'Any 3 suits, dragons match 2s', points: 65,
                    variants: [V([...NEWS, ...year2026('A', 'B', 'C'), drg(3, 'A'), drg(3, 'B')])],
                },
                {
                    segments: [S('FFFF', 'n'), S(' 222', 'a'), S(' 000', 'n'), S(' 6666', 'b')],
                    description: 'Any 2 suits', points: 50,
                    variants: [V([flo(4), num(3, 2, 'A'), soap(3), num(4, 6, 'B')])],
                },
                {
                    segments: [S('2222', 'a'), S(' 0000', 'n'), S(' 222', 'b'), S(' 666', 'c')],
                    description: 'Any 3 suits (Concealed)', points: 80, concealed: true,
                    variants: [V([num(4, 2, 'A'), soap(4), num(3, 2, 'B'), num(3, 6, 'C')])],
                },
                {
                    segments: [S('NEWS', 'n'), S(' 2', 'a'), S('0', 'n'), S('2', 'b'), S('6', 'c'), S(' 2', 'a'), S('0', 'n'), S('2', 'b'), S('6', 'c'), S(' DD', 'a')],
                    description: 'Any 3 suits, dragon matches 1st suit (Concealed)', points: 125, concealed: true,
                    variants: [V([...NEWS, ...year2026('A', 'B', 'C'), ...year2026('A', 'B', 'C'), drg(2, 'A')])],
                },
            ],
        },
        {
            name: 'Concealed Vault',
            hands: [
                {
                    segments: [S('FF', 'n'), S(' 111', 'a'), S(' 222', 'b'), S(' 333', 'c'), S(' 444', 'a')],
                    description: 'Any 3 suits, any 4 consec. nos. (Concealed)', points: 75, concealed: true,
                    variants: [V([flo(2), run(3, 0, 'A'), run(3, 1, 'B'), run(3, 2, 'C'), run(3, 3, 'A')])],
                },
                {
                    segments: [S('1111', 'a'), S(' 22', 'b'), S(' 33', 'b'), S(' 4444', 'a'), S(' FF', 'n')],
                    description: 'Any 2 suits, any 4 consec. nos. (Concealed)', points: 75, concealed: true,
                    variants: [V([run(4, 0, 'A'), run(2, 1, 'B'), run(2, 2, 'B'), run(4, 3, 'A'), flo(2)])],
                },
                {
                    segments: [S('222', 'a'), S(' 444', 'b'), S(' 666', 'c'), S(' 888', 'a'), S(' DD', 'b')],
                    description: 'Any 3 suits, dragon matches 4s (Concealed)', points: 80, concealed: true,
                    variants: [V([num(3, 2, 'A'), num(3, 4, 'B'), num(3, 6, 'C'), num(3, 8, 'A'), drg(2, 'B')])],
                },
                {
                    segments: [S('111', 'a'), S(' 333', 'b'), S(' 555', 'c'), S(' 777', 'a'), S(' 99', 'b')],
                    description: 'Any 3 suits (Concealed)', points: 80, concealed: true,
                    variants: [V([num(3, 1, 'A'), num(3, 3, 'B'), num(3, 5, 'C'), num(3, 7, 'A'), num(2, 9, 'B')])],
                },
                {
                    segments: [S('FFF', 'n'), S(' 1111', 'a'), S(' 1111', 'b'), S(' FFF', 'n')],
                    description: 'Any 2 suits, any same no. (Concealed)', points: 85, concealed: true,
                    variants: [V([flo(3), run(4, 0, 'A'), run(4, 0, 'B'), flo(3)])],
                },
            ],
        },
        {
            name: 'Master Singles & Pairs',
            hands: [
                {
                    segments: [S('FF', 'n'), S(' 2468', 'a'), S(' 2468', 'b'), S(' 2468', 'c')],
                    description: 'Any 3 suits (Concealed)', points: 100, concealed: true,
                    variants: [V([flo(2), ...singles([2, 4, 6, 8], 'A'), ...singles([2, 4, 6, 8], 'B'), ...singles([2, 4, 6, 8], 'C')])],
                },
                {
                    segments: [S('FF', 'n'), S(' 123456789', 'a'), S(' D', 'a'), S(' FF', 'n')],
                    description: 'Any 1 suit, matching dragon (Concealed)', points: 125, concealed: true,
                    variants: [V([flo(2), ...singles([1, 2, 3, 4, 5, 6, 7, 8, 9], 'A'), drg(1, 'A'), flo(2)])],
                },
                {
                    segments: [S('NEWS', 'n'), S(' 11', 'a'), S(' 22', 'b'), S(' 33', 'a'), S(' 44', 'b'), S(' 55', 'a')],
                    description: 'Any 2 suits, any 5 consec. nos. (Concealed)', points: 100, concealed: true,
                    variants: [V([...NEWS, run(2, 0, 'A'), run(2, 1, 'B'), run(2, 2, 'A'), run(2, 3, 'B'), run(2, 4, 'A')])],
                },
                {
                    segments: [S('11', 'a'), S(' 3', 'a'), S(' 5', 'a'), S(' 77', 'a'), S(' 11', 'b'), S(' 3', 'b'), S(' 5', 'b'), S(' 77', 'b'), S(' DD', 'c')],
                    description: 'Any 3 suits, opp. dragon (Concealed)', points: 125, concealed: true,
                    variants: [V([num(2, 1, 'A'), num(1, 3, 'A'), num(1, 5, 'A'), num(2, 7, 'A'), num(2, 1, 'B'), num(1, 3, 'B'), num(1, 5, 'B'), num(2, 7, 'B'), drg(2, 'C')])],
                },
                {
                    segments: [S('NEWS', 'n'), S(' 123', 'a'), S(' NEWS', 'n'), S(' 456', 'b')],
                    description: 'Any 2 suits, any 6 consec. nos. (Concealed)', points: 150, concealed: true,
                    variants: [V([...NEWS, ...runSingles([0, 1, 2], 'A'), ...NEWS, ...runSingles([3, 4, 5], 'B')])],
                },
            ],
        },
        {
            name: 'High-Wire Math',
            hands: [
                {
                    segments: [S('FF', 'n'), S(' 2222', 'a'), S(' + ', 'n'), S('6666', 'b'), S(' = ', 'n'), S('8888', 'c')],
                    description: 'Any 3 suits', points: 50,
                    variants: [V([flo(2), num(4, 2, 'A'), num(4, 6, 'B'), num(4, 8, 'C')])],
                },
                {
                    segments: [S('FF', 'n'), S(' 3333', 'a'), S(' + ', 'n'), S('5555', 'b'), S(' = ', 'n'), S('8888', 'c')],
                    description: 'Any 3 suits', points: 50,
                    variants: [V([flo(2), num(4, 3, 'A'), num(4, 5, 'B'), num(4, 8, 'C')])],
                },
                {
                    segments: [S('FF', 'n'), S(' 11', 'a'), S('+', 'n'), S('77', 'a'), S('=', 'n'), S('88', 'a'), S(' 22', 'b'), S('+', 'n'), S('66', 'b'), S('=', 'n'), S('88', 'b')],
                    description: 'Any 2 suits (Concealed)', points: 100, concealed: true,
                    variants: [V([flo(2), num(2, 1, 'A'), num(2, 7, 'A'), num(2, 8, 'A'), num(2, 2, 'B'), num(2, 6, 'B'), num(2, 8, 'B')])],
                },
            ],
        },
    ],
};

// --- Catalog ---------------------------------------------------------------

export const DEFAULT_CARD_ID: CardId = 'classic';

export const CARDS: readonly MahjongCard[] = [
    classicCompetitiveCard,
    beginnerFriendlyCard,
    blitzCard,
    highStakesCard,
];

const BUILT_IN_IDS = new Set<string>(CARDS.map(c => c.id));
const customCards = new Map<string, MahjongCard>();

export function isBuiltInCardId(id: string): boolean {
    return BUILT_IN_IDS.has(id);
}

/** Register a validated custom card so `getCardById` and `getAllCards` resolve it. */
export function registerCustomCard(card: MahjongCard): MahjongCard {
    customCards.set(card.id, card);
    return card;
}

export function unregisterCustomCard(id: string): void {
    customCards.delete(id);
}

export function getCustomCards(): MahjongCard[] {
    return Array.from(customCards.values());
}

export function getAllCards(): MahjongCard[] {
    return [...CARDS, ...customCards.values()];
}

export function getCardById(id?: string): MahjongCard {
    if (!id) return CARDS[0];
    return CARDS.find(c => c.id === id) ?? customCards.get(id) ?? CARDS[0];
}
