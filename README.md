# Typo search

Finds the right item in a list, even when you spell it wrong.

```
banana       ->  Banana
banaan       ->  Banana
pomegranite  ->  Pomegranate
LITCHI       ->  Lychee
acai berry   ->  Açaí Berry
carrot       ->  no match
```

It's a smaller version of the answer matching in Bearing, a daily trivia game I'm building. Players type against a 45-second timer, so a small typo shouldn't cost them the answer.

## How it works

1. **Clean the text.** Capitals, accents, spaces and punctuation are removed, so `Açaí Berry!` becomes `acaiberry`.
2. **Try an exact match.** Every name and alias is stored in a hash map, so this is a single lookup however long the list is.
3. **If that fails, look for a typo.** It counts how many letters you'd need to add, remove, change or swap to reach each name (Damerau–Levenshtein distance), and keeps the closest. Names of a very different length are skipped first, because comparing them is the slow part.
4. **If two items tie, return both.** The app can then ask "did you mean…?" instead of guessing.

## Choices I made

- **Longer words can have more typos.** Up to 4 letters must be exact, because one changed letter often makes a different word: `lime` and `line`. After that it allows 1, 2, then 3 typos.
- **Numbers must match.** `Version 3` is never treated as a typo of `Version 2`.
- **Swapping two letters counts as one mistake**, because it's one slip when typing.

## Speed

Searching 10,000 made-up names on an Apple M5:

| Search | Typical | Slowest |
|---|---|---|
| Exact match, hash map | 0.0005 ms | 0.01 ms |
| Exact match, checking each name in turn | 0.058 ms | 0.2 ms |
| One letter missing | 13 ms | 20 ms |
| Nothing like it | 16 ms | 21 ms |

**What's slow:** a typo search still checks the whole list, so it takes longer as the list grows. That's fine for thousands of names. For millions, I'd group names by the short pieces of text they share, and only compare names from the same groups.

## Try it

```bash
npm install
npm run try                  # the examples above
npm run try -- strawbery     # your own word
npm test
npm run benchmark
```

The search is in [`src/search.ts`](src/search.ts) and the typo counting is in [`src/editDistance.ts`](src/editDistance.ts).
