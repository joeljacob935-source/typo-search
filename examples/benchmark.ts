import { createSearch, toKey, type Item } from '../src/search';

// 10,000 made-up names. The same seed gives the same names on every run.
let seed = 1;
const random = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
const part = () => 'bcdfghjklmnprstvw'[random(17)]! + 'aeiou'[random(5)]!;
const names = new Set<string>();
while (names.size < 10_000) names.add(Array.from({ length: 3 + random(4) }, part).join(''));

const items: Item[] = [...names].map((name) => ({ name }));
const search = createSearch(items);
const keys = items.map((item) => toKey(item.name)); // cleaned beforehand, so the comparison is fair
const sample = items.filter((_, i) => i % 20 === 0).map((item) => item.name);

function time(label: string, run: (text: string) => unknown, texts: string[]) {
  for (const text of texts) run(text); // warm up
  const times = texts.map((text) => {
    const start = performance.now();
    run(text);
    return performance.now() - start;
  }).sort((a, b) => a - b);
  console.log(`${label}: middle ${times[times.length >> 1]!.toFixed(4)} ms, slowest ${times.at(-1)!.toFixed(2)} ms`);
}

time('Exact match, hash map  ', search, sample);
time('Exact match, plain loop', (text) => {
  const typed = toKey(text);
  return keys.find((key) => key === typed);
}, sample);
time('One letter missing     ', search, sample.map((name) => name.slice(0, 2) + name.slice(3)));
time('Nothing like it        ', search, sample.map((name) => name.split('').reverse().join('') + 'qz'));
