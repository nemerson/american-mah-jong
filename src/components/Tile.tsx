import React from 'react';
import { motion } from 'framer-motion';
import type { Tile } from '../types/mahjong';
import { TileFace } from './TileFace';
import './Tile.css';

interface TileProps {
    tile: Tile;
    isFaceDown?: boolean;
    onClick?: () => void;
    selected?: boolean;
    isNew?: boolean;
    dealIndex?: number;
    className?: string;
}

export const MahJongTile: React.FC<TileProps> = ({
    tile,
    isFaceDown = false,
    onClick,
    selected = false,
    isNew = false,
    dealIndex,
    className = ''
}) => {

    const getTileContent = () => {
        if (isFaceDown) {
            return (
                <div className="tile-back">
                    <div className="tile-back-emblem" />
                </div>
            );
        }
        return <TileFace tile={tile} />;
    };

    const getTileLabel = (): string => {
        if (isFaceDown) return 'Face-down tile';
        switch (tile.type) {
            case 'suit': return `${tile.value} of ${tile.suit}`;
            case 'wind': return `${tile.wind} wind`;
            case 'dragon': return `${tile.dragon} dragon`;
            case 'flower': return 'flower';
            case 'joker': return 'joker';
        }
    };

    return (
        <motion.div
            className={`mahjong-tile ${selected ? 'selected' : ''} ${isNew ? 'is-newly-drawn' : ''} ${className}`.trim()}
            onClick={onClick}
            role={onClick ? 'button' : 'img'}
            aria-label={getTileLabel()}
            aria-pressed={onClick ? selected : undefined}
            whileHover={onClick ? { y: selected ? -14 : -6, scale: 1.04 } : undefined}
            whileTap={onClick ? { scale: 0.96 } : undefined}
            initial={isNew ? { opacity: 0, y: -18, scale: 0.9 } : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: selected ? -11 : 0, scale: 1 }}
            transition={{
                type: 'spring',
                stiffness: 360,
                damping: 24,
                delay: dealIndex !== undefined ? Math.min(dealIndex, 13) * 0.018 : 0,
            }}
        >
            <div className="tile-top-lip" aria-hidden="true" />
            <div className="tile-face">
                {getTileContent()}
                {isNew && <span className="tile-new-pip" aria-hidden="true" />}
            </div>
            <div className="tile-depth" />
        </motion.div>
    );
};
