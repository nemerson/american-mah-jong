import React, { useState } from 'react';
import { CARDS, type MahjongCard, type PatternSegment } from '../engine/cardData';
import type { CardId } from '../types/mahjong';
import './WinningHandsReference.css';

const STORAGE_KEY = 'amj-target-hand';

const SegmentSpan: React.FC<{ seg: PatternSegment }> = ({ seg }) => (
    <span className={`suit-${seg.suit}`}>{seg.text}</span>
);

interface WinningHandsReferenceProps {
    card: MahjongCard;
    onSelectCard?: (cardId: CardId) => void;
}

export const WinningHandsReference: React.FC<WinningHandsReferenceProps> = ({ card, onSelectCard }) => {
    const [targetKey, setTargetKey] = useState<string | null>(() => {
        try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
    });

    const handleSelect = (key: string) => {
        const next = targetKey === key ? null : key;
        setTargetKey(next);
        try {
            if (next) localStorage.setItem(STORAGE_KEY, next);
            else localStorage.removeItem(STORAGE_KEY);
        } catch { /* localStorage unavailable */ }
    };

    const hasConcealed = card.sections.some(s => s.hands.some(h => h.concealed));

    return (
        <div className="card-reference" aria-label="Winning hands reference card">
            <div className="card-header">
                <div className="card-title-group">
                    <span className="card-title">{card.badge} {card.name}</span>
                    <span className="card-subtitle">{card.subtitle}</span>
                </div>
                {onSelectCard && (
                    <div className="card-selector" role="group" aria-label="Select playing card">
                        {CARDS.map(option => (
                            <button
                                key={option.id}
                                type="button"
                                className={`card-pill${option.id === card.id ? ' is-active' : ''}`}
                                onClick={() => onSelectCard(option.id)}
                                aria-pressed={option.id === card.id}
                                title={`${option.name}: ${option.description}`}
                            >
                                {option.badge} {option.shortName}
                            </button>
                        ))}
                    </div>
                )}
                <span className="card-legend">
                    <span className="suit-a">■ Suit 1</span>
                    <span className="suit-b">■ Suit 2</span>
                    <span className="suit-c">■ Suit 3</span>
                    <span className="suit-n">■ Neutral</span>
                    {hasConcealed && <span className="legend-concealed">C Concealed</span>}
                </span>
            </div>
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
                            return (
                                <div
                                    key={i}
                                    className={`hand-row${isTarget ? ' is-target' : ''}`}
                                    title={hand.description}
                                    onClick={() => handleSelect(key)}
                                    role="button"
                                    tabIndex={0}
                                    aria-pressed={isTarget}
                                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') handleSelect(key); }}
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
        </div>
    );
};
