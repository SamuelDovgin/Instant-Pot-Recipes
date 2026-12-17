import assert from "node:assert/strict";
import { test } from "node:test";
import { berryKefirSmoothieId, scaleSeedPremix, seedPremixReferenceGrams } from "../lib/berry-kefir-smoothie.ts";
import { entrySchema, latest, searchRecipes, starterRecipes } from "../lib/recipes.ts";

test("the 686 g premix reproduces both reference blends in ingredient order", () => {
  const proposed = scaleSeedPremix(seedPremixReferenceGrams, "proposed");
  const original = scaleSeedPremix(seedPremixReferenceGrams, "original");

  assert.deepEqual(proposed.map(({ name }) => name), ["Chia seeds", "Hemp hearts", "Ground flaxseed"]);
  assert.deepEqual(proposed.map(({ grams }) => grams), [274, 240, 172]);
  assert.deepEqual(proposed.map(({ percent }) => percent), [40, 35, 25]);
  assert.deepEqual(original.map(({ grams }) => grams), [325, 271, 90]);
  assert.deepEqual(original.map(({ percent }) => percent), [47.4, 39.5, 13.1]);
});

test("scaled weights stay nonnegative and add up to the selected batch weight", () => {
  for (const ratio of ["proposed", "original"]) {
    for (const total of [1, 2, 350, 687, 1000, 1372, 2500]) {
      const amounts = scaleSeedPremix(total, ratio).map(({ grams }) => grams);
      assert.ok(amounts.every((grams) => grams >= 0 && Number.isInteger(grams)));
      assert.equal(amounts.reduce((sum, grams) => sum + grams, 0), total);
    }
    for (const invalid of [0, -10, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
      assert.equal(scaleSeedPremix(invalid, ratio), undefined);
    }
  }
  assert.deepEqual(scaleSeedPremix(1000, "proposed").map(({ grams }) => grams), [400, 350, 250]);
  assert.deepEqual(scaleSeedPremix(1372, "original").map(({ grams }) => grams), [650, 542, 180]);
});

test("the dairy and berry smoothie is a searchable three-serving recipe", () => {
  const [recipe] = searchRecipes(starterRecipes, "smoothie kefir");
  assert.equal(recipe.id, berryKefirSmoothieId);
  const { entry } = latest(recipe);
  assert.deepEqual(recipe.versions.map(({ number, publishedOn }) => [number, publishedOn]), [[1, "2026-12-08"], [2, "2026-12-17"]]);
  assert.equal(entry.yield, "3 servings");
  assert.equal(entry.minutes, 0);
  assert.ok(entrySchema.safeParse(entry).success);
  assert.ok(entry.ingredients.some((ingredient) => ingredient.includes("3 level tbsp")));
});
