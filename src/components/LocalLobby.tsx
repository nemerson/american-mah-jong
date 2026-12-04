import React, { useRef, useState } from 'react';
import type { CardId } from '../types/mahjong';
import { CARDS, type MahjongCard } from '../engine/cardData';
import {
    exportCardToJson,
    loadSavedCustomCards,
    saveCustomCardToStorage,
} from '../engine/customCardLoader';
import { parseCustomCardFile } from '../engine/cardTextCompiler';
import './Lobby.css';

interface LocalLobbyProps {
    selectedCardId: CardId;
    onSelectCard: (cardId: CardId) => void;
    onStartGame: (cardId: CardId) => void;
}

export const LocalLobby: React.FC<LocalLobbyProps> = ({
    selectedCardId,
    onSelectCard,
    onStartGame,
}) => {
    const [savedCustomCards, setSavedCustomCards] = useState<MahjongCard[]>(() => loadSavedCustomCards());
    const [error, setError] = useState<string | null>(null);
    const customCardInputRef = useRef<HTMLInputElement>(null);

    const cardOptions: Array<{ card: MahjongCard; isCustom: boolean }> = [
        ...CARDS.map(card => ({ card, isCustom: false })),
        ...savedCustomCards.map(card => ({ card, isCustom: true })),
    ];

    const selectedCard =
        cardOptions.find(opt => opt.card.id === selectedCardId)?.card ?? CARDS[0];

    const handleImportCustomCard = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        try {
            const text = await file.text();
            const res = parseCustomCardFile(text, file.name);
            if (!res.ok) {
                setError(res.error);
                setTimeout(() => setError(null), 6000);
                return;
            }
            setSavedCustomCards(saveCustomCardToStorage(res.card));
            onSelectCard(res.card.id);
            setError(null);
        } catch {
            setError('Could not read the selected card file.');
            setTimeout(() => setError(null), 4000);
        }
    };

    const handleExportSelectedCard = () => {
        const json = exportCardToJson(selectedCard);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${selectedCard.id}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="lobby-shell">
            <div className="lobby-card wide">
                <h1 className="lobby-title">American Mah Jong</h1>
                <p className="lobby-subtitle">
                    Solo table against 3 bots — pick your playing card and deal a new game.
                </p>

                <div className="lobby-card-picker">
                    <div className="lobby-card-picker-header">
                        <div className="lobby-card-picker-label">Playing card</div>
                        <div className="lobby-invite-actions">
                            <input
                                ref={customCardInputRef}
                                type="file"
                                accept=".json,.txt,application/json,text/plain"
                                className="lobby-file-input"
                                onChange={handleImportCustomCard}
                            />
                            <button
                                type="button"
                                className="lobby-copy-btn"
                                onClick={() => customCardInputRef.current?.click()}
                                title="Load a local custom card .json or .txt shorthand file"
                            >
                                + Import Card
                            </button>
                            <button
                                type="button"
                                className="lobby-copy-btn"
                                onClick={handleExportSelectedCard}
                                title="Download the selected card as a .json template"
                            >
                                ↓ Export JSON
                            </button>
                        </div>
                    </div>
                    <div className="lobby-card-grid" role="group" aria-label="Select playing card">
                        {cardOptions.map(({ card, isCustom }) => {
                            const handCount = card.sections.reduce((n, s) => n + s.hands.length, 0);
                            const isSelected = selectedCard.id === card.id;
                            return (
                                <button
                                    key={card.id}
                                    type="button"
                                    className={`lobby-card-option${isSelected ? ' is-selected' : ''}`}
                                    onClick={() => onSelectCard(card.id)}
                                    aria-pressed={isSelected}
                                >
                                    <span className="lobby-card-option-title">
                                        {card.badge} {card.name}
                                    </span>
                                    <span className="lobby-card-option-meta">
                                        {handCount} hands{isCustom ? ' · Custom' : ''}
                                    </span>
                                    <span className="lobby-card-option-desc">{card.description}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <button
                    type="button"
                    className="lobby-btn primary"
                    onClick={() => onStartGame(selectedCard.id)}
                >
                    Start New Game
                </button>
                {error && <div className="lobby-error" role="alert">{error}</div>}
            </div>
        </div>
    );
};
