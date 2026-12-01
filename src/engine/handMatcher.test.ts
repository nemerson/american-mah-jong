import { describe, it, expect } from 'vitest';
import { matchVariant } from './handMatcher';
import type { HandVariant } from './handMatcher';
import { getCardById, type CardSection } from './cardData';
import { checkMahJong } from './rules';
import type { Tile, Suit, Wind, Dragon, Player, CardId } from '../types/mahjong';

let nextId = 0;
const suit = (s: Suit, value: number): Tile =>
    ({ type: 'suit', suit: s, value: value as 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9, id: `t${nextId++}` });
const wind = (w: Wind): Tile => ({ type: 'wind', wind: w, id: `t${nextId++}` });
const dragon = (d: Dragon): Tile => ({ type: 'dragon', dragon: d, id: `t${nextId++}` });
const flower = (): Tile => ({ type: 'flower', value: 1, id: `t${nextId++}` });
const joker = (): Tile => ({ type: 'joker', id: `t${nextId++}` });

const repeat = (n: number, make: () => Tile): Tile[] => Array.from({ length: n }, make);

function findVariant(sectionName: string, handIndex: number, cardId: CardId = 'classic'): HandVariant {
    const card = getCardById(cardId);
    const section = card.sections.find(s => s.name === sectionName)!;
    return section.hands[handIndex].variants[0];
}

describe('hand matcher', () => {
    describe('joker rules', () => {
        // Classic 2468 #1: 222 4444 6666 888 (any 2 suits)
        const evenKongs = findVariant('2468', 0);

        it('allows jokers to fill kongs and quints', () => {
            const tiles = [
                ...repeat(3, () => suit('bams', 2)),
                ...repeat(3, () => suit('bams', 4)), joker(),
                ...repeat(4, () => suit('craks', 6)),
                ...repeat(3, () => suit('craks', 8)),
            ];
            expect(matchVariant(tiles, evenKongs)).toBe(true);

            // Classic Quints #1: FF 11111 22 33333
            const quintHand = findVariant('Quints', 0);
            const quintTiles = [
                ...repeat(2, flower),
                ...repeat(4, () => suit('bams', 1)), joker(),
                ...repeat(2, () => suit('bams', 2)),
                ...repeat(3, () => suit('bams', 3)), joker(), joker(),
            ];
            expect(matchVariant(quintTiles, quintHand)).toBe(true);
        });

        it('rejects jokers in pairs', () => {
            // Classic Singles & Pairs #1: FF 22 44 66 88 22 88 — all pairs
            const allPairs = findVariant('Singles & Pairs', 0);
            const valid = [
                ...repeat(2, flower),
                suit('bams', 2), suit('bams', 2), suit('bams', 4), suit('bams', 4),
                suit('bams', 6), suit('bams', 6), suit('bams', 8), suit('bams', 8),
                suit('craks', 2), suit('craks', 2), suit('craks', 8), suit('craks', 8),
            ];
            expect(matchVariant(valid, allPairs)).toBe(true);

            const withJoker = [...valid.slice(0, 13), joker()];
            expect(matchVariant(withJoker, allPairs)).toBe(false);
        });

        it('rejects jokers as singles', () => {
            // Classic Singles & Pairs #5: FF 123456789 D FF — run of singles
            const runHand = findVariant('Singles & Pairs', 4);
            const valid = [
                ...repeat(4, flower),
                ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => suit('bams', v)),
                dragon('green'),
            ];
            expect(matchVariant(valid, runHand)).toBe(true);

            const withJoker = [
                ...repeat(4, flower),
                ...[1, 2, 3, 4, 6, 7, 8, 9].map(v => suit('bams', v)), joker(),
                dragon('green'),
            ];
            expect(matchVariant(withJoker, runHand)).toBe(false);
        });

        it('requires at least one natural tile in a joker-filled group', () => {
            // Classic 2026 #3: FFFF 2026 DDD DDD — replace a whole dragon pung with jokers
            const yearHand = findVariant('2026', 2);
            const tiles = [
                ...repeat(4, flower),
                suit('bams', 2), dragon('white'), suit('craks', 2), suit('dots', 6),
                ...repeat(3, joker),
                ...repeat(3, () => dragon('red')),
            ];
            expect(matchVariant(tiles, yearHand)).toBe(false);
        });
    });

    describe('variable binding', () => {
        it('tries all suit assignments', () => {
            // Classic 2468 #1: 222 4444 6666 888 (any 2 suits) — built with dots/bams
            const evens = findVariant('2468', 0);
            const tiles = [
                ...repeat(3, () => suit('dots', 2)),
                ...repeat(4, () => suit('dots', 4)),
                ...repeat(4, () => suit('bams', 6)),
                ...repeat(3, () => suit('bams', 8)),
            ];
            expect(matchVariant(tiles, evens)).toBe(true);
        });

        it('enumerates base values for consecutive runs', () => {
            // Classic Consecutive Run #4: 111 222 333 444 DD — run starting at 5
            const consec = findVariant('Consecutive Run', 3);
            const tiles = [
                ...repeat(3, () => suit('bams', 5)),
                ...repeat(3, () => suit('bams', 6)),
                ...repeat(3, () => suit('craks', 7)),
                ...repeat(3, () => suit('craks', 8)),
                dragon('red'), dragon('red'),
            ];
            expect(matchVariant(tiles, consec)).toBe(true);

            // Non-consecutive numbers must fail
            const broken = [
                ...repeat(3, () => suit('bams', 5)),
                ...repeat(3, () => suit('bams', 6)),
                ...repeat(3, () => suit('craks', 7)),
                ...repeat(3, () => suit('craks', 9)),
                dragon('red'), dragon('red'),
            ];
            expect(matchVariant(broken, consec)).toBe(false);
        });

        it('enforces even/odd parity constraints', () => {
            // Classic Winds & Dragons #4: NNNN SSSS 222 222 — any same even number
            const evens = findVariant('Winds & Dragons', 3);
            const withEvens = [
                ...repeat(4, () => wind('north')),
                ...repeat(4, () => wind('south')),
                ...repeat(3, () => suit('bams', 4)),
                ...repeat(3, () => suit('craks', 4)),
            ];
            expect(matchVariant(withEvens, evens)).toBe(true);

            const withOdds = [
                ...repeat(4, () => wind('north')),
                ...repeat(4, () => wind('south')),
                ...repeat(3, () => suit('bams', 3)),
                ...repeat(3, () => suit('craks', 3)),
            ];
            expect(matchVariant(withOdds, evens)).toBe(false);
        });

        it('treats soap (zero) as the white dragon', () => {
            // Classic 2026 #1: 222 000 2222 6666
            const year = findVariant('2026', 0);
            const tiles = [
                ...repeat(3, () => suit('bams', 2)),
                ...repeat(3, () => dragon('white')),
                ...repeat(4, () => suit('craks', 2)),
                ...repeat(4, () => suit('dots', 6)),
            ];
            expect(matchVariant(tiles, year)).toBe(true);
        });
    });

    describe('checkMahJong integration', () => {
        const makePlayer = (hand: Tile[], exposures: Tile[][] = []): Player =>
            ({ id: 'p0', name: 'Test', isBot: false, hand, exposures });

        it('returns the matched card hand with points', () => {
            const player = makePlayer([
                ...repeat(3, () => suit('bams', 2)),
                ...repeat(3, () => dragon('white')),
                ...repeat(4, () => suit('craks', 2)),
                ...repeat(4, () => suit('dots', 6)),
            ]);
            const win = checkMahJong(player);
            expect(win).not.toBeNull();
            expect(win!.section).toBe('2026');
            expect(win!.handNumber).toBe(1);
            expect(win!.points).toBe(25);
        });

        it('validates against the selected card rather than another card', () => {
            // Blitz Dragon & Wind Blitz #1: DDD DDD DDD NNN FF (not on Classic!)
            const player = makePlayer([
                ...repeat(3, () => dragon('green')),
                ...repeat(3, () => dragon('red')),
                ...repeat(3, () => dragon('white')),
                ...repeat(3, () => wind('north')),
                ...repeat(2, flower),
            ]);
            expect(checkMahJong(player, undefined, getCardById('classic').sections)).toBeNull();
            const blitzWin = checkMahJong(player, undefined, getCardById('blitz').sections);
            expect(blitzWin).not.toBeNull();
            expect(blitzWin!.section).toBe('Dragon & Wind Blitz');
        });

        it('returns null for 13 tiles', () => {
            const player = makePlayer([
                ...repeat(3, () => suit('bams', 2)),
                ...repeat(3, () => dragon('white')),
                ...repeat(4, () => suit('craks', 2)),
                ...repeat(3, () => suit('dots', 6)),
            ]);
            expect(checkMahJong(player)).toBeNull();
        });

        it('returns null for 14 tiles matching no card hand', () => {
            const player = makePlayer([
                ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(v => suit('bams', v)),
                ...[1, 2, 3, 4, 5].map(v => suit('craks', v)),
            ]);
            expect(checkMahJong(player)).toBeNull();
        });
    });

    describe('locked exposures and concealed hands', () => {
        const makePlayer = (hand: Tile[], exposures: Tile[][] = []): Player =>
            ({ id: 'p0', name: 'Test', isBot: false, hand, exposures });

        it('matches when exposed pung/kong (including with jokers) matches exact groups', () => {
            // Classic 2026 #1: 222 000 2222 6666
            const year = findVariant('2026', 0);
            const concealed = [
                ...repeat(3, () => suit('bams', 2)),
                ...repeat(3, () => dragon('white')),
            ];
            const exposures = [
                [...repeat(3, () => suit('craks', 2)), joker()],
                repeat(4, () => suit('dots', 6)),
            ];
            expect(matchVariant(concealed, year, exposures)).toBe(true);
        });

        it('rejects splitting or merging an exposed pung into another group size', () => {
            // Classic 2026 #1 requires a kong of 6 dots: an exposed pung + 1 concealed cannot merge.
            const year = findVariant('2026', 0);
            const concealed = [
                ...repeat(3, () => suit('bams', 2)),
                ...repeat(3, () => dragon('white')),
                ...repeat(4, () => suit('craks', 2)),
                suit('dots', 6),
            ];
            const exposures = [repeat(3, () => suit('dots', 6))];
            expect(matchVariant(concealed, year, exposures)).toBe(false);

            // Classic Singles & Pairs #1 cannot be won with an exposed pung.
            const allPairs = findVariant('Singles & Pairs', 0);
            const pairConcealed = [
                ...repeat(2, flower),
                suit('bams', 2), suit('bams', 2), suit('bams', 4), suit('bams', 4),
                suit('bams', 6), suit('bams', 6),
                suit('craks', 2), suit('craks', 2), suit('craks', 8),
            ];
            expect(matchVariant(pairConcealed, allPairs, [repeat(3, () => suit('bams', 8))])).toBe(false);
        });

        it('matches multiple exposures of the same tile kind and size', () => {
            // Classic 369 #1: 333 6666 6666 999 (Wait: 6666 in A and 6666 in B are distinct keys;
            // test duplicate flower exposures on High Stakes Concealed? No, concealed can't expose!
            // Test two identical-key exposures via custom hand or same tile kind:
            // Classic Any Like Numbers #1 doesn't duplicate; let's test High Stakes Royal Dragons & Winds #1? No, distinct suits.
            // Use a custom variant with two FFF groups to verify multi-group matching with identical keys.
            const twoFlowerPungs: HandVariant = {
                groups: [
                    { size: 3, tile: { t: 'flower' } },
                    { size: 4, tile: { t: 'num', v: { lit: 1 }, suit: 'A' } },
                    { size: 3, tile: { t: 'flower' } },
                    { size: 2, tile: { t: 'dragon', suit: 'B' } },
                    { size: 2, tile: { t: 'dragon', suit: 'C' } },
                ],
            };
            const concealed = [
                ...repeat(4, () => suit('bams', 1)),
                ...repeat(2, () => dragon('red')),
                ...repeat(2, () => dragon('white')),
            ];
            const exposures = [
                repeat(3, flower),
                [flower(), flower(), joker()],
            ];
            expect(matchVariant(concealed, twoFlowerPungs, exposures)).toBe(true);
        });

        it('enforces concealed hands on the real Classic card (no exposures, self-draw only)', () => {
            // Classic 2026 #4: NEWS 2026 222 666 (concealed: true)
            const classic = getCardById('classic').sections;
            const fullConcealed = makePlayer([
                wind('north'), wind('east'), wind('west'), wind('south'),
                suit('dots', 2), dragon('white'), suit('dots', 2), suit('dots', 6),
                ...repeat(3, () => suit('bams', 2)),
                ...repeat(3, () => suit('craks', 6)),
            ]);
            const win = checkMahJong(fullConcealed, undefined, classic);
            expect(win).not.toBeNull();
            expect(win!.points).toBe(35);

            // Winning off a discard is forbidden on a concealed hand
            const waitingConcealed = makePlayer(fullConcealed.hand.slice(0, 13));
            expect(checkMahJong(waitingConcealed, fullConcealed.hand[13], classic)).toBeNull();

            // Having any exposure is forbidden on a concealed hand
            const exposedPlayer = makePlayer(
                fullConcealed.hand.slice(0, 11),
                [fullConcealed.hand.slice(11, 14)],
            );
            expect(checkMahJong(exposedPlayer, undefined, classic)).toBeNull();
        });

        it('enforces custom concealed flag via card parameter', () => {
            const classic = getCardById('classic');
            const customCard: CardSection[] = [{
                name: 'Custom',
                hands: [{
                    ...classic.sections[0].hands[0], // 222 000 2222 6666
                    concealed: true,
                }],
            }];

            const fullConcealed = makePlayer([
                ...repeat(3, () => suit('bams', 2)),
                ...repeat(3, () => dragon('white')),
                ...repeat(4, () => suit('craks', 2)),
                ...repeat(4, () => suit('dots', 6)),
            ]);
            expect(checkMahJong(fullConcealed, undefined, customCard)).not.toBeNull();

            const exposedPlayer = makePlayer(
                fullConcealed.hand.slice(3),
                [fullConcealed.hand.slice(0, 3)],
            );
            expect(checkMahJong(exposedPlayer, undefined, customCard)).toBeNull();
        });
    });
});
