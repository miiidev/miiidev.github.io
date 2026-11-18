import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { contrastRatio, readColorTokens, relativeLuminance } from './color';

describe('relativeLuminance', () => {
  it('is 0 for black and 1 for white', () => {
    expect(relativeLuminance('#000000')).toBe(0);
    expect(relativeLuminance('#ffffff')).toBe(1);
  });

  it('rejects malformed colours', () => {
    expect(() => relativeLuminance('blue')).toThrow('Expected a #rrggbb colour');
  });
});

describe('contrastRatio', () => {
  it('is 21 for black on white, symmetric', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21);
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21);
  });
});

describe('design tokens (read from src/styles/tokens.css)', () => {
  const css = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8');
  const t = readColorTokens(css);

  const text: [string, string, string][] = [
    ['lead', 'ground', 'body text on the galley'],
    ['lead-soft', 'ground', 'secondary text on the galley'],
    ['ink', 'ground', 'ink impressions and links on the galley'],
    ['mark-text', 'ground', 'proofreader text marks on the galley'],
    ['lead', 'paper', 'body text on a proof'],
    ['ink', 'paper', 'ink on a proof'],
    ['paper', 'ink', 'paper-coloured text on an ink field'],
  ];

  it.each(text)('%s on %s meets AA for text (4.5:1): %s', (fg, bg) => {
    expect(contrastRatio(t[fg], t[bg])).toBeGreaterThanOrEqual(4.5);
  });

  it('vermillion UI marks (focus rings, states) meet 3:1 against the galley', () => {
    expect(contrastRatio(t.mark, t.ground)).toBeGreaterThanOrEqual(3);
  });

  it('reads every token it checks', () => {
    for (const name of ['ground', 'paper', 'lead', 'lead-soft', 'ink', 'mark', 'mark-text']) {
      expect(t[name], name).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
});
