import type { GroupSpec, HandVariant, SuitVar, TileSpec } from './handMatcher';
import {
    isBuiltInCardId,
    registerCustomCard,
    unregisterCustomCard,
    type CardHand,
    type CardSection,
    type MahjongCard,
    type PatternSegment,
    type SuitColor,
} from './cardData';

// Runtime loader, validator, and browser localStorage persistence for
// user-supplied custom Mah Jongg cards (.json). Keeps third-party / house
// cards strictly local to the player's machine (never checked into git) while
// giving exact, actionable validation errors if a hand spec has a typo.

const CUSTOM_CARDS_STORAGE_KEY = 'amj-custom-cards';

const SUIT_COLORS = new Set<SuitColor>(['a', 'b', 'c', 'n']);
const SUIT_VARS = new Set<SuitVar>(['A', 'B', 'C']);
const DRAGON_SUITS = new Set<SuitVar | 'any'>(['A', 'B', 'C', 'any']);
const WINDS = new Set<'N' | 'E' | 'W' | 'S' | 'any'>(['N', 'E', 'W', 'S', 'any']);

export type ValidateCardResult =
    | { ok: true; card: MahjongCard }
    | { ok: false; error: string };

function isRecord(v: unknown): v is Record<string, unknown> {
    return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function slugifyId(name: string): string {
    const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 40);
    return `custom-${slug || 'card'}`;
}

function validateTileSpec(raw: unknown, ctx: string): { ok: true; tile: TileSpec } | { ok: false; error: string } {
    if (!isRecord(raw) || typeof raw.t !== 'string') {
        return { ok: false, error: `${ctx}: tile must be an object with a "t" field.` };
    }
    switch (raw.t) {
        case 'num': {
            if (!SUIT_VARS.has(raw.suit as SuitVar)) {
                return { ok: false, error: `${ctx}: "num" tile suit must be "A", "B", or "C".` };
            }
            if (!isRecord(raw.v)) {
                return { ok: false, error: `${ctx}: "num" tile "v" must be { "lit": 1..9 } or { "off": 0..8 }.` };
            }
            if ('lit' in raw.v) {
                const lit = raw.v.lit;
                if (typeof lit !== 'number' || !Number.isInteger(lit) || lit < 1 || lit > 9) {
                    return { ok: false, error: `${ctx}: "lit" value must be an integer 1–9.` };
                }
                return { ok: true, tile: { t: 'num', v: { lit }, suit: raw.suit as SuitVar } };
            }
            if ('off' in raw.v) {
                const off = raw.v.off;
                if (typeof off !== 'number' || !Number.isInteger(off) || off < 0 || off > 8) {
                    return { ok: false, error: `${ctx}: "off" value must be an integer 0–8.` };
                }
                return { ok: true, tile: { t: 'num', v: { off }, suit: raw.suit as SuitVar } };
            }
            return { ok: false, error: `${ctx}: "num" tile "v" must specify "lit" or "off".` };
        }
        case 'dragon': {
            if (!DRAGON_SUITS.has(raw.suit as SuitVar | 'any')) {
                return { ok: false, error: `${ctx}: "dragon" tile suit must be "A", "B", "C", or "any".` };
            }
            return { ok: true, tile: { t: 'dragon', suit: raw.suit as SuitVar | 'any' } };
        }
        case 'soap':
            return { ok: true, tile: { t: 'soap' } };
        case 'wind': {
            if (!WINDS.has(raw.wind as 'N' | 'E' | 'W' | 'S' | 'any')) {
                return { ok: false, error: `${ctx}: "wind" tile must be "N", "E", "W", "S", or "any".` };
            }
            return { ok: true, tile: { t: 'wind', wind: raw.wind as 'N' | 'E' | 'W' | 'S' | 'any' } };
        }
        case 'flower':
            return { ok: true, tile: { t: 'flower' } };
        default:
            return { ok: false, error: `${ctx}: unknown tile type "${raw.t}".` };
    }
}

function validateVariant(raw: unknown, ctx: string): { ok: true; variant: HandVariant } | { ok: false; error: string } {
    if (!isRecord(raw) || !Array.isArray(raw.groups) || raw.groups.length === 0) {
        return { ok: false, error: `${ctx}: variant must have a non-empty "groups" array.` };
    }
    let base: 'even' | 'odd' | undefined;
    if (raw.base !== undefined) {
        if (raw.base !== 'even' && raw.base !== 'odd') {
            return { ok: false, error: `${ctx}: variant "base" must be "even" or "odd".` };
        }
        base = raw.base;
    }

    const groups: GroupSpec[] = [];
    let totalTiles = 0;
    for (let g = 0; g < raw.groups.length; g++) {
        const grp = raw.groups[g];
        const gCtx = `${ctx}, group #${g + 1}`;
        if (!isRecord(grp)) {
            return { ok: false, error: `${gCtx}: group must be an object.` };
        }
        if (typeof grp.size !== 'number' || !Number.isInteger(grp.size) || grp.size < 1 || grp.size > 6) {
            return { ok: false, error: `${gCtx}: group "size" must be an integer 1–6.` };
        }
        const tileRes = validateTileSpec(grp.tile, gCtx);
        if (!tileRes.ok) return tileRes;
        groups.push({ size: grp.size, tile: tileRes.tile });
        totalTiles += grp.size;
    }

    if (totalTiles !== 14) {
        return { ok: false, error: `${ctx}: groups must total 14 tiles (got ${totalTiles}).` };
    }

    return { ok: true, variant: base ? { groups, base } : { groups } };
}

function validateHand(raw: unknown, ctx: string): { ok: true; hand: CardHand } | { ok: false; error: string } {
    if (!isRecord(raw)) {
        return { ok: false, error: `${ctx}: hand must be an object.` };
    }
    if (!Array.isArray(raw.segments) || raw.segments.length === 0) {
        return { ok: false, error: `${ctx}: hand must have a non-empty "segments" array.` };
    }
    const segments: PatternSegment[] = [];
    for (let s = 0; s < raw.segments.length; s++) {
        const seg = raw.segments[s];
        if (!isRecord(seg) || typeof seg.text !== 'string' || !seg.text) {
            return { ok: false, error: `${ctx}, segment #${s + 1}: must have non-empty "text".` };
        }
        if (!SUIT_COLORS.has(seg.suit as SuitColor)) {
            return { ok: false, error: `${ctx}, segment #${s + 1}: "suit" must be "a", "b", "c", or "n".` };
        }
        segments.push({ text: seg.text, suit: seg.suit as SuitColor });
    }

    if (typeof raw.points !== 'number' || !Number.isInteger(raw.points) || raw.points < 1) {
        return { ok: false, error: `${ctx}: "points" must be a positive integer.` };
    }

    if (raw.concealed !== undefined && typeof raw.concealed !== 'boolean') {
        return { ok: false, error: `${ctx}: "concealed" must be a boolean.` };
    }

    if (!Array.isArray(raw.variants) || raw.variants.length === 0) {
        return { ok: false, error: `${ctx}: hand must have a non-empty "variants" array.` };
    }
    const variants: HandVariant[] = [];
    for (let v = 0; v < raw.variants.length; v++) {
        const res = validateVariant(raw.variants[v], `${ctx}, variant #${v + 1}`);
        if (!res.ok) return res;
        variants.push(res.variant);
    }

    const description =
        typeof raw.description === 'string' && raw.description.trim()
            ? raw.description.trim()
            : segments.map(s => s.text).join(' ');

    return {
        ok: true,
        hand: {
            segments,
            description,
            points: raw.points,
            variants,
            ...(raw.concealed ? { concealed: true } : {}),
        },
    };
}

/**
 * Validate an arbitrary parsed JSON object as a `MahjongCard`.
 * Auto-fills optional metadata (`id`, `shortName`, `subtitle`, `description`,
 * `badge`) and guarantees the ID never collides with a built-in card.
 */
export function validateCustomCard(input: unknown): ValidateCardResult {
    if (!isRecord(input)) {
        return { ok: false, error: 'Card JSON must be an object.' };
    }
    if (typeof input.name !== 'string' || !input.name.trim()) {
        return { ok: false, error: 'Card must have a non-empty "name".' };
    }
    const name = input.name.trim().slice(0, 60);

    if (!Array.isArray(input.sections) || input.sections.length === 0) {
        return { ok: false, error: 'Card must have a non-empty "sections" array.' };
    }

    const sections: CardSection[] = [];
    let handCount = 0;
    for (let s = 0; s < input.sections.length; s++) {
        const sec = input.sections[s];
        if (!isRecord(sec) || typeof sec.name !== 'string' || !sec.name.trim()) {
            return { ok: false, error: `Section #${s + 1}: must have a non-empty "name".` };
        }
        const secName = sec.name.trim();
        if (!Array.isArray(sec.hands) || sec.hands.length === 0) {
            return { ok: false, error: `Section "${secName}": must have a non-empty "hands" array.` };
        }
        const hands: CardHand[] = [];
        for (let h = 0; h < sec.hands.length; h++) {
            const res = validateHand(sec.hands[h], `Section "${secName}", hand #${h + 1}`);
            if (!res.ok) return res;
            hands.push(res.hand);
            handCount++;
        }
        sections.push({ name: secName, hands });
    }

    let id =
        typeof input.id === 'string' && input.id.trim()
            ? input.id.trim().toLowerCase().replace(/[^a-z0-9-_]+/g, '-').slice(0, 48)
            : slugifyId(name);
    if (!id || isBuiltInCardId(id)) {
        id = slugifyId(name);
    }

    const shortName =
        typeof input.shortName === 'string' && input.shortName.trim()
            ? input.shortName.trim().slice(0, 20)
            : name.slice(0, 18);
    const subtitle =
        typeof input.subtitle === 'string' && input.subtitle.trim()
            ? input.subtitle.trim().slice(0, 60)
            : `${handCount} Hands · Custom Card`;
    const description =
        typeof input.description === 'string' && input.description.trim()
            ? input.description.trim().slice(0, 160)
            : `Custom card with ${handCount} hands across ${sections.length} sections.`;
    const badge =
        typeof input.badge === 'string' && input.badge.trim()
            ? input.badge.trim().slice(0, 4)
            : '🃏';

    return {
        ok: true,
        card: {
            id,
            name,
            shortName,
            subtitle,
            description,
            badge,
            sections,
        },
    };
}

export function parseCustomCardJson(jsonText: string): ValidateCardResult {
    let parsed: unknown;
    try {
        parsed = JSON.parse(jsonText);
    } catch (err) {
        const msg = err instanceof Error ? err.message : 'Invalid JSON syntax';
        return { ok: false, error: `Could not parse JSON: ${msg}` };
    }
    return validateCustomCard(parsed);
}

export function exportCardToJson(card: MahjongCard): string {
    return JSON.stringify(card, null, 2);
}

// ---- Browser localStorage persistence -------------------------------------

export function loadSavedCustomCards(): MahjongCard[] {
    try {
        if (typeof localStorage === 'undefined') return [];
        const raw = localStorage.getItem(CUSTOM_CARDS_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        const loaded: MahjongCard[] = [];
        for (const item of parsed) {
            const res = validateCustomCard(item);
            if (res.ok) {
                registerCustomCard(res.card);
                loaded.push(res.card);
            }
        }
        return loaded;
    } catch {
        return [];
    }
}

export function saveCustomCardToStorage(card: MahjongCard): MahjongCard[] {
    registerCustomCard(card);
    try {
        if (typeof localStorage === 'undefined') return [card];
        const existing = loadSavedCustomCards().filter(c => c.id !== card.id);
        const next = [...existing, card];
        localStorage.setItem(CUSTOM_CARDS_STORAGE_KEY, JSON.stringify(next));
        return next;
    } catch {
        return [card];
    }
}

export function removeCustomCardFromStorage(id: string): MahjongCard[] {
    unregisterCustomCard(id);
    try {
        if (typeof localStorage === 'undefined') return [];
        const next = loadSavedCustomCards().filter(c => c.id !== id);
        localStorage.setItem(CUSTOM_CARDS_STORAGE_KEY, JSON.stringify(next));
        return next;
    } catch {
        return [];
    }
}
