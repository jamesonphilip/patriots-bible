/**
 * Turns whatever the user typed into a safe SQLite FTS5 MATCH expression.
 *
 * FTS5 treats characters like , . : ( ) - ^ and the words AND, OR, NOT and
 * NEAR as query syntax, so passing raw input to MATCH throws on searches like
 * "faith, hope", "John 3:16" or "fear NOT". This keeps only the letters and
 * digits, quotes each word so FTS5 reads it as plain text, and makes the last
 * word a prefix match so results update while the user is still typing. A
 * one-character last word stays exact, so "Lord's" doesn't match every word
 * that starts with "s".
 *
 * Words are split the same way FTS5's default tokenizer splits verse text, so
 * "Lord's" becomes "lord" + "s" and matches LORD'S in the KJV.
 */

const WORD = /[\p{L}\p{N}]+/gu;
const MAX_TERMS = 12;

export function buildFtsQuery(input: string): string | null {
  const words = input.match(WORD);
  if (!words || words.length === 0) return null;

  const kept = words.slice(0, MAX_TERMS);
  const terms = kept.map(w => `"${w}"`);
  if (kept[kept.length - 1].length > 1) {
    terms[terms.length - 1] += '*';
  }
  return terms.join(' ');
}
