import { describe, it, expect, afterEach } from 'vitest';
import {
    CARDS,
    getAllCards,
    getCardById,
    registerCustomCard,
    unregisterCustomCard,
} from './cardData';
import {
    exportCardToJson,
    parseCustomCardJson,
    validateCustomCard,
} from './customCardLoader';

const SAMPLE_VALID_CARD = {
    name: 'House Card 2026',
    sections: [
        {
            name: 'All Flowers & Dragons',
            hands: [
                {
                    segments: [
                        { text: 'FFFF', suit: 'n' },
                        { text: 'DDDD', suit: 'a' },
                        { text: 'DDDD', suit: 'b' },
                        { text: 'NN', suit: 'n' },
                    ],
                    points: 30,
                    variants: [
                        {
                            groups: [
                                { size: 4, tile: { t: 'flower' } },
                                { size: 4, tile: { t: 'dragon', suit: 'A' } },
                                { size: 4, tile: { t: 'dragon', suit: 'B' } },
                                { size: 2, tile: { t: 'wind', wind: 'N' } },
                            ],
                        },
                    ],
                },
            ],
        },
    ],
};

const registeredIds: string[] = [];

afterEach(() => {
    for (const id of registeredIds.splice(0)) unregisterCustomCard(id);
});

describe('customCardLoader', () => {
    it('validates a minimal custom card, fills defaults, and registers it with getCardById', () => {
        const res = validateCustomCard(SAMPLE_VALID_CARD);
        expect(res.ok).toBe(true);
        if (!res.ok) return;

        expect(res.card.id).toBe('custom-house-card-2026');
        expect(res.card.shortName).toBe('House Card 2026');
        expect(res.card.badge).toBe('🃏');
        expect(res.card.sections[0].hands[0].description).toBe('FFFF DDDD DDDD NN');

        registerCustomCard(res.card);
        registeredIds.push(res.card.id);
        expect(getCardById(res.card.id).name).toBe('House Card 2026');
        expect(getAllCards().some(c => c.id === res.card.id)).toBe(true);
    });

    it('prevents a custom card from colliding with a built-in card id', () => {
        const res = validateCustomCard({ ...SAMPLE_VALID_CARD, id: 'classic' });
        expect(res.ok).toBe(true);
        if (!res.ok) return;
        expect(res.card.id).not.toBe('classic');
        expect(res.card.id).toBe('custom-house-card-2026');
    });

    it('rejects variants whose groups do not total 14 tiles', () => {
        const bad = structuredClone(SAMPLE_VALID_CARD);
        bad.sections[0].hands[0].variants[0].groups[3].size = 1; // 13 tiles total
        const res = validateCustomCard(bad);
        expect(res.ok).toBe(false);
        if (!res.ok) {
            expect(res.error).toContain('14 tiles');
            expect(res.error).toContain('got 13');
        }
    });

    it('rejects invalid JSON syntax and unknown tile types with clear messages', () => {
        const badSyntax = parseCustomCardJson('{ not valid json');
        expect(badSyntax.ok).toBe(false);

        const badTile = structuredClone(SAMPLE_VALID_CARD);
        (badTile.sections[0].hands[0].variants[0].groups[0].tile as { t: string }).t = 'joker';
        const res = validateCustomCard(badTile);
        expect(res.ok).toBe(false);
        if (!res.ok) {
            expect(res.error).toContain('unknown tile type');
        }
    });

    it('round-trips every built-in card cleanly through exportCardToJson and parseCustomCardJson', () => {
        for (const builtIn of CARDS) {
            const json = exportCardToJson(builtIn);
            const res = parseCustomCardJson(json);
            expect(res.ok).toBe(true);
            if (res.ok) {
                expect(res.card.sections).toHaveLength(builtIn.sections.length);
                expect(res.card.id).not.toBe(builtIn.id); // remapped away from built-in id
            }
        }
    });
});
