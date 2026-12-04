import React, { useRef, useState } from 'react';
import {
    DEFAULT_CARD_ID,
    getAllCards,
    isBuiltInCardId,
    type MahjongCard,
    type PatternSegment,
} from '../engine/cardData';
import {
    exportCardToJson,
    removeCustomCardFromStorage,
    saveCustomCardToStorage,
} from '../engine/customCardLoader';
import { parseCustomCardFile } from '../engine/cardTextCompiler';
import type { CardId } from '../types/mahjong';
import './WinningHandsReference.css';

export type CardScale = 'sm' | 'md' | 'lg';

const CARD_SCALE_STORAGE_KEY = 'amj-card-scale';

function readSavedCardScale(): CardScale {
    try {
        const saved = localStorage.getItem(CARD_SCALE_STORAGE_KEY);
        if (saved === 'sm' || saved === 'md' || saved === 'lg') return saved;
    } catch { /* localStorage unavailable */ }
    return 'md';
}

interface ActiveHandInfo {
    section: string;
    description: string;
    points: number;
    concealed?: boolean;
}

function findTargetHandInfo(card: MahjongCard, targetKey: string | null): ActiveHandInfo | null {
    if (!targetKey) return null;
    for (const section of card.sections) {
        for (let i = 0; i < section.hands.length; i++) {
            if (`${card.id}-${section.name}-${i}` === targetKey) {
                const hand = section.hands[i];
                return {
                    section: section.name,
                    description: hand.description,
                    points: hand.points,
                    concealed: hand.concealed,
                };
            }
        }
    }
    return null;
}

const SegmentSpan: React.FC<{ seg: PatternSegment }> = ({ seg }) => (
    <span className={`suit-${seg.suit}`}>{seg.text}</span>
);

interface WinningHandsReferenceProps {
    card: MahjongCard;
    onSelectCard?: (cardId: CardId) => void;
    targetKey: string | null;
    onSelectTarget: (key: string) => void;
    onClose?: () => void;
}

export const WinningHandsReference: React.FC<WinningHandsReferenceProps> = ({
    card,
    onSelectCard,
    targetKey,
    onSelectTarget,
    onClose,
}) => {
    const [scale, setScale] = useState<CardScale>(() => readSavedCardScale());
    const [hoveredHand, setHoveredHand] = useState<ActiveHandInfo | null>(null);
    const [importError, setImportError] = useState<string | null>(null);
    const [, setCustomVersion] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const allCards = getAllCards();
    const hasConcealed = card.sections.some(s => s.hands.some(h => h.concealed));
    const targetHandInfo = findTargetHandInfo(card, targetKey);

    const handleChangeScale = (next: CardScale) => {
        setScale(next);
        try {
            localStorage.setItem(CARD_SCALE_STORAGE_KEY, next);
        } catch { /* localStorage unavailable */ }
    };

    const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        try {
            const text = await file.text();
            const res = parseCustomCardFile(text, file.name);
            if (!res.ok) {
                setImportError(res.error);
                return;
            }
            setImportError(null);
            saveCustomCardToStorage(res.card);
            setCustomVersion(v => v + 1);
            onSelectCard?.(res.card.id);
        } catch {
            setImportError('Could not read the selected file.');
        }
    };

    const handleRemoveCustomCard = (id: CardId, e: React.MouseEvent) => {
        e.stopPropagation();
        removeCustomCardFromStorage(id);
        setCustomVersion(v => v + 1);
        if (card.id === id) {
            onSelectCard?.(DEFAULT_CARD_ID);
        }
    };

    const handleExportCard = () => {
        const json = exportCardToJson(card);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${card.id}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const footerInfo = hoveredHand ?? targetHandInfo;

    return (
        <div
            className="card-reference"
            data-card-scale={scale}
            role="dialog"
            aria-label="Winning hands reference card"
            onClick={e => e.stopPropagation()}
        >
            <div className="card-header">
                <div className="card-title-group">
                    <span className="card-title">{card.badge} {card.name}</span>
                    <span className="card-subtitle">{card.subtitle}</span>
                </div>
                {onSelectCard && (
                    <div className="card-selector" role="group" aria-label="Select playing card">
                        {allCards.map(option => {
                            const isCustom = !isBuiltInCardId(option.id);
                            return (
                                <span key={option.id} className="card-pill-wrap">
                                    <button
                                        type="button"
                                        className={`card-pill${option.id === card.id ? ' is-active' : ''}${isCustom ? ' is-custom' : ''}`}
                                        onClick={() => onSelectCard(option.id)}
                                        aria-pressed={option.id === card.id}
                                        title={`${option.name}: ${option.description}`}
                                    >
                                        {option.badge} {option.shortName}
                                    </button>
                                    {isCustom && (
                                        <button
                                            type="button"
                                            className="card-pill-remove"
                                            onClick={e => handleRemoveCustomCard(option.id, e)}
                                            title={`Remove custom card "${option.name}"`}
                                            aria-label={`Remove ${option.name}`}
                                        >
                                            ×
                                        </button>
                                    )}
                                </span>
                            );
                        })}
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".json,.txt,application/json,text/plain"
                            className="card-file-input"
                            onChange={handleImportFile}
                        />
                        <button
                            type="button"
                            className="card-pill card-pill-action"
                            onClick={() => fileInputRef.current?.click()}
                            title="Load a custom card from a local .json or .txt shorthand file"
                        >
                            + Import Card
                        </button>
                    </div>
                )}
                <div className="card-header-right">
                    <button
                        type="button"
                        className="card-pill card-pill-action"
                        onClick={handleExportCard}
                        title="Download the current card as a .json template"
                    >
                        ↓ Export JSON
                    </button>
                    <span className="card-legend">
                        <span className="suit-a">■ Suit 1</span>
                        <span className="suit-b">■ Suit 2</span>
                        <span className="suit-c">■ Suit 3</span>
                        <span className="suit-n">■ Neutral</span>
                        {hasConcealed && <span className="legend-concealed">C Concealed</span>}
                    </span>
                    <div className="card-scale-group" role="group" aria-label="Card text size">
                        <button
                            type="button"
                            className={`card-scale-btn${scale === 'sm' ? ' is-active' : ''}`}
                            onClick={() => handleChangeScale('sm')}
                            aria-pressed={scale === 'sm'}
                            title="Compact text"
                        >
                            A−
                        </button>
                        <button
                            type="button"
                            className={`card-scale-btn${scale === 'md' ? ' is-active' : ''}`}
                            onClick={() => handleChangeScale('md')}
                            aria-pressed={scale === 'md'}
                            title="Regular text"
                        >
                            A
                        </button>
                        <button
                            type="button"
                            className={`card-scale-btn${scale === 'lg' ? ' is-active' : ''}`}
                            onClick={() => handleChangeScale('lg')}
                            aria-pressed={scale === 'lg'}
                            title="Large text"
                        >
                            A+
                        </button>
                    </div>
                    {onClose && (
                        <button
                            type="button"
                            className="card-close-btn"
                            onClick={onClose}
                            aria-label="Close reference card"
                            title="Close (Esc)"
                        >
                            ✕
                        </button>
                    )}
                </div>
            </div>
            {importError && (
                <div className="card-import-error" role="alert">
                    <span>{importError}</span>
                    <button
                        type="button"
                        className="card-import-error-close"
                        onClick={() => setImportError(null)}
                        aria-label="Dismiss import error"
                    >
                        ✕
                    </button>
                </div>
            )}
            <div className="card-columns">
                {card.sections.map(section => (
                    <div key={section.name} className="card-section">
                        <div className="section-name">{section.name}</div>
                        {section.hands.map((hand, i) => {
                            const key = `${card.id}-${section.name}-${i}`;
                            const isTarget = targetKey === key;
                            const ptTier = hand.points >= 100
                                ? 'pts-100'
                                : hand.points >= 60
                                    ? 'pts-75'
                                    : '';
                            const info: ActiveHandInfo = {
                                section: section.name,
                                description: hand.description,
                                points: hand.points,
                                concealed: hand.concealed,
                            };
                            return (
                                <div
                                    key={i}
                                    className={`hand-row${isTarget ? ' is-target' : ''}`}
                                    title={hand.description}
                                    onClick={() => onSelectTarget(key)}
                                    onMouseEnter={() => setHoveredHand(info)}
                                    onMouseLeave={() => setHoveredHand(null)}
                                    onFocus={() => setHoveredHand(info)}
                                    onBlur={() => setHoveredHand(null)}
                                    role="button"
                                    tabIndex={0}
                                    aria-pressed={isTarget}
                                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') onSelectTarget(key); }}
                                >
                                    <span className="hand-pattern">
                                        {hand.segments.map((seg, j) => (
                                            <SegmentSpan key={j} seg={seg} />
                                        ))}
                                    </span>
                                    <span className="hand-meta">
                                        {hand.concealed && (
                                            <span
                                                className="hand-concealed"
                                                title="Concealed hand — no exposures, self-draw only"
                                            >
                                                C
                                            </span>
                                        )}
                                        <span className={`hand-points ${ptTier}`}>{hand.points}</span>
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
            <div className="card-footer" aria-live="polite">
                {footerInfo ? (
                    <>
                        <span className="card-footer-section">{footerInfo.section}</span>
                        <span className="card-footer-sep">·</span>
                        <span className="card-footer-desc">{footerInfo.description}</span>
                        <span className="card-footer-pts">
                            {footerInfo.concealed ? 'Concealed · ' : ''}
                            {footerInfo.points} pts
                        </span>
                    </>
                ) : (
                    <span className="card-footer-hint">
                        Click any hand to pin it above your rack — hover or focus a row for details
                    </span>
                )}
            </div>
        </div>
    );
};
