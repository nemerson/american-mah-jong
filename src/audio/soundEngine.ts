// Procedural Web Audio API sound effects for tactile tile & table feedback.
// Synthesized in real time (zero external audio files or network fetches),
// lazily creating/resuming an AudioContext on user interaction and safely
// no-oping in headless/test environments without Web Audio.

const MUTE_STORAGE_KEY = 'amj-sound-muted';

let mutedState = (() => {
    try {
        return typeof localStorage !== 'undefined' && localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
    } catch {
        return false;
    }
})();

const muteListeners = new Set<() => void>();

export function isSoundMuted(): boolean {
    return mutedState;
}

export function setSoundMuted(muted: boolean): void {
    if (mutedState === muted) return;
    mutedState = muted;
    try {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
        }
    } catch { /* localStorage unavailable */ }
    for (const cb of muteListeners) cb();
}

export function subscribeSoundMuted(cb: () => void): () => void {
    muteListeners.add(cb);
    return () => { muteListeners.delete(cb); };
}

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
    if (mutedState || typeof window === 'undefined') return null;
    const w = window as unknown as {
        AudioContext?: typeof AudioContext;
        webkitAudioContext?: typeof AudioContext;
    };
    const Ctor = w.AudioContext ?? w.webkitAudioContext;
    if (!Ctor) return null;
    if (!sharedCtx) sharedCtx = new Ctor();
    if (sharedCtx.state === 'suspended') {
        void sharedCtx.resume().catch(() => {});
    }
    return sharedCtx;
}

function playNoiseBurst(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    filterFreq: number,
    q: number,
    peakGain: number,
): void {
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (length * 0.35));
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, startTime);
    filter.Q.setValueAtTime(q, startTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(peakGain, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(startTime);
    src.stop(startTime + duration);
}

function playTone(
    ctx: AudioContext,
    startTime: number,
    duration: number,
    freqStart: number,
    freqEnd: number,
    type: OscillatorType,
    peakGain: number,
): void {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, startTime);
    if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(freqEnd, startTime + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration);
}

export const soundEngine = {
    /** Crisp ivory tap when selecting/deselecting a tile. */
    playTileClick(): void {
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        playNoiseBurst(ctx, now, 0.025, 2200, 2.2, 0.08);
        playTone(ctx, now, 0.035, 1950, 1400, 'triangle', 0.05);
    },

    /** Warm tile clack on felt when a tile is discarded. */
    playTileDiscard(): void {
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        playNoiseBurst(ctx, now, 0.055, 1100, 1.4, 0.14);
        playTone(ctx, now, 0.065, 420, 175, 'sine', 0.12);
    },

    /** Rapid staggered tile clacks for Charleston passes and fresh deals. */
    playTileShuffle(): void {
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const offsets = [0, 0.04, 0.085, 0.13, 0.175];
        offsets.forEach((offset, idx) => {
            const pitch = 950 + (idx % 3) * 280;
            playNoiseBurst(ctx, now + offset, 0.04, pitch, 1.6, 0.075);
            playTone(ctx, now + offset, 0.045, 340 + idx * 35, 210, 'triangle', 0.045);
        });
    },

    /** Two-note wooden/bell chime for calls, joker swaps, and call-ready alerts. */
    playCallChime(): void {
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        playTone(ctx, now, 0.14, 783.99, 783.99, 'sine', 0.09);        // G5
        playTone(ctx, now + 0.075, 0.18, 987.77, 987.77, 'sine', 0.09); // B5
    },

    /** Celebratory pentatonic arpeggio when Mahjong is declared. */
    playMahjongFanfare(): void {
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        const notes = [523.25, 659.25, 783.99, 880.0, 1046.5]; // C5 E5 G5 A5 C6
        notes.forEach((freq, i) => {
            const t = now + i * 0.085;
            const dur = i === notes.length - 1 ? 0.45 : 0.22;
            playTone(ctx, t, dur, freq, freq, 'triangle', 0.09);
            playTone(ctx, t, dur * 0.7, freq * 2, freq * 2, 'sine', 0.025);
        });
    },

    /** Subdued descending two-note chime when the wall runs out. */
    playWallGame(): void {
        const ctx = getAudioContext();
        if (!ctx) return;
        const now = ctx.currentTime;
        playTone(ctx, now, 0.22, 329.63, 329.63, 'sine', 0.07);        // E4
        playTone(ctx, now + 0.14, 0.32, 261.63, 261.63, 'sine', 0.07); // C4
    },
};
