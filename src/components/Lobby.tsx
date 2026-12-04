import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { LobbyState } from '../net/types';
import { CARDS, type MahjongCard } from '../engine/cardData';
import {
    exportCardToJson,
    loadSavedCustomCards,
    saveCustomCardToStorage,
} from '../engine/customCardLoader';
import { parseCustomCardFile } from '../engine/cardTextCompiler';
import { clearStoredSession, RemoteConnection } from '../net/remoteTransport';
import { detectRemote } from '../net/createTransport';
import { GameBoard } from './GameBoard';
import './Lobby.css';

// Multiplayer entry point. Owns the single RemoteConnection for the page,
// renders the Home screen (Create / Join by code) and the waiting room (seat
// list, add bot, pick dealer, start), and hands off to GameBoard once the
// server says the game has started. Single-player never mounts this — App
// renders GameBoard directly when the page isn't in remote mode.

const SeatRow: React.FC<{
    lobby: LobbyState;
    seat: LobbyState['seats'][number];
    onAddBot: (seat: number) => void;
    onRemove: (seat: number) => void;
    onSetEast: (seat: number) => void;
}> = ({ seat, onAddBot, onRemove, onSetEast }) => (
    <div className={`lobby-seat occupant-${seat.occupant}`}>
        <span className="seat-index">Seat {seat.index + 1}</span>
        <span className="seat-name">
            {/* A "human" occupant means a live socket holds the seat, so the
                green dot doubles as a connection indicator for human players. */}
            {seat.occupant === 'human' && (
                <span className="seat-conn-dot" title="Connected" aria-label="Connected" />
            )}
            {seat.occupant === 'empty' ? '— empty —' : seat.name}
            {seat.isYou && ' (you)'}
            {seat.isEast && <span className="east-badge" title="Dealer (East)">East</span>}
        </span>
        <span className="seat-actions">
            {seat.occupant === 'empty' && (
                <button className="lobby-btn small" onClick={() => onAddBot(seat.index)}>Add bot</button>
            )}
            {seat.occupant === 'bot' && (
                <button className="lobby-btn small ghost" onClick={() => onRemove(seat.index)}>Remove</button>
            )}
            {seat.occupant !== 'empty' && !seat.isEast && (
                <button className="lobby-btn small ghost" onClick={() => onSetEast(seat.index)}>Make East</button>
            )}
        </span>
    </div>
);

function readInviteRoomCode(): string {
    try {
        const params = new URLSearchParams(window.location.search);
        return (params.get('room') ?? '').trim().toUpperCase().slice(0, 6);
    } catch {
        return '';
    }
}

function buildInviteUrl(code: string): string {
    const url = new URL(window.location.href);
    url.searchParams.set('room', code);
    return url.toString();
}

function clearInviteFromUrl(): void {
    try {
        const url = new URL(window.location.href);
        if (!url.searchParams.has('room')) return;
        url.searchParams.delete('room');
        window.history.replaceState({}, '', url.toString());
    } catch {
        // Ignore history errors on restricted origins.
    }
}

export const Lobby: React.FC = () => {
    const choice = useMemo(() => detectRemote(), []);
    const initialInvite = useMemo(() => readInviteRoomCode(), []);
    // The connection is replaceable: leaving a room disconnects the current
    // socket (the server frees the seat on disconnect) and spins up a fresh
    // one, dropping the client back to the Home screen.
    const [connection, setConnection] = useState(() => new RemoteConnection(choice.url));
    const [lobby, setLobby] = useState<LobbyState | null>(null);
    const [name, setName] = useState('');
    const [joinCode, setJoinCode] = useState(initialInvite);
    const [invitedRoom, setInvitedRoom] = useState(initialInvite);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState<'code' | 'link' | null>(null);
    const [savedCustomCards, setSavedCustomCards] = useState<MahjongCard[]>(() => loadSavedCustomCards());
    const customCardInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const offLobby = connection.onLobby(setLobby);
        const offError = connection.onError(msg => {
            setError(msg);
            setTimeout(() => setError(null), 4000);
        });
        // If an automatic rejoin fails (e.g. the game ended or a bot took over
        // while disconnected), drop back to the Home screen so the error banner
        // is visible instead of leaving the player on a dead board.
        const offRejoinFailed = connection.onRejoinFailed(() => {
            setLobby(null);
        });
        return () => { offLobby(); offError(); offRejoinFailed(); };
    }, [connection]);

    useEffect(() => () => connection.dispose(), [connection]);

    // Leave the room: replacing the connection triggers the unmount effect's
    // cleanup on the old one (disconnecting the socket, which frees the seat
    // server-side), and the null lobby drops us back to the Home screen.
    const leaveRoom = () => {
        clearStoredSession();
        clearInviteFromUrl();
        setConnection(new RemoteConnection(choice.url));
        setLobby(null);
        setInvitedRoom('');
        setJoinCode('');
        setError(null);
        setCopied(null);
    };

    // Once the game starts, the board takes over the same connection/socket.
    if (lobby?.started) {
        return (
            <GameBoard
                transport={connection.transport}
                onReturnToLobby={leaveRoom}
                isMultiplayer
            />
        );
    }

    const create = () => connection.sendLobby({ type: 'create', name: name.trim() || undefined });
    const join = () => {
        if (!joinCode.trim()) return;
        connection.sendLobby({ type: 'join', code: joinCode.trim(), name: name.trim() || undefined });
    };

    // Home: not in a room yet.
    if (!lobby) {
        return (
            <div className="lobby-shell">
                <div className="lobby-card">
                    <h1 className="lobby-title">American Mah Jong</h1>
                    <p className="lobby-subtitle">
                        {invitedRoom
                            ? `You're invited to join room ${invitedRoom}.`
                            : 'Play a real 4-handed game with friends.'}
                    </p>
                    <label className="lobby-field">
                        <span>Your name</span>
                        <input
                            value={name}
                            onChange={e => setName(e.target.value)}
                            placeholder="Player"
                            maxLength={16}
                            autoFocus={Boolean(invitedRoom)}
                            onKeyDown={e => { if (e.key === 'Enter' && invitedRoom) join(); }}
                        />
                    </label>
                    {invitedRoom ? (
                        <>
                            <button className="lobby-btn primary" onClick={join}>
                                Join room {invitedRoom}
                            </button>
                            <div className="lobby-divider">or start a different table</div>
                            <div className="lobby-join-row">
                                <input
                                    className="lobby-code-input"
                                    value={joinCode}
                                    onChange={e => {
                                        const next = e.target.value.toUpperCase();
                                        setJoinCode(next);
                                        setInvitedRoom(next.trim());
                                    }}
                                    placeholder="CODE"
                                    maxLength={6}
                                    onKeyDown={e => { if (e.key === 'Enter') join(); }}
                                />
                                <button
                                    className="lobby-btn"
                                    onClick={() => {
                                        clearInviteFromUrl();
                                        setInvitedRoom('');
                                        create();
                                    }}
                                >
                                    Create room
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <button className="lobby-btn primary" onClick={create}>Create a room</button>
                            <div className="lobby-divider">or join by code</div>
                            <div className="lobby-join-row">
                                <input
                                    className="lobby-code-input"
                                    value={joinCode}
                                    onChange={e => setJoinCode(e.target.value.toUpperCase())}
                                    placeholder="CODE"
                                    maxLength={6}
                                    onKeyDown={e => { if (e.key === 'Enter') join(); }}
                                />
                                <button className="lobby-btn" onClick={join}>Join</button>
                            </div>
                        </>
                    )}
                    {error && <div className="lobby-error" role="alert">{error}</div>}
                </div>
            </div>
        );
    }

    // Waiting room.
    const allFilled = lobby.seats.every(s => s.occupant !== 'empty');

    const copyText = async (text: string, kind: 'code' | 'link') => {
        try {
            await navigator.clipboard.writeText(text);
            setCopied(kind);
            setTimeout(() => setCopied(prev => (prev === kind ? null : prev)), 1800);
        } catch {
            // Clipboard can be blocked (insecure origin / denied permission);
            // the code stays visible on screen, so this is a soft failure.
        }
    };

    const copyCode = () => copyText(lobby.code, 'code');
    const copyInviteLink = () => copyText(buildInviteUrl(lobby.code), 'link');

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
            connection.sendLobby({ type: 'setCustomCard', card: res.card });
        } catch {
            setError('Could not read the selected card file.');
            setTimeout(() => setError(null), 4000);
        }
    };

    const handleExportSelectedCard = () => {
        const selected =
            lobby.customCard ??
            savedCustomCards.find(c => lobby.cardId === c.id || lobby.cardId.endsWith(`-${c.id}`)) ??
            CARDS.find(c => c.id === lobby.cardId) ??
            CARDS[0];
        const json = exportCardToJson(selected);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${selected.id}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const lobbyCardOptions: Array<{ card: MahjongCard; isCustom: boolean; isRoomCard: boolean }> = [
        ...CARDS.map(card => ({ card, isCustom: false, isRoomCard: false })),
        ...savedCustomCards.map(card => ({ card, isCustom: true, isRoomCard: false })),
    ];
    if (
        lobby.customCard &&
        !savedCustomCards.some(c => lobby.cardId.endsWith(`-${c.id}`) || c.id === lobby.customCard?.id)
    ) {
        lobbyCardOptions.push({ card: lobby.customCard, isCustom: true, isRoomCard: true });
    }

    return (
        <div className="lobby-shell">
            <div className="lobby-card wide">
                <div className="lobby-header-row">
                    <h1 className="lobby-title">Waiting room</h1>
                    <button
                        className="lobby-btn small ghost lobby-leave-btn"
                        onClick={leaveRoom}
                        title="Leave this room and return to the start screen"
                    >
                        ← Leave room
                    </button>
                </div>
                <div className="lobby-invite-bar">
                    <div className="lobby-invite-code-group">
                        <span className="lobby-invite-label">Room code</span>
                        <span className="lobby-code-display">{lobby.code}</span>
                    </div>
                    <div className="lobby-invite-actions">
                        <button
                            className="lobby-copy-btn primary-copy"
                            onClick={copyInviteLink}
                            title="Copy direct invite link with room code pre-filled"
                            aria-label={copied === 'link' ? 'Invite link copied' : 'Copy invite link'}
                        >
                            {copied === 'link' ? '✓ Link copied' : 'Copy invite link'}
                        </button>
                        <button
                            className="lobby-copy-btn"
                            onClick={copyCode}
                            title="Copy join code to clipboard"
                            aria-label={copied === 'code' ? 'Join code copied' : 'Copy join code'}
                        >
                            {copied === 'code' ? '✓ Copied' : 'Copy code'}
                        </button>
                    </div>
                </div>
                <div className="lobby-seats">
                    {lobby.seats.map(seat => (
                        <SeatRow
                            key={seat.index}
                            lobby={lobby}
                            seat={seat}
                            onAddBot={s => connection.sendLobby({ type: 'addBot', seat: s })}
                            onRemove={s => connection.sendLobby({ type: 'removeSeat', seat: s })}
                            onSetEast={s => connection.sendLobby({ type: 'setEast', seat: s })}
                        />
                    ))}
                </div>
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
                                title="Load a local custom card .json or .txt shorthand file for everyone in this room"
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
                        {lobbyCardOptions.map(({ card, isCustom, isRoomCard }) => {
                            const handCount = card.sections.reduce((n, s) => n + s.hands.length, 0);
                            const selected = isRoomCard
                                ? lobby.cardId === card.id
                                : isCustom
                                    ? lobby.cardId === card.id || lobby.cardId.endsWith(`-${card.id}`)
                                    : lobby.cardId === card.id;
                            return (
                                <button
                                    key={card.id}
                                    type="button"
                                    className={`lobby-card-option${selected ? ' is-selected' : ''}`}
                                    onClick={() => {
                                        if (isCustom) {
                                            connection.sendLobby({ type: 'setCustomCard', card });
                                        } else {
                                            connection.sendLobby({ type: 'setCard', cardId: card.id });
                                        }
                                    }}
                                    aria-pressed={selected}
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
                    className="lobby-btn primary"
                    disabled={!allFilled}
                    onClick={() => connection.sendLobby({ type: 'start' })}
                    title={allFilled ? undefined : 'Fill every seat (with players or bots) to start'}
                >
                    Start game
                </button>
                {error && <div className="lobby-error" role="alert">{error}</div>}
            </div>
        </div>
    );
};
