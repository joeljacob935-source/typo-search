import { editDistance } from './editDistance';

export interface Item {
  name: string;
  /** Other names that mean the same thing. */
  aliases?: string[];
}

export interface Result {
  /** The match, or null if there isn't a clear one. */
  item: Item | null;
  /** Filled in when the text fits several items equally well. */
  options: Item[];
}

/** Lower case, with accents, spaces and punctuation removed: "Açaí Berry!" becomes "acaiberry". */
export function toKey(text: string): string {
  return text
    .normalize('NFD').replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '');
}

/** Short words must be exact, because one wrong letter often makes a different word. */
export function allowedTypos(length: number): number {
  if (length <= 4) return 0;
  if (length <= 8) return 1;
  if (length <= 13) return 2;
  return 3;
}

const digits = (key: string) => key.replace(/\D/g, '');

/** Prepares the items once, then returns a function that searches them. */
export function createSearch(items: Item[]): (text: string) => Result {
  // Every accepted spelling points straight at its item. The first item to use a spelling keeps it.
  const index = new Map<string, Item>();
  for (const item of items) {
    for (const name of [item.name, ...(item.aliases ?? [])]) {
      const key = toKey(name);
      if (key && !index.has(key)) index.set(key, item);
    }
  }

  return (text) => {
    const typed = toKey(text);
    if (!typed) return { item: null, options: [] };

    // Step 1: an exact match. One lookup, however long the list is.
    const exact = index.get(typed);
    if (exact) return { item: exact, options: [] };

    // Step 2: no exact match, so look for the closest spelling.
    let best = Infinity;
    let found = new Set<Item>();
    for (const [key, item] of index) {
      const limit = allowedTypos(key.length);
      // Two cheap checks skip most of the list before the slower comparison.
      if (Math.abs(key.length - typed.length) > limit) continue;
      if (digits(key) !== digits(typed)) continue; // "Type 1" is never a typo of "Type 2"

      const distance = editDistance(typed, key);
      if (distance > limit || distance > best) continue;
      if (distance < best) {
        best = distance;
        found = new Set();
      }
      found.add(item);
    }

    // A tie means we can't tell which one was meant, so offer both instead of guessing.
    const matches = [...found];
    return matches.length === 1 ? { item: matches[0]!, options: [] } : { item: null, options: matches };
  };
}
