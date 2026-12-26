import { createSearch } from '../src/search';
import { fruits } from './fruits';

const search = createSearch(fruits);
const words = process.argv.slice(2);

for (const text of words.length ? words : ['banana', 'banaan', 'pomegranite', 'LITCHI', 'acai berry', 'carrot']) {
  const { item, options } = search(text);
  console.log(`${text} -> ${item?.name ?? (options.length ? `did you mean ${options.map((o) => o.name).join(' or ')}?` : 'no match')}`);
}
