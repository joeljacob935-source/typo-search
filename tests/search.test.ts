import { describe, expect, it } from 'vitest';
import { fruits } from '../examples/fruits';
import { allowedTypos, createSearch, toKey } from '../src/search';

const search = createSearch(fruits);
const find = (text: string) => search(text).item?.name ?? null;

describe('exact matches', () => {
  it.each([
    ['Banana', 'Banana'], ['  BANANA! ', 'Banana'], ['acai berry', 'Açaí Berry'],
    ['dragonfruit', 'Dragon Fruit'], ['Litchi', 'Lychee'], ['chinese gooseberry', 'Kiwi'],
  ])('%s -> %s', (text, name) => expect(find(text)).toBe(name));
});

describe('typos', () => {
  it.each([
    ['banna', 'Banana'], ['bananna', 'Banana'], ['bamana', 'Banana'], ['banaan', 'Banana'],
    ['pomegranite', 'Pomegranate'], ['strawbery', 'Strawberry'], ['dragon friut', 'Dragon Fruit'],
  ])('%s -> %s', (text, name) => expect(find(text)).toBe(name));

  it('needs short words to be exact', () => {
    expect(find('lime')).toBe('Lime');
    expect(find('line')).toBeNull();
    expect(find('pean')).toBeNull();
  });

  it('allows more typos in longer words', () => {
    expect([4, 5, 8, 9, 13, 14].map(allowedTypos)).toEqual([0, 1, 1, 2, 2, 3]);
  });

  it('rejects words with too many typos', () => expect(find('bqnqnq')).toBeNull());
});

describe('unclear or empty text', () => {
  it('offers both when two items are equally close', () => {
    const result = createSearch([{ name: 'Carlos' }, { name: 'Carlot' }])('carlox');
    expect(result.item).toBeNull();
    expect(result.options.map((o) => o.name)).toEqual(['Carlos', 'Carlot']);
  });

  it('picks the closer one when there is no tie', () => {
    expect(createSearch([{ name: 'Strawberry' }, { name: 'Strawberries' }])('strawbery').item?.name).toBe('Strawberry');
  });

  it('never treats a different number as a typo', () => {
    const versions = createSearch([{ name: 'Version 1' }, { name: 'Version 2' }]);
    expect(versions('verson 2').item?.name).toBe('Version 2');
    expect(versions('version 3')).toEqual({ item: null, options: [] });
  });

  it.each(['', '   ', '!!!', 'carrot'])('finds nothing for "%s"', (text) =>
    expect(search(text)).toEqual({ item: null, options: [] }));
});

it('keeps the first item when two share a spelling', () => {
  const first = { name: 'Mandarin', aliases: ['Tangerine'] };
  expect(createSearch([first, { name: 'Tangerine' }])('tangerine').item).toBe(first);
});

it('keeps letters from other alphabets', () => expect(toKey('Яблоко 5')).toBe('яблоко5'));
