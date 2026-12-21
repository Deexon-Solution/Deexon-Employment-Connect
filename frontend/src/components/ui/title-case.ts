/** Small words that stay lower case inside a title, as in normal English titles. */
const MINOR_WORDS = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "by",
  "for",
  "in",
  "of",
  "on",
  "or",
  "the",
  "to",
  "with",
]);

/**
 * Turns an ALL-CAPS label such as "PLACEMENTS TO CONFIRM" into "Placements to Confirm"; any text
 * that already has lower-case letters is returned unchanged, so names keep their own spelling.
 *
 * @example toTitleCase("WHERE THE WORK IS") // "Where the Work Is"
 */
export function toTitleCase(text: string): string {
  if (text !== text.toUpperCase()) {
    return text;
  }
  return text
    .toLowerCase()
    .split(" ")
    .map((word, index) =>
      index > 0 && MINOR_WORDS.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1),
    )
    .join(" ");
}
