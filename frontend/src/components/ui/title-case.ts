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

/** Brand and short forms that keep their capitals inside sentence case. */
const KEPT_WORDS: Record<string, string> = { dx: "DX", cv: "CV", cac: "CAC", id: "ID", csv: "CSV" };

/**
 * Turns an ALL-CAPS label such as "ACCEPT OFFER →" into "Accept offer →"; text that already has
 * lower-case letters is returned unchanged.
 *
 * @example toSentenceCase("CREATE AN ACCOUNT →") // "Create an account →"
 */
export function toSentenceCase(text: string): string {
  if (text !== text.toUpperCase() || !/[A-Z]/.test(text)) {
    return text;
  }
  const words = text
    .toLowerCase()
    .split(" ")
    .map((word) => KEPT_WORDS[word] ?? word);
  const sentence = words.join(" ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}
