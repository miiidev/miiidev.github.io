const HEX = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;

const channel = (byte: string): number => {
  const c = parseInt(byte, 16) / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

/** WCAG 2.x relative luminance of a #rrggbb colour. */
export function relativeLuminance(hex: string): number {
  const match = HEX.exec(hex);
  if (!match) throw new Error(`Expected a #rrggbb colour, got "${hex}"`);
  const [r, g, b] = match.slice(1).map(channel);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio between two #rrggbb colours (1 to 21). */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Reads `--color-<name>: #rrggbb` declarations from CSS into { name: hex }. */
export function readColorTokens(css: string): Readonly<Record<string, string>> {
  const tokens = Array.from(css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-f]{6})\b/gi), ([, name, hex]) => [name, hex]);
  return Object.freeze(Object.fromEntries(tokens));
}
