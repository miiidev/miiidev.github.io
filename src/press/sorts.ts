const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

const graphemes = (word: string): string[] =>
  segmenter ? Array.from(segmenter.segment(word), (s) => s.segment) : Array.from(word);

/** Words as lists of user-perceived characters (accents and emoji stay whole). */
export function toSorts(text: string): string[][] {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).map(graphemes) : [];
}

export interface PlacedSort {
  readonly char: string;
  /** Position in the whole line (0-based). */
  readonly index: number;
  /** Position across its own word, 0 (first) to just under 1. */
  readonly inWord: number;
}

/** Each word's sorts with their line index and position within the word. */
export function placeSorts(words: readonly string[][]): PlacedSort[][] {
  let offset = 0;
  return words.map((word) => {
    const placed = word.map((char, c) => ({ char, index: offset + c, inWord: c / word.length }));
    offset += word.length;
    return placed;
  });
}

/** A fixed per-sort tilt between -4deg and 4deg: a deterministic hand-set jitter, same on every render. */
export const tiltFor = (index: number) => `${((index * 37) % 9) - 4}deg`;
