import { describe, it, expect } from 'vitest';
import { initializeGame } from '../engine/game';
import { viewFor } from './viewFor';

// viewFor is the hidden-information boundary; here we cover the call-window
// countdown plumbing added for the Call-button ring. The remaining ms is
// owned by the authority's clock and threaded through as the third argument;
// the view should only surface it during the actual call phase.

describe('viewFor callWindowMs', () => {
    it('exposes callWindowMs during the call phase', () => {
        const base = initializeGame(['You', 'B1', 'B2', 'B3']);
        const state = { ...base, phase: 'call' as const };
        const view = viewFor(state, 0, 4200);
        expect(view.callWindowMs).toBe(4200);
    });

    it('omits callWindowMs outside the call phase even if one is supplied', () => {
        const base = initializeGame(['You', 'B1', 'B2', 'B3']);
        // A stale countdown value must not leak into a non-call view.
        const view = viewFor({ ...base, phase: 'discard' as const }, 0, 4200);
        expect(view.callWindowMs).toBeUndefined();
    });

    it('omits callWindowMs when the authority supplies none', () => {
        const base = initializeGame(['You', 'B1', 'B2', 'B3']);
        const view = viewFor({ ...base, phase: 'call' as const }, 0);
        expect(view.callWindowMs).toBeUndefined();
    });

    it('exposes the active cardId and session scoring fields on the view', () => {
        const base = initializeGame(['You', 'B1', 'B2', 'B3'], {
            cardId: 'high-stakes',
            handNumber: 3,
            scores: [150, -50, -50, -50],
        });
        const view = viewFor({ ...base, lastHandDelta: [150, -50, -50, -50] }, 0);
        expect(view.cardId).toBe('high-stakes');
        expect(view.handNumber).toBe(3);
        expect(view.scores).toEqual([150, -50, -50, -50]);
        expect(view.lastHandDelta).toEqual([150, -50, -50, -50]);
    });

    it('surfaces paused state and pausedBySeat only while paused', () => {
        const base = initializeGame(['You', 'B1', 'B2', 'B3']);
        const pausedView = viewFor(base, 0, undefined, true, 0);
        expect(pausedView.paused).toBe(true);
        expect(pausedView.pausedBySeat).toBe(0);

        const resumedView = viewFor(base, 0, undefined, false, 0);
        expect(resumedView.paused).toBe(false);
        expect(resumedView.pausedBySeat).toBeUndefined();
    });
});
