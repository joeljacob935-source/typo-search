/**
 * How many letters to add, remove, change or swap to turn one word into another.
 * "banaan" is 1 away from "banana", because swapping two neighbours counts once.
 *
 * Fills a grid where row i, column j is the answer for the first i letters of a
 * and the first j letters of b. Each cell only needs cells already filled in.
 */
export function editDistance(a: string, b: string): number {
  const grid = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) grid[0]![j] = j;

  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const change = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(
        grid[i - 1]![j]! + 1, // remove a letter
        grid[i]![j - 1]! + 1, // add a letter
        grid[i - 1]![j - 1]! + change, // keep or change a letter
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, grid[i - 2]![j - 2]! + 1); // swap two neighbours
      }
      grid[i]![j] = best;
    }
  }
  return grid[a.length]![b.length]!;
}
