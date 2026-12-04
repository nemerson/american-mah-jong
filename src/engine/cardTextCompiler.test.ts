import { describe, it, expect } from 'vitest';
import type { Player, Tile } from '../types/mahjong';
import { checkMahJong } from './rules';
import { compileCardText, parseCustomCardFile } from './cardTextCompiler';

const SAMPLE_TXT = `
// Comment line
@name Family House Card
@short Family Card
@badge 🀄

# Year Hands
FF 2026a 2222b 6666c | 25 | 2026 with 2s and 6s
FF 222a 000 222b 666c | 30 | Concealed year hand | C

# Consecutive Run [run]
FF 1111a 2222b 3333c | 25 | Any 3 consecutive numbers, 3 suits

# Winds - Dragons
NNNN EEEE WWWW SS | 25 | Four winds
  or: NNNN EEEE SSSS WW
FF NNNN DDDDa DDDDb | 30 | Flowers, Norths, 2 Dragon Kongs
`;

describe('cardTextCompiler', () => {
    it('compiles shorthand sections, flags, consecutive runs, and or: variants into a valid card', () => {
        const res = compileCardText(SAMPLE_TXT);
        expect(res.ok).toBe(true);
        if (!res.ok) return;

        expect(res.card.name).toBe('Family House Card');
        expect(res.card.shortName).toBe('Family Card');
        expect(res.card.sections).toHaveLength(3);

        // Year hand: 2026a splits into 2(A), soap, 2(A), 6(A)
        const yearHand = res.card.sections[0].hands[0];
        expect(yearHand.points).toBe(25);
        expect(yearHand.concealed).toBeUndefined();
        expect(yearHand.variants[0].groups.map(g => g.size)).toEqual([2, 1, 1, 1, 1, 4, 4]);

        // Concealed flag
        expect(res.card.sections[0].hands[1].concealed).toBe(true);

        // Consecutive Run [run]: 1/2/3 become off 0/1/2
        const runHand = res.card.sections[1].hands[0];
        expect(runHand.variants[0].groups[1].tile).toEqual({ t: 'num', v: { off: 0 }, suit: 'A' });
        expect(runHand.variants[0].groups[2].tile).toEqual({ t: 'num', v: { off: 1 }, suit: 'B' });
        expect(runHand.variants[0].groups[3].tile).toEqual({ t: 'num', v: { off: 2 }, suit: 'C' });

        // or: variant attaches to the previous hand
        const windHand = res.card.sections[2].hands[0];
        expect(windHand.variants).toHaveLength(2);
    });

    it('compiled consecutive-run hand actually matches a live 14-tile winning hand in checkMahJong', () => {
        const res = compileCardText(SAMPLE_TXT);
        expect(res.ok).toBe(true);
        if (!res.ok) return;

        let id = 0;
        const f = (): Tile => ({ type: 'flower', value: 1, id: `t${id++}` });
        const s = (suit: 'bams' | 'craks' | 'dots', value: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9): Tile => ({
            type: 'suit',
            suit,
            value,
            id: `t${id++}`,
        });

        // FF + 5555(bams) + 6666(craks) + 7777(dots) -> matches Consecutive Run!
        const player: Player = {
            id: 'p0',
            name: 'You',
            isBot: false,
            exposures: [],
            hand: [
                f(), f(),
                s('bams', 5), s('bams', 5), s('bams', 5), s('bams', 5),
                s('craks', 6), s('craks', 6), s('craks', 6), s('craks', 6),
                s('dots', 7), s('dots', 7), s('dots', 7), s('dots', 7),
            ],
        };

        const win = checkMahJong(player, undefined, res.card.sections);
        expect(win).not.toBeNull();
        expect(win?.section).toBe('Consecutive Run');
        expect(win?.points).toBe(25);
    });

    it('reports exact line numbers for 14-tile count errors and unknown tokens', () => {
        const badCount = compileCardText('# Test\nFF 1111a 2222b 333c | 25 | Only 13 tiles');
        expect(badCount.ok).toBe(false);
        if (!badCount.ok) {
            expect(badCount.error).toContain('Line 2');
            expect(badCount.error).toContain('13 tiles');
        }

        const badToken = compileCardText('# Test\nFF ZZZZ 2222b 3333c | 25 | Bad token');
        expect(badToken.ok).toBe(false);
        if (!badToken.ok) {
            expect(badToken.error).toContain('Line 2');
            expect(badToken.error).toContain('ZZZZ');
        }
    });

    it('parseCustomCardFile auto-detects JSON vs text shorthand', () => {
        const fromTxt = parseCustomCardFile(SAMPLE_TXT, 'family-card.txt');
        expect(fromTxt.ok).toBe(true);

        const fromJson = parseCustomCardFile(JSON.stringify(fromTxt.ok ? fromTxt.card : {}), 'family-card.json');
        expect(fromJson.ok).toBe(true);
    });
});
