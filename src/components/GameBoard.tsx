import React, { useEffect, useMemo, useState } from 'react';
import type { CardId, Player, Tile } from '../types/mahjong';
import type { GameTransport, PlayerView, PlayerSeatView } from '../net/types';
import { createLocalTransport } from '../net/createTransport';
import { CARDS, DEFAULT_CARD_ID, getCardById } from '../engine/cardData';
import { checkMahJong, getTileKey } from '../engine/rules';
import { exposureKey, isValidExposure, resolveCallTiles } from '../engine/calls';
import { BLIND_PASS_PHASES } from '../engine/charleston';
import { PlayerHand } from './PlayerHand';
import { MahJongTile } from './Tile';
import { WinningHandsReference } from './WinningHandsReference';
import './GameBoard.css';

const CARD_STORAGE_KEY = 'amj-card-id';
const TARGET_STORAGE_KEY = 'amj-target-hand';

function readSavedCardId(): CardId {
    try {
        const saved = localStorage.getItem(CARD_STORAGE_KEY);
        if (saved && CARDS.some(c => c.id === saved)) return saved as CardId;
    } catch { /* localStorage unavailable */ }
    return DEFAULT_CARD_ID;
}

function readSavedTargetKey(): string | null {
    try { return localStorage.getItem(TARGET_STORAGE_KEY); } catch { return null; }
}

const ExposureDisplay: React.FC<{
    exposures: Tile[][];
    /**
     * Indices of exposures (within this seat) that hold a joker the viewing
     * player could swap right now — they have the matching natural tile in
     * hand. The joker tile in those exposures gets a badge/glow so the swap is
     * discoverable before any tile is selected.
     */
    swappableExposureIndices?: Set<number>;
}> = ({ exposures, swappableExposureIndices }) => {
    if (exposures.length === 0) return null;
    return (
        <div className="exposures-row">
            {exposures.map((exposure, i) => {
                const swappable = swappableExposureIndices?.has(i) ?? false;
                return (
                    <div key={i} className="exposure-group">
                        {exposure.map(tile => {
                            const isSwappableJoker = swappable && tile.type === 'joker';
                            return (
                                <div
                                    key={tile.id}
                                    className={`exposure-tile-wrapper${isSwappableJoker ? ' joker-swappable' : ''}`}
                                    title={isSwappableJoker
                                        ? 'You hold the natural tile for this joker — select it to swap'
                                        : undefined}
                                >
                                    <MahJongTile tile={tile} />
                                    {isSwappableJoker && <span className="joker-swap-badge" aria-hidden="true">⇄</span>}
                                </div>
                            );
                        })}
                    </div>
                );
            })}
        </div>
    );
};

const OpponentSeat: React.FC<{
    seat: PlayerSeatView;
    position: 'across' | 'left' | 'right';
    isActive: boolean;
    swappableExposureIndices?: Set<number>;
}> = ({ seat, position, isActive, swappableExposureIndices }) => (
    <div className={`opponent-seat seat-${position}${isActive ? ' is-active-seat' : ''}`}>
        <div className="opponent-header">
            <span className={`player-label${isActive ? ' is-active' : ''}`}>{seat.name}</span>
            <span className="opponent-count-badge" aria-hidden="true">{seat.handCount}</span>
        </div>
        <div className="opponent-rack" role="img" aria-label={`${seat.handCount} face-down tiles`}>
            {Array.from({ length: seat.handCount }).map((_, i) => (
                <div key={i} className="mini-tile-back" />
            ))}
        </div>
        <ExposureDisplay exposures={seat.exposures} swappableExposureIndices={swappableExposureIndices} />
    </div>
);

// A seat-view exposes only its own hand contents; everything an engine
// predicate needs from "me" (hand + exposures) is public for my own seat, so
// reconstruct a Player to reuse defaultCallTiles / checkMahJong unchanged.
const seatAsPlayer = (seat: PlayerSeatView): Player => ({
    id: seat.id,
    name: seat.name,
    isBot: seat.isBot,
    hand: seat.hand ?? [],
    exposures: seat.exposures,
});

interface ExposedJoker {
    ownerIndex: number;
    exposureIndex: number;
    key: string;
}

// Same as engine findExposedJokers, but over the (public) seat exposures in a view.
function findExposedJokersInView(view: PlayerView): ExposedJoker[] {
    const found: ExposedJoker[] = [];
    view.seats.forEach((seat, ownerIndex) => {
        seat.exposures.forEach((exposure, exposureIndex) => {
            if (exposure.some(t => t.type === 'joker')) {
                const key = exposureKey(exposure);
                if (key) found.push({ ownerIndex, exposureIndex, key });
            }
        });
    });
    return found;
}

interface GameBoardProps {
    /**
     * The authority the board talks to. Omitted in single-player / Electron,
     * where the board spins up its own in-process LocalTransport. In
     * multiplayer the App passes the RemoteConnection's transport.
     */
    transport?: GameTransport;
}

export const GameBoard: React.FC<GameBoardProps> = ({ transport: injected }) => {
    // One stable transport for this board's lifetime (lazy init runs once). A
    // provided transport (multiplayer) is reused; otherwise we run locally.
    const [transport] = useState<GameTransport>(() => injected ?? createLocalTransport(readSavedCardId()));

    const [view, setView] = useState<PlayerView | null>(null);
    const [selectedTileIds, setSelectedTileIds] = useState<string[]>([]);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [isPaused, setIsPaused] = useState(false);
    const [handOrder, setHandOrder] = useState<string[]>([]);
    const [showCard, setShowCard] = useState(false);
    const [targetKey, setTargetKey] = useState<string | null>(() => readSavedTargetKey());

    useEffect(() => {
        const unsub = transport.subscribe(setView);
        return () => { unsub(); };
    }, [transport]);

    useEffect(() => () => transport.dispose(), [transport]);

    // Mirror the local pause flag onto the in-process clock (no-op for remote).
    useEffect(() => {
        transport.setPaused?.(isPaused);
    }, [transport, isPaused]);

    useEffect(() => {
        if (!showCard) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setShowCard(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [showCard]);

    // Drag-reorder is presentation-only and stays local to this client: keep a
    // display order of tile ids and project the view's hand through it (newly
    // drawn tiles, absent from the order, sort to the end).
    const mySeatView = view ? view.seats[view.mySeat] : null;
    const myHand = useMemo(() => mySeatView?.hand ?? [], [mySeatView]);
    const orderedHand = useMemo(() => {
        if (handOrder.length === 0) return myHand;
        const pos = new Map(handOrder.map((id, i) => [id, i] as const));
        return [...myHand].sort((a, b) => (pos.get(a.id) ?? Infinity) - (pos.get(b.id) ?? Infinity));
    }, [myHand, handOrder]);

    if (!view || !mySeatView) return null;

    const activeCard = getCardById(view.cardId);
    const humanPlayer = seatAsPlayer(mySeatView);
    const acrossSeat = view.seats[(view.mySeat + 2) % 4];
    const rightSeat = view.seats[(view.mySeat + 1) % 4];
    const leftSeat = view.seats[(view.mySeat + 3) % 4];

    // Active-seat highlighting: only meaningful during draw/discard turns.
    const showTurnIndicator = view.phase === 'draw' || view.phase === 'discard';
    const isMyActiveTurn = showTurnIndicator && view.currentPlayerIndex === view.mySeat;
    const isAcrossActive = showTurnIndicator && view.currentPlayerIndex === (view.mySeat + 2) % 4;
    const isRightActive = showTurnIndicator && view.currentPlayerIndex === (view.mySeat + 1) % 4;
    const isLeftActive = showTurnIndicator && view.currentPlayerIndex === (view.mySeat + 3) % 4;

    const handleReorder = (newHand: Tile[]) => setHandOrder(newHand.map(t => t.id));

    const handleTileClick = (tile: Tile) => {
        if (selectedTileIds.includes(tile.id)) {
            setSelectedTileIds(selectedTileIds.filter(id => id !== tile.id));
        } else {
            // In charleston, allow up to 3 selections (jokers may never be passed)
            if (view.phase === 'charleston') {
                if (tile.type === 'joker') {
                    setStatusMessage('Jokers cannot be passed in the Charleston.');
                    setTimeout(() => setStatusMessage(null), 3000);
                    return;
                }
                const maxTiles = 3;
                if (selectedTileIds.length < maxTiles) {
                    setSelectedTileIds([...selectedTileIds, tile.id]);
                }
            } else if (view.phase === 'call' && view.currentPlayerIndex !== view.mySeat) {
                // During a call window, allow selecting 2–4 tiles (including jokers)
                // to explicitly call a Pung, Kong, or Quint.
                if (selectedTileIds.length < 4) {
                    setSelectedTileIds([...selectedTileIds, tile.id]);
                }
            } else {
                // Normal play, just 1 selection
                setSelectedTileIds([tile.id]);
            }
        }
    };

    // Any action that advances the game also resumes a paused clock —
    // otherwise play would silently stay frozen after the player moves on.
    const resumeClock = () => setIsPaused(false);

    const handleDiscard = () => {
        if (selectedTileIds.length !== 1 || view.phase !== 'discard' || view.currentPlayerIndex !== view.mySeat) return;
        transport.send({ type: 'discard', tileId: selectedTileIds[0] });
        setSelectedTileIds([]);
        resumeClock();
    };

    const latestDiscard = view.discards.length > 0
        ? view.discards[view.discards.length - 1]
        : null;

    // Call-window countdown ring. The authority reports the remaining ms in the
    // view; we drive a CSS depletion animation whose duration is that remaining
    // time. The window's identity is the discard it opened on, so a fresh
    // discard restarts the animation (via the React key) rather than letting it
    // resume mid-deplete. `prefers-reduced-motion` neutralizes the animation
    // globally, leaving a static (non-distracting) button.
    const callWindowMs = view.phase === 'call' ? view.callWindowMs : undefined;
    const showCallCountdown = callWindowMs !== undefined && callWindowMs > 0;

    // The human may call when someone else discarded and either their selected
    // hand tiles form a valid exposure or defaultCallTiles finds one.
    const canInspectCall = view.phase === 'call'
        && view.currentPlayerIndex !== view.mySeat
        && latestDiscard !== null;
    const selectedCallTiles = (() => {
        if (!canInspectCall || !latestDiscard || selectedTileIds.length === 0) return null;
        const picked = selectedTileIds
            .map(id => myHand.find(t => t.id === id))
            .filter((t): t is Tile => t !== undefined);
        return picked.length === selectedTileIds.length && isValidExposure(latestDiscard, picked)
            ? picked
            : null;
    })();
    const callTiles = canInspectCall && latestDiscard
        ? resolveCallTiles(humanPlayer, latestDiscard, selectedTileIds)
        : null;
    const canHumanCall = callTiles !== null;

    const handleCall = () => {
        if (!callTiles) return;
        transport.send({ type: 'call', handTileIds: callTiles.map(t => t.id) });
        setSelectedTileIds([]);
        setStatusMessage(null);
        resumeClock();
    };

    // Decline the discard: bots get their chance, then play moves on
    const handlePassCall = () => {
        if (view.phase !== 'call') return;
        transport.send({ type: 'passCall' });
        setSelectedTileIds([]);
        resumeClock();
    };

    // Joker exchange: on the human's turn before discarding, a selected
    // natural tile matching a joker in any exposure may be swapped for it
    const selectedTile = selectedTileIds.length === 1
        ? myHand.find(t => t.id === selectedTileIds[0])
        : undefined;
    const jokerSwapTarget = (view.phase === 'discard'
        && view.currentPlayerIndex === view.mySeat
        && selectedTile
        && selectedTile.type !== 'joker')
        ? findExposedJokersInView(view).find(j => j.key === getTileKey(selectedTile))
        : undefined;

    // Joker-swap discoverability: independent of any selection, find every
    // exposed joker the human could swap right now — they hold the matching
    // natural in hand and it's their turn to discard. Group by owner seat so
    // each ExposureDisplay can badge the right joker. The actual swap still
    // happens by selecting that natural tile and pressing Swap.
    const canSwapJokerNow = view.phase === 'discard' && view.currentPlayerIndex === view.mySeat;
    const swappableJokersByOwner = ((): Map<number, Set<number>> => {
        const byOwner = new Map<number, Set<number>>();
        if (!canSwapJokerNow) return byOwner;
        const myNaturalKeys = new Set(
            myHand.filter(t => t.type !== 'joker').map(t => getTileKey(t)),
        );
        for (const j of findExposedJokersInView(view)) {
            if (!myNaturalKeys.has(j.key)) continue;
            const set = byOwner.get(j.ownerIndex) ?? new Set<number>();
            set.add(j.exposureIndex);
            byOwner.set(j.ownerIndex, set);
        }
        return byOwner;
    })();

    const handleJokerSwap = () => {
        if (!jokerSwapTarget || !selectedTile) return;
        transport.send({
            type: 'jokerSwap',
            handTileId: selectedTile.id,
            ownerIndex: jokerSwapTarget.ownerIndex,
            exposureIndex: jokerSwapTarget.exposureIndex,
        });
        setSelectedTileIds([]);
        setStatusMessage('Swapped your tile for an exposed joker!');
        setTimeout(() => setStatusMessage(null), 3000);
        resumeClock();
    };

    const handleCallMahJong = () => {
        let totalTiles = humanPlayer.hand.length;
        for (const exp of humanPlayer.exposures) totalTiles += exp.length;

        // A discard can complete the hand only if someone else threw it
        const claimableDiscard = view.phase === 'call' && view.currentPlayerIndex !== view.mySeat
            ? latestDiscard
            : null;
        const win = claimableDiscard
            ? checkMahJong(humanPlayer, claimableDiscard, activeCard.sections)
            : checkMahJong(humanPlayer, undefined, activeCard.sections);

        if (win) {
            transport.send({ type: 'callMahJong' });
        } else {
            if (totalTiles !== 14) {
                setStatusMessage(`Not a valid hand. You have ${totalTiles} tiles — need exactly 14.`);
            } else {
                setStatusMessage('Not a valid winning pattern. Keep playing!');
            }
            setTimeout(() => setStatusMessage(null), 4000);
        }
    };

    const handleCharlestonPass = () => {
        if (!view.charlestonPhase) return;
        const isCourtesy = view.charlestonPhase === 'courtesy';
        const isBlind = BLIND_PASS_PHASES.includes(view.charlestonPhase);
        const validCount = isCourtesy || isBlind ? selectedTileIds.length <= 3 : selectedTileIds.length === 3;
        if (!validCount) return;
        if (selectedTileIds.some(id => myHand.find(t => t.id === id)?.type === 'joker')) return;

        transport.send({ type: 'charlestonPass', tileIds: selectedTileIds });
        setSelectedTileIds([]); // Clear selection after pass
        resumeClock();
    };

    const handleStopCharleston = () => {
        transport.send({ type: 'stopCharleston' });
        setSelectedTileIds([]);
        setStatusMessage('Charleston stopped — courtesy pass next.');
        setTimeout(() => setStatusMessage(null), 3000);
        resumeClock();
    };

    const getPassDirectionText = () => {
        if (!view.charlestonPhase) return '';
        const p = view.charlestonPhase.toLowerCase();
        if (p.includes('right')) return 'Right';
        if (p.includes('across')) return 'Across';
        if (p.includes('left')) return 'Left';
        if (p === 'courtesy') return 'Across (Courtesy)';
        return '';
    };

    const getPhaseLabel = (): string => {
        const currentName = view.seats[view.currentPlayerIndex]?.name ?? '';
        const isMine = view.currentPlayerIndex === view.mySeat;
        switch (view.phase) {
            case 'charleston': {
                if (!view.charlestonPhase) return 'Charleston';
                if (view.charlestonPhase === 'courtesy') return 'Courtesy pass — select 0–3 tiles';
                const num = view.charlestonPhase.startsWith('first') ? '1 of 2' : '2 of 2';
                return `Charleston ${num} · Pass ${getPassDirectionText()}`;
            }
            case 'draw':
                return isMine ? 'Your turn · Drawing…' : `${currentName}'s turn`;
            case 'discard':
                return isMine ? 'Your turn · Discard a tile' : `${currentName} is discarding`;
            case 'call':
                return canHumanCall ? 'Call or pass this discard' : 'Waiting for calls…';
            case 'end':
                return 'Game over';
            default:
                return view.phase;
        }
    };

    const handleNewGame = () => {
        transport.send({ type: 'newGame' });
        setSelectedTileIds([]);
        setStatusMessage(null);
        setHandOrder([]);
        resumeClock();
    };

    const handleSelectCard = (cardId: CardId) => {
        if (!transport.setCard || cardId === view.cardId) return;
        try { localStorage.setItem(CARD_STORAGE_KEY, cardId); } catch { /* localStorage unavailable */ }
        transport.setCard(cardId);
        setSelectedTileIds([]);
        setHandOrder([]);
        setStatusMessage(`Switched to ${getCardById(cardId).name} — new hand dealt.`);
        setTimeout(() => setStatusMessage(null), 3000);
        resumeClock();
    };

    const handleSelectTarget = (key: string) => {
        setTargetKey(prev => {
            const next = prev === key ? null : key;
            try {
                if (next) localStorage.setItem(TARGET_STORAGE_KEY, next);
                else localStorage.removeItem(TARGET_STORAGE_KEY);
            } catch { /* localStorage unavailable */ }
            return next;
        });
    };

    const pinnedTargetHand = (() => {
        if (!targetKey) return null;
        for (const section of activeCard.sections) {
            for (let i = 0; i < section.hands.length; i++) {
                if (`${activeCard.id}-${section.name}-${i}` === targetKey) {
                    return section.hands[i];
                }
            }
        }
        return null;
    })();

    const isCourtesyPhase = view.charlestonPhase === 'courtesy';
    const isBlindPhase = view.charlestonPhase !== undefined
        && BLIND_PASS_PHASES.includes(view.charlestonPhase);
    const canPass = isCourtesyPhase || isBlindPhase
        ? selectedTileIds.length <= 3
        : selectedTileIds.length === 3;
    const blindCount = 3 - selectedTileIds.length;
    const winner = view.winner;
    const winnerPlayer = winner ? view.seats[winner.playerIndex] : null;

    return (
        <div className="game-board">
            <button
                type="button"
                className="action-btn reference-btn"
                onClick={() => setShowCard(s => !s)}
                aria-expanded={showCard}
                title="View winning hands reference card & switch cards"
            >
                {activeCard.badge} {activeCard.shortName} Card
            </button>

            {/* Opponents — laid out around the center via CSS Grid areas */}
            <OpponentSeat
                seat={acrossSeat}
                position="across"
                isActive={isAcrossActive}
                swappableExposureIndices={swappableJokersByOwner.get((view.mySeat + 2) % 4)}
            />
            <OpponentSeat
                seat={leftSeat}
                position="left"
                isActive={isLeftActive}
                swappableExposureIndices={swappableJokersByOwner.get((view.mySeat + 3) % 4)}
            />

            <div className="center-table">
                <div className={`phase-indicator title-glow${isMyActiveTurn ? ' is-my-turn' : ''}`}>
                    {getPhaseLabel()}
                </div>
                <div className="wall-counter">
                    Tiles remaining: {view.wallCount}
                </div>
                {isPaused && (
                    <div className="paused-banner" role="status">
                        Game paused — take your time, nothing will advance
                    </div>
                )}

                <div className="discard-pile">
                    {view.discards.length === 0 ? (
                        <div className="empty-discards">No Discards Yet</div>
                    ) : (
                        <div className="recent-discards-container">
                            {view.discards.map((tile, i) => (
                                <div key={`${tile.id}-${i}`} className={`discarded-tile-wrapper ${i === view.discards.length - 1 && view.phase === 'call' ? 'latest-discard' : ''}`}>
                                    <MahJongTile
                                        tile={tile}
                                        selected={i === view.discards.length - 1 && view.phase === 'call'}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <OpponentSeat
                seat={rightSeat}
                position="right"
                isActive={isRightActive}
                swappableExposureIndices={swappableJokersByOwner.get((view.mySeat + 1) % 4)}
            />

            {/* Status Message */}
            {statusMessage && (
                <div className="status-message">{statusMessage}</div>
            )}

            {/* Reference Card Overlay */}
            {showCard && (
                <div className="reference-overlay" onClick={() => setShowCard(false)}>
                    <WinningHandsReference
                        card={activeCard}
                        onSelectCard={transport.setCard ? handleSelectCard : undefined}
                        targetKey={targetKey}
                        onSelectTarget={handleSelectTarget}
                        onClose={() => setShowCard(false)}
                    />
                </div>
            )}

            {/* End of game */}
            {view.phase === 'end' && (
                <div className="end-overlay" role="dialog" aria-label="Game over">
                    <div className="end-panel">
                        <h2 className="end-title">
                            {winner
                                ? winner.playerIndex === view.mySeat
                                    ? '🀄 Mah Jong — You win! 🎉'
                                    : `🀄 ${view.seats[winner.playerIndex].name} wins`
                                : 'Wall game — no winner'}
                        </h2>
                        {winner && (
                            <p className="end-detail">
                                {winner.section} #{winner.handNumber} — {winner.points} points ({activeCard.name})
                            </p>
                        )}
                        {winnerPlayer && (
                            <div className="end-hand">
                                {[...winnerPlayer.exposures.flat(), ...(winnerPlayer.hand ?? [])].map(tile => (
                                    <div key={tile.id} className="exposure-tile-wrapper">
                                        <MahJongTile tile={tile} />
                                    </div>
                                ))}
                            </div>
                        )}
                        <button className="action-btn primary-btn" onClick={handleNewGame}>
                            New Game
                        </button>
                    </div>
                </div>
            )}

            {/* Bottom Area: Human Player */}
            <div className={`human-player-area${isMyActiveTurn ? ' is-active-seat' : ''}`}>
                <ExposureDisplay
                    exposures={humanPlayer.exposures}
                    swappableExposureIndices={swappableJokersByOwner.get(view.mySeat)}
                />
                {pinnedTargetHand && (
                    <button
                        type="button"
                        className="pinned-target-bar"
                        onClick={() => setShowCard(true)}
                        title="Target hand (click to open reference card)"
                    >
                        <span className="pinned-target-label">Target:</span>
                        <span className="pinned-target-pattern">
                            {pinnedTargetHand.segments.map((seg, idx) => (
                                <span key={idx} className={`suit-${seg.suit}`}>{seg.text}</span>
                            ))}
                        </span>
                        <span className="pinned-target-pts">{pinnedTargetHand.points}</span>
                    </button>
                )}
                <div className="tile-count">Your tiles: {humanPlayer.hand.length}</div>
                <div className="player-actions">
                    {view.phase === 'charleston' ? (
                        <>
                            <button
                                className="action-btn primary-btn"
                                disabled={!canPass}
                                onClick={handleCharlestonPass}
                                title={isBlindPhase
                                    ? 'Select fewer than 3 tiles to pass blind: the rest are taken unseen from the tiles coming to you'
                                    : undefined}
                            >
                                {isBlindPhase && selectedTileIds.length < 3
                                    ? `Blind Pass ${getPassDirectionText()} (${selectedTileIds.length} + ${blindCount} unseen)`
                                    : `Pass ${isCourtesyPhase ? '0-3' : '3'} Tiles ${getPassDirectionText()} (${selectedTileIds.length}/3)`}
                            </button>
                            {view.charlestonPhase === 'secondLeft' && (
                                <button
                                    className="action-btn"
                                    onClick={handleStopCharleston}
                                    title="Skip the optional second Charleston and go straight to the courtesy pass"
                                >
                                    Stop Charleston
                                </button>
                            )}
                        </>
                    ) : (
                        <>
                            <button
                                className="action-btn"
                                disabled={selectedTileIds.length !== 1 || view.phase !== 'discard' || view.currentPlayerIndex !== view.mySeat}
                                onClick={handleDiscard}
                            >
                                Discard Selected
                            </button>
                            <div className="call-btn-wrap">
                                <button
                                    className={`action-btn ${canHumanCall ? 'call-ready' : ''}`}
                                    disabled={!canHumanCall}
                                    onClick={handleCall}
                                    title={canHumanCall
                                        ? 'Click to call, or select 2–4 matching tiles/jokers first to choose a Pung, Kong, or Quint'
                                        : view.phase === 'call'
                                            ? 'Select 2–4 matching tiles or jokers to call this discard'
                                            : undefined}
                                >
                                    {selectedCallTiles
                                        ? selectedCallTiles.length === 2
                                            ? 'Call Pung'
                                            : selectedCallTiles.length === 3
                                                ? 'Call Kong'
                                                : 'Call Quint'
                                        : 'Call Discard'}
                                </button>
                                {showCallCountdown && (
                                    <span
                                        key={`call-${view.discards.length}`}
                                        className="call-countdown"
                                        style={{ animationDuration: `${callWindowMs}ms` }}
                                        aria-hidden="true"
                                    />
                                )}
                            </div>
                            <button
                                className={`action-btn${view.phase !== 'call' ? ' is-hidden-slot' : ''}`}
                                tabIndex={view.phase === 'call' ? 0 : -1}
                                onClick={handlePassCall}
                            >
                                Pass
                            </button>
                            <button
                                className={`action-btn${!jokerSwapTarget ? ' is-hidden-slot' : ''}`}
                                tabIndex={jokerSwapTarget ? 0 : -1}
                                onClick={handleJokerSwap}
                            >
                                Swap for Joker
                            </button>
                            <button
                                className="action-btn primary-btn"
                                onClick={handleCallMahJong}
                            >
                                MAH JONG!
                            </button>
                        </>
                    )}
                    {view.phase !== 'end' && (
                        <button
                            className={`action-btn pause-btn ${isPaused ? 'is-paused' : ''}`}
                            onClick={() => setIsPaused(p => !p)}
                            aria-pressed={isPaused}
                            aria-label={isPaused ? 'Resume game' : 'Pause game'}
                            title={isPaused ? 'Resume the game clock' : 'Pause the game to study the table'}
                        >
                            {isPaused ? '▶ Resume' : '⏸ Pause'}
                        </button>
                    )}
                </div>
                <PlayerHand
                    hand={orderedHand}
                    onTileClick={handleTileClick}
                    selectedTileIds={selectedTileIds}
                    onReorder={handleReorder}
                />
            </div>
        </div>
    );
};
