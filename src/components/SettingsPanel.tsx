import React, { useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ENVIRONMENTS, MATS, TILE_SETS, UI_SKINS } from '../theme/themes';
import type { EnvironmentId, EnvironmentOption, ThemeSelection, TileSetOption, UiSkinId } from '../theme/themes';
import { TileStyleContext } from '../theme/TileStyleContext';
import { getTilePreviewDataUrl } from '../scene3d/tileFacePreview';
import { TileFace } from './TileFace';
import type { Tile } from '../types/mahjong';
import { isSoundMuted, setSoundMuted, soundEngine, subscribeSoundMuted } from '../audio/soundEngine';
import './Tile.css'; // provides the [data-tiles] color variables the previews need
import './SettingsPanel.css';

interface SettingsPanelProps {
    theme: ThemeSelection;
    onEnvironmentChange: (envId: EnvironmentId) => void;
    onMatChange: (mat: string) => void;
    onTilesChange: (tiles: string) => void;
    onUiSkinChange: (skin: UiSkinId) => void;
}

type Tab = 'environments' | 'tiles' | 'table' | 'ui';

// Representative tiles so pickers show real custom artwork at swatch scale.
const PREVIEW_TILES: Tile[] = [
    { type: 'suit', suit: 'bams', value: 1, id: 'preview-1bam' },
    { type: 'suit', suit: 'dots', value: 5, id: 'preview-5dot' },
    { type: 'joker', id: 'preview-joker' },
];

const TILE_SET_PREVIEW_TILES: Tile[] = [
    { type: 'suit', suit: 'dots', value: 5, id: 'preview-5dot' },
    { type: 'dragon', dragon: 'red', id: 'preview-red-dragon' },
];

const TileSetPreview: React.FC<{ set: TileSetOption }> = ({ set }) => (
    <span className="tile-preview" data-tiles={set.id} aria-hidden="true">
        <TileStyleContext.Provider value={set.artStyle}>
            {TILE_SET_PREVIEW_TILES.map(tile => {
                const previewUrl = getTilePreviewDataUrl(tile, set.id);
                return (
                    <span key={tile.id} className="preview-tile">
                        <span className="preview-tile-face">
                            {previewUrl ? (
                                <img src={previewUrl} alt="" className="preview-tile-img" />
                            ) : (
                                <TileFace tile={tile} />
                            )}
                        </span>
                        <span className="preview-tile-depth" />
                    </span>
                );
            })}
        </TileStyleContext.Provider>
    </span>
);

const EnvironmentPreview: React.FC<{ env: EnvironmentOption }> = ({ env }) => {
    const tileSet = TILE_SETS.find(t => t.id === env.tiles) ?? TILE_SETS[0];
    return (
        <span className="env-preview-stage" data-mat={env.mat} data-tiles={env.tiles} aria-hidden="true">
            <TileStyleContext.Provider value={tileSet.artStyle}>
                {PREVIEW_TILES.map(tile => {
                    const previewUrl = getTilePreviewDataUrl(tile, env.tiles);
                    return (
                        <span key={tile.id} className="preview-tile">
                            <span className="preview-tile-face">
                                {previewUrl ? (
                                    <img src={previewUrl} alt="" className="preview-tile-img" />
                                ) : (
                                    <TileFace tile={tile} />
                                )}
                            </span>
                            <span className="preview-tile-depth" />
                        </span>
                    );
                })}
            </TileStyleContext.Provider>
        </span>
    );
};

const MatPreview: React.FC<{ matId: string }> = ({ matId }) => (
    <span className="mat-preview" data-mat={matId} aria-hidden="true" />
);

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
    theme,
    onEnvironmentChange,
    onMatChange,
    onTilesChange,
    onUiSkinChange,
}) => {
    const [open, setOpen] = useState(false);
    const [tab, setTab] = useState<Tab>('environments');
    const muted = useSyncExternalStore(subscribeSoundMuted, isSoundMuted, () => false);

    const handleToggleSound = () => {
        const next = !muted;
        setSoundMuted(next);
        if (!next) soundEngine.playTileClick();
    };

    return (
        <>
            <div className="top-left-controls">
                <button
                    className="settings-toggle"
                    onClick={() => setOpen(o => !o)}
                    aria-label="Choose table environment, mat, and tiles"
                    aria-expanded={open}
                    title="Choose table environment, mat, and tiles"
                >
                    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor"
                        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <circle cx="12" cy="12" r="3" />
                        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                    </svg>
                    <span>Environments</span>
                </button>
                <button
                    type="button"
                    className={`sound-toggle${muted ? ' is-muted' : ''}`}
                    onClick={handleToggleSound}
                    aria-pressed={muted}
                    aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
                    title={muted ? 'Sound muted — click to unmute' : 'Sound on — click to mute'}
                >
                    {muted ? '🔇' : '🔊'}
                </button>
            </div>

            <AnimatePresence>
                {open && (
                    <motion.div
                        className="settings-panel"
                        role="dialog"
                        aria-label="Environment, table, and tile customization"
                        initial={{ opacity: 0, x: -24 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -24 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    >
                        <div className="settings-header">
                            <h3>Customize Your Table</h3>
                            <button className="settings-close" onClick={() => setOpen(false)} aria-label="Close">✕</button>
                        </div>

                        <div className="settings-tabs" role="tablist" aria-label="Customization category">
                            <button
                                className={`settings-tab ${tab === 'environments' ? 'settings-tab-active' : ''}`}
                                role="tab"
                                aria-selected={tab === 'environments'}
                                onClick={() => setTab('environments')}
                            >
                                Worlds
                            </button>
                            <button
                                className={`settings-tab ${tab === 'tiles' ? 'settings-tab-active' : ''}`}
                                role="tab"
                                aria-selected={tab === 'tiles'}
                                onClick={() => setTab('tiles')}
                            >
                                Tiles
                            </button>
                            <button
                                className={`settings-tab ${tab === 'table' ? 'settings-tab-active' : ''}`}
                                role="tab"
                                aria-selected={tab === 'table'}
                                onClick={() => setTab('table')}
                            >
                                Mats
                            </button>
                            <button
                                className={`settings-tab ${tab === 'ui' ? 'settings-tab-active' : ''}`}
                                role="tab"
                                aria-selected={tab === 'ui'}
                                onClick={() => setTab('ui')}
                            >
                                UI &amp; Rack
                            </button>
                        </div>

                        {tab === 'environments' && (
                            <div className="settings-section" role="tabpanel" aria-label="Full environments">
                                <div className="env-list">
                                    {ENVIRONMENTS.map(env => {
                                        const isSelected = theme.environment === env.id;
                                        return (
                                            <button
                                                key={env.id}
                                                className={`env-card${isSelected ? ' option-selected' : ''}`}
                                                onClick={() => onEnvironmentChange(env.id)}
                                                aria-pressed={isSelected}
                                            >
                                                <EnvironmentPreview env={env} />
                                                <span className="env-card-info">
                                                    <span className="env-card-title">{env.name}</span>
                                                    <span className="env-card-sub">{env.subtitle}</span>
                                                    <span className="env-card-desc">{env.description}</span>
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {tab === 'tiles' && (
                            <div className="settings-section" role="tabpanel" aria-label="Tile set">
                                <div className="option-grid">
                                    {TILE_SETS.map(set => (
                                        <button
                                            key={set.id}
                                            className={`option-card ${theme.tiles === set.id ? 'option-selected' : ''}`}
                                            onClick={() => onTilesChange(set.id)}
                                            aria-pressed={theme.tiles === set.id}
                                        >
                                            <TileSetPreview set={set} />
                                            <span className="option-name">{set.name}</span>
                                            <span className="option-desc">{set.description}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {tab === 'table' && (
                            <div className="settings-section" role="tabpanel" aria-label="Table mat">
                                <div className="option-grid">
                                    {MATS.map(mat => (
                                        <button
                                            key={mat.id}
                                            className={`option-card ${theme.mat === mat.id ? 'option-selected' : ''}`}
                                            onClick={() => onMatChange(mat.id)}
                                            aria-pressed={theme.mat === mat.id}
                                        >
                                            <MatPreview matId={mat.id} />
                                            <span className="option-name">{mat.name}</span>
                                            <span className="option-desc">{mat.description}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {tab === 'ui' && (
                            <div className="settings-section" role="tabpanel" aria-label="UI and rack style">
                                <div className="option-grid">
                                    {UI_SKINS.map(skin => (
                                        <button
                                            key={skin.id}
                                            className={`option-card ${theme.uiSkin === skin.id ? 'option-selected' : ''}`}
                                            onClick={() => onUiSkinChange(skin.id)}
                                            aria-pressed={theme.uiSkin === skin.id}
                                        >
                                            <span
                                                className="ui-skin-preview"
                                                style={{ background: skin.rackBg, borderColor: skin.rackAccent }}
                                                aria-hidden="true"
                                            >
                                                <span className="ui-skin-rod" style={{ background: skin.rackAccent }} />
                                                <span className="ui-skin-pill" style={{ background: skin.btnColor }} />
                                            </span>
                                            <span className="option-name">{skin.name}</span>
                                            <span className="option-desc">{skin.description}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};
