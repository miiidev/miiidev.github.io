import { CanvasTexture, LinearFilter, type Texture } from 'three';

const SIZE_PX = 256;
/** Where the baseline sits in the em box (0 top, 1 bottom). */
const BASELINE = 0.8;
export const GLYPH_FONT = `800 ${SIZE_PX}px "Bricolage Grotesque Variable"`;

export interface Glyph {
  char: string;
  /** Advance width in em: the sort body's width. */
  advance: number;
  /** White, mirrored glyph on transparent: used as the face's alpha map. */
  texture: Texture;
}

/**
 * Draws one glyph as type has it: mirrored, filling its em box, so the sort's face reads as the
 * reverse of the print. White on transparent, used as an alpha map.
 */
export function makeGlyph(char: string): Glyph {
  const measure = document.createElement('canvas').getContext('2d')!;
  measure.font = GLYPH_FONT;
  const advancePx = Math.max(measure.measureText(char).width, SIZE_PX * 0.2);
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(advancePx);
  canvas.height = SIZE_PX;
  const ctx = canvas.getContext('2d')!;
  ctx.font = GLYPH_FONT;
  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'alphabetic';
  ctx.translate(canvas.width, 0);
  ctx.scale(-1, 1);
  ctx.fillText(char, 0, SIZE_PX * BASELINE);
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  return { char, advance: advancePx / SIZE_PX, texture };
}
