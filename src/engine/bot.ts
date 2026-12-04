import type { GameState, Player, Tile } from '../types/mahjong';
import { getTileKey } from './rules';
import { scoreVariantFit, type ScoreVariantOptions } from './handMatcher';
import { DEFAULT_CARD_ID, getCardById, type CardSection } from './cardData';

// Card-aware, table-aware bot:
// - Evaluates live card targets using locked exposures & dead-tile tracking
//   (pivoting away from hands whose single/pair tiles are exhausted).
// - Performs legal joker swaps on its turn before discarding.
// - Calls Pungs, Kongs, and Quints (including joker-assisted calls) when an
//   exposure genuinely advances a live exposable target hand.
// - Scores discard candidates by safety (favoring dead/discarded tiles and
//   avoiding opponent exposures), ramping into defensive play late-game.
// - Chooses Charleston courtesy count and stop-Charleston decisions from hand fit.

export interface BotTarget {
    score: number;            // tiles already contributing toward the target
    points: number;           // the target hand's value (tie-breaker)
    usedTileIds: Set<string>; // which tiles contribute
}

export interface BotTableContext {
    discards: Tile[];
    players: Player[];
    botIndex: number;
    wallCount?: number;
}

export interface BotJokerSwap {
    handTileId: string;
    ownerIndex: number;
    exposureIndex: number;
}

/** Count natural tiles already dead in discards and other players' exposures. */
export function buildDeadTileCounts(ctx?: BotTableContext): Map<string, number> | undefined {
    if (!ctx) return undefined;
    const dead = new Map<string, number>();
    const bump = (t: Tile) => {
        if (t.type === 'joker') return;
        const k = getTileKey(t);
        dead.set(k, (dead.get(k) ?? 0) + 1);
    };
    for (const d of ctx.discards) bump(d);
    ctx.players.forEach((p, idx) => {
        if (idx === ctx.botIndex) return;
        for (const exp of p.exposures) {
            for (const t of exp) bump(t);
        }
    });
    return dead;
}

export function contextFromState(state: GameState, botIndex: number): BotTableContext {
    return {
        discards: state.discards,
        players: state.players,
        botIndex,
        wallCount: state.wall.length,
    };
}

/** The card hand these tiles are closest to completing. */
export function findBestTarget(
    tiles: Tile[],
    card: CardSection[] = getCardById(DEFAULT_CARD_ID).sections,
    allowConcealed = true,
    options?: ScoreVariantOptions,
): BotTarget {
    let best: BotTarget = { score: -1, points: 0, usedTileIds: new Set() };
    for (const section of card) {
        for (const hand of section.hands) {
            if (hand.concealed && !allowConcealed) continue;
            for (const variant of hand.variants) {
                const fit = scoreVariantFit(tiles, variant, options);
                if (fit.score > best.score || (fit.score === best.score && hand.points > best.points)) {
                    best = { score: fit.score, points: hand.points, usedTileIds: new Set(fit.usedTileIds) };
                }
            }
        }
    }
    return best;
}

function findBotTarget(
    bot: Player,
    card: CardSection[],
    ctx?: BotTableContext,
    allowConcealedOverride?: boolean,
): BotTarget {
    const deadTileCounts = buildDeadTileCounts(ctx);
    const allowConcealed = allowConcealedOverride ?? (bot.exposures.length === 0);
    if (bot.exposures.length > 0) {
        return findBestTarget(bot.hand, card, allowConcealed, {
            deadTileCounts,
            exposures: bot.exposures,
        });
    }
    return findBestTarget(bot.hand, card, allowConcealed, deadTileCounts ? { deadTileCounts } : undefined);
}

/**
 * Score how safe it is to discard `tile` given visible discards and opponents'
 * exposures. Higher score = safer to discard.
 */
export function scoreDiscardSafety(tile: Tile, ctx?: BotTableContext): number {
    if (!ctx) return 0;
    const key = getTileKey(tile);
    let safety = 0;

    // 1. Tiles already in the discard pile are much safer ("dead" or less likely needed)
    let discardCopies = 0;
    for (const d of ctx.discards) {
        if (d.type !== 'joker' && getTileKey(d) === key) discardCopies++;
    }
    safety += discardCopies * 4;

    // 2. Check threat level: any opponent with 2+ exposures or a low wall
    const maxOpponentExposures = ctx.players.reduce(
        (max, p, idx) => (idx === ctx.botIndex ? max : Math.max(max, p.exposures.length)),
        0,
    );
    const highThreat = maxOpponentExposures >= 2 || (ctx.wallCount !== undefined && ctx.wallCount <= 28);
    const dangerMult = highThreat ? 2 : 1;

    // 3. Avoid feeding tiles matching or adjacent to opponents' exposed melds
    ctx.players.forEach((p, idx) => {
        if (idx === ctx.botIndex || p.exposures.length === 0) return;
        const seatMult = p.exposures.length >= 2 ? dangerMult * 1.5 : dangerMult;

        for (const exp of p.exposures) {
            const nat = exp.find(t => t.type !== 'joker');
            if (!nat) continue;
            const expKey = getTileKey(nat);
            if (expKey === key) {
                // Exact match to an opponent's exposure (could extend or complete)
                safety -= 10 * seatMult;
            } else if (tile.type === 'suit' && nat.type === 'suit' && tile.suit === nat.suit) {
                const dist = Math.abs(tile.value - nat.value);
                if (dist <= 2) {
                    // Consecutive / 2468 / 13579 neighbor in the same suit
                    safety -= 4 * seatMult;
                }
            } else if (tile.type === 'wind' && nat.type === 'wind') {
                safety -= 4 * seatMult;
            } else if (tile.type === 'dragon' && nat.type === 'dragon') {
                safety -= 4 * seatMult;
            } else if (tile.type === 'flower' && nat.type === 'flower') {
                safety -= 5 * seatMult;
            }
        }
    });

    return safety;
}

export function decideBotDiscard(
    bot: Player,
    card: CardSection[] = getCardById(DEFAULT_CARD_ID).sections,
    ctx?: BotTableContext,
): Tile {
    const target = findBotTarget(bot, card, ctx);
    const unused = bot.hand.filter(t => t.type !== 'joker' && !target.usedTileIds.has(t.id));

    // Late-game defensive override: if an opponent has 3+ exposures (likely 1
    // away from Mah Jongg) and our own hand is far from winning, consider all
    // non-jokers if every unused tile is actively dangerous.
    const urgentDefense = Boolean(
        ctx &&
        target.score <= 9 &&
        ctx.players.some((p, idx) => idx !== ctx.botIndex && p.exposures.length >= 3),
    );

    const pickSafest = (candidates: Tile[]): Tile => {
        if (!ctx || candidates.length <= 1) return candidates[0];
        let best = candidates[0];
        let bestSafety = scoreDiscardSafety(best, ctx);
        for (let i = 1; i < candidates.length; i++) {
            const s = scoreDiscardSafety(candidates[i], ctx);
            if (s > bestSafety) {
                bestSafety = s;
                best = candidates[i];
            }
        }
        return best;
    };

    if (unused.length > 0) {
        const safestUnused = pickSafest(unused);
        if (urgentDefense && scoreDiscardSafety(safestUnused, ctx) <= -12) {
            const nonJokers = bot.hand.filter(t => t.type !== 'joker');
            const safestAny = pickSafest(nonJokers);
            if (scoreDiscardSafety(safestAny, ctx) >= 4) {
                return safestAny;
            }
        }
        return safestUnused;
    }

    // Every tile contributes; shed the safest natural rather than a joker
    const nonJokers = bot.hand.filter(t => t.type !== 'joker');
    if (nonJokers.length > 0) {
        if (ctx) return pickSafest(nonJokers);
        return nonJokers[Math.floor(Math.random() * nonJokers.length)];
    }
    return bot.hand[0];
}

/**
 * Find a legal joker swap for `botIndex` on their discard turn. A bot swaps
 * whenever it holds a natural tile matching an exposed joker (on any rack) and
 * trading that natural for a joker does not hurt its best target hand score.
 */
export function decideBotJokerSwap(
    state: GameState,
    botIndex: number,
    card: CardSection[] = getCardById(state.cardId).sections,
): BotJokerSwap | null {
    if (state.phase !== 'discard' || state.currentPlayerIndex !== botIndex) return null;
    const bot = state.players[botIndex];
    if (!bot) return null;

    const ctx = contextFromState(state, botIndex);
    const currentScore = findBotTarget(bot, card, ctx).score;

    for (let ownerIndex = 0; ownerIndex < state.players.length; ownerIndex++) {
        const owner = state.players[ownerIndex];
        for (let exposureIndex = 0; exposureIndex < owner.exposures.length; exposureIndex++) {
            const exp = owner.exposures[exposureIndex];
            const joker = exp.find(t => t.type === 'joker');
            if (!joker) continue;
            const nat = exp.find(t => t.type !== 'joker');
            if (!nat) continue;
            const expKey = getTileKey(nat);

            const matchingHandTile = bot.hand.find(t => t.type !== 'joker' && getTileKey(t) === expKey);
            if (!matchingHandTile) continue;

            // Verify swapping this natural for a joker keeps or improves hand fit
            // (protects a near-complete Singles & Pairs hand that can't use jokers).
            const swappedBot: Player = {
                ...bot,
                hand: [...bot.hand.filter(t => t.id !== matchingHandTile.id), joker],
            };
            const afterScore = findBotTarget(swappedBot, card, ctx).score;
            if (afterScore >= currentScore) {
                return {
                    handTileId: matchingHandTile.id,
                    ownerIndex,
                    exposureIndex,
                };
            }
        }
    }
    return null;
}

/**
 * Choose the best hand tiles to expose with `discard` (Pung, Kong, or Quint,
 * natural or joker-assisted), or return `null` if the bot should pass.
 */
export function chooseBotCallTiles(
    bot: Player,
    discard: Tile,
    card: CardSection[] = getCardById(DEFAULT_CARD_ID).sections,
    ctx?: BotTableContext,
): Tile[] | null {
    if (discard.type === 'joker') return null;

    const key = getTileKey(discard);
    const naturals = bot.hand.filter(t => t.type !== 'joker' && getTileKey(t) === key);
    const jokers = bot.hand.filter(t => t.type === 'joker');
    if (naturals.length + jokers.length < 2) return null;

    const deadTileCounts = buildDeadTileCounts(ctx);
    const baseTarget = findBotTarget(bot, card, ctx);

    let bestTiles: Tile[] | null = null;
    let bestScore = baseTarget.score;
    let bestJokersUsed = Infinity;
    let bestPoints = -1;

    // Evaluate Pung (3), Kong (4), and Quint (5) — taking naturals before jokers
    for (const groupSize of [3, 4, 5]) {
        const needed = groupSize - 1;
        if (naturals.length + jokers.length < needed) continue;

        const natTake = Math.min(naturals.length, needed);
        const jokerTake = needed - natTake;
        if (jokerTake > jokers.length) continue;

        // Don't burn 2+ jokers on a weak early hand; allow 1 joker whenever it
        // advances a live target, and 2+ jokers only on a strong developing hand.
        const handTiles = [...naturals.slice(0, natTake), ...jokers.slice(0, jokerTake)];
        const handTileIds = new Set(handTiles.map(t => t.id));
        const nextHand = bot.hand.filter(t => !handTileIds.has(t.id));
        const nextExposures = [...bot.exposures, [discard, ...handTiles]];

        const after = findBestTarget(nextHand, card, false, {
            deadTileCounts,
            exposures: nextExposures,
        });

        if (after.score <= baseTarget.score) continue;
        if (jokerTake >= 2 && after.score < 9) continue;

        const better =
            after.score > bestScore ||
            (after.score === bestScore && jokerTake < bestJokersUsed) ||
            (after.score === bestScore && jokerTake === bestJokersUsed && after.points > bestPoints);

        if (better) {
            bestTiles = handTiles;
            bestScore = after.score;
            bestJokersUsed = jokerTake;
            bestPoints = after.points;
        }
    }

    return bestTiles;
}

export function decideBotCall(
    bot: Player,
    discard: Tile,
    card: CardSection[] = getCardById(DEFAULT_CARD_ID).sections,
    ctx?: BotTableContext,
): boolean {
    return chooseBotCallTiles(bot, discard, card, ctx) !== null;
}

/**
 * How many tiles a bot offers on the optional courtesy pass (0-3). When given
 * the bot's hand, offers up to 3 unused non-joker tiles; falls back to random
 * 0-3 when called with no arguments.
 */
export function decideBotCourtesyCount(
    bot?: Player,
    card: CardSection[] = getCardById(DEFAULT_CARD_ID).sections,
): number {
    if (!bot) return Math.floor(Math.random() * 4);
    const target = findBestTarget(bot.hand, card, true);
    const unusedCount = bot.hand.filter(t => t.type !== 'joker' && !target.usedTileIds.has(t.id)).length;
    return Math.min(3, unusedCount);
}

/**
 * Whether a bot wants to stop after the first Charleston (when its hand is
 * already strong and has fewer than 3 junk tiles to pass).
 */
export function decideBotStopCharleston(
    bot: Player,
    card: CardSection[] = getCardById(DEFAULT_CARD_ID).sections,
): boolean {
    const target = findBestTarget(bot.hand, card, true);
    const unusedCount = bot.hand.filter(t => t.type !== 'joker' && !target.usedTileIds.has(t.id)).length;
    return target.score >= 10 || unusedCount < 3;
}

export function decideBotCharlestonPass(
    bot: Player,
    count: number,
    card: CardSection[] = getCardById(DEFAULT_CARD_ID).sections,
): Tile[] {
    if (count === 0) return [];

    // Pass tiles that do not serve the target hand; jokers may never be
    // passed in the Charleston
    const target = findBestTarget(bot.hand, card, true);
    const nonJokers = bot.hand.filter(t => t.type !== 'joker');
    const unused = nonJokers.filter(t => !target.usedTileIds.has(t.id));
    const contributing = nonJokers.filter(t => target.usedTileIds.has(t.id));
    return [...unused, ...contributing].slice(0, count);
}
