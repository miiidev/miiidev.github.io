const segmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;

const graphemes = (word: string): string[] =>
  segmenter ? Array.from(segmenter.segment(word), (s) => s.segment) : Array.from(word);

/** Words as lists of user-perceived characters (accents and emoji stay whole). */
export function toSorts(text: string): string[][] {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).map(graphemes) : [];
}
