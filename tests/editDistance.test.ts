import { expect, it } from 'vitest';
import { editDistance } from '../src/editDistance';

it.each([
  ['', '', 0], ['', 'abc', 3], ['plum', 'plum', 0],
  ['plum', 'plums', 1], ['plum', 'plu', 1], ['plum', 'slum', 1],
  ['banaan', 'banana', 1], ['kitten', 'sitting', 3],
])('"%s" to "%s" is %i', (a, b, distance) => {
  expect(editDistance(a, b)).toBe(distance);
  expect(editDistance(b, a)).toBe(distance);
});
