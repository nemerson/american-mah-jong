import React, { Suspense, lazy, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { CardId, Player, Tile } from '../types/mahjong';
import type { GameTransport, PlayerView, PlayerSeatView } from '../net/types';
import { createLocalTransport } from '../net/createTransport';
import { DEFAULT_CARD_ID, getAllCards, getCardById } from '../engine/cardData';
import { loadSavedCustomCards } from '../engine/customCardLoader';
import { checkMahJong, getTileKey } from '../engine/rules';
import { canCallDiscard, exposureKey, getCallOptions, isValidExposure, resolveCallTiles } from '../engine/calls';
import { BLIND_PASS_PHASES } from '../engine/charleston';
import { soundEngine } from '../audio/soundEngine';
import { useMatId, useTileSetId, useUiSkin } from '../theme/TileStyleContext';
import type { UiSkinId } from '../theme/themes';
import { DealerCoin, MatDecorationLayer, OpponentAvatar } from './EnvironmentArt';
import { PlayerHand } from './PlayerHand';
import {
    sortDiscardsForDisplay,
    type BoardTileHoverInfo,
    type DiscardSortMode,
} from '../scene3d/TableSceneController';
import { getTilePreviewDataUrl } from '../scene3d/tileFacePreview';
import { MahJongTile } from './Tile';
import { WinningHandsReference } from './WinningHandsReference';
import './GameBoard.css';

const LazyThreeTableCanvas = lazy(() =>
    import('./ThreeTableCanvas').then(mod => ({ default: mod.ThreeTableCanvas })),
);

const NARROW_QUERY = '(max-width: 639px), (max-width: 900px) and (orientation: portrait)';

function subscribeNarrow(cb: () => void): () => void {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
    const mq = window.matchMedia(NARROW_QUERY);
    mq.addEventListener('change', cb);
    return () => mq.removeEventListener('change', cb);
}

const getIsNarrow = (): boolean =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia(NARROW_QUERY).matches
        : false;

function detectWebGLSupport(): boolean {
    if (typeof document === 'undefined') return false;
    try {
        const canvas = document.createElement('canvas');
        return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
    } catch {
        return false;
    }
}

const formatScore = (n: number): string => (n > 0 ? `+${n}` : `${n}`);
const scoreClass = (n: number): string => (n > 0 ? ' is-pos' : n < 0 ? ' is-neg' : '');

const CARD_STORAGE_KEY = 'amj-card-id';
const TARGET_STORAGE_KEY = 'amj-target-hand';

function readSavedCardId(): CardId {
    loadSavedCustomCards();
    try {
        const saved = localStorage.getItem(CARD_STORAGE_KEY);
        if (saved && getAllCards().some(c => c.id === saved)) return saved as CardId;
    } catch { /* localStorage unavailable */ }
    return DEFAULT_CARD_ID;
}

function readSavedTargetKey(): string | null {
    try { return localStorage.getItem(TARGET_STORAGE_KEY); } catch { return null; }
}

const formatExposureKind = (len: number): string => {
    if (len === 3) return 'Pung';
    if (len === 4) return 'Kong';
    if (len === 5) return 'Quint';
    return 'Exposure';
};

const formatCharlestonCallout = (phase: NonNullable<PlayerView['charlestonPhase']>): string => {
    const p = phase.toLowerCase();
    if (p.includes('right')) return 'Charleston · Pass Right →';
    if (p.includes('across')) return 'Charleston · Pass Across ↑';
    if (p.includes('left')) return 'Charleston · Pass Left ←';
    if (p === 'courtesy') return 'Courtesy Pass · Select 0–3 ⇄';
    return 'Charleston';
};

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
                    <motion.div
                        key={i}
                        className="exposure-group"
                        initial={{ opacity: 0, scale: 0.82, y: 6 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                    >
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
                    </motion.div>
                );
            })}
        </div>
    );
};

const OpponentSeat: React.FC<{
    seat: PlayerSeatView;
    position: 'across' | 'left' | 'right';
    skin: UiSkinId;
    isActive: boolean;
    isEast: boolean;
    score: number;
    swappableExposureIndices?: Set<number>;
    hudOnly?: boolean;
}> = ({ seat, position, skin, isActive, isEast, score, swappableExposureIndices, hudOnly = false }) => (
    <div className={`opponent-seat seat-${position}${isActive ? ' is-active-seat' : ''}${hudOnly ? ' is-hud-only' : ''}`}>
        <div className="opponent-header">
            <OpponentAvatar skin={skin} position={position} name={seat.name} />
            <div className="opponent-meta">
                <span className={`player-label${isActive ? ' is-active' : ''}`}>{seat.name}</span>
                <div className="opponent-badges">
                    {isEast && (
                        <span className="east-pill" title="East (Dealer)">
                            <span className="east-short">E</span>
                            <span className="east-long">DEALER</span>
                        </span>
                    )}
                    <span className={`seat-score${scoreClass(score)}`} title="Session score">
                        {formatScore(score)}
                    </span>
                    <span className="opponent-count-badge" aria-hidden="true">{seat.handCount}</span>
                </div>
            </div>
        </div>
        {!hudOnly && (
            <>
                <div className="opponent-rack" role="img" aria-label={`${seat.handCount} face-down tiles`}>
                    {Array.from({ length: seat.handCount }).map((_, i) => (
                        <div key={i} className="mini-tile-back" />
                    ))}
                </div>
                <ExposureDisplay exposures={seat.exposures} swappableExposureIndices={swappableExposureIndices} />
            </>
        )}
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
    /** Initial card selected in the solo Lobby before starting the game. */
    initialCardId?: CardId;
    /** Callback to leave the current table and return to the Lobby screen. */
    onReturnToLobby?: () => void;
    /** Whether this board is connected to a remote multiplayer room. */
    isMultiplayer?: boolean;
}

function formatTileLabel(tile: Tile): string {
    switch (tile.type) {
        case 'suit':
            return `${tile.value} ${tile.suit === 'bams' ? 'Bam' : tile.suit === 'craks' ? 'Crak' : 'Dot'}`;
        case 'wind':
            return `${tile.wind.charAt(0).toUpperCase()}${tile.wind.slice(1)} Wind`;
        case 'dragon':
            return `${tile.dragon === 'red' ? 'Red' : tile.dragon === 'green' ? 'Green' : 'White'} Dragon`;
        case 'flower':
            return tile.value <= 4 ? `Flower ${tile.value}` : `Season ${tile.value - 4}`;
        case 'joker':
            return 'Joker';
    }
}

export const GameBoard: React.FC<GameBoardProps> = ({
    transport: injected,
    initialCardId,
    onReturnToLobby,
    isMultiplayer = false,
}) => {
    const uiSkin = useUiSkin();
    const matId = useMatId();
    const tileSetId = useTileSetId();
    const isNarrow = useSyncExternalStore(subscribeNarrow, getIsNarrow, () => false);
    const [webglFailed, setWebglFailed] = useState<boolean>(() => !detectWebGLSupport());
    const use3dScene = !isNarrow && !webglFailed;
    // One stable transport for this board's lifetime (lazy init runs once). A
    // provided transport (multiplayer) is reused; otherwise we run locally.
    const [transport] = useState<GameTransport>(() => injected ?? createLocalTransport(initialCardId ?? readSavedCardId()));

    const [view, setView] = useState<PlayerView | null>(null);
    const [selectedTileIds, setSelectedTileIds] = useState<string[]>([]);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [showLobbyConfirm, setShowLobbyConfirm] = useState(false);
    const [discardSortMode, setDiscardSortMode] = useState<DiscardSortMode>('chronological');
    const [handOrder, setHandOrder] = useState<string[]>([]);
    const [showCard, setShowCard] = useState(false);
    const [targetKey, setTargetKey] = useState<string | null>(() => readSavedTargetKey());
    const [lastDrawnTileId, setLastDrawnTileId] = useState<string | null>(null);
    const [callBarDurationMs, setCallBarDurationMs] = useState<number | null>(null);
    const [callCountdownSec, setCallCountdownSec] = useState<number | null>(null);
    const [tableCallout, setTableCallout] = useState<{ id: number; text: string; tone?: 'gold' | 'emerald' } | null>(null);
    const [hoveredBoardTile, setHoveredBoardTile] = useState<BoardTileHoverInfo | null>(null);
    const prevViewRef = useRef<PlayerView | null>(null);
    const subPrevViewRef = useRef<PlayerView | null>(null);
    const calloutTimerRef = useRef<number | null>(null);
    const calloutSeqRef = useRef(0);
    const callRemainingRef = useRef<number>(0);
    const callTickAtRef = useRef<number>(0);
    const pendingHumanCallDiscardCountRef = useRef<number | null>(null);
    const discardsContainerRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const showCallout = (text: string, tone: 'gold' | 'emerald' = 'gold') => {
            if (calloutTimerRef.current !== null) {
                window.clearTimeout(calloutTimerRef.current);
            }
            calloutSeqRef.current += 1;
            setTableCallout({ id: calloutSeqRef.current, text, tone });
            calloutTimerRef.current = window.setTimeout(() => {
                setTableCallout(null);
                calloutTimerRef.current = null;
            }, 1700);
        };

        const unsub = transport.subscribe(nextView => {
            setView(nextView);
            const prev = subPrevViewRef.current;
            subPrevViewRef.current = nextView;

            // Latch initial call-window duration and clear any leftover tile selection
            // whenever a fresh discard call window opens; also sync remaining ms
            // whenever the authority sends an updated snapshot (e.g. hold/release).
            if (nextView.phase === 'call') {
                if (!prev || prev.phase !== 'call' || prev.discards.length !== nextView.discards.length) {
                    setCallBarDurationMs(nextView.callWindowMs ?? null);
                    setSelectedTileIds([]);
                }
                if (nextView.callWindowMs !== undefined) {
                    callRemainingRef.current = nextView.callWindowMs;
                    callTickAtRef.current = Date.now();
                    setCallCountdownSec(Math.ceil(nextView.callWindowMs / 1000));
                }
            } else {
                setCallBarDurationMs(null);
                setCallCountdownSec(null);
                callRemainingRef.current = 0;

                if (pendingHumanCallDiscardCountRef.current !== null) {
                    pendingHumanCallDiscardCountRef.current = null;
                    const winnerSeat = nextView.seats[nextView.currentPlayerIndex];
                    const prevWinnerExps = prev?.seats[nextView.currentPlayerIndex]?.exposures.length ?? 0;
                    if (
                        nextView.currentPlayerIndex !== nextView.mySeat
                        && winnerSeat
                        && winnerSeat.exposures.length > prevWinnerExps
                    ) {
                        setStatusMessage(`${winnerSeat.name} had closer turn priority for that tile.`);
                        window.setTimeout(() => setStatusMessage(null), 3500);
                    }
                }
            }

            if (!prev) return;

            // Track the newly drawn tile on human's discard turn so it highlights briefly.
            if (
                nextView.handNumber === prev.handNumber
                && nextView.phase === 'discard'
                && nextView.currentPlayerIndex === nextView.mySeat
            ) {
                const prevIds = new Set((prev.seats[prev.mySeat]?.hand ?? []).map(t => t.id));
                const nextHand = nextView.seats[nextView.mySeat]?.hand ?? [];
                const added = nextHand.filter(t => !prevIds.has(t.id));
                if (added.length === 1) {
                    setLastDrawnTileId(added[0].id);
                }
            } else if (
                nextView.phase !== 'discard'
                || nextView.currentPlayerIndex !== nextView.mySeat
                || nextView.handNumber !== prev.handNumber
            ) {
                setLastDrawnTileId(null);
            }

            // Show snappy table event callouts (visual only — never delays GameClock).
            if (nextView.handNumber !== prev.handNumber) {
                const eastName = nextView.seats[nextView.eastPlayerIndex]?.name ?? '';
                showCallout(`Hand #${nextView.handNumber} · East: ${eastName}`, 'gold');
                return;
            }
            if (
                nextView.phase === 'charleston'
                && nextView.charlestonPhase
                && nextView.charlestonPhase !== prev.charlestonPhase
            ) {
                showCallout(formatCharlestonCallout(nextView.charlestonPhase), 'gold');
                return;
            }
            for (let i = 0; i < nextView.seats.length; i++) {
                const prevExpCount = prev.seats[i]?.exposures.length ?? 0;
                const nextExps = nextView.seats[i]?.exposures ?? [];
                if (nextExps.length > prevExpCount) {
                    const newest = nextExps[nextExps.length - 1];
                    const who = i === nextView.mySeat ? 'You' : nextView.seats[i].name;
                    showCallout(`${who} called ${formatExposureKind(newest?.length ?? 3)}!`, 'emerald');
                    return;
                }
            }
            const countJokers = (v: PlayerView) =>
                v.seats.reduce((n, s) => n + s.exposures.flat().filter(t => t.type === 'joker').length, 0);
            if (countJokers(nextView) < countJokers(prev)) {
                showCallout('Joker Swapped! ⇄', 'gold');
            }
        });
        return () => {
            unsub();
            if (calloutTimerRef.current !== null) {
                window.clearTimeout(calloutTimerRef.current);
                calloutTimerRef.current = null;
            }
        };
    }, [transport]);

    useEffect(() => () => transport.dispose(), [transport]);

    const isPaused = view?.paused ?? false;

    const handleTogglePause = () => {
        if (!view || view.phase === 'end') return;
        transport.setPaused?.(!isPaused);
    };

    useEffect(() => {
        if (!transport.setPaused || !view || view.phase === 'end') return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            const k = e.key.toLowerCase();
            if (k !== 'p' && k !== 'h') return;
            const target = e.target as HTMLElement | null;
            if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
                return;
            }
            e.preventDefault();
            transport.setPaused?.(!isPaused);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [transport, view, isPaused]);

    useEffect(() => {
        const prev = prevViewRef.current;
        prevViewRef.current = view;
        if (!prev || !view) return;

        if (prev.phase !== 'end' && view.phase === 'end') {
            if (view.winner) soundEngine.playMahjongFanfare();
            else soundEngine.playWallGame();
            return;
        }

        if (
            view.handNumber !== prev.handNumber
            || view.charlestonPhase !== prev.charlestonPhase
            || (prev.phase === 'end' && view.phase === 'charleston')
        ) {
            soundEngine.playTileShuffle();
            return;
        }

        const countExposures = (v: PlayerView) => v.seats.reduce((n, s) => n + s.exposures.length, 0);
        const countExposedJokers = (v: PlayerView) => v.seats.reduce(
            (n, s) => n + s.exposures.flat().filter(t => t.type === 'joker').length,
            0,
        );
        if (countExposures(view) > countExposures(prev) || countExposedJokers(view) < countExposedJokers(prev)) {
            soundEngine.playCallChime();
            return;
        }

        if (view.discards.length > prev.discards.length) {
            soundEngine.playTileDiscard();
            const discard = view.discards[view.discards.length - 1];
            const mySeat = view.seats[view.mySeat];
            if (
                view.phase === 'call'
                && view.currentPlayerIndex !== view.mySeat
                && mySeat
                && canCallDiscard(seatAsPlayer(mySeat), discard)
            ) {
                setTimeout(() => soundEngine.playCallChime(), 110);
            }
        }
    }, [view]);

    useEffect(() => {
        if (!showCard) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setShowCard(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [showCard]);

    // Auto-scroll the discard tray so the latest tile is always visible.
    const discardCount = view?.discards.length ?? 0;
    useEffect(() => {
        const el = discardsContainerRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [discardCount]);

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

    const latestDiscard = view && view.discards.length > 0
        ? view.discards[view.discards.length - 1]
        : null;
    const canInspectCall = Boolean(
        view
        && view.phase === 'call'
        && view.currentPlayerIndex !== view.mySeat
        && latestDiscard !== null,
    );
    const showCallCountdown = canInspectCall && callBarDurationMs !== null && callBarDurationMs > 0;

    // Live remaining-seconds counter for the `Hold (Xs)` button, frozen while held.
    useEffect(() => {
        if (!showCallCountdown) return;
        if (isPaused) {
            callRemainingRef.current = Math.max(
                0,
                callRemainingRef.current - (Date.now() - callTickAtRef.current),
            );
            return;
        }
        callTickAtRef.current = Date.now();
        const intervalId = window.setInterval(() => {
            const rem = Math.max(0, callRemainingRef.current - (Date.now() - callTickAtRef.current));
            setCallCountdownSec(Math.ceil(rem / 1000));
        }, 200);
        return () => window.clearInterval(intervalId);
    }, [showCallCountdown, isPaused, discardCount]);

    if (!view || !mySeatView) return null;

    const activeCard = view.customCard ?? getCardById(view.cardId);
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

    const handleSortHand = () => {
        soundEngine.playTileClick();
        setHandOrder(sortDiscardsForDisplay(orderedHand, 'grouped').map(t => t.id));
    };

    const handleTileClick = (tile: Tile) => {
        if (selectedTileIds.includes(tile.id)) {
            soundEngine.playTileClick();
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
                    soundEngine.playTileClick();
                    setSelectedTileIds([...selectedTileIds, tile.id]);
                }
            } else if (view.phase === 'call' && view.currentPlayerIndex !== view.mySeat) {
                // During a call window, allow selecting 2–4 tiles (including jokers)
                // to explicitly call a Pung, Kong, or Quint.
                if (selectedTileIds.length < 4) {
                    soundEngine.playTileClick();
                    setSelectedTileIds([...selectedTileIds, tile.id]);
                }
            } else {
                // Normal play, just 1 selection
                soundEngine.playTileClick();
                setSelectedTileIds([tile.id]);
            }
        }
    };

    const handleDiscard = () => {
        if (selectedTileIds.length !== 1 || view.phase !== 'discard' || view.currentPlayerIndex !== view.mySeat) return;
        transport.send({ type: 'discard', tileId: selectedTileIds[0] });
        setSelectedTileIds([]);
        setLastDrawnTileId(null);
    };

    // The human may call when someone else discarded and either their selected
    // hand tiles form a valid exposure, defaultCallTiles finds one, or they hold 2+ jokers.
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
    const canHumanExposeBySelection = canInspectCall
        && latestDiscard !== null
        && canCallDiscard(humanPlayer, latestDiscard);
    const twoJokerFallback = (() => {
        if (!canInspectCall || !latestDiscard || callTiles || !canHumanExposeBySelection) {
            return null;
        }
        const jokers = myHand.filter(t => t.type === 'joker').slice(0, 2);
        return jokers.length === 2 ? jokers : null;
    })();
    const callOptions = canInspectCall && latestDiscard
        ? getCallOptions(humanPlayer, latestDiscard)
        : [];
    const effectiveCallTiles = callTiles ?? twoJokerFallback;
    const canHumanCall = effectiveCallTiles !== null;
    const canHumanWinOnDiscard = canInspectCall
        && latestDiscard !== null
        && checkMahJong(humanPlayer, latestDiscard, activeCard.sections) !== null;

    const submitCallTiles = (tilesToCommit: Tile[]) => {
        pendingHumanCallDiscardCountRef.current = view.discards.length;
        transport.send({ type: 'call', handTileIds: tilesToCommit.map(t => t.id) });
        setSelectedTileIds([]);
        setStatusMessage(null);
    };

    const handleCall = () => {
        if (!effectiveCallTiles) return;
        submitCallTiles(effectiveCallTiles);
    };

    // Decline the discard: bots get their chance, then play moves on
    const handlePassCall = () => {
        if (view.phase !== 'call') return;
        transport.send({ type: 'passCall' });
        setSelectedTileIds([]);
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
        if (isPaused) transport.setPaused?.(false);
    };

    const handleSwapExposedJokerSlot = (ownerIndex: number, exposureIndex: number) => {
        if (!canSwapJokerNow) return;
        const targetJoker = findExposedJokersInView(view).find(
            j => j.ownerIndex === ownerIndex && j.exposureIndex === exposureIndex,
        );
        if (!targetJoker) return;
        const naturalTile =
            selectedTile && selectedTile.type !== 'joker' && getTileKey(selectedTile) === targetJoker.key
                ? selectedTile
                : myHand.find(t => t.type !== 'joker' && getTileKey(t) === targetJoker.key);
        if (!naturalTile) return;
        transport.send({
            type: 'jokerSwap',
            handTileId: naturalTile.id,
            ownerIndex,
            exposureIndex,
        });
        setSelectedTileIds([]);
        setStatusMessage('Swapped your tile for an exposed joker!');
        setTimeout(() => setStatusMessage(null), 3000);
        if (isPaused) transport.setPaused?.(false);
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
    };

    const handleStopCharleston = () => {
        transport.send({ type: 'stopCharleston' });
        setSelectedTileIds([]);
        setStatusMessage('Charleston stopped — courtesy pass next.');
        setTimeout(() => setStatusMessage(null), 3000);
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
                if (canHumanWinOnDiscard) return 'Mah Jong available! Call or Hold';
                if (canHumanCall) return 'Call, Hold, or Pass this discard';
                if (canInspectCall) return 'Decide to Hold or Pass this discard';
                return 'Waiting for calls…';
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
        setLastDrawnTileId(null);
    };

    const handleResetSession = () => {
        transport.send({ type: 'resetSession' });
        setSelectedTileIds([]);
        setStatusMessage(null);
        setHandOrder([]);
        setLastDrawnTileId(null);
    };

    const handleSelectCard = (cardId: CardId) => {
        if (!transport.setCard || cardId === view.cardId) return;
        try { localStorage.setItem(CARD_STORAGE_KEY, cardId); } catch { /* localStorage unavailable */ }
        transport.setCard(cardId);
        setSelectedTileIds([]);
        setHandOrder([]);
        setLastDrawnTileId(null);
        setStatusMessage(`Switched to ${getCardById(cardId).name} — new hand dealt.`);
        setTimeout(() => setStatusMessage(null), 3000);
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

    const canClaimDiscardIn3d =
        view.phase === 'call' && (canHumanWinOnDiscard || canHumanCall);
    const highlightTileKey = selectedTile ? getTileKey(selectedTile) : null;
    const displayDiscards2d = sortDiscardsForDisplay(view.discards, discardSortMode);
    const latestDiscardPreviewUrl = latestDiscard
        ? getTilePreviewDataUrl(latestDiscard, tileSetId)
        : '';
    const hoveredTooltipPreviewUrl = hoveredBoardTile
        ? getTilePreviewDataUrl(hoveredBoardTile.tile, tileSetId)
        : '';
    const hoveredDiscardCount = hoveredBoardTile
        ? view.discards.filter(d => getTileKey(d) === getTileKey(hoveredBoardTile.tile)).length
        : 0;

    return (
        <div className={`game-board${isPaused ? ' is-paused' : ''}${use3dScene ? ' has-3d-scene' : ''}`}>
            {use3dScene ? (
                <>
                    <div className="three-stage-layer">
                        <Suspense fallback={null}>
                            <LazyThreeTableCanvas
                                view={view}
                                orderedHand={orderedHand}
                                selectedTileIds={selectedTileIds}
                                lastDrawnTileId={lastDrawnTileId}
                                swappableJokersByOwner={swappableJokersByOwner}
                                canClaimDiscard={canClaimDiscardIn3d}
                                discardSortMode={discardSortMode}
                                highlightTileKey={highlightTileKey}
                                tileSetId={tileSetId}
                                matId={matId}
                                uiSkin={uiSkin}
                                onTileClick={handleTileClick}
                                onReorder={handleReorder}
                                onClaimLatestDiscard={canHumanWinOnDiscard ? handleCallMahJong : handleCall}
                                onSwapExposedJoker={handleSwapExposedJokerSlot}
                                onHoverBoardTile={setHoveredBoardTile}
                                onContextFailed={() => setWebglFailed(true)}
                            />
                        </Suspense>
                    </div>
                    {hoveredBoardTile && (
                        <div
                            className="three-tile-tooltip"
                            style={{ left: hoveredBoardTile.clientX, top: hoveredBoardTile.clientY }}
                            aria-hidden="true"
                        >
                            {hoveredTooltipPreviewUrl ? (
                                <img
                                    src={hoveredTooltipPreviewUrl}
                                    alt=""
                                    className="three-tile-tooltip-img"
                                />
                            ) : (
                                <MahJongTile tile={hoveredBoardTile.tile} />
                            )}
                            <span className="three-tile-tooltip-label">
                                {formatTileLabel(hoveredBoardTile.tile)}
                                {hoveredDiscardCount > 0 ? ` · ${hoveredDiscardCount} discarded` : ''}
                            </span>
                        </div>
                    )}
                    <div className="three-opponent-hud">
                        <OpponentSeat
                            seat={acrossSeat}
                            position="across"
                            skin={uiSkin}
                            isActive={isAcrossActive}
                            isEast={view.eastPlayerIndex === (view.mySeat + 2) % 4}
                            score={view.scores[(view.mySeat + 2) % 4] ?? 0}
                            swappableExposureIndices={swappableJokersByOwner.get((view.mySeat + 2) % 4)}
                            hudOnly
                        />
                        <OpponentSeat
                            seat={leftSeat}
                            position="left"
                            skin={uiSkin}
                            isActive={isLeftActive}
                            isEast={view.eastPlayerIndex === (view.mySeat + 3) % 4}
                            score={view.scores[(view.mySeat + 3) % 4] ?? 0}
                            swappableExposureIndices={swappableJokersByOwner.get((view.mySeat + 3) % 4)}
                            hudOnly
                        />
                        <OpponentSeat
                            seat={rightSeat}
                            position="right"
                            skin={uiSkin}
                            isActive={isRightActive}
                            isEast={view.eastPlayerIndex === (view.mySeat + 1) % 4}
                            score={view.scores[(view.mySeat + 1) % 4] ?? 0}
                            swappableExposureIndices={swappableJokersByOwner.get((view.mySeat + 1) % 4)}
                            hudOnly
                        />
                    </div>
                    <div className="three-callout-anchor">
                        <AnimatePresence>
                            {tableCallout && (
                                <motion.div
                                    key={tableCallout.id}
                                    className={`table-callout tone-${tableCallout.tone ?? 'gold'}`}
                                    role="status"
                                    initial={{ opacity: 0, y: 8, scale: 0.92 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: -6, scale: 0.95 }}
                                    transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                                >
                                    {tableCallout.text}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </>
            ) : (
                /* Layer 1: Tilted 3D perspective tabletop mat, standing opponent walls, & discard arena (2D/Mobile fallback) */
                <div className="table-perspective-stage">
                <div className="table-mat-surface">
                    <MatDecorationLayer matId={matId} />
                    <div className="table-mat-grid">
                        {uiSkin === 'palm-springs' && <DealerCoin />}
                        <OpponentSeat
                            seat={acrossSeat}
                            position="across"
                            skin={uiSkin}
                            isActive={isAcrossActive}
                            isEast={view.eastPlayerIndex === (view.mySeat + 2) % 4}
                            score={view.scores[(view.mySeat + 2) % 4] ?? 0}
                            swappableExposureIndices={swappableJokersByOwner.get((view.mySeat + 2) % 4)}
                        />
                        <OpponentSeat
                            seat={leftSeat}
                            position="left"
                            skin={uiSkin}
                            isActive={isLeftActive}
                            isEast={view.eastPlayerIndex === (view.mySeat + 3) % 4}
                            score={view.scores[(view.mySeat + 3) % 4] ?? 0}
                            swappableExposureIndices={swappableJokersByOwner.get((view.mySeat + 3) % 4)}
                        />

                        <div className="center-table">
                            <div className="discard-pile">
                                <AnimatePresence>
                                    {tableCallout && (
                                        <motion.div
                                            key={tableCallout.id}
                                            className={`table-callout tone-${tableCallout.tone ?? 'gold'}`}
                                            role="status"
                                            initial={{ opacity: 0, y: 8, scale: 0.92 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: -6, scale: 0.95 }}
                                            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                                        >
                                            {tableCallout.text}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                                {view.discards.length === 0 ? (
                                    <div className="empty-discards">No Discards Yet</div>
                                ) : (
                                    <div
                                        className={`recent-discards-container${view.discards.length > 42 ? ' is-dense' : ''}`}
                                        ref={discardsContainerRef}
                                    >
                                        {displayDiscards2d.map((tile) => {
                                            const isLatest = latestDiscard !== null && tile.id === latestDiscard.id;
                                            const isLatestClaimable = isLatest && view.phase === 'call';
                                            const clickable = isLatestClaimable && (canHumanWinOnDiscard || canHumanCall);
                                            const isMatch = !isLatest && highlightTileKey !== null && getTileKey(tile) === highlightTileKey;
                                            return (
                                                <motion.div
                                                    key={tile.id}
                                                    layout="position"
                                                    initial={{ opacity: 0, scale: 0.65, y: -14 }}
                                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                                                    className={`discarded-tile-wrapper${isLatest ? ' is-latest-discard' : ''}${isLatestClaimable ? ' latest-discard' : ''}${clickable ? ' is-clickable' : ''}${isMatch ? ' is-match-discard' : ''}`}
                                                >
                                                    <MahJongTile
                                                        tile={tile}
                                                        selected={isLatestClaimable}
                                                        onClick={clickable
                                                            ? (canHumanWinOnDiscard ? handleCallMahJong : handleCall)
                                                            : undefined}
                                                    />
                                                </motion.div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>

                        <OpponentSeat
                            seat={rightSeat}
                            position="right"
                            skin={uiSkin}
                            isActive={isRightActive}
                            isEast={view.eastPlayerIndex === (view.mySeat + 1) % 4}
                            score={view.scores[(view.mySeat + 1) % 4] ?? 0}
                            swappableExposureIndices={swappableJokersByOwner.get((view.mySeat + 1) % 4)}
                        />
                    </div>
                    <div className="table-mat-thickness" aria-hidden="true" />
                </div>
            </div>
            )}

            {/* Layer 2: Upright un-tilted HUD, overlays, & foreground player rack/controls */}
            <div className="table-top-hud">
                <div className={`phase-indicator title-glow${isMyActiveTurn ? ' is-my-turn' : ''}`}>
                    {getPhaseLabel()}
                </div>
                <div className="session-meta">
                    <span className="wall-counter">Hand #{view.handNumber}</span>
                    <span className="wall-counter">Wall: {view.wallCount}</span>
                    {latestDiscard && (
                        <button
                            type="button"
                            className={`last-discard-pill${canClaimDiscardIn3d ? ' is-claimable' : ''}`}
                            onClick={canClaimDiscardIn3d ? (canHumanWinOnDiscard ? handleCallMahJong : handleCall) : undefined}
                            disabled={!canClaimDiscardIn3d}
                            title={canClaimDiscardIn3d
                                ? `Click to claim ${formatTileLabel(latestDiscard)}`
                                : `Most recent discard: ${formatTileLabel(latestDiscard)}`}
                        >
                            {latestDiscardPreviewUrl && (
                                <img src={latestDiscardPreviewUrl} alt="" className="last-discard-thumb" />
                            )}
                            <span className="last-discard-text">
                                Last: <strong>{formatTileLabel(latestDiscard)}</strong>
                                {view.phase === 'call' && view.seats[view.currentPlayerIndex]
                                    ? ` · ${view.seats[view.currentPlayerIndex].name}`
                                    : ''}
                            </span>
                        </button>
                    )}
                    {view.discards.length > 1 && (
                        <button
                            type="button"
                            className={`discard-sort-btn${discardSortMode === 'grouped' ? ' is-grouped' : ''}`}
                            onClick={() => setDiscardSortMode(m => (m === 'chronological' ? 'grouped' : 'chronological'))}
                            title="Switch between chronological discard order and grouped by suit"
                        >
                            {discardSortMode === 'grouped' ? 'Discards: By Suit' : 'Discards: Order'}
                        </button>
                    )}
                </div>
                <AnimatePresence>
                    {isPaused && (
                        <motion.div
                            className="paused-banner"
                            role="status"
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.18 }}
                        >
                            {view.pausedBySeat !== undefined && view.pausedBySeat !== view.mySeat
                                ? `✋ Held by ${view.seats[view.pausedBySeat]?.name ?? 'Player'} — press Release Hold (H/P) to continue`
                                : view.phase === 'call'
                                    ? '✋ Discard held — take your time to Call, Pass, or Release Hold (H/P)'
                                    : 'Game paused — press Resume (H/P) to continue'}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="top-right-controls">
                {onReturnToLobby && (
                    <button
                        type="button"
                        className="action-btn lobby-nav-btn"
                        onClick={() => {
                            if (view.phase === 'end') {
                                onReturnToLobby();
                            } else {
                                setShowLobbyConfirm(true);
                            }
                        }}
                        title="Return to the Lobby or start a new game"
                    >
                        ← Lobby
                    </button>
                )}
                <button
                    type="button"
                    className="action-btn reference-btn"
                    onClick={() => setShowCard(s => !s)}
                    aria-expanded={showCard}
                    title="View winning hands reference card & switch cards"
                >
                    {activeCard.badge}{' '}
                    {activeCard.shortName.toLowerCase().endsWith('card')
                        ? activeCard.shortName
                        : `${activeCard.shortName} Card`}
                </button>
            </div>

            {/* Status Message */}
            <AnimatePresence>
                {statusMessage && (
                    <motion.div
                        className="status-message"
                        initial={{ opacity: 0, y: 12, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                    >
                        {statusMessage}
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Reference Card Overlay */}
            <AnimatePresence>
                {showCard && (
                    <motion.div
                        className="reference-overlay"
                        onClick={() => setShowCard(false)}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16 }}
                    >
                        <motion.div
                            className="reference-card-motion"
                            initial={{ opacity: 0, y: -12, scale: 0.985 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -8, scale: 0.985 }}
                            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
                        >
                            <WinningHandsReference
                                card={activeCard}
                                onSelectCard={transport.setCard ? handleSelectCard : undefined}
                                targetKey={targetKey}
                                onSelectTarget={handleSelectTarget}
                                onClose={() => setShowCard(false)}
                            />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Return-to-Lobby / New Game confirmation modal */}
            <AnimatePresence>
                {showLobbyConfirm && onReturnToLobby && (
                    <motion.div
                        className="end-overlay"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Return to lobby or start new game"
                        onClick={() => setShowLobbyConfirm(false)}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.16 }}
                    >
                        <motion.div
                            className="end-panel lobby-confirm-panel"
                            onClick={e => e.stopPropagation()}
                            initial={{ opacity: 0, scale: 0.94, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 8 }}
                            transition={{ type: 'spring', stiffness: 340, damping: 26 }}
                        >
                            <h2 className="end-title">Leave this hand?</h2>
                            <p className="end-detail">
                                {isMultiplayer
                                    ? 'Leaving disconnects you from this table and returns to the lobby to create or join a new room.'
                                    : 'Return to the lobby to pick a different card or start fresh, or deal a brand-new game right away.'}
                            </p>
                            <div className="end-actions">
                                <button
                                    type="button"
                                    className="action-btn primary-btn"
                                    onClick={() => {
                                        setShowLobbyConfirm(false);
                                        onReturnToLobby();
                                    }}
                                >
                                    Return to Lobby
                                </button>
                                {!isMultiplayer && (
                                    <button
                                        type="button"
                                        className="action-btn"
                                        onClick={() => {
                                            setShowLobbyConfirm(false);
                                            handleResetSession();
                                        }}
                                    >
                                        Deal New Game
                                    </button>
                                )}
                                <button
                                    type="button"
                                    className="action-btn"
                                    onClick={() => setShowLobbyConfirm(false)}
                                >
                                    Keep Playing
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* End of game */}
            <AnimatePresence>
                {view.phase === 'end' && (
                    <motion.div
                        className="end-overlay"
                        role="dialog"
                        aria-label="Game over"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        <motion.div
                            className={`end-panel${winner ? ' has-winner' : ''}`}
                            initial={{ opacity: 0, scale: 0.92, y: 16 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: 10 }}
                            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                        >
                            {winner && (
                                <div className="win-sparkles" aria-hidden="true">
                                    <span className="sparkle s1" />
                                    <span className="sparkle s2" />
                                    <span className="sparkle s3" />
                                    <span className="sparkle s4" />
                                    <span className="sparkle s5" />
                                    <span className="sparkle s6" />
                                </div>
                            )}
                            <h2 className="end-title">
                                {winner
                                    ? winner.playerIndex === view.mySeat
                                        ? `Hand #${view.handNumber} · 🀄 Mah Jong — You win! 🎉`
                                        : `Hand #${view.handNumber} · 🀄 ${view.seats[winner.playerIndex].name} wins`
                                    : `Hand #${view.handNumber} · Wall game — +10 pts to all players`}
                            </h2>
                            {winner && (
                                <p className="end-detail">
                                    {winner.section} #{winner.handNumber} ({activeCard.name}) · {winner.points} pts
                                    {(winner.selfDrawBonus ?? 0) > 0 && ` + ${winner.selfDrawBonus} self-draw`}
                                    {(winner.jokerlessBonus ?? 0) > 0 && ` + ${winner.jokerlessBonus} jokerless`}
                                    {((winner.selfDrawBonus ?? 0) > 0 || (winner.jokerlessBonus ?? 0) > 0) &&
                                        ` = +${winner.totalPoints ?? winner.points} pts`}
                                    {winner.selfDraw === false && winner.discarderIndex !== undefined && (
                                        <> · Off {view.seats[winner.discarderIndex]?.name ?? 'discard'}</>
                                    )}
                                </p>
                            )}
                            {winnerPlayer && (
                                <div className="end-hand">
                                    {[...winnerPlayer.exposures.flat(), ...(winnerPlayer.hand ?? [])].map((tile, idx) => (
                                        <div key={tile.id} className="exposure-tile-wrapper">
                                            <MahJongTile tile={tile} dealIndex={idx} />
                                        </div>
                                    ))}
                                </div>
                            )}
                            <div className="session-scoreboard" aria-label="Session scoreboard">
                                <div className="scoreboard-row scoreboard-head">
                                    <span>Player</span>
                                    <span>Hand #{view.handNumber}</span>
                                    <span>Total</span>
                                </div>
                                {view.seats.map((seat, idx) => {
                                    const delta = view.lastHandDelta?.[idx] ?? 0;
                                    const total = view.scores[idx] ?? 0;
                                    return (
                                        <div
                                            key={seat.id}
                                            className={`scoreboard-row${idx === winner?.playerIndex ? ' is-winner' : ''}`}
                                        >
                                            <span className="scoreboard-name">
                                                {seat.name}
                                                {idx === view.mySeat && ' (You)'}
                                                {idx === view.eastPlayerIndex && <span className="east-pill" title="East (Dealer)">E</span>}
                                            </span>
                                            <span className={`scoreboard-num${scoreClass(delta)}`}>{formatScore(delta)}</span>
                                            <span className={`scoreboard-num scoreboard-total${scoreClass(total)}`}>{formatScore(total)}</span>
                                        </div>
                                    );
                                })}
                            </div>
                            <div className="end-actions">
                                <button className="action-btn primary-btn" onClick={handleNewGame}>
                                    Next Hand (Hand #{view.handNumber + 1})
                                </button>
                                <button className="action-btn" onClick={handleResetSession}>
                                    Reset Session
                                </button>
                                {onReturnToLobby && (
                                    <button className="action-btn" onClick={onReturnToLobby}>
                                        Back to Lobby
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Bottom Area: Human Player */}
            <div className={`human-player-area${isMyActiveTurn ? ' is-active-seat' : ''}`}>
                {!use3dScene && (
                    <ExposureDisplay
                        exposures={humanPlayer.exposures}
                        swappableExposureIndices={swappableJokersByOwner.get(view.mySeat)}
                    />
                )}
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
                <div className="tile-count">
                    {view.eastPlayerIndex === view.mySeat && <span className="east-pill" title="You are East (Dealer)">East</span>}
                    <span>Your tiles: {humanPlayer.hand.length}</span>
                    <span className={`seat-score${scoreClass(view.scores[view.mySeat] ?? 0)}`} title="Your session score">
                        Score: {formatScore(view.scores[view.mySeat] ?? 0)}
                    </span>
                    <button
                        type="button"
                        className="sort-hand-btn"
                        onClick={handleSortHand}
                        title="Sort hand by suit (Dots, Bams, Craks, Winds, Dragons, Flowers, Jokers)"
                    >
                        ⇅ Sort
                    </button>
                </div>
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
                            {Boolean(transport.setPaused) && (
                                <button
                                    className={`action-btn pause-btn ${isPaused ? 'is-paused' : ''}`}
                                    onClick={handleTogglePause}
                                    aria-pressed={isPaused}
                                    aria-label={isPaused ? 'Resume game' : 'Pause game'}
                                    title={isPaused ? 'Resume the game clock (H/P)' : 'Pause the game to study the table (H/P)'}
                                >
                                    {isPaused ? '▶ Resume' : '⏸ Pause'}
                                </button>
                            )}
                        </>
                    ) : (
                        <>
                            {(!isNarrow || view.phase !== 'call') && (
                                <button
                                    className={`action-btn discard-btn${selectedTileIds.length === 1 && view.phase === 'discard' && view.currentPlayerIndex === view.mySeat ? ' discard-ready' : ''}`}
                                    disabled={selectedTileIds.length !== 1 || view.phase !== 'discard' || view.currentPlayerIndex !== view.mySeat}
                                    onClick={handleDiscard}
                                >
                                    {isNarrow ? 'Discard' : 'Discard Selected'}
                                </button>
                            )}
                            {(!isNarrow || view.phase === 'call') && (
                            <div className="call-btn-wrap">
                                {!selectedCallTiles && callOptions.length > 1 ? (
                                    <div className="call-options-row" role="group" aria-label="Call exposure options">
                                        {callOptions.map(opt => (
                                            <button
                                                key={opt.kind}
                                                className="action-btn call-btn call-ready"
                                                onClick={() => submitCallTiles(opt.handTiles)}
                                                title={opt.jokersUsed > 0
                                                    ? `Call ${opt.kind} using ${opt.jokersUsed} joker${opt.jokersUsed > 1 ? 's' : ''}`
                                                    : `Call ${opt.kind} using natural tiles`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                ) : (
                                    <button
                                        className={`action-btn call-btn ${canHumanCall ? 'call-ready' : ''}`}
                                        disabled={!canHumanCall}
                                        onClick={handleCall}
                                        title={canHumanCall
                                            ? 'Click to call, or select 2–4 matching tiles/jokers first to choose a Pung, Kong, or Quint'
                                            : view.phase === 'call'
                                                ? 'Need 2+ matching tiles/jokers in hand to call this discard'
                                                : undefined}
                                    >
                                        {selectedCallTiles
                                            ? selectedCallTiles.length === 2
                                                ? 'Call Pung'
                                                : selectedCallTiles.length === 3
                                                    ? 'Call Kong'
                                                    : 'Call Quint'
                                            : callOptions.length === 1
                                                ? callOptions[0].label
                                                : 'Call Discard'}
                                    </button>
                                )}
                                {showCallCountdown && (
                                    <span
                                        key={`call-${view.discards.length}-${callBarDurationMs}`}
                                        className={`call-countdown${isPaused ? ' is-paused' : ''}`}
                                        style={{ animationDuration: `${callBarDurationMs}ms` }}
                                        aria-hidden="true"
                                    />
                                )}
                            </div>
                            )}
                            {view.phase !== 'end' && Boolean(transport.setPaused) && (
                                <button
                                    className={`action-btn pause-btn ${isPaused ? 'is-paused' : showCallCountdown ? 'hold-ready' : ''}`}
                                    onClick={handleTogglePause}
                                    aria-pressed={isPaused}
                                    aria-label={showCallCountdown
                                        ? (isPaused ? 'Release hold' : 'Hold discard decision timer')
                                        : (isPaused ? 'Resume game' : 'Pause game')}
                                    title={showCallCountdown
                                        ? (isPaused ? 'Release hold and resume countdown (H/P)' : 'Hold the discard timer so you have time to decide (H/P)')
                                        : (isPaused ? 'Resume the game clock (H/P)' : 'Pause the game to study the table (H/P)')}
                                >
                                    {showCallCountdown
                                        ? (isPaused
                                            ? '▶ Release Hold'
                                            : `✋ Hold (${callCountdownSec ?? Math.ceil((callBarDurationMs ?? 7000) / 1000)}s)`)
                                        : (isPaused ? '▶ Resume' : '⏸ Pause')}
                                </button>
                            )}
                            <button
                                className={`action-btn pass-btn${view.phase !== 'call' ? ' is-hidden-slot' : ''}`}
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
                            {(!isNarrow || view.phase !== 'call' || canHumanWinOnDiscard) && (
                                <button
                                    className={`action-btn primary-btn mahjong-btn${canHumanWinOnDiscard ? ' call-ready' : ''}`}
                                    onClick={handleCallMahJong}
                                >
                                    MAH JONG!
                                </button>
                            )}
                        </>
                    )}
                </div>
                {!use3dScene && (
                    <PlayerHand
                        hand={orderedHand}
                        onTileClick={handleTileClick}
                        selectedTileIds={selectedTileIds}
                        highlightedTileId={lastDrawnTileId}
                        onReorder={handleReorder}
                    />
                )}
            </div>
        </div>
    );
};
