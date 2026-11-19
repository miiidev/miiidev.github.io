/** Splits prose into words for a word-by-word reveal, keeping punctuation on its word. */
export function splitWords(text: string): string[] {
  return text.trim().split(/\s+/).filter(Boolean);
}
