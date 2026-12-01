import { describe, it, expect, afterEach } from 'vitest';
import { isSoundMuted, setSoundMuted, soundEngine, subscribeSoundMuted } from './soundEngine';

afterEach(() => {
    setSoundMuted(false);
});

describe('soundEngine', () => {
    it('tracks mute state and notifies subscribers on change', () => {
        expect(isSoundMuted()).toBe(false);

        let notifications = 0;
        const unsub = subscribeSoundMuted(() => { notifications++; });

        setSoundMuted(true);
        expect(isSoundMuted()).toBe(true);
        expect(notifications).toBe(1);

        // Setting the same value is a no-op
        setSoundMuted(true);
        expect(notifications).toBe(1);

        setSoundMuted(false);
        expect(isSoundMuted()).toBe(false);
        expect(notifications).toBe(2);

        unsub();
    });

    it('safely no-ops when Web Audio is unavailable (e.g. Node/Vitest)', () => {
        expect(() => {
            soundEngine.playTileClick();
            soundEngine.playTileDiscard();
            soundEngine.playTileShuffle();
            soundEngine.playCallChime();
            soundEngine.playMahjongFanfare();
            soundEngine.playWallGame();
        }).not.toThrow();
    });
});
