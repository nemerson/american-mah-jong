import type { GroupSpec, HandVariant, SuitVar } from './handMatcher';
import type { CardHand, CardSection, PatternSegment, SuitColor } from './cardData';
import { parseCustomCardJson, validateCustomCard, type ValidateCardResult } from './customCardLoader';

// Plain-text shorthand compiler for custom American Mah Jongg cards.
// Lets a player write an entire card in ~5 minutes using readable lines:
//
//   @name My 2026 Card
//   @short My 2026
//   @badge 🀄
//
//   # Consecutive Run [run]
//   FF 1111a 2222b 3333c | 25 | Any 3 consecutive numbers, 3 suits
//   11a 222a 3333a 444a 55a | 30 | 5 consecutive numbers, 1 suit | C
//
//   # Winds - Dragons
//   NNNN EEEE WWWW SS | 25 | Four winds
//     or: NNNN EEEE SSSS WW
//
// Token rules:
//   - Flowers:  F, FF, FFF, FFFF, FFFFF
//   - Winds:    N/E/W/S runs (NNNN, NEWS, WW) or lowercase w..wwww for "any wind"
//   - Dragons:  D..DDDDD + suit suffix a|b|c (matching suit) or bare/n (any dragon)
//   - Soap/0:   0, 00, 000, 0000 (white dragon as zero)
//   - Numbers:  digits 1-9 (or mixed like 2026a, 1234a) + optional suit a|b|c (default a)
//
// Flags (in section header `[run]` or after final `|`):
//   - C / concealed : concealed hand (self-draw only, no exposures)
//   - run           : digits 1-9 become relative offsets (base = any)
//   - run:even      : relative offsets with even base (2,4,6,8)
//   - run:odd       : relative offsets with odd base (1,3,5,7,9)

type RunMode = 'lit' | 'any' | 'even' | 'odd';

interface ParsedFlags {
    concealed: boolean;
    runMode?: RunMode;
}

const SUIT_MAP: Record<'a' | 'b' | 'c', SuitVar> = { a: 'A', b: 'B', c: 'C' };

function parseFlags(raw: string): ParsedFlags {
    const out: ParsedFlags = { concealed: false };
    const tokens = raw
        .toLowerCase()
        .split(/[\s,]+/)
        .map(t => t.trim())
        .filter(Boolean);

    for (const tok of tokens) {
        if (tok === 'c' || tok === 'concealed') out.concealed = true;
        else if (tok === 'run' || tok === 'run:any') out.runMode = 'any';
        else if (tok === 'run:even' || tok === 'even') out.runMode = 'even';
        else if (tok === 'run:odd' || tok === 'odd') out.runMode = 'odd';
        else if (tok === 'lit' || tok === 'literal') out.runMode = 'lit';
    }
    return out;
}

/** Split a string into contiguous runs of identical characters, e.g. "2026" -> ["2","0","2","6"], "2222" -> ["2222"]. */
function splitCharRuns(s: string): Array<{ ch: string; len: number }> {
    const runs: Array<{ ch: string; len: number }> = [];
    for (const ch of s) {
        const last = runs[runs.length - 1];
        if (last && last.ch === ch) last.len++;
        else runs.push({ ch, len: 1 });
    }
    return runs;
}

interface ParsedPattern {
    segments: PatternSegment[];
    variant: HandVariant;
}

function parsePattern(
    patternText: string,
    runMode: RunMode,
    lineNum: number,
): { ok: true; data: ParsedPattern } | { ok: false; error: string } {
    const rawTokens = patternText.trim().split(/\s+/).filter(Boolean);
    if (rawTokens.length === 0) {
        return { ok: false, error: `Line ${lineNum}: pattern is empty.` };
    }

    // First pass: find minimum non-zero digit across the pattern for `run` offset normalization.
    let minDigit = 9;
    for (const tok of rawTokens) {
        const m = tok.match(/^([0-9]+)([abc])?$/i);
        if (m) {
            for (const ch of m[1]) {
                const d = Number(ch);
                if (d >= 1 && d <= 9 && d < minDigit) minDigit = d;
            }
        }
    }

    const segments: PatternSegment[] = [];
    const groups: GroupSpec[] = [];

    for (const tok of rawTokens) {
        // 1. Flowers: F, FF, FFF, FFFF, FFFFF
        if (/^F+$/i.test(tok)) {
            const text = tok.toUpperCase();
            segments.push({ text, suit: 'n' });
            groups.push({ size: text.length, tile: { t: 'flower' } });
            continue;
        }

        // 2. Any wind: lowercase w..wwww (e.g. "ww", "wwww")
        if (/^w+$/.test(tok)) {
            segments.push({ text: tok.toUpperCase(), suit: 'n' });
            groups.push({ size: tok.length, tile: { t: 'wind', wind: 'any' } });
            continue;
        }

        // 3. Specific winds: N, E, W, S (single, repeated like NNNN, or mixed like NEWS)
        if (/^[NEWS]+$/.test(tok)) {
            segments.push({ text: tok, suit: 'n' });
            for (const run of splitCharRuns(tok)) {
                groups.push({
                    size: run.len,
                    tile: { t: 'wind', wind: run.ch as 'N' | 'E' | 'W' | 'S' },
                });
            }
            continue;
        }

        // 4. Dragons: D..DDDDD with optional suit suffix a|b|c|n (or (a)/(b)/(c))
        const dragonMatch = tok.match(/^(D+)(?:\(([abcn])\)|([abcn]))?$/i);
        if (dragonMatch) {
            const text = dragonMatch[1].toUpperCase();
            const rawSuit = (dragonMatch[2] ?? dragonMatch[3] ?? 'n').toLowerCase() as SuitColor;
            segments.push({ text, suit: rawSuit });
            groups.push({
                size: text.length,
                tile: {
                    t: 'dragon',
                    suit: rawSuit === 'n' ? 'any' : SUIT_MAP[rawSuit],
                },
            });
            continue;
        }

        // 5. Pure Soap/Zeros: 0, 00, 000, 0000 (optional trailing n)
        const soapMatch = tok.match(/^(0+)n?$/i);
        if (soapMatch) {
            const text = soapMatch[1];
            segments.push({ text, suit: 'n' });
            groups.push({ size: text.length, tile: { t: 'soap' } });
            continue;
        }

        // 6. Numbers (pure like 2222a or mixed like 2026a, 1234b) with optional suit a|b|c (default a)
        const numMatch = tok.match(/^([0-9]+)(?:\(([abc])\)|([abc]))?$/i);
        if (numMatch) {
            const digits = numMatch[1];
            const suitColor = ((numMatch[2] ?? numMatch[3] ?? 'a').toLowerCase()) as 'a' | 'b' | 'c';
            const suitVar = SUIT_MAP[suitColor];
            segments.push({ text: digits, suit: suitColor });

            for (const run of splitCharRuns(digits)) {
                const d = Number(run.ch);
                if (d === 0) {
                    groups.push({ size: run.len, tile: { t: 'soap' } });
                } else if (runMode === 'lit') {
                    groups.push({ size: run.len, tile: { t: 'num', v: { lit: d }, suit: suitVar } });
                } else {
                    groups.push({
                        size: run.len,
                        tile: { t: 'num', v: { off: d - minDigit }, suit: suitVar },
                    });
                }
            }
            continue;
        }

        return {
            ok: false,
            error: `Line ${lineNum}: unrecognized token "${tok}". Expected digits (e.g. 2222a), F, NEWS, D/DDDa, or 0.`,
        };
    }

    const totalTiles = groups.reduce((sum, g) => sum + g.size, 0);
    if (totalTiles !== 14) {
        return {
            ok: false,
            error: `Line ${lineNum}: pattern "${patternText.trim()}" totals ${totalTiles} tiles (must be 14).`,
        };
    }

    const variant: HandVariant =
        runMode === 'even' || runMode === 'odd'
            ? { groups, base: runMode }
            : { groups };

    return { ok: true, data: { segments, variant } };
}

/**
 * Compile a shorthand `.txt` card file into a validated `MahjongCard`.
 */
export function compileCardText(text: string, fallbackName?: string): ValidateCardResult {
    const lines = text.replace(/\r\n/g, '\n').split('\n');

    let name = fallbackName?.trim() || '';
    let shortName = '';
    let badge = '';
    let subtitle = '';
    let description = '';

    const sections: CardSection[] = [];
    let currentSection: CardSection | null = null;
    let sectionRunMode: RunMode = 'lit';
    let lastHand: CardHand | null = null;
    let lastHandRunMode: RunMode = 'lit';

    for (let idx = 0; idx < lines.length; idx++) {
        const lineNum = idx + 1;
        const trimmed = lines[idx].trim();
        if (!trimmed || trimmed.startsWith('//')) continue;

        // Metadata directives
        if (trimmed.startsWith('@')) {
            const match = trimmed.match(/^@([a-z]+)\s+(.+)$/i);
            if (!match) {
                return { ok: false, error: `Line ${lineNum}: invalid directive "${trimmed}".` };
            }
            const key = match[1].toLowerCase();
            const val = match[2].trim();
            if (key === 'name') name = val;
            else if (key === 'short' || key === 'shortname') shortName = val;
            else if (key === 'badge') badge = val;
            else if (key === 'subtitle') subtitle = val;
            else if (key === 'description' || key === 'desc') description = val;
            continue;
        }

        // Section header: `# Section Name` with optional `[run]` / `[run:even]` / `[run:odd]`
        if (trimmed.startsWith('#')) {
            let header = trimmed.replace(/^#+\s*/, '').trim();
            sectionRunMode = 'lit';
            const tagMatch = header.match(/\[([^\]]+)\]\s*$/);
            if (tagMatch) {
                const flags = parseFlags(tagMatch[1]);
                if (flags.runMode) sectionRunMode = flags.runMode;
                header = header.slice(0, tagMatch.index).trim();
            }
            if (!header) {
                return { ok: false, error: `Line ${lineNum}: section header cannot be empty.` };
            }
            currentSection = { name: header, hands: [] };
            sections.push(currentSection);
            lastHand = null;
            continue;
        }

        // Alternate variant for the previous hand: `or: <pattern> [| flags]`
        const orMatch = trimmed.match(/^or:\s*(.+)$/i);
        if (orMatch) {
            if (!lastHand) {
                return { ok: false, error: `Line ${lineNum}: "or:" must immediately follow a hand line.` };
            }
            const parts = orMatch[1].split('|').map(p => p.trim());
            const flags = parts[1] ? parseFlags(parts[1]) : { concealed: false };
            const runMode = flags.runMode ?? lastHandRunMode;
            const parsed = parsePattern(parts[0], runMode, lineNum);
            if (!parsed.ok) return parsed;
            lastHand.variants.push(parsed.data.variant);
            continue;
        }

        // Hand line: `<pattern> | <points> [| <description>] [| <flags>]`
        if (!currentSection) {
            currentSection = { name: 'Hands', hands: [] };
            sections.push(currentSection);
        }

        const parts = trimmed.split('|').map(p => p.trim());
        if (parts.length < 2) {
            return {
                ok: false,
                error: `Line ${lineNum}: hand must be "<pattern> | <points> | <description>" (separated by "|").`,
            };
        }

        const patternStr = parts[0];
        const points = Number(parts[1]);
        if (!Number.isInteger(points) || points < 1) {
            return { ok: false, error: `Line ${lineNum}: points "${parts[1]}" must be a positive integer (e.g. 25, 30, 50).` };
        }

        // Allow 3-part shorthand where part[2] is flags (e.g. `... | 30 | C`) or description
        let handDesc = '';
        let flagsRaw = '';
        if (parts.length === 3) {
            if (/^(c|concealed|run(:(any|even|odd))?|even|odd|lit)([\s,]+(c|concealed|run(:(any|even|odd))?|even|odd|lit))*$/i.test(parts[2])) {
                flagsRaw = parts[2];
            } else {
                handDesc = parts[2];
            }
        } else if (parts.length >= 4) {
            handDesc = parts[2];
            flagsRaw = parts.slice(3).join(' ');
        }

        const flags = parseFlags(flagsRaw);
        const runMode = flags.runMode ?? sectionRunMode;
        const parsed = parsePattern(patternStr, runMode, lineNum);
        if (!parsed.ok) return parsed;

        const hand: CardHand = {
            segments: parsed.data.segments,
            description: handDesc || parsed.data.segments.map(s => s.text).join(' '),
            points,
            variants: [parsed.data.variant],
            ...(flags.concealed ? { concealed: true } : {}),
        };
        currentSection.hands.push(hand);
        lastHand = hand;
        lastHandRunMode = runMode;
    }

    if (!name) {
        name = 'Custom Card';
    }

    return validateCustomCard({
        name,
        ...(shortName ? { shortName } : {}),
        ...(badge ? { badge } : {}),
        ...(subtitle ? { subtitle } : {}),
        ...(description ? { description } : {}),
        sections,
    });
}

/**
 * Auto-detect `.json` vs `.txt` shorthand card files and return a validated `MahjongCard`.
 */
export function parseCustomCardFile(text: string, filename?: string): ValidateCardResult {
    const trimmed = text.trimStart();
    if (trimmed.startsWith('{')) {
        return parseCustomCardJson(text);
    }
    const fallbackName = filename
        ? filename.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim()
        : undefined;
    return compileCardText(text, fallbackName);
}
