import { useEffect, useState } from 'react';

// Environments, mats, and tile sets are styled across CSS ([data-env],
// [data-mat], [data-tiles]) and context-driven SVG illustrators.

export type EnvironmentId = 'chinoiserie' | 'palm-springs' | 'storybook';
export type UiSkinId = 'chinoiserie' | 'palm-springs' | 'storybook' | 'classic';

export interface EnvironmentOption {
    id: EnvironmentId;
    name: string;
    subtitle: string;
    description: string;
    mat: string;
    tiles: string;
    uiSkin: UiSkinId;
}

export interface UiSkinOption {
    id: UiSkinId;
    name: string;
    subtitle: string;
    description: string;
    rackBg: string;
    rackAccent: string;
    btnColor: string;
}

export const UI_SKINS: UiSkinOption[] = [
    {
        id: 'chinoiserie',
        name: 'Coral Acrylic & Brass',
        subtitle: 'Boutique Porcelain UI',
        description: 'Translucent coral rack with brass pusher rod, marigold Hold ring & medallion',
        rackBg: 'linear-gradient(180deg, #ffadb6, #dc4c60)',
        rackAccent: '#e8b648',
        btnColor: '#fbf7ed',
    },
    {
        id: 'palm-springs',
        name: 'Mint Lucite & Arcade',
        subtitle: 'Resort Pop UI',
        description: 'Crystal-mint Lucite rack, retro sunglasses portraits, dealer coin & 3D keycaps',
        rackBg: 'linear-gradient(180deg, #b8f6f2, #4ec6c0)',
        rackAccent: '#ffffff',
        btnColor: '#22c55e',
    },
    {
        id: 'storybook',
        name: 'Honey Oak & Brass',
        subtitle: 'Storybook Folk UI',
        description: 'Carved oak rack with riveted brass corners, animal portraits & parchment scroll',
        rackBg: 'linear-gradient(180deg, #d89652, #7d4716)',
        rackAccent: '#ecc672',
        btnColor: '#d84b2c',
    },
    {
        id: 'classic',
        name: 'Carved Mahogany',
        subtitle: 'Traditional Card Room',
        description: 'Dark carved mahogany rack & classic brass parlor controls',
        rackBg: 'linear-gradient(180deg, #744c26, #3d220e)',
        rackAccent: '#d4af37',
        btnColor: '#2a3430',
    },
];

export interface MatOption {
    id: string;
    name: string;
    description: string;
    // swatch colors for the picker preview
    feltCenter: string;
    feltEdge: string;
    rail: string;
}

// How TileFace renders the artwork for a set. Colors still come from CSS
// ([data-tiles] in Tile.css); artStyle controls both bespoke artwork renderers
// (for the 3 full environments) and SVG filter treatments for legacy sets.
export type TileArtStyle =
    | 'chinoiserie'  // Painted porcelain floral dots, songbird 1-bam, crowned Joker
    | 'palm-springs' // Resort pop citrus dots, flamingo 1-bam, sunglasses Joker
    | 'storybook'    // Woodblock koi dots, flying crane 1-bam, kitsune fox Joker
    | 'classic'      // crisp tournament ink (Ivory)
    | 'engraved'     // carved-stone bevel + inner highlight (Jade)
    | 'retro'        // rounded, bold, art-deco flair (Bakelite)
    | 'inlay'        // thin gold-leaf outlines (Onyx)
    | 'linework'     // delicate thin strokes (Rose)
    | 'neon'         // glowing outline, no fill (Neon Arcade)
    | 'watercolor';  // soft painted washes (Watercolor Garden)

export interface TileSetOption {
    id: string;
    name: string;
    description: string;
    artStyle: TileArtStyle;
    // preview colors for the picker
    face: string;
    ink: string;
    accent: string;
}

export const ENVIRONMENTS: EnvironmentOption[] = [
    {
        id: 'chinoiserie',
        name: 'Chinoiserie Garden Party',
        subtitle: 'Boutique Painted Porcelain',
        description: 'Stitched cream linen with peony corners, turquoise porcelain tiles & coral acrylic rack',
        mat: 'chinoiserie',
        tiles: 'chinoiserie',
        uiSkin: 'chinoiserie',
    },
    {
        id: 'palm-springs',
        name: 'Palm Springs Resort Pop',
        subtitle: 'Mid-Century Candy Acrylic',
        description: 'Aqua & terracotta geometric mat, citrus/flamingo tiles, crystal-mint Lucite & dealer coin',
        mat: 'palm-springs',
        tiles: 'palm-springs',
        uiSkin: 'palm-springs',
    },
    {
        id: 'storybook',
        name: 'Storybook Woodblock',
        subtitle: 'Hand-Crafted Folk Art',
        description: 'Embroidered indigo linen, crane/koi/fox tiles, honey-oak rack & animal portraits',
        mat: 'storybook',
        tiles: 'storybook',
        uiSkin: 'storybook',
    },
];

export const MATS: MatOption[] = [
    {
        id: 'chinoiserie',
        name: 'Garden Linen',
        description: 'Stitched cream mat with peonies',
        feltCenter: '#f6f1e4',
        feltEdge: '#eae2cf',
        rail: '#699181',
    },
    {
        id: 'palm-springs',
        name: 'Poolside Terracotta',
        description: 'Woven aqua & retro geometric frame',
        feltCenter: '#68c3c4',
        feltEdge: '#4ca6a9',
        rail: '#d96c43',
    },
    {
        id: 'storybook',
        name: 'Indigo Embroidered',
        description: 'Indigo weave & gilt wave corners',
        feltCenter: '#39516c',
        feltEdge: '#203247',
        rail: '#a66b34',
    },
    {
        id: 'emerald',
        name: 'Emerald Felt',
        description: 'Classic card-room green',
        feltCenter: '#2d6a4f',
        feltEdge: '#1b4332',
        rail: '#5d3a1a',
    },
    {
        id: 'burgundy',
        name: 'Burgundy Club',
        description: 'Deep wine-red velvet',
        feltCenter: '#7a2734',
        feltEdge: '#4a141e',
        rail: '#3a2317',
    },
    {
        id: 'midnight',
        name: 'Midnight Blue',
        description: 'Moody navy lounge',
        feltCenter: '#1e3a5f',
        feltEdge: '#0f2240',
        rail: '#1f2937',
    },
    {
        id: 'walnut',
        name: 'Walnut Table',
        description: 'Warm polished wood',
        feltCenter: '#6b4226',
        feltEdge: '#452815',
        rail: '#2b1810',
    },
    {
        id: 'teal',
        name: 'Pacific Teal',
        description: 'Fresh coastal teal',
        feltCenter: '#1f6f6b',
        feltEdge: '#11403e',
        rail: '#4a3728',
    },
    {
        id: 'horse',
        name: 'Year of the Horse',
        description: 'Crimson + gold fret border',
        feltCenter: '#8a2f1d',
        feltEdge: '#45120a',
        rail: '#7a5320',
    },
    {
        id: 'deco',
        name: 'Art Deco Parlor',
        description: 'Emerald & gilt sunburst',
        feltCenter: '#20312f',
        feltEdge: '#0c1716',
        rail: '#1c1c1f',
    },
];

export const TILE_SETS: TileSetOption[] = [
    {
        id: 'chinoiserie',
        name: 'Painted Porcelain',
        description: 'Turquoise backs & botanical art',
        artStyle: 'chinoiserie',
        face: '#fcfbf7',
        ink: '#1f4469',
        accent: '#c43b2b',
    },
    {
        id: 'palm-springs',
        name: 'Resort Candy',
        description: 'Tangerine-pink acrylic & retro pop',
        artStyle: 'palm-springs',
        face: '#ffffff',
        ink: '#0f172a',
        accent: '#ff6b35',
    },
    {
        id: 'storybook',
        name: 'Woodblock Folk',
        description: 'Vermilion lacquer & storybook art',
        artStyle: 'storybook',
        face: '#fcf3dc',
        ink: '#221d18',
        accent: '#b83221',
    },
    {
        id: 'ivory',
        name: 'Classic Ivory',
        description: 'Crisp tournament white',
        artStyle: 'classic',
        face: '#fdfbf4',
        ink: '#1e293b',
        accent: '#c0392b',
    },
    {
        id: 'bakelite',
        name: 'Vintage Bakelite',
        description: 'Butterscotch heirloom',
        artStyle: 'retro',
        face: '#e8b84b',
        ink: '#3d2b1f',
        accent: '#8e2f1c',
    },
    {
        id: 'jade',
        name: 'Imperial Jade',
        description: 'Carved jade stone',
        artStyle: 'engraved',
        face: '#d7e8d4',
        ink: '#1c3a2a',
        accent: '#a02c2c',
    },
    {
        id: 'onyx',
        name: 'Onyx & Gold',
        description: 'Black lacquer & gold leaf',
        artStyle: 'inlay',
        face: '#23252b',
        ink: '#e7d9ad',
        accent: '#e0b84e',
    },
    {
        id: 'rose',
        name: 'Rose Quartz',
        description: 'Delicate blush linework',
        artStyle: 'linework',
        face: '#f7e2e4',
        ink: '#4a2530',
        accent: '#b03a52',
    },
    {
        id: 'neon',
        name: 'Neon Arcade',
        description: 'Glowing cyber outlines',
        artStyle: 'neon',
        face: '#14131f',
        ink: '#e9f7ff',
        accent: '#ff3da6',
    },
    {
        id: 'watercolor',
        name: 'Watercolor Garden',
        description: 'Soft painted washes',
        artStyle: 'watercolor',
        face: '#f9f6ef',
        ink: '#3a4a52',
        accent: '#c96a8e',
    },
];

export interface ThemeSelection {
    environment: EnvironmentId | 'custom';
    mat: string;
    tiles: string;
    uiSkin: UiSkinId;
}

const STORAGE_KEY = 'amj-theme';

const DEFAULT_THEME: ThemeSelection = {
    environment: 'chinoiserie',
    mat: 'chinoiserie',
    tiles: 'chinoiserie',
    uiSkin: 'chinoiserie',
};

function resolveEnvironment(mat: string, tiles: string, uiSkin: UiSkinId): EnvironmentId | 'custom' {
    const match = ENVIRONMENTS.find(e => e.mat === mat && e.tiles === tiles && e.uiSkin === uiSkin);
    return match ? match.id : 'custom';
}

function loadTheme(): ThemeSelection {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return DEFAULT_THEME;
        const parsed = JSON.parse(raw) as Partial<ThemeSelection>;
        // Upgrade legacy pre-environment saves cleanly to the new default showcase look.
        if (!parsed.environment) return DEFAULT_THEME;
        const mat = MATS.some(m => m.id === parsed.mat) ? parsed.mat! : DEFAULT_THEME.mat;
        const tiles = TILE_SETS.some(t => t.id === parsed.tiles) ? parsed.tiles! : DEFAULT_THEME.tiles;
        const validSkin = UI_SKINS.some(s => s.id === parsed.uiSkin)
            ? parsed.uiSkin!
            : (parsed.environment !== 'custom' && UI_SKINS.some(s => s.id === parsed.environment)
                ? (parsed.environment as UiSkinId)
                : 'classic');
        return {
            environment: resolveEnvironment(mat, tiles, validSkin),
            mat,
            tiles,
            uiSkin: validSkin,
        };
    } catch {
        return DEFAULT_THEME;
    }
}

export function useTheme() {
    const [theme, setTheme] = useState<ThemeSelection>(loadTheme);

    useEffect(() => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(theme));
        } catch {
            // storage unavailable (private mode etc.) — selection still works for the session
        }
    }, [theme]);

    return {
        theme,
        setEnvironment: (envId: EnvironmentId) => {
            const found = ENVIRONMENTS.find(e => e.id === envId);
            if (!found) return;
            setTheme({
                environment: found.id,
                mat: found.mat,
                tiles: found.tiles,
                uiSkin: found.uiSkin,
            });
        },
        setMat: (mat: string) => setTheme(t => ({
            environment: resolveEnvironment(mat, t.tiles, t.uiSkin),
            mat,
            tiles: t.tiles,
            uiSkin: t.uiSkin,
        })),
        setTiles: (tiles: string) => setTheme(t => ({
            environment: resolveEnvironment(t.mat, tiles, t.uiSkin),
            mat: t.mat,
            tiles,
            uiSkin: t.uiSkin,
        })),
        setUiSkin: (uiSkin: UiSkinId) => setTheme(t => ({
            environment: resolveEnvironment(t.mat, t.tiles, uiSkin),
            mat: t.mat,
            tiles: t.tiles,
            uiSkin,
        })),
    };
}
