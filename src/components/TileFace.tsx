import React, { useId } from 'react';
import type { Tile } from '../types/mahjong';
import { useTileStyle } from '../theme/TileStyleContext';
import type { TileArtStyle } from '../theme/themes';

// Hand-drawn SVG faces for every tile, replacing emoji glyphs.
// All colors come from CSS variables so the selected tile set
// (ivory, jade, onyx...) recolors the artwork automatically.
//
// Stage 1 clarity pass: tiles are identified BY THEIR ARTWORK the way
// real tiles are — N dots show N pips, N bams show N bamboo shoots,
// craks show the 数字 + 萬 stack, honors get distinct hero glyphs.
// No suit letters: the picture is the identifier. Everything is tuned
// to stay legible at the 0.6 scale used in the discard pile/exposures.

const RED = 'var(--tile-red)';
const GREEN = 'var(--tile-green)';
const BLUE = 'var(--tile-blue)';
const INK = 'var(--tile-ink)';
const GOLD = 'var(--tile-gold)';

const DOT_COLORS = [BLUE, RED, GREEN];

interface XY { x: number; y: number; }

// Dot arrangements mirror real tiles: corners, columns, diagonals.
// Radii are kept generous so 6–9 stay countable when the tile shrinks.
const DOT_LAYOUTS: Record<number, { r: number; pts: XY[] }> = {
    1: { r: 15, pts: [{ x: 30, y: 44 }] },
    2: { r: 11, pts: [{ x: 30, y: 27 }, { x: 30, y: 61 }] },
    3: { r: 10, pts: [{ x: 16, y: 24 }, { x: 30, y: 44 }, { x: 44, y: 64 }] },
    4: { r: 10, pts: [{ x: 19, y: 28 }, { x: 41, y: 28 }, { x: 19, y: 60 }, { x: 41, y: 60 }] },
    5: { r: 8.5, pts: [{ x: 17, y: 25 }, { x: 43, y: 25 }, { x: 30, y: 44 }, { x: 17, y: 63 }, { x: 43, y: 63 }] },
    6: { r: 8, pts: [{ x: 19, y: 24 }, { x: 41, y: 24 }, { x: 19, y: 44 }, { x: 41, y: 44 }, { x: 19, y: 64 }, { x: 41, y: 64 }] },
    7: {
        r: 7.2, pts: [
            { x: 14, y: 20 }, { x: 30, y: 24 }, { x: 46, y: 28 },
            { x: 19, y: 47 }, { x: 41, y: 47 }, { x: 19, y: 66 }, { x: 41, y: 66 }
        ]
    },
    8: {
        r: 7, pts: [
            { x: 20, y: 20 }, { x: 40, y: 20 }, { x: 20, y: 37 }, { x: 40, y: 37 },
            { x: 20, y: 54 }, { x: 40, y: 54 }, { x: 20, y: 71 }, { x: 40, y: 71 }
        ]
    },
    9: {
        r: 7, pts: [
            { x: 15, y: 24 }, { x: 30, y: 24 }, { x: 45, y: 24 },
            { x: 15, y: 44 }, { x: 30, y: 44 }, { x: 45, y: 44 },
            { x: 15, y: 64 }, { x: 30, y: 64 }, { x: 45, y: 64 }
        ]
    }
};

// Bamboo stick positions per value. 1-bam is special (the bird), so it
// isn't in this table. Heights shrink as count rises so they never crowd.
const BAM_LAYOUTS: Record<number, { h: number; pts: XY[] }> = {
    2: { h: 26, pts: [{ x: 30, y: 28 }, { x: 30, y: 60 }] },
    3: { h: 24, pts: [{ x: 30, y: 26 }, { x: 19, y: 60 }, { x: 41, y: 60 }] },
    4: { h: 24, pts: [{ x: 20, y: 28 }, { x: 40, y: 28 }, { x: 20, y: 60 }, { x: 40, y: 60 }] },
    5: { h: 20, pts: [{ x: 18, y: 27 }, { x: 42, y: 27 }, { x: 30, y: 44 }, { x: 18, y: 62 }, { x: 42, y: 62 }] },
    6: { h: 20, pts: [{ x: 16, y: 28 }, { x: 30, y: 28 }, { x: 44, y: 28 }, { x: 16, y: 60 }, { x: 30, y: 60 }, { x: 44, y: 60 }] },
    7: {
        h: 16, pts: [
            { x: 30, y: 22 },
            { x: 16, y: 45 }, { x: 30, y: 45 }, { x: 44, y: 45 },
            { x: 16, y: 66 }, { x: 30, y: 66 }, { x: 44, y: 66 }
        ]
    },
    8: {
        h: 15, pts: [
            { x: 20, y: 21 }, { x: 40, y: 21 }, { x: 20, y: 38 }, { x: 40, y: 38 },
            { x: 20, y: 55 }, { x: 40, y: 55 }, { x: 20, y: 72 }, { x: 40, y: 72 }
        ]
    },
    9: {
        h: 15, pts: [
            { x: 16, y: 25 }, { x: 30, y: 25 }, { x: 44, y: 25 },
            { x: 16, y: 45 }, { x: 30, y: 45 }, { x: 44, y: 45 },
            { x: 16, y: 65 }, { x: 30, y: 65 }, { x: 44, y: 65 }
        ]
    }
};

// Chinese numerals for craks (number + 萬), so a crak reads as a real
// tile would: "三萬", not a lone Arabic digit.
const CRAK_NUMERALS: Record<number, string> = {
    1: '一', 2: '二', 3: '三', 4: '四', 5: '五', 6: '六', 7: '七', 8: '八', 9: '九'
};

// Small top-left index number for the three suits, so the value reads at
// a glance without counting pips/sticks. Number only — no suit letter;
// the artwork conveys the suit, the number confirms the count. A flat-face
// chip sits behind it so it stays legible even where artwork reaches the
// corner (e.g. the across-the-top pip/stick rows).
const CornerNum: React.FC<{ value: number; color: string; transparentBg?: boolean }> = ({
    value,
    color,
    transparentBg = false,
}) => (
    <g>
        {!transparentBg && (
            <rect x={1.5} y={2} width={13} height={15} rx={3}
                fill="var(--tile-face-flat)" opacity={0.85} />
        )}
        <text x={8} y={14} textAnchor="middle" fontSize={12} fontWeight={800} fill={color}>{value}</text>
    </g>
);

const Dot: React.FC<{ x: number; y: number; r: number; color: string }> = ({ x, y, r, color }) => (
    <g>
        {/* solid ring + filled core reads clearly even when tiny */}
        <circle cx={x} cy={y} r={r} fill="none" stroke={color} strokeWidth={r * 0.42} />
        <circle cx={x} cy={y} r={r * 0.58} fill={color} opacity={0.18} />
        <circle cx={x} cy={y} r={r * 0.32} fill={color} />
    </g>
);

// A single bamboo cane: rounded shaft, two node bands, and a pair of
// leaves so it reads as bamboo (not a plain bar) at small sizes.
const BambooStick: React.FC<{ x: number; y: number; h: number; color: string }> = ({ x, y, h, color }) => {
    const w = 7.5;
    return (
        <g transform={`translate(${x},${y})`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w / 2.4} fill={color} />
            {/* node bands at the upper & lower third */}
            <rect x={-w / 2 - 1.4} y={-h / 6 - 1.6} width={w + 2.8} height={3.2} rx={1.6} fill={color} />
            <rect x={-w / 2 - 1.4} y={h / 6 - 1.6} width={w + 2.8} height={3.2} rx={1.6} fill={color} />
            {/* leaves at the crown */}
            <path d={`M0 ${-h / 2} q-7 -3 -9 -9 q7 1 9 6z`} fill={color} opacity={0.9} />
            <path d={`M0 ${-h / 2} q7 -3 9 -9 q-7 1 -9 6z`} fill={color} opacity={0.9} />
            {/* center sheen */}
            <line x1={0} y1={-h / 2 + 4} x2={0} y2={h / 2 - 4} stroke="var(--tile-face-flat)" strokeWidth={1.3} opacity={0.45} strokeLinecap="round" />
        </g>
    );
};

// The classic 1-Bam bird (sparrow) instead of a single cane.
const OneBamBird: React.FC<{ color: string }> = ({ color }) => (
    <g transform="translate(30,44)" fill={color}>
        {/* body */}
        <ellipse cx={0} cy={2} rx={11} ry={14} />
        {/* head */}
        <circle cx={1} cy={-13} r={7} />
        {/* beak */}
        <path d="M7 -14 l9 -2 l-8 5z" fill={GOLD} />
        {/* tail */}
        <path d="M-9 12 l-11 12 l8 -3 l-3 8 l13 -13z" />
        {/* wing detail */}
        <path d="M-2 -2 q9 2 11 13 q-9 -1 -13 -7z" fill="var(--tile-face-flat)" opacity={0.4} />
        {/* eye */}
        <circle cx={3} cy={-14} r={1.6} fill="var(--tile-face-flat)" />
    </g>
);

const WIND_CHARS: Record<string, string> = { north: '北', east: '東', south: '南', west: '西' };
const WIND_LETTERS: Record<string, string> = { north: 'N', east: 'E', south: 'S', west: 'W' };
// Each wind points its arrow at its cardinal direction (degrees clockwise
// from north). The compass-rose frame + directional arrow give winds a
// silhouette no crak shares, so they never read as a numbered suit tile.
const WIND_ROTATION: Record<string, number> = {
    north: 0, east: 90, south: 180, west: 270
};

// A compass rose in the tile's upper area: a four-point star frame plus a
// bold arrow, rotated to the wind's direction. Kept within an inner radius
// (~20) and centered high (y=36) so the arrow never reaches the CJK glyph
// or the direction letter in the band below — including South's down-arrow.
const CompassRose: React.FC<{ rotation: number }> = ({ rotation }) => (
    <g transform={`translate(30,36) rotate(${rotation})`}>
        {/* four-point star frame */}
        <path d="M0 -21 L5 -5 L21 0 L5 5 L0 21 L-5 5 L-21 0 L-5 -5 Z"
            fill="none" stroke={INK} strokeWidth={1.3} opacity={0.26} />
        {/* bold direction arrow toward the top (north of the rose) */}
        <path d="M0 -20 L6 -10 L2 -10 L2 -3 L-2 -3 L-2 -10 L-6 -10 Z"
            fill={RED} />
    </g>
);

// Eight distinct flower faces: values 1–4 are the four Flowers (blooms,
// each a different petal count/color), values 5–8 are the four Seasons
// (a different motif each, so the two quartets read as a set of 8). All
// are interchangeable in the rules — variety is purely visual.
const BLOOMS = [
    { petals: 5, color: RED, ry: 9 },
    { petals: 6, color: GOLD, ry: 8 },
    { petals: 8, color: BLUE, ry: 7.5 },
    { petals: 4, color: GREEN, ry: 10 },
];

const Bloom: React.FC<{ idx: number }> = ({ idx }) => {
    const { petals, color, ry } = BLOOMS[idx % 4];
    return (
        <g transform="translate(30,40)">
            {Array.from({ length: petals }).map((_, i) => (
                <ellipse
                    key={i}
                    cx={0} cy={-10} rx={5} ry={ry}
                    fill={color} opacity={0.85}
                    transform={`rotate(${(360 / petals) * i})`}
                />
            ))}
            <circle cx={0} cy={0} r={5} fill={GOLD} />
            <circle cx={0} cy={0} r={2.4} fill={INK} opacity={0.6} />
        </g>
    );
};

// Seasons (5–8): Spring=sprout, Summer=sun, Autumn=leaf, Winter=snowflake.
const Season: React.FC<{ idx: number }> = ({ idx }) => {
    switch (idx % 4) {
        case 0: // Spring — green sprout
            return (
                <g transform="translate(30,42)" stroke={GREEN} fill={GREEN}>
                    <path d="M0 16 V-4" strokeWidth={2.6} fill="none" strokeLinecap="round" />
                    <path d="M0 2 q-12 -2 -15 -13 q12 0 15 9z" opacity={0.9} stroke="none" />
                    <path d="M0 -2 q12 -2 15 -13 q-12 0 -15 9z" opacity={0.9} stroke="none" />
                </g>
            );
        case 1: // Summer — sun
            return (
                <g transform="translate(30,40)" stroke={RED} fill={RED}>
                    <circle cx={0} cy={0} r={8} stroke="none" />
                    {Array.from({ length: 8 }).map((_, i) => (
                        <line key={i} x1={0} y1={-12} x2={0} y2={-16}
                            strokeWidth={2.2} strokeLinecap="round"
                            transform={`rotate(${45 * i})`} />
                    ))}
                </g>
            );
        case 2: // Autumn — maple leaf
            return (
                <g transform="translate(30,40)" fill={GOLD}>
                    <path d="M0 -15 L4 -5 L13 -7 L6 2 L11 11 L0 6 L-11 11 L-6 2 L-13 -7 L-4 -5 Z" />
                    <path d="M0 16 V0" stroke={GREEN} strokeWidth={2} fill="none" strokeLinecap="round" />
                </g>
            );
        default: // Winter — snowflake
            return (
                <g transform="translate(30,40)" stroke={BLUE} fill="none">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <g key={i} transform={`rotate(${60 * i})`}>
                            <line x1={0} y1={0} x2={0} y2={-15} strokeWidth={2.2} strokeLinecap="round" />
                            <line x1={0} y1={-8} x2={-5} y2={-12} strokeWidth={1.8} strokeLinecap="round" />
                            <line x1={0} y1={-8} x2={5} y2={-12} strokeWidth={1.8} strokeLinecap="round" />
                        </g>
                    ))}
                </g>
            );
    }
};

// ============================================================
// Per-set art styles. Colors come from CSS [data-tiles]; these add the
// *drawing treatment* a recolor can't: glow, bevel, gold-leaf outline,
// painted softness. The same Stage-1 geometry flows through an SVG filter
// + group attributes so every set reads as a distinct material.
// ============================================================

interface StyleEnvelope {
    // SVG <filter> markup (or null) applied to the whole art group.
    filter: (id: string) => React.ReactNode;
    // attributes spread onto the wrapping <g>
    groupProps: React.SVGProps<SVGGElement>;
}

function styleEnvelope(style: TileArtStyle, id: string): StyleEnvelope {
    switch (style) {
        case 'neon':
            // bright outlined art with an outer glow; faces are dark so it pops
            return {
                filter: (fid) => (
                    <filter id={fid} x="-30%" y="-30%" width="160%" height="160%">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="1.4" result="b" />
                        <feMerge>
                            <feMergeNode in="b" />
                            <feMergeNode in="b" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                ),
                groupProps: { filter: `url(#${id})` },
            };
        case 'engraved':
            // carved-stone: a soft light bevel above + dark shadow below
            return {
                filter: (fid) => (
                    <filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="0.8" stdDeviation="0.3" floodColor="#000" floodOpacity="0.35" />
                        <feDropShadow dx="0" dy="-0.7" stdDeviation="0.3" floodColor="#fff" floodOpacity="0.4" />
                    </filter>
                ),
                groupProps: { filter: `url(#${id})` },
            };
        case 'inlay':
            // gold-leaf: a fine luminous edge around the strokes
            return {
                filter: (fid) => (
                    <filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="0" stdDeviation="0.6" floodColor="#ffe9a8" floodOpacity="0.55" />
                    </filter>
                ),
                groupProps: { filter: `url(#${id})` },
            };
        case 'watercolor':
            // painted wash: slight softening + a touch of bleed
            return {
                filter: (fid) => (
                    <filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="0.45" result="soft" />
                        <feDropShadow in="soft" dx="0.4" dy="0.5" stdDeviation="0.7" floodColor="#5a6a72" floodOpacity="0.2" />
                    </filter>
                ),
                groupProps: { filter: `url(#${id})`, opacity: 0.94 },
            };
        case 'linework':
            // delicate: lighten the whole mark so it reads as fine line art
            return { filter: () => null, groupProps: { opacity: 0.82 } };
        case 'retro':
            // warm vintage: a faint soft halo, no hard edges
            return {
                filter: (fid) => (
                    <filter id={fid} x="-20%" y="-20%" width="140%" height="140%">
                        <feDropShadow dx="0" dy="0.6" stdDeviation="0.4" floodColor="#5a3b14" floodOpacity="0.28" />
                    </filter>
                ),
                groupProps: { filter: `url(#${id})` },
            };
        case 'chinoiserie':
            // Kiln-glazed porcelain: subtle micro-emboss + crisp ink depth
            return {
                filter: (fid) => (
                    <filter id={fid} x="-15%" y="-15%" width="130%" height="130%">
                        <feDropShadow dx="0" dy="0.65" stdDeviation="0.35" floodColor="#18324a" floodOpacity="0.24" />
                        <feDropShadow dx="-0.3" dy="-0.4" stdDeviation="0.2" floodColor="#ffffff" floodOpacity="0.55" />
                    </filter>
                ),
                groupProps: { filter: `url(#${id})` },
            };
        case 'palm-springs':
        case 'storybook':
        case 'classic':
        default:
            return { filter: () => null, groupProps: {} };
    }
}

const CornerBadge: React.FC<{ label: string | number; color: string; transparentBg?: boolean }> = ({
    label,
    color,
    transparentBg = false,
}) => (
    <g>
        {!transparentBg && (
            <rect x={2} y={2.5} width={13} height={15} rx={3.5}
                fill="var(--tile-face-flat)" opacity={0.9} />
        )}
        <text x={8.5} y={14.5} textAnchor="middle" fontSize={12} fontWeight={800} fill={color}>{label}</text>
    </g>
);

// ---- Environment-specific bespoke SVG tileset artwork ----------------------

// 1. Chinoiserie Garden Party: painted porcelain floral rosettes, willow 1-dot, jade-gold bams, songbird, ornate craks, crowned Jester
const ChinoiserieWillowOneDot: React.FC = () => (
    <g transform="translate(30, 44)">
        <circle r={21} fill="#eff6fc" stroke="#1d5794" strokeWidth={2} />
        <circle r={17} fill="none" stroke="#1d5794" strokeWidth={1.1} strokeDasharray="3 2.2" />
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(deg => (
            <ellipse key={deg} cx={0} cy={-12} rx={2.5} ry={5} fill="#2563a8" opacity={0.78} transform={`rotate(${deg})`} />
        ))}
        <circle r={8} fill="#ffffff" stroke="#1d5794" strokeWidth={1.6} />
        <circle r={4.2} fill="#eab54d" />
    </g>
);

const ChinoiserieDot: React.FC<{ x: number; y: number; r: number; color: string }> = ({ x, y, r, color }) => (
    <g transform={`translate(${x},${y})`}>
        <circle r={r} fill="none" stroke={color} strokeWidth={Math.max(1.8, r * 0.28)} />
        <circle r={r * 0.68} fill={color} opacity={0.14} />
        {[0, 45, 90, 135, 180, 225, 270, 315].map(deg => (
            <ellipse key={deg} cx={0} cy={-r * 0.45} rx={r * 0.16} ry={r * 0.28}
                fill={color} opacity={0.82} transform={`rotate(${deg})`} />
        ))}
        <circle r={r * 0.24} fill="var(--tile-face-flat)" stroke={color} strokeWidth={1.2} />
    </g>
);

const ChinoiserieBamStick: React.FC<{ x: number; y: number; h: number; accent?: boolean }> = ({ x, y, h, accent }) => {
    const color = accent ? '#c43b2b' : '#236f4b';
    const w = 7;
    return (
        <g transform={`translate(${x},${y})`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w / 2} fill={color} />
            <rect x={-w / 2 - 1.4} y={-h / 6 - 1.4} width={w + 2.8} height={2.8} rx={1.4} fill="#eab54d" />
            <rect x={-w / 2 - 1.4} y={h / 6 - 1.4} width={w + 2.8} height={2.8} rx={1.4} fill="#eab54d" />
            <path d={`M0 ${-h / 2} q-6 -3 -8 -8 q6 1 8 6z`} fill="#3b9467" />
            <path d={`M0 ${-h / 2} q6 -3 8 -8 q-6 1 -8 6z`} fill="#3b9467" />
            <line x1={0} y1={-h / 2 + 3.5} x2={0} y2={h / 2 - 3.5} stroke="#ffffff" strokeWidth={1.1} opacity={0.5} strokeLinecap="round" />
        </g>
    );
};

const ChinoiserieSongbird: React.FC = () => (
    <g>
        {/* delicate bamboo twig perch */}
        <path d="M12 66 Q28 54 49 48" stroke="#2d7050" strokeWidth={2.6} fill="none" strokeLinecap="round" />
        <path d="M41 51 q8 -7 12 -4 q-5 7 -12 4z" fill="#3a8a63" />
        <path d="M18 62 q-8 -5 -10 -10 q8 1 10 10z" fill="#3a8a63" />
        {/* songbird perched cleanly on branch */}
        <g transform="translate(31, 41)">
            <ellipse cx={0} cy={2} rx={10} ry={12} fill="#1f5d8c" />
            <ellipse cx={2} cy={4} rx={7} ry={8.5} fill="#f4d57b" />
            <circle cx={-3} cy={-11} r={6.5} fill="#1f5d8c" />
            <path d="M-9 -12 l-7 -1.5 l6 4z" fill="#c43b2b" />
            <circle cx={-5} cy={-12} r={1.5} fill="#ffffff" />
            <path d="M5 10 l10 11 l-6 -2 l1 6 l-9 -11z" fill="#174469" />
        </g>
    </g>
);

const ChinoiserieFlower: React.FC<{ value: number }> = ({ value }) => {
    const idx = (value - 1) % 4;
    if (value <= 4) {
        // Porcelain Peony, Cherry Blossom, Blue Lotus, Gardenia
        const fills = ['#f08298', '#f9cdd5', '#5294c8', '#78b896'][idx];
        const strokes = ['#b33852', '#c86b7f', '#1d5794', '#236f4b'][idx];
        const count = [6, 5, 7, 8][idx];
        return (
            <g>
                <g transform="translate(30, 40)">
                    {Array.from({ length: count }).map((_, i) => (
                        <ellipse key={i} cx={0} cy={-11} rx={6} ry={9.5}
                            fill={fills} stroke={strokes} strokeWidth={1.1}
                            transform={`rotate(${(360 / count) * i})`} />
                    ))}
                    <circle cx={0} cy={0} r={5.2} fill="#eab54d" stroke={strokes} strokeWidth={1} />
                </g>
                <path d="M30 56 Q29 66 31 73" stroke="#236f4b" strokeWidth={2.4} fill="none" strokeLinecap="round" />
                <path d="M30 64 q-9 -2 -11 -7 q9 -1 11 7z" fill="#3a8a63" />
                <path d="M30 67 q9 -2 11 -7 q-9 -1 -11 7z" fill="#3a8a63" />
            </g>
        );
    }
    // Botanical Porcelain Sprays (Seasons 5–8)
    const color = ['#236f4b', '#c43b2b', '#c78b24', '#1d5794'][idx];
    return (
        <g transform="translate(30, 44)">
            <circle r={17} fill="none" stroke={color} strokeWidth={1.4} strokeDasharray="4 2.5" opacity={0.65} />
            <Bloom idx={idx} />
        </g>
    );
};

const ChinoiserieJoker: React.FC = () => (
    <g>
        {/* Gold crown with crimson & turquoise gems */}
        <path d="M15 28 L18 14 L25 22 L30 11 L35 22 L42 14 L45 28 Z"
            fill="#e5b342" stroke="#8c5f14" strokeWidth={1.4} strokeLinejoin="round" />
        <circle cx={30} cy={19} r={2.2} fill="#c43b2b" />
        <circle cx={21} cy={22} r={1.8} fill="#1e8e8e" />
        <circle cx={39} cy={22} r={1.8} fill="#1e8e8e" />
        {/* Cheerful porcelain jester face */}
        <circle cx={30} cy={42} r={14} fill="#fdf5e8" stroke="#1f4469" strokeWidth={1.8} />
        <circle cx={25} cy={40} r={1.9} fill="#1f4469" />
        <circle cx={35} cy={40} r={1.9} fill="#1f4469" />
        <circle cx={22} cy={45} r={2.8} fill="#f2919d" opacity={0.75} />
        <circle cx={38} cy={45} r={2.8} fill="#f2919d" opacity={0.75} />
        <circle cx={30} cy={43} r={2.4} fill="#c43b2b" />
        <path d="M25 48 Q30 52.5 35 48" fill="none" stroke="#1f4469" strokeWidth={1.8} strokeLinecap="round" />
        {/* Collar ruffle */}
        <path d="M16 57 Q23 62 30 58 Q37 62 44 57" fill="none" stroke="#1e8e8e" strokeWidth={2.4} strokeLinecap="round" />
        <text x={30} y={73} textAnchor="middle" fontSize={10.5} fontWeight={900} letterSpacing={1} fill="#c43b2b">JOKER</text>
    </g>
);

// 2. Palm Springs Resort Pop: sunburst/citrus dots, striped rods, flamingo, geometric winds, coiled dragons, sunglasses sunburst
const PalmSpringsSunburstOneDot: React.FC = () => (
    <g transform="translate(30, 44)">
        {Array.from({ length: 12 }).map((_, degIdx) => (
            <polygon key={degIdx} points="-2.5,-13 2.5,-13 0,-22" fill="#f59e0b"
                transform={`rotate(${degIdx * 30})`} />
        ))}
        <circle r={14} fill="#ff7324" stroke="#ffffff" strokeWidth={2.2} />
        <circle r={10} fill="#ffffff" opacity={0.92} />
        <circle r={8} fill="#ec4899" />
        {[0, 60, 120].map(deg => (
            <line key={deg} x1={0} y1={-8} x2={0} y2={8} stroke="#ffffff" strokeWidth={1.4} transform={`rotate(${deg})`} />
        ))}
        <circle r={2} fill="#ffffff" />
    </g>
);

const PalmSpringsDot: React.FC<{ x: number; y: number; r: number; idx: number }> = ({ x, y, r, idx }) => {
    const pal = ['#ff7324', '#10b981', '#ec4899'];
    const fill = pal[idx % 3];
    return (
        <g transform={`translate(${x},${y})`}>
            <circle r={r} fill={fill} />
            <circle r={r * 0.8} fill="#ffffff" opacity={0.9} />
            <circle r={r * 0.68} fill={fill} />
            {[0, 60, 120].map(deg => (
                <line key={deg} x1={0} y1={-r * 0.68} x2={0} y2={r * 0.68}
                    stroke="#ffffff" strokeWidth={Math.max(1.1, r * 0.16)} transform={`rotate(${deg})`} />
            ))}
            <circle r={r * 0.16} fill="#ffffff" />
        </g>
    );
};

const PalmSpringsBamStick: React.FC<{ x: number; y: number; h: number; idx: number }> = ({ x, y, h, idx }) => {
    const bodyColors = ['#0d9488', '#ff7324', '#ec4899', '#2563eb'];
    const fill = bodyColors[idx % bodyColors.length];
    const w = 7.8;
    return (
        <g transform={`translate(${x},${y})`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w / 2} fill={fill} />
            <rect x={-w / 2 - 0.8} y={-h / 6 - 1.5} width={w + 1.6} height={3} rx={1.5} fill="#ffffff" />
            <rect x={-w / 2 - 0.8} y={h / 6 - 1.5} width={w + 1.6} height={3} rx={1.5} fill="#fbbf24" />
            <circle cx={0} cy={0} r={1.8} fill="#ffffff" />
        </g>
    );
};

const PalmSpringsFlamingo: React.FC = () => (
    <g transform="translate(31, 44)">
        {/* Standing leg + tucked leg */}
        <path d="M-1 10 V27 M-5 27 H3" stroke="#f59e0b" strokeWidth={2.2} fill="none" strokeLinecap="round" />
        <path d="M2 10 L7 16 L0 20" stroke="#f59e0b" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {/* Pink body + curved neck */}
        <ellipse cx={1} cy={5} rx={10} ry={7.5} fill="#ec4899" />
        <path d="M-3 3 q5 -2 7 3 q-6 2 -7 -3z" fill="#fbcfe8" />
        <path d="M-7 3 C-12 -8 -3 -21 4 -18" fill="none" stroke="#ec4899" strokeWidth={4.5} strokeLinecap="round" />
        <circle cx={4.5} cy={-18} r={4.2} fill="#ec4899" />
        <path d="M8 -19 L14 -16 L9 -14 Z" fill="#1e293b" />
        <circle cx={5.5} cy={-18.8} r={1.1} fill="#ffffff" />
    </g>
);

const PalmSpringsCoiledDragon: React.FC<{ color: string; accent: string }> = ({ color, accent }) => (
    <g transform="translate(30, 42)">
        {/* Playful S-shaped resort dragon */}
        <path d="M-10 -20 C8 -26, 15 -10, -2 -2 C-16 6, -12 24, 9 20 C16 18, 15 11, 10 12"
            fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" />
        <path d="M-10 -20 C8 -26, 15 -10, -2 -2 C-16 6, -12 24, 9 20"
            fill="none" stroke={accent} strokeWidth={2} strokeDasharray="3 4" strokeLinecap="round" />
        {/* Head + horns */}
        <circle cx={-10} cy={-20} r={5.5} fill={color} />
        <path d="M-13 -25 L-16 -30 M-8 -25 L-6 -30" stroke={accent} strokeWidth={2} strokeLinecap="round" />
        <circle cx={-12} cy={-21} r={1.4} fill="#ffffff" />
    </g>
);

const PalmSpringsFlower: React.FC<{ value: number }> = ({ value }) => {
    const idx = (value - 1) % 4;
    if (idx === 0) {
        // Palm Tree
        return (
            <g transform="translate(30, 44)">
                <path d="M-2 24 Q3 6 0 -8" stroke="#d97706" strokeWidth={4.2} fill="none" strokeLinecap="round" />
                <path d="M0 -8 Q-16 -16 -20 -4 Q-10 -4 0 -8 Z" fill="#10b981" />
                <path d="M0 -8 Q16 -16 20 -4 Q10 -4 0 -8 Z" fill="#0d9488" />
                <path d="M0 -8 Q-12 -24 2 -22 Q3 -13 0 -8 Z" fill="#34d399" />
                <path d="M0 -8 Q14 -22 18 -12 Q7 -10 0 -8 Z" fill="#10b981" />
            </g>
        );
    }
    if (idx === 1) {
        // Pink Hibiscus
        return (
            <g transform="translate(30, 44)">
                {[0, 72, 144, 216, 288].map(deg => (
                    <ellipse key={deg} cx={0} cy={-11} rx={7} ry={10} fill="#ec4899" stroke="#ffffff" strokeWidth={1.2}
                        transform={`rotate(${deg})`} />
                ))}
                <circle r={4.5} fill="#fbbf24" />
            </g>
        );
    }
    if (idx === 2) {
        // Pool Umbrella
        return (
            <g transform="translate(30, 44)">
                <line x1={0} y1={-16} x2={0} y2={24} stroke="#64748b" strokeWidth={2.6} strokeLinecap="round" />
                <path d="M-20 4 A20 18 0 0 1 20 4 Z" fill="#ff7324" stroke="#ffffff" strokeWidth={1.5} />
                <path d="M-8 4 A9 18 0 0 1 8 4 Z" fill="#ffffff" />
                <path d="M-3 4 A4 18 0 0 1 3 4 Z" fill="#0d9488" />
            </g>
        );
    }
    // Resort Pool Ring / Golden Sunburst
    return (
        <g transform="translate(30, 44)">
            <circle r={16} fill="none" stroke="#ff7324" strokeWidth={7} />
            <circle r={16} fill="none" stroke="#ffffff" strokeWidth={7} strokeDasharray="9 9" />
            <circle r={7} fill="#54c4c7" />
        </g>
    );
};

const PalmSpringsJoker: React.FC = () => (
    <g transform="translate(30, 39)">
        {/* Sunburst star */}
        <polygon
            points="0,-24 6,-9 22,-13 11,0 22,13 6,9 0,24 -6,9 -22,13 -11,0 -22,-13 -6,-9"
            fill="#fbbf24" stroke="#b45309" strokeWidth={1.6} strokeLinejoin="round"
        />
        {/* Cool dark retro sunglasses */}
        <path d="M-13 -4 H-1 L-3 4 Q-8 6 -12 2 Z" fill="#0f172a" stroke="#ffffff" strokeWidth={1.6} />
        <path d="M13 -4 H1 L3 4 Q8 6 12 2 Z" fill="#0f172a" stroke="#ffffff" strokeWidth={1.6} />
        <line x1={-1} y1={-3} x2={1} y2={-3} stroke="#ffffff" strokeWidth={1.6} />
        <text x={0} y={32} textAnchor="middle" fontSize={10.5} fontWeight={900} letterSpacing={1.2} fill="#0f172a">JOKER</text>
    </g>
);

// 3. Storybook Woodblock: Koi Pond 1-Dot, Folk Blossom Dots, Carved Bamboo, Flying Crane, Dragon Masks, Fox Joker
const StorybookKoiPond: React.FC = () => (
    <g transform="translate(30, 44)">
        <circle r={20} fill="#9dd2ce" stroke="#25544e" strokeWidth={2} />
        {/* Lily pads */}
        <circle cx={-7} cy={7} r={5.5} fill="#468c5e" />
        <circle cx={9} cy={-8} r={4.5} fill="#5aa16f" />
        {/* Pink lotus */}
        <ellipse cx={-7} cy={7} rx={3.5} ry={2.2} fill="#f497a9" />
        {/* Curved orange-and-white koi fish */}
        <path d="M-4 -8 C6 -10, 12 0, 5 11 C1 15, -3 14, -2 9 C1 2, -2 -4, -4 -8 Z"
            fill="#d94e28" stroke="#2c1d14" strokeWidth={1} />
        <circle cx={-1} cy={-6} r={1.1} fill="#1c1510" />
    </g>
);

const StorybookBlossomDot: React.FC<{ x: number; y: number; r: number; color: string }> = ({ x, y, r, color }) => (
    <g transform={`translate(${x},${y})`}>
        <circle r={r} fill="var(--tile-face-flat)" stroke={color} strokeWidth={Math.max(1.8, r * 0.28)} />
        {[0, 72, 144, 216, 288].map(deg => (
            <circle key={deg} cx={0} cy={-r * 0.42} r={r * 0.26}
                fill={color} opacity={0.86} transform={`rotate(${deg})`} />
        ))}
        <circle r={r * 0.24} fill="#df9d2e" />
    </g>
);

const StorybookBamStick: React.FC<{ x: number; y: number; h: number; accent?: boolean }> = ({ x, y, h, accent }) => {
    const color = accent ? '#b83221' : '#2a6e43';
    const w = 7.4;
    return (
        <g transform={`translate(${x},${y})`}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={3} fill={color} stroke="#221d18" strokeWidth={0.9} />
            <rect x={-w / 2 - 1.2} y={-h / 6 - 1.5} width={w + 2.4} height={3} rx={1.2} fill="#fcf3dc" stroke="#221d18" strokeWidth={0.7} />
            <rect x={-w / 2 - 1.2} y={h / 6 - 1.5} width={w + 2.4} height={3} rx={1.2} fill="#fcf3dc" stroke="#221d18" strokeWidth={0.7} />
            <path d={`M0 ${-h / 2} q-6 -3 -8 -7 q6 1 8 5z`} fill={color} stroke="#221d18" strokeWidth={0.7} />
            <path d={`M0 ${-h / 2} q6 -3 8 -7 q-6 1 -8 5z`} fill={color} stroke="#221d18" strokeWidth={0.7} />
        </g>
    );
};

const StorybookFlower: React.FC<{ value: number }> = ({ value }) => {
    if (value <= 4) {
        // Woodblock Plum / Pine / Chrysanthemum / Maple folk emblems
        const idx = value - 1;
        return (
            <g>
                <rect x={9} y={13} width={42} height={58} rx={4} fill="none" stroke="#8c5f14" strokeWidth={1.1} opacity={0.45} />
                {idx === 0 || idx === 2 ? <Bloom idx={idx} /> : <Season idx={idx} />}
            </g>
        );
    }
    // Folk Moon, Wave Crest, Lantern, Snow
    const idx = (value - 5) % 4;
    if (idx === 0) {
        return (
            <g transform="translate(30, 44)">
                <circle r={15} fill="#e9b949" stroke="#221d18" strokeWidth={1.5} />
                <circle cx={6} cy={-3} r={12} fill="#fcf3dc" />
            </g>
        );
    }
    if (idx === 1) {
        return (
            <g transform="translate(30, 46)" stroke="#255780" fill="none" strokeWidth={2.5} strokeLinecap="round">
                <path d="M-16 6 Q-8 -10 2 0 Q10 8 17 -4" />
                <path d="M-14 14 Q-4 0 6 10 Q14 16 17 8" />
                <circle cx={-1} cy={-9} r={2} fill="#255780" />
            </g>
        );
    }
    if (idx === 2) {
        return (
            <g transform="translate(30, 44)">
                <line x1={0} y1={-20} x2={0} y2={22} stroke="#221d18" strokeWidth={1.8} />
                <ellipse cx={0} cy={0} rx={12} ry={15} fill="#b83221" stroke="#221d18" strokeWidth={1.4} />
                <line x1={-11} y1={-5} x2={11} y2={-5} stroke="#e9b949" strokeWidth={1.5} />
                <line x1={-11} y1={5} x2={11} y2={5} stroke="#e9b949" strokeWidth={1.5} />
            </g>
        );
    }
    return <Season idx={3} />;
};

const StorybookFlyingCrane: React.FC = () => (
    <g>
        {/* Sprig of folk bamboo at base */}
        <path d="M12 69 Q24 58 34 62 M16 64 L10 56" stroke="#2d6e43" strokeWidth={2} fill="none" strokeLinecap="round" />
        {/* Graceful crane in flight */}
        <g transform="translate(31, 38)">
            {/* Back wing */}
            <path d="M-2 -4 Q-16 -20 -21 -8 Q-12 -1 -3 2 Z" fill="#f7f1e1" stroke="#221d18" strokeWidth={1.4} />
            {/* Body + tail feathers */}
            <ellipse cx={0} cy={4} rx={8} ry={5} fill="#fcf8ed" stroke="#221d18" strokeWidth={1.4} />
            <path d="M-7 6 L-15 12 L-9 12 L-13 17 L-4 9 Z" fill="#221d18" />
            {/* Long neck & red crown */}
            <path d="M6 2 Q13 -4 14 -12" fill="none" stroke="#fcf8ed" strokeWidth={3.5} strokeLinecap="round" />
            <path d="M6 2 Q13 -4 14 -12" fill="none" stroke="#221d18" strokeWidth={1.3} strokeLinecap="round" />
            <circle cx={14} cy={-13} r={3.4} fill="#fcf8ed" stroke="#221d18" strokeWidth={1.2} />
            <circle cx={13.5} cy={-15.2} r={1.6} fill="#c43521" />
            <path d="M17 -13 L23 -12 L17 -10 Z" fill="#df912a" />
            {/* Trailing legs */}
            <path d="M-6 7 L-18 16 M-3 8 L-15 19" stroke="#221d18" strokeWidth={1.4} strokeLinecap="round" />
            {/* Foreground wing */}
            <path d="M0 1 Q-10 -20 4 -22 Q8 -10 2 3 Z" fill="#fcf8ed" stroke="#221d18" strokeWidth={1.4} />
        </g>
    </g>
);

const StorybookDragonMask: React.FC<{ main: string; trim: string }> = ({ main, trim }) => (
    <g transform="translate(30, 42)">
        {/* Flowing mane / horns */}
        <path d="M-16 -18 L-21 -26 L-9 -20 M16 -18 L21 -26 L9 -20" stroke={trim} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M-18 -8 Q-23 4 -15 14 Q-12 22 0 23 Q12 22 15 14 Q23 4 18 -8 Q15 -20 0 -21 Q-15 -20 -18 -8 Z"
            fill={main} stroke="#221d18" strokeWidth={1.8} />
        {/* Expressive eyes & brow */}
        <path d="M-12 -7 Q-7 -12 -3 -6 M12 -7 Q7 -12 3 -6" fill="none" stroke={trim} strokeWidth={2.5} strokeLinecap="round" />
        <ellipse cx={-7} cy={-3} rx={3.6} ry={2.6} fill="#fcf4df" />
        <ellipse cx={7} cy={-3} rx={3.6} ry={2.6} fill="#fcf4df" />
        <circle cx={-7} cy={-3} r={1.6} fill="#221d18" />
        <circle cx={7} cy={-3} r={1.6} fill="#221d18" />
        {/* Whiskers + grinning mouth */}
        <path d="M-10 10 Q0 16 10 10" fill="#fcf4df" stroke="#221d18" strokeWidth={1.5} />
        <path d="M-16 6 Q-24 9 -22 16 M16 6 Q24 9 22 16" fill="none" stroke={trim} strokeWidth={2} strokeLinecap="round" />
    </g>
);

const StorybookFoxJoker: React.FC = () => (
    <g>
        {/* Vertical carved JOKER lettering on top-left */}
        <text x={10} y={18} textAnchor="middle" fontSize={8.5} fontWeight={900} fill="#221d18">J</text>
        <text x={10} y={27} textAnchor="middle" fontSize={8.5} fontWeight={900} fill="#221d18">O</text>
        <text x={10} y={36} textAnchor="middle" fontSize={8.5} fontWeight={900} fill="#221d18">K</text>
        <text x={10} y={45} textAnchor="middle" fontSize={8.5} fontWeight={900} fill="#221d18">E</text>
        <text x={10} y={54} textAnchor="middle" fontSize={8.5} fontWeight={900} fill="#221d18">R</text>
        {/* Sitting orange kitsune fox */}
        <g transform="translate(34, 44)">
            {/* Fluffy curled tail with cream tip */}
            <path d="M6 18 C20 18, 22 -2, 12 -4 C9 6, 6 12, 4 17 Z" fill="#d95f26" stroke="#221d18" strokeWidth={1.4} />
            <circle cx={14} cy={-1} r={3.5} fill="#fcf4df" />
            {/* Seated body + cream chest */}
            <ellipse cx={-1} cy={10} rx={8.5} ry={11} fill="#d95f26" stroke="#221d18" strokeWidth={1.4} />
            <ellipse cx={-2} cy={11} rx={4.5} ry={7.5} fill="#fcf4df" />
            {/* Ears + head */}
            <polygon points="-9,-8 -12,-21 -3,-13" fill="#d95f26" stroke="#221d18" strokeWidth={1.4} strokeLinejoin="round" />
            <polygon points="7,-8 10,-21 1,-13" fill="#d95f26" stroke="#221d18" strokeWidth={1.4} strokeLinejoin="round" />
            <ellipse cx={-1} cy={-6} rx={9.5} ry={8} fill="#d95f26" stroke="#221d18" strokeWidth={1.4} />
            <path d="M-9 -5 Q-1 -1 7 -5 Q3 2 -1 2 Q-5 2 -9 -5 Z" fill="#fcf4df" />
            <circle cx={-4.5} cy={-7} r={1.4} fill="#221d18" />
            <circle cx={2.5} cy={-7} r={1.4} fill="#221d18" />
            <circle cx={-1} cy={-2} r={1.7} fill="#221d18" />
        </g>
    </g>
);

// Environment-specific bespoke SVG tilesets
export const TileFace: React.FC<{ tile: Tile }> = ({ tile }) => {
    const style = useTileStyle();
    let art: React.ReactNode = null;

    if (style === 'chinoiserie' || style === 'palm-springs' || style === 'storybook') {
        switch (tile.type) {
            case 'suit': {
                const suitColor = tile.suit === 'dots' ? BLUE : tile.suit === 'bams' ? GREEN : RED;
                let suitArt: React.ReactNode;
                if (tile.suit === 'dots') {
                    const { r, pts } = DOT_LAYOUTS[tile.value];
                    if (style === 'chinoiserie') {
                        suitArt = tile.value === 1
                            ? <ChinoiserieWillowOneDot />
                            : (
                                <>
                                    {pts.map((p, i) => (
                                        <ChinoiserieDot key={i} x={p.x} y={p.y} r={r}
                                            color={pts.length >= 5 ? DOT_COLORS[i % 3] : BLUE} />
                                    ))}
                                </>
                            );
                    } else if (style === 'palm-springs') {
                        suitArt = tile.value === 1
                            ? <PalmSpringsSunburstOneDot />
                            : (
                                <>
                                    {pts.map((p, i) => (
                                        <PalmSpringsDot key={i} x={p.x} y={p.y} r={r} idx={i} />
                                    ))}
                                </>
                            );
                    } else {
                        suitArt = tile.value === 1
                            ? <StorybookKoiPond />
                            : (
                                <>
                                    {pts.map((p, i) => (
                                        <StorybookBlossomDot key={i} x={p.x} y={p.y} r={r}
                                            color={pts.length >= 5 ? DOT_COLORS[i % 3] : BLUE} />
                                    ))}
                                </>
                            );
                    }
                } else if (tile.suit === 'bams') {
                    if (tile.value === 1) {
                        suitArt = style === 'chinoiserie'
                            ? <ChinoiserieSongbird />
                            : style === 'palm-springs'
                                ? <PalmSpringsFlamingo />
                                : <StorybookFlyingCrane />;
                    } else {
                        const { h, pts } = BAM_LAYOUTS[tile.value];
                        suitArt = (
                            <>
                                {pts.map((p, i) => style === 'chinoiserie' ? (
                                    <ChinoiserieBamStick key={i} x={p.x} y={p.y} h={h} accent={tile.value === 5 && i === 2} />
                                ) : style === 'palm-springs' ? (
                                    <PalmSpringsBamStick key={i} x={p.x} y={p.y} h={h} idx={i} />
                                ) : (
                                    <StorybookBamStick key={i} x={p.x} y={p.y} h={h} accent={tile.value === 5 && i === 2} />
                                ))}
                            </>
                        );
                    }
                } else {
                    if (style === 'chinoiserie') {
                        suitArt = (
                            <>
                                <rect x={8} y={10} width={44} height={60} rx={6} fill="none" stroke="#1d5794" strokeWidth={1.1} opacity={0.28} />
                                <text x={30} y={40} textAnchor="middle" fontSize={31} fontWeight={800}
                                    fontFamily='"KaiTi", "STKaiti", Georgia, serif' fill={INK}>
                                    {CRAK_NUMERALS[tile.value]}
                                </text>
                                <path d="M18 45 H42" stroke="#eab54d" strokeWidth={1.2} strokeLinecap="round" />
                                <text x={30} y={70} textAnchor="middle" fontSize={26} fontWeight={800}
                                    fontFamily='"KaiTi", "STKaiti", Georgia, serif' fill={RED}>
                                    萬
                                </text>
                            </>
                        );
                    } else if (style === 'palm-springs') {
                        suitArt = (
                            <>
                                <text x={30} y={39} textAnchor="middle" fontSize={32} fontWeight={900} fill="#0d9488">
                                    {CRAK_NUMERALS[tile.value]}
                                </text>
                                <rect x={16} y={43} width={28} height={3} rx={1.5} fill="#ff7324" />
                                <text x={30} y={70} textAnchor="middle" fontSize={25} fontWeight={900} fill="#ec4899">
                                    萬
                                </text>
                            </>
                        );
                    } else {
                        suitArt = (
                            <>
                                <rect x={8} y={11} width={44} height={58} rx={4} fill="none" stroke="#b83221" strokeWidth={1.3} opacity={0.38} />
                                <text x={30} y={40} textAnchor="middle" fontSize={33} fontWeight={900} fill="#241d17">
                                    {CRAK_NUMERALS[tile.value]}
                                </text>
                                <text x={30} y={69} textAnchor="middle" fontSize={26} fontWeight={900} fill="#b83221">
                                    萬
                                </text>
                            </>
                        );
                    }
                }
                art = (
                    <>
                        {suitArt}
                        <CornerNum value={tile.value} color={suitColor} transparentBg={style === 'chinoiserie'} />
                    </>
                );
                break;
            }
            case 'wind': {
                const windPalette: Record<string, string> = {
                    north: '#0d9488',
                    east: '#f97316',
                    west: '#2563eb',
                    south: '#db2777',
                };
                if (style === 'palm-springs') {
                    art = (
                        <>
                            <text x={32} y={60} textAnchor="middle" fontSize={40} fontWeight={900}
                                fill="#cbd5e1" opacity={0.75}>
                                {WIND_LETTERS[tile.wind]}
                            </text>
                            <text x={30} y={58} textAnchor="middle" fontSize={40} fontWeight={900}
                                fill={windPalette[tile.wind]}>
                                {WIND_LETTERS[tile.wind]}
                            </text>
                            <CornerBadge label={WIND_CHARS[tile.wind]} color={windPalette[tile.wind]} />
                        </>
                    );
                } else if (style === 'storybook') {
                    art = (
                        <>
                            <circle cx={30} cy={43} r={22} fill="none" stroke="#8c5f14" strokeWidth={1.8} opacity={0.4} />
                            <circle cx={30} cy={43} r={19} fill="none" stroke="#b83221" strokeWidth={1} opacity={0.25} />
                            <text x={30} y={54} textAnchor="middle" fontSize={34} fontWeight={900} fill="#241d17">
                                {WIND_CHARS[tile.wind]}
                            </text>
                            <CornerBadge label={WIND_LETTERS[tile.wind]} color="#b83221" />
                        </>
                    );
                } else {
                    art = (
                        <>
                            <circle cx={30} cy={42} r={22} fill="none" stroke={BLUE} strokeWidth={1.5} opacity={0.28} />
                            <circle cx={30} cy={42} r={18} fill="none" stroke={INK} strokeWidth={0.9} opacity={0.2} />
                            <text x={30} y={53} textAnchor="middle" fontSize={34} fontWeight={800}
                                fontFamily='"KaiTi", "STKaiti", Georgia, serif' fill={INK}>
                                {WIND_CHARS[tile.wind]}
                            </text>
                            <CornerBadge label={WIND_LETTERS[tile.wind]} color={BLUE} transparentBg />
                        </>
                    );
                }
                break;
            }
            case 'dragon': {
                if (style === 'palm-springs') {
                    art = tile.dragon === 'white' ? (
                        <g stroke={BLUE} fill="none">
                            <rect x={14} y={14} width={32} height={52} rx={6} strokeWidth={3.8} />
                            <rect x={20} y={20} width={20} height={40} rx={3} strokeWidth={1.8} strokeDasharray="3 3" />
                        </g>
                    ) : tile.dragon === 'red' ? (
                        <PalmSpringsCoiledDragon color="#ef4444" accent="#fbbf24" />
                    ) : (
                        <PalmSpringsCoiledDragon color="#0d9488" accent="#f97316" />
                    );
                } else if (style === 'storybook') {
                    art = tile.dragon === 'white' ? (
                        <g stroke={BLUE} fill="none">
                            <rect x={14} y={14} width={32} height={52} rx={4} strokeWidth={3.6} />
                            <path d="M14 28 h8 M38 28 h8 M14 52 h8 M38 52 h8" strokeWidth={2.4} />
                        </g>
                    ) : tile.dragon === 'red' ? (
                        <StorybookDragonMask main="#c43521" trim="#e9b949" />
                    ) : (
                        <StorybookDragonMask main="#e09a2b" trim="#236647" />
                    );
                } else {
                    // Chinoiserie painted seal dragons
                    art = tile.dragon === 'red' ? (
                        <>
                            <rect x={9} y={10} width={42} height={60} rx={6} fill="none" stroke={RED} strokeWidth={1.8} opacity={0.42} />
                            <text x={30} y={53} textAnchor="middle" fontSize={36} fontWeight={800} fill={RED}>中</text>
                        </>
                    ) : tile.dragon === 'green' ? (
                        <>
                            <text x={30} y={51} textAnchor="middle" fontSize={35} fontWeight={800} fill={GREEN}>發</text>
                            <path d="M18 62 Q30 57 42 62" stroke={GOLD} strokeWidth={1.8} fill="none" strokeLinecap="round" />
                        </>
                    ) : (
                        <g stroke={BLUE} fill="none">
                            <rect x={14} y={14} width={32} height={52} rx={4} strokeWidth={3.4} />
                            <path d="M14 31 h7 M39 31 h7 M14 49 h7 M39 49 h7" strokeWidth={2.2} opacity={0.85} />
                        </g>
                    );
                }
                break;
            }
            case 'flower': {
                art = (
                    <>
                        {style === 'chinoiserie'
                            ? <ChinoiserieFlower value={tile.value} />
                            : style === 'palm-springs'
                                ? <PalmSpringsFlower value={tile.value} />
                                : <StorybookFlower value={tile.value} />}
                        <CornerNum value={tile.value} color={style === 'palm-springs' ? '#0d9488' : GREEN} />
                    </>
                );
                break;
            }
            case 'joker': {
                art = style === 'chinoiserie'
                    ? <ChinoiserieJoker />
                    : style === 'palm-springs'
                        ? <PalmSpringsJoker />
                        : <StorybookFoxJoker />;
                break;
            }
        }

        return <StyledTileSvg>{art}</StyledTileSvg>;
    }

    switch (tile.type) {
        case 'suit': {
            // Suit accent color also tints the corner index number.
            const suitColor = tile.suit === 'dots' ? BLUE : tile.suit === 'bams' ? GREEN : RED;
            let suitArt: React.ReactNode;
            if (tile.suit === 'dots') {
                const { r, pts } = DOT_LAYOUTS[tile.value];
                suitArt = (
                    <>
                        {pts.map((p, i) => (
                            <Dot key={i} x={p.x} y={p.y} r={r}
                                color={pts.length >= 5 ? DOT_COLORS[i % 3] : BLUE} />
                        ))}
                    </>
                );
            } else if (tile.suit === 'bams') {
                if (tile.value === 1) {
                    suitArt = <OneBamBird color={GREEN} />;
                } else {
                    const { h, pts } = BAM_LAYOUTS[tile.value];
                    suitArt = (
                        <>
                            {pts.map((p, i) => (
                                <BambooStick key={i} x={p.x} y={p.y} h={h}
                                    color={tile.value === 5 && i === 2 ? RED : GREEN} />
                            ))}
                        </>
                    );
                }
            } else {
                // craks: Chinese numeral over the character 萬 (10,000)
                suitArt = (
                    <>
                        <text x={30} y={40} textAnchor="middle" fontSize={32} fontWeight={800} fill={INK}>
                            {CRAK_NUMERALS[tile.value]}
                        </text>
                        <text x={30} y={70} textAnchor="middle" fontSize={26} fontWeight={700} fill={RED}>
                            萬
                        </text>
                    </>
                );
            }
            art = (
                <>
                    {suitArt}
                    <CornerNum value={tile.value} color={suitColor} />
                </>
            );
            break;
        }
        case 'wind': {
            art = (
                <>
                    {/* compass rose + directional arrow — a wind silhouette, never a crak */}
                    <CompassRose rotation={WIND_ROTATION[tile.wind]} />
                    {/* hero CJK glyph centered in the rose */}
                    <text x={30} y={46} textAnchor="middle" fontSize={24} fontWeight={800} fill={INK}>
                        {WIND_CHARS[tile.wind]}
                    </text>
                    {/* bold Latin direction letter below */}
                    <text x={30} y={74} textAnchor="middle" fontSize={15} fontWeight={800} fill={RED}
                        letterSpacing={1}>
                        {WIND_LETTERS[tile.wind]}
                    </text>
                </>
            );
            break;
        }
        case 'dragon':
            if (tile.dragon === 'red') {
                art = (
                    <>
                        <circle cx={30} cy={42} r={24} fill="none" stroke={RED} strokeWidth={2.4} opacity={0.5} />
                        <text x={30} y={54} textAnchor="middle" fontSize={36} fontWeight={700} fill={RED}>中</text>
                    </>
                );
            } else if (tile.dragon === 'green') {
                art = (
                    <>
                        <circle cx={30} cy={42} r={24} fill="none" stroke={GREEN} strokeWidth={2.4} opacity={0.5} />
                        <text x={30} y={54} textAnchor="middle" fontSize={34} fontWeight={700} fill={GREEN}>發</text>
                    </>
                );
            } else {
                // white dragon "soap" — the classic empty blue frame
                art = (
                    <g stroke={BLUE} fill="none">
                        <rect x={15} y={15} width={30} height={50} rx={3} strokeWidth={3.4} />
                        <path d="M15 31 h7 M38 31 h7 M15 48 h7 M38 48 h7" strokeWidth={2.4} opacity={0.85} />
                    </g>
                );
            }
            break;
        case 'flower': {
            // 1–4 Flowers (blooms with a stem); 5–8 Seasons (standalone motifs).
            const isBloom = tile.value <= 4;
            art = isBloom ? (
                <>
                    <Bloom idx={tile.value - 1} />
                    {/* stem + leaves anchor it as a flower tile */}
                    <path d="M30 54 q-1.5 10 1 18" stroke={GREEN} strokeWidth={2.6} fill="none" strokeLinecap="round" />
                    <path d="M30 62 q-7 -1 -9.5 -6.5 q7 -1 9.5 6.5z" fill={GREEN} opacity={0.9} />
                    <path d="M30.5 66 q6.5 -0.5 8.5 -5.5 q-6.5 -1 -8.5 5.5z" fill={GREEN} opacity={0.9} />
                    <CornerNum value={tile.value} color={GREEN} />
                </>
            ) : (
                <>
                    <Season idx={tile.value - 5} />
                    <CornerNum value={tile.value} color={GREEN} />
                </>
            );
            break;
        }
        case 'joker':
            art = (
                <g>
                    {/* jester diamond burst */}
                    <g transform="translate(30,26)">
                        <path d="M0 -10 L7 0 L0 10 L-7 0 Z" fill={RED} transform="translate(-9,2) rotate(-15)" />
                        <path d="M0 -12 L8 0 L0 12 L-8 0 Z" fill={GOLD} />
                        <path d="M0 -10 L7 0 L0 10 L-7 0 Z" fill={GREEN} transform="translate(9,2) rotate(15)" />
                    </g>
                    {/* bold single-line wordmark survives downscaling better than stacked JO/KER */}
                    <text x={30} y={56} textAnchor="middle" fontSize={13} fontWeight={800}
                        fill={GOLD} letterSpacing={0.5}>JOKER</text>
                    <path d="M12 64 h36" stroke={GOLD} strokeWidth={1.8} opacity={0.7} strokeLinecap="round" />
                    <text x={30} y={75} textAnchor="middle" fontSize={9} fontWeight={700}
                        fill={INK} opacity={0.4} letterSpacing={1}>WILD</text>
                </g>
            );
            break;
    }

    return <StyledTileSvg>{art}</StyledTileSvg>;
};

// Wraps the tile art in the active set's style envelope (filter + group attrs).
// Split out so it can call hooks (useTileStyle / useId) cleanly.
const StyledTileSvg: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const style = useTileStyle();
    const rawId = useId();
    const filterId = `tf${rawId.replace(/[^a-zA-Z0-9]/g, '')}`;
    const env = styleEnvelope(style, filterId);
    return (
        <svg className="tile-svg" viewBox="0 0 60 80" role="presentation" focusable="false">
            <defs>{env.filter(filterId)}</defs>
            <g {...env.groupProps}>{children}</g>
        </svg>
    );
};
