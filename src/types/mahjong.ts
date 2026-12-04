export type Suit = 'bams' | 'craks' | 'dots';
export type Wind = 'north' | 'east' | 'south' | 'west';
export type Dragon = 'red' | 'green' | 'white';
export type BuiltInCardId = 'classic' | 'beginner' | 'blitz' | 'high-stakes';
export type CardId = BuiltInCardId | (string & {});

export interface SuitedTile {
    type: 'suit';
    suit: Suit;
    value: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
    id: string; // Unique identifier for React keys
}

export interface WindTile {
    type: 'wind';
    wind: Wind;
    id: string;
}

export interface DragonTile {
    type: 'dragon';
    dragon: Dragon;
    id: string;
}

export interface FlowerTile {
    type: 'flower';
    // 1–8: the traditional set is 4 Flowers (1–4) + 4 Seasons (5–8).
    // Purely cosmetic — all flowers are interchangeable in the rules
    // (the matcher keys every flower to 'flower' regardless of value).
    value: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
    id: string;
}

export interface JokerTile {
    type: 'joker';
    id: string;
}

export type Tile = SuitedTile | WindTile | DragonTile | FlowerTile | JokerTile;

export interface Player {
    id: string;
    name: string;
    isBot: boolean;
    hand: Tile[];
    exposures: Tile[][]; // Groups of tiles called from discards
}

export interface WinInfo {
    playerIndex: number;
    section: string;
    handNumber: number;
    description: string;
    /** Base card value for the winning hand. */
    points: number;
    /** True when won by self-draw from the wall; false when won off a discard. */
    selfDraw?: boolean;
    /** Seat index of the discarder whose tile completed Mahjong (omitted on self-draw). */
    discarderIndex?: number;
    /** True when the 14 winning tiles contain zero jokers. */
    jokerless?: boolean;
    /** Bonus points awarded for a jokerless hand (+20, excluded on Singles & Pairs). */
    jokerlessBonus?: number;
    /** Bonus points awarded for a self-draw win (+10). */
    selfDrawBonus?: number;
    /** Total points awarded to the winner (base + bonuses). */
    totalPoints?: number;
}

export interface GameState {
    cardId: CardId;
    wall: Tile[];
    discards: Tile[];
    players: Player[];
    currentPlayerIndex: number;
    eastPlayerIndex: number;
    /** 1-based hand count within the current multi-hand session. */
    handNumber: number;
    /** Cumulative score per seat index [s0, s1, s2, s3] across hands. */
    scores: number[];
    /** Per-seat score delta for the hand that just ended (set when phase === 'end'). */
    lastHandDelta?: number[];
    phase: 'setup' | 'charleston' | 'draw' | 'discard' | 'call' | 'end';
    charlestonPhase?: 'firstRight' | 'firstAcross' | 'firstLeft' | 'secondLeft' | 'secondAcross' | 'secondRight' | 'courtesy';
    winner?: WinInfo; // set when the game ends with a mahjong; absent on a wall game
}
