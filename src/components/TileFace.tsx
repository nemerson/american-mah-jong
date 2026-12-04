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

const Dot: React.FC<{ x: number; y: number; r: number; color: string; artStyle: TileArtStyle; isOneDot?: boolean }> = ({
    x,
    y,
    r,
    color,
    artStyle,
    isOneDot = false,
}) => {
    switch (artStyle) {
        case 'retro': // Bakelite: Art Deco sunburst disc + diamond core
            return (
                <g transform={`translate(${x},${y})`}>
                    <circle r={r} fill={color} />
                    {Array.from({ length: isOneDot ? 12 : 8 }).map((_, i) => (
                        <line key={i} x1={0} y1={-r * 0.4} x2={0} y2={-r * 0.88}
                            stroke={GOLD} strokeWidth={Math.max(0.9, r * 0.12)}
                            transform={`rotate(${(360 / (isOneDot ? 12 : 8)) * i})`} />
                    ))}
                    <circle r={r * 0.65} fill="none" stroke={GOLD} strokeWidth={Math.max(0.9, r * 0.1)} />
                    <path d={`M0 ${-r * 0.34} L${r * 0.34} 0 L0 ${r * 0.34} L${-r * 0.34} 0 Z`} fill={GOLD} />
                </g>
            );
        case 'engraved': // Jade: Pierced bi-disc with bosses & center aperture
            return (
                <g transform={`translate(${x},${y})`}>
                    <circle r={r} fill={color} />
                    <circle r={r * 0.72} fill="none" stroke="var(--tile-face-flat)" strokeWidth={Math.max(0.8, r * 0.1)} opacity={0.75} />
                    {Array.from({ length: 6 }).map((_, i) => {
                        const a = (i * Math.PI) / 3;
                        return <circle key={i} cx={Math.cos(a) * r * 0.56} cy={Math.sin(a) * r * 0.56} r={Math.max(0.8, r * 0.1)} fill={GOLD} />;
                    })}
                    <circle r={r * 0.32} fill="var(--tile-face-flat)" stroke={color} strokeWidth={0.7} />
                </g>
            );
        case 'inlay': // Onyx & Gold: Celestial gold filigree starburst + cabochon
            return (
                <g transform={`translate(${x},${y})`}>
                    <circle r={r * 0.94} fill="none" stroke={GOLD} strokeWidth={Math.max(1.1, r * 0.14)} />
                    {Array.from({ length: isOneDot ? 8 : 6 }).map((_, i) => (
                        <line key={i} x1={0} y1={-r * 0.88} x2={0} y2={r * 0.88}
                            stroke={GOLD} strokeWidth={Math.max(0.8, r * 0.1)}
                            transform={`rotate(${(180 / (isOneDot ? 8 : 6)) * i})`} />
                    ))}
                    <circle r={r * 0.54} fill={color} stroke={GOLD} strokeWidth={0.8} />
                    <circle r={r * 0.2} fill={GOLD} />
                </g>
            );
        case 'linework': // Rose Quartz: Fine-line botanical rosette
            return (
                <g transform={`translate(${x},${y})`} fill="none">
                    <circle r={r * 0.94} stroke={color} strokeWidth={Math.max(0.9, r * 0.12)} />
                    {Array.from({ length: 6 }).map((_, i) => (
                        <ellipse key={i} cx={0} cy={-r * 0.48} rx={r * 0.22} ry={r * 0.34}
                            stroke={color} strokeWidth={Math.max(0.75, r * 0.1)}
                            transform={`rotate(${60 * i})`} />
                    ))}
                    <circle r={r * 0.22} fill={GOLD} />
                </g>
            );
        case 'neon': // Neon Arcade: Synthwave glowing radar ring + reticle
            return (
                <g transform={`translate(${x},${y})`} fill="none">
                    <circle r={r * 0.92} stroke={color} strokeWidth={Math.max(1.2, r * 0.16)} />
                    <circle r={r * 0.62} stroke={color} strokeWidth={Math.max(0.8, r * 0.1)} strokeDasharray={`${r * 0.35} ${r * 0.22}`} />
                    <circle r={r * 0.28} stroke={GOLD} strokeWidth={Math.max(1, r * 0.14)} />
                </g>
            );
        case 'watercolor': // Watercolor Garden: Layered soft wash blossom
            return (
                <g transform={`translate(${x},${y})`}>
                    <circle cx={r * 0.08} cy={r * 0.08} r={r} fill={color} opacity={0.28} />
                    {Array.from({ length: 5 }).map((_, i) => {
                        const a = (i * Math.PI * 2) / 5;
                        return <circle key={i} cx={Math.cos(a) * r * 0.34} cy={Math.sin(a) * r * 0.34} r={r * 0.58} fill={color} opacity={0.72} />;
                    })}
                    <circle r={r * 0.42} fill="var(--tile-face-flat)" opacity={0.78} />
                    <circle r={r * 0.22} fill={GOLD} />
                </g>
            );
        default: // Classic Ivory: Carved tournament coin-wheel with scalloped petal ring
            return (
                <g transform={`translate(${x},${y})`}>
                    <circle r={r} fill={color} />
                    <circle r={r * 0.68} fill="none" stroke="var(--tile-face-flat)" strokeWidth={Math.max(0.9, r * 0.13)} />
                    {Array.from({ length: isOneDot ? 8 : 6 }).map((_, i) => {
                        const a = (i * Math.PI * 2) / (isOneDot ? 8 : 6);
                        return <circle key={i} cx={Math.cos(a) * r * 0.48} cy={Math.sin(a) * r * 0.48} r={Math.max(0.8, r * 0.12)} fill="var(--tile-face-flat)" />;
                    })}
                    <circle r={r * 0.26} fill={GOLD} />
                </g>
            );
    }
};

// A single bamboo cane tailored to each boutique artStyle so every set has a
// distinct silhouette while staying unmistakably a bamboo stick.
const BambooStick: React.FC<{ x: number; y: number; h: number; color: string; artStyle: TileArtStyle }> = ({
    x,
    y,
    h,
    color,
    artStyle,
}) => {
    const w = artStyle === 'linework' ? 5.6 : 7.5;
    switch (artStyle) {
        case 'retro': // Bakelite: Fluted Art Deco stepped column + diamond brass collar
            return (
                <g transform={`translate(${x},${y})`}>
                    <polygon
                        points={`${-w * 0.62},${-h / 2} ${w * 0.62},${-h / 2} ${w * 0.46},${-h * 0.34} ${w * 0.46},${h * 0.34} ${w * 0.62},${h / 2} ${-w * 0.62},${h / 2} ${-w * 0.46},${h * 0.34} ${-w * 0.46},${-h * 0.34}`}
                        fill={color}
                    />
                    <line x1={-1.2} y1={-h * 0.34} x2={-1.2} y2={h * 0.34} stroke={GOLD} strokeWidth={0.9} />
                    <line x1={1.2} y1={-h * 0.34} x2={1.2} y2={h * 0.34} stroke={GOLD} strokeWidth={0.9} />
                    <polygon points={`0,-3 ${w * 0.72},0 0,3 ${-w * 0.72},0`} fill={GOLD} />
                </g>
            );
        case 'engraved': // Jade: Carved stone rod with beveled sheen + oval ruyi collars
            return (
                <g transform={`translate(${x},${y})`}>
                    <rect x={-w / 2 - 0.8} y={-h / 2 - 0.8} width={w} height={h} rx={w / 2.2} fill="var(--tile-face-flat)" opacity={0.6} />
                    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w / 2.2} fill={color} />
                    {[-h * 0.36, 0, h * 0.36].map((ny, i) => (
                        <ellipse key={i} cx={0} cy={ny} rx={w * 0.72} ry={1.8} fill="var(--tile-face-flat)" stroke={color} strokeWidth={1.1} />
                    ))}
                </g>
            );
        case 'inlay': // Onyx & Gold: Gold-rimmed stalk with faceted diamond nodes
            return (
                <g transform={`translate(${x},${y})`}>
                    <rect x={-w * 0.45} y={-h / 2} width={w * 0.9} height={h} rx={w * 0.45} fill={color} stroke={GOLD} strokeWidth={1.1} />
                    {[-h * 0.36, 0, h * 0.36].map((ny, i) => (
                        <polygon key={i} points={`0,${ny - 2.4} ${w * 0.68},${ny} 0,${ny + 2.4} ${-w * 0.68},${ny}`} fill={GOLD} />
                    ))}
                </g>
            );
        case 'linework': // Rose Quartz: Copperplate open reed with leaves & rosebud center
            return (
                <g transform={`translate(${x},${y})`} fill="none">
                    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w / 2} stroke={color} strokeWidth={1.3} />
                    <line x1={0} y1={-h * 0.42} x2={0} y2={h * 0.42} stroke={GOLD} strokeWidth={0.8} />
                    <path d={`M${-w / 2} ${-h * 0.16} q-4 -3 -2 -6`} stroke={color} strokeWidth={1.1} />
                    <path d={`M${w / 2} ${h * 0.16} q4 -3 2 -6`} stroke={color} strokeWidth={1.1} />
                    <circle cx={0} cy={0} r={2.3} fill={RED} stroke={GOLD} strokeWidth={0.7} />
                </g>
            );
        case 'neon': // Neon Arcade: Glowing plasma rod + circuit collars
            return (
                <g transform={`translate(${x},${y})`} fill="none">
                    <rect x={-w * 0.44} y={-h / 2} width={w * 0.88} height={h} rx={w * 0.44} stroke={color} strokeWidth={1.5} />
                    <line x1={0} y1={-h * 0.36} x2={0} y2={h * 0.36} stroke={GOLD} strokeWidth={1} />
                    <line x1={-w * 0.72} y1={-h * 0.25} x2={w * 0.72} y2={-h * 0.25} stroke={GOLD} strokeWidth={1.2} />
                    <line x1={-w * 0.72} y1={h * 0.25} x2={w * 0.72} y2={h * 0.25} stroke={GOLD} strokeWidth={1.2} />
                </g>
            );
        case 'watercolor': // Watercolor Garden: Two-segment brush bamboo with ink joint + wash leaf
            return (
                <g transform={`translate(${x},${y})`}>
                    <rect x={-w * 0.56} y={-h / 2} width={w * 1.12} height={h} rx={w * 0.56} fill={color} opacity={0.25} />
                    <rect x={-w * 0.44} y={-h / 2} width={w * 0.88} height={h / 2 - 1.2} rx={w * 0.38} fill={color} opacity={0.86} />
                    <rect x={-w * 0.44} y={1.2} width={w * 0.88} height={h / 2 - 1.2} rx={w * 0.38} fill={color} opacity={0.86} />
                    <path d={`M${-w * 0.65} -0.5 Q0 2 ${w * 0.65} -0.5`} stroke={INK} strokeWidth={1.2} fill="none" strokeLinecap="round" />
                    <ellipse cx={w * 0.65} cy={-h * 0.14} rx={3.6} ry={1.4} fill={color} opacity={0.75} transform={`rotate(-30 ${w * 0.65} ${-h * 0.14})`} />
                </g>
            );
        default: // Classic Ivory: Heirloom hourglass bamboo with crisp collar rings & crown leaves
            return (
                <g transform={`translate(${x},${y})`}>
                    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w / 2.4} fill={color} />
                    <rect x={-w / 2 - 1.4} y={-h / 6 - 1.6} width={w + 2.8} height={3.2} rx={1.6} fill="var(--tile-face-flat)" stroke={color} strokeWidth={1.2} />
                    <rect x={-w / 2 - 1.4} y={h / 6 - 1.6} width={w + 2.8} height={3.2} rx={1.6} fill="var(--tile-face-flat)" stroke={color} strokeWidth={1.2} />
                    <path d={`M0 ${-h / 2} q-7 -3 -9 -9 q7 1 9 6z`} fill={color} opacity={0.9} />
                    <path d={`M0 ${-h / 2} q7 -3 9 -9 q-7 1 -9 6z`} fill={color} opacity={0.9} />
                    <line x1={0} y1={-h / 2 + 4} x2={0} y2={h / 2 - 4} stroke="var(--tile-face-flat)" strokeWidth={1.3} opacity={0.45} strokeLinecap="round" />
                </g>
            );
    }
};

// The 1-Bam signature bird tailored to each boutique artStyle.
const OneBamBird: React.FC<{ color: string; artStyle: TileArtStyle }> = ({ color, artStyle }) => {
    switch (artStyle) {
        case 'retro': // Bakelite Art Deco geometric sunbird
            return (
                <g transform="translate(30,44)">
                    <polygon points="0,4 -16,24 16,24" fill={RED} opacity={0.85} />
                    <rect x={-18} y={19} width={36} height={3} fill={INK} />
                    <polygon points="-9,14 -13,-2 -2,-14 10,-6 8,14" fill={color} />
                    <rect x={-10} y={-4} width={12} height={2.5} fill={GOLD} />
                    <rect x={-8} y={1} width={10} height={2.5} fill={GOLD} />
                    <circle cx={5} cy={-15} r={6.5} fill={BLUE} />
                    <polygon points="10,-17 20,-15 10,-12" fill={GOLD} />
                    <polygon points="1,-21 5,-28 9,-21" fill={RED} />
                </g>
            );
        case 'engraved': // Jade carved relief phoenix
            return (
                <g transform="translate(30,44)">
                    <path d="M-20 20 Q0 12 20 18" stroke={color} strokeWidth={2.4} fill="none" strokeLinecap="round" />
                    <path d="M-5 8 C-22 14 -24 -6 -10 -20" stroke={GOLD} strokeWidth={3} fill="none" strokeLinecap="round" />
                    <ellipse cx={1} cy={2} rx={10} ry={13} fill={color} stroke="var(--tile-face-flat)" strokeWidth={1.2} />
                    <circle cx={6} cy={-15} r={6.5} fill={BLUE} />
                    <path d="M12 -16 l9 2 l-9 2z" fill={GOLD} />
                    <circle cx={8} cy={-16} r={1.4} fill="var(--tile-face-flat)" />
                </g>
            );
        case 'inlay': // Onyx & Gold imperial spread-wing firebird
            return (
                <g transform="translate(30,44)">
                    <path d="M-2 -2 Q-22 -20 -24 -2 Q-18 8 -4 8 Z" fill={RED} stroke={GOLD} strokeWidth={1.2} />
                    <path d="M2 -2 Q22 -20 24 -2 Q18 8 4 8 Z" fill={RED} stroke={GOLD} strokeWidth={1.2} />
                    <polygon points="0,8 8,24 0,20 -8,24" fill={color} stroke={GOLD} strokeWidth={1.1} />
                    <ellipse cx={0} cy={2} rx={7} ry={11} fill={BLUE} stroke={GOLD} strokeWidth={1.2} />
                    <circle cx={0} cy={-14} r={5.5} fill={GOLD} />
                    <polygon points="-5,-19 -7,-25 0,-21 7,-25 5,-19" fill={GOLD} />
                </g>
            );
        case 'linework': // Rose Quartz fine-line botanical hummingbird
            return (
                <g transform="translate(30,44)" fill="none" strokeLinecap="round">
                    <path d="M-20 20 Q0 10 19 -8" stroke={color} strokeWidth={1.4} />
                    <circle cx={19} cy={-10} r={4} stroke={RED} strokeWidth={1.3} />
                    <ellipse cx={-3} cy={1} rx={6.5} ry={11} transform="rotate(24 -3 1)" stroke={RED} strokeWidth={1.4} />
                    <path d="M-5 -4 Q-24 -22 -21 -4 Q-14 2 -4 2" stroke={GOLD} strokeWidth={1.3} />
                    <circle cx={3} cy={-10} r={4.5} stroke={color} strokeWidth={1.4} />
                    <line x1={7} y1={-10} x2={16} y2={-10} stroke={color} strokeWidth={1.4} />
                </g>
            );
        case 'neon': // Neon Arcade cyber-phoenix
            return (
                <g transform="translate(30,44)" fill="none" strokeLinejoin="round">
                    <path d="M-20 19 L-7 13 L7 13 L20 19" stroke={color} strokeWidth={1.6} />
                    <polygon points="-2,3 -22,-13 -16,1 -20,8 -4,9" stroke={BLUE} strokeWidth={1.5} />
                    <polygon points="-4,11 -2,-9 5,-17 16,-14 8,-9 9,7" stroke={RED} strokeWidth={1.5} />
                    <line x1={4} y1={-14} x2={9} y2={-14} stroke={GOLD} strokeWidth={1.4} />
                </g>
            );
        case 'watercolor': // Watercolor Garden bluebird on blossom twig
            return (
                <g transform="translate(30,44)">
                    <path d="M-21 19 Q0 12 21 16" stroke={INK} strokeWidth={2} fill="none" opacity={0.7} strokeLinecap="round" />
                    <ellipse cx={-2} cy={3} rx={12} ry={10} fill={BLUE} opacity={0.82} />
                    <ellipse cx={3} cy={6} rx={7.5} ry={6} fill={RED} opacity={0.72} />
                    <ellipse cx={-14} cy={9} rx={7} ry={3.5} transform="rotate(-25 -14 9)" fill={color} opacity={0.82} />
                    <circle cx={7} cy={-9} r={6.5} fill={BLUE} opacity={0.88} />
                    <polygon points="12,-10 20,-8 12,-6" fill={GOLD} />
                    <circle cx={9} cy={-10} r={1.2} fill={INK} />
                </g>
            );
        default: // Classic Ivory: Traditional perched peacock with fanned tail
            return (
                <g transform="translate(30,44)">
                    <path d="M-20 20 Q0 16 20 20" stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" />
                    {[-28, 0, 28].map((deg, i) => (
                        <g key={i} transform={`rotate(${deg})`}>
                            <ellipse cx={0} cy={-14} rx={4} ry={13} fill={color} />
                            <circle cx={0} cy={-21} r={2.5} fill={GOLD} />
                        </g>
                    ))}
                    <ellipse cx={1} cy={6} rx={9} ry={11} fill={BLUE} />
                    <ellipse cx={-1} cy={7} rx={5} ry={7} fill={RED} />
                    <circle cx={5} cy={-14} r={5.5} fill={BLUE} />
                    <path d="M10 -15 l8 2 l-8 2z" fill={GOLD} />
                    <circle cx={7} cy={-15} r={1.3} fill="var(--tile-face-flat)" />
                </g>
            );
    }
};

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
                    const dirDeg =
                        tile.wind === 'north' ? -90 : tile.wind === 'east' ? 0 : tile.wind === 'south' ? 90 : 180;
                    art = (
                        <>
                            <g transform={`translate(30 43) rotate(${dirDeg})`}>
                                <polygon points="15,-6 27,0 15,6 19,0" fill="#f6b128" />
                                <circle cx={-21} cy={0} r={2.5} fill="#007d85" />
                            </g>
                            <text x={32} y={55} textAnchor="middle" fontSize={36} fontWeight={900}
                                fill="#f6b128" opacity={0.8}>
                                {WIND_LETTERS[tile.wind]}
                            </text>
                            <text x={30} y={53} textAnchor="middle" fontSize={36} fontWeight={900}
                                fill={windPalette[tile.wind]}>
                                {WIND_LETTERS[tile.wind]}
                            </text>
                        </>
                    );
                } else if (style === 'storybook') {
                    const dirDeg =
                        tile.wind === 'north' ? -90 : tile.wind === 'east' ? 0 : tile.wind === 'south' ? 90 : 180;
                    const windColor = tile.wind === 'east' ? '#b83221' : '#173256';
                    art = (
                        <>
                            <g transform={`translate(30 43) rotate(${dirDeg})`}>
                                <circle cx={0} cy={0} r={20} fill="none" stroke="#241d17" strokeWidth={1.6} opacity={0.5} />
                                <polygon points="15,-5 27,0 15,5 18,0" fill={windColor} stroke="#241d17" strokeWidth={0.8} />
                                <polygon points="-17,0 -23,-3.5 -21,0 -23,3.5" fill="#b27a18" />
                            </g>
                            <circle cx={30} cy={43} r={15} fill="#fcf4de" stroke="#241d17" strokeWidth={1.4} />
                            <text x={30} y={52} textAnchor="middle" fontSize={26} fontWeight={900}
                                fontFamily='Georgia, "Palatino Linotype", serif' fill={windColor}>
                                {WIND_LETTERS[tile.wind]}
                            </text>
                        </>
                    );
                } else {
                    const dirDeg =
                        tile.wind === 'north' ? -90 : tile.wind === 'east' ? 0 : tile.wind === 'south' ? 90 : 180;
                    const windColor = tile.wind === 'east' ? RED : BLUE;
                    art = (
                        <>
                            <g transform={`translate(30 43) rotate(${dirDeg})`}>
                                <circle cx={0} cy={0} r={20} fill="none" stroke={BLUE} strokeWidth={1.3} opacity={0.35} />
                                <polygon points="15,-5 27,0 18,0" fill={windColor} />
                                <polygon points="15,5 27,0 18,0" fill={GOLD} />
                                <polygon points="-17,0 -23,-3.5 -21,0 -23,3.5" fill={windColor} opacity={0.6} />
                            </g>
                            <circle cx={30} cy={43} r={15.5} fill="#fdf9f0" stroke={windColor} strokeWidth={1.6} />
                            <circle cx={30} cy={43} r={13.5} fill="none" stroke={GOLD} strokeWidth={0.8} opacity={0.8} />
                            <text
                                x={30}
                                y={52}
                                textAnchor="middle"
                                fontSize={26}
                                fontWeight={900}
                                fontFamily='Georgia, "Times New Roman", serif'
                                fill={windColor}
                            >
                                {WIND_LETTERS[tile.wind]}
                            </text>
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
                    // Chinoiserie painted coiled porcelain dragons + open American Soap
                    art = tile.dragon === 'red' ? (
                        <PalmSpringsCoiledDragon color={RED} accent={GOLD} />
                    ) : tile.dragon === 'green' ? (
                        <PalmSpringsCoiledDragon color={GREEN} accent={GOLD} />
                    ) : (
                        <g stroke={BLUE} fill="none">
                            <rect x={14} y={14} width={32} height={52} rx={4} strokeWidth={3.4} />
                            <rect x={18.5} y={18.5} width={23} height={43} rx={2.5} stroke={GOLD} strokeWidth={1} opacity={0.8} />
                            <path d="M14 31 h5 M41 31 h5 M14 49 h5 M41 49 h5" strokeWidth={2.2} opacity={0.85} />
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
                                color={pts.length >= 5 ? DOT_COLORS[i % 3] : BLUE}
                                artStyle={style}
                                isOneDot={tile.value === 1} />
                        ))}
                    </>
                );
            } else if (tile.suit === 'bams') {
                if (tile.value === 1) {
                    suitArt = <OneBamBird color={GREEN} artStyle={style} />;
                } else {
                    const { h, pts } = BAM_LAYOUTS[tile.value];
                    suitArt = (
                        <>
                            {pts.map((p, i) => (
                                <BambooStick key={i} x={p.x} y={p.y} h={h}
                                    color={tile.value === 5 && i === 2 ? RED : GREEN}
                                    artStyle={style} />
                            ))}
                        </>
                    );
                }
            } else {
                // craks: Chinese numeral over 萬 with per-set divider & typographic flair
                const crakDivider =
                    style === 'retro' ? (
                        <g>
                            <path d="M14 17 V12 H46 V17 M14 73 V77 H46 V73" fill="none" stroke={INK} strokeWidth={1.3} opacity={0.75} />
                            <polygon points="15,45 30,42 45,45 30,48" fill={GOLD} stroke={INK} strokeWidth={0.7} />
                        </g>
                    ) : style === 'engraved' ? (
                        <path d="M14 45 Q22 41 30 45 Q38 49 46 45" fill="none" stroke={GOLD} strokeWidth={1.6} strokeLinecap="round" />
                    ) : style === 'inlay' ? (
                        <g>
                            <line x1={14} y1={45} x2={46} y2={45} stroke={GOLD} strokeWidth={1.1} />
                            <polygon points="30,42 33.5,45 30,48 26.5,45" fill={GOLD} />
                        </g>
                    ) : style === 'linework' ? (
                        <g>
                            <path d="M14 45 Q21 42 27 45 M33 45 Q39 48 46 45" fill="none" stroke={GOLD} strokeWidth={1.1} />
                            <circle cx={30} cy={45} r={2} fill={RED} />
                        </g>
                    ) : style === 'neon' ? (
                        <g stroke={GOLD} strokeWidth={1.2} fill="none">
                            <path d="M14 45 H25 L28 42.5 L32 47.5 L35 45 H46" />
                            <circle cx={14} cy={45} r={1.4} fill={GOLD} />
                            <circle cx={46} cy={45} r={1.4} fill={GOLD} />
                        </g>
                    ) : style === 'watercolor' ? (
                        <path d="M16 45.5 Q30 43 44 45" fill="none" stroke={GOLD} strokeWidth={2.4} opacity={0.7} strokeLinecap="round" />
                    ) : (
                        <g>
                            <line x1={15} y1={45} x2={25} y2={45} stroke={GOLD} strokeWidth={1.2} />
                            <line x1={35} y1={45} x2={45} y2={45} stroke={GOLD} strokeWidth={1.2} />
                            <rect x={28} y={43} width={4} height={4} rx={0.8} fill={RED} />
                        </g>
                    );
                suitArt = (
                    <>
                        <text x={30} y={38} textAnchor="middle" fontSize={30} fontWeight={800}
                            fill={style === 'neon' ? 'none' : INK}
                            stroke={style === 'neon' ? BLUE : style === 'inlay' ? GOLD : 'none'}
                            strokeWidth={style === 'neon' ? 1.4 : style === 'inlay' ? 0.5 : 0}>
                            {CRAK_NUMERALS[tile.value]}
                        </text>
                        {crakDivider}
                        <text x={30} y={71} textAnchor="middle" fontSize={26} fontWeight={700}
                            fill={style === 'neon' ? 'none' : RED}
                            stroke={style === 'neon' ? RED : style === 'inlay' ? GOLD : 'none'}
                            strokeWidth={style === 'neon' ? 1.4 : style === 'inlay' ? 0.45 : 0}>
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
            const windColor = tile.wind === 'east' ? RED : INK;
            art = (
                <>
                    {/* compass rose + directional arrow — a wind silhouette, never a crak */}
                    <CompassRose rotation={WIND_ROTATION[tile.wind]} />
                    <circle cx={30} cy={40} r={14} fill="#fdf9f0" stroke={windColor} strokeWidth={1.5} />
                    <text
                        x={30}
                        y={48}
                        textAnchor="middle"
                        fontSize={24}
                        fontWeight={900}
                        fontFamily='Georgia, "Times New Roman", serif'
                        fill={windColor}
                    >
                        {WIND_LETTERS[tile.wind]}
                    </text>
                </>
            );
            break;
        }
        case 'dragon':
            if (tile.dragon === 'red') {
                art = <PalmSpringsCoiledDragon color={RED} accent={GOLD} />;
            } else if (tile.dragon === 'green') {
                art = <PalmSpringsCoiledDragon color={GREEN} accent={GOLD} />;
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
