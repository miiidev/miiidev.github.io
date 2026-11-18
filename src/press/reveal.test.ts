import { describe, expect, it } from 'vitest';
import { initialRevealState } from './reveal';

describe('initialRevealState', () => {
  it('arms an element that starts below the viewport, so it can be set as it arrives', () => {
    expect(initialRevealState({ top: 1400, viewportHeight: 900, tier: 'flat' })).toBe('armed');
  });

  it('leaves an element already on screen exactly as it is (never hide visible content)', () => {
    expect(initialRevealState({ top: 300, viewportHeight: 900, tier: 'full' })).toBe('static');
  });

  it('leaves elements above the viewport (deep links, reloads) alone', () => {
    expect(initialRevealState({ top: -500, viewportHeight: 900, tier: 'full' })).toBe('static');
  });

  it('never arms anything in the calm tier', () => {
    expect(initialRevealState({ top: 1400, viewportHeight: 900, tier: 'calm' })).toBe('static');
  });
});
