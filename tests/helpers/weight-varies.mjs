// The one ingredient line a staged card may list without grams: the leftover carcass, whose weight
// varies. assertStagedCard wants grams on every line, so the stock cards' tests give that line a
// stand-in weight, in the list and in every mention, before the shared checks run.
import assert from "node:assert/strict";

export const weightVaries = /\(weight varies\b/;

export function withCarcassWeight(entry) {
  const carcass = entry.ingredients.filter((line) => weightVaries.test(line));
  assert.equal(carcass.length, 1, `${entry.title}: exactly one line has a weight that varies`);
  const standIn = (text) => text.replaceAll(carcass[0], `1 g ${carcass[0]}`);
  return { ...entry, ingredients: entry.ingredients.map(standIn), steps: entry.steps.map(standIn) };
}
