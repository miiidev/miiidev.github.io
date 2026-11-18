import { CanvasTexture, LinearFilter, type Texture } from 'three';

const HEIGHT_PX = 128;
export const LABEL_FONT = `800 ${Math.round(HEIGHT_PX * 0.5)}px "Bricolage Grotesque Variable"`;

/**
 * A readable label for a block's face: white text on transparent, used as an alpha map so the face
 * prints in the page's ink. Width follows the text.
 */
export function makeLabel(text: string): Texture {
  const measure = document.createElement('canvas').getContext('2d');
  if (!measure) throw new Error('2D canvas unavailable');
  measure.font = LABEL_FONT;
  const width = Math.ceil(measure.measureText(text).width + HEIGHT_PX * 0.4);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = HEIGHT_PX;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  ctx.font = LABEL_FONT;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, HEIGHT_PX * 0.54);
  const texture = new CanvasTexture(canvas);
  texture.minFilter = LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}
