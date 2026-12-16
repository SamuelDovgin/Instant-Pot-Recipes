import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import {
  cajunBlackenedSalmonId, defaultCremaBatches, salmonCremaVersion, salmonReferenceGrams, salmonScalerVersion, scaleCajunBlackenedSalmon,
} from "../lib/cajun-blackened-salmon.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";

const salmon = () => starterRecipes.find(({ id }) => id === cajunBlackenedSalmonId);
const versionOf = (number) => salmon().versions.find((version) => version.number === number);
const leadingGrams = (line) => Number(line.match(/^(?:About )?([\d,.]+) g\b/)[1].replace(/,/g, ""));
const cardMarkup = (number) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: salmon(), version: versionOf(number), canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const weights = [227, 454, 567, 907, salmonReferenceGrams, 1361, 2268, 4536];

test("the salmon card opens on Version 3 and keeps the earlier versions", () => {
  const recipe = salmon();
  assert.deepEqual(recipe.versions.map(({ number, publishedOn }) => [number, publishedOn]),
    [[1, "2026-12-02"], [2, "2026-12-02"], [3, "2026-12-16"]]);
  assert.equal(latest(recipe).number, salmonCremaVersion);
  assert.deepEqual([1, 2, 3, 4].map(salmonScalerVersion), [1, 2, 3, undefined]);
  for (const { number, entry } of recipe.versions) {
    assert.ok(entrySchema.safeParse(entry).success, `Version ${number}`);
  }
});

test("Version 3 roasts at 430°F for 25 minutes or more in the settings, directions, and notes", () => {
  const entry = versionOf(3).entry;
  assert.deepEqual([entry.cookingMethod, entry.program, entry.temperature, entry.minutes, entry.maxMinutes],
    ["Oven", "Convection or air fry", "430°F", 25, undefined]);
  assert.match(entry.steps.find((step) => step.startsWith("Preheat.")), /Set the oven to 430°F convection or air-fry mode\./);
  assert.match(entry.steps.find((step) => step.startsWith("Roast.")), /needed 25 minutes or more at 430°F\. Start checking the thickest part at 25 minutes/);
  assert.match(entry.steps.find((step) => step.startsWith("Broil.")), /switch back to 430°F convection or air fry/);
  assert.match(entry.notes, /^Sheet-pan test\nThe salmon needed 25 minutes or more at 430°F\./);
  assert.doesNotMatch([...entry.steps, entry.notes].join("\n"), /425°F|17 minutes/);
  assert.match(entry.change, /^Roast at 430°F for 25 minutes or more, up from about 17 minutes at 425°F\./);
});

test("Version 3 is the scaler's reference batch with a double crema", () => {
  const { entry } = versionOf(3);
  assert.equal(defaultCremaBatches, 2);
  const scaled = scaleCajunBlackenedSalmon(salmonReferenceGrams, 3, defaultCremaBatches);
  for (const key of Object.keys(scaled)) assert.deepEqual(entry[key], scaled[key], key);
  assert.deepEqual(entry.optionalIngredients, [
    "120 g (about ½ cup) sour cream or Greek yogurt",
    "56 g (about 4 tbsp) mayonnaise",
    "30 g (about 2 tbsp) lime juice",
    "1.6 g (about ½ tsp) garlic powder",
    "1.2 g (about ½ tsp) smoked paprika",
    "2 g (about ⅜ tsp) fine salt",
    "About 0.5 g (2 small pinches) MSG, to taste",
  ]);
  assert.match(entry.steps.at(-1), /^Optional Cajun lime crema \(double batch\)\./);
});

test("a single crema batch matches the Version 2 crema and leaves the salmon and rub alone", () => {
  const single = scaleCajunBlackenedSalmon(salmonReferenceGrams, 3, 1);
  assert.deepEqual(single.optionalIngredients, versionOf(2).entry.optionalIngredients);
  assert.equal(single.steps.at(-1), versionOf(2).entry.steps.at(-1));

  for (const grams of weights) {
    const one = scaleCajunBlackenedSalmon(grams, 3, 1);
    const two = scaleCajunBlackenedSalmon(grams, 3, 2);
    assert.deepEqual(two.ingredients, one.ingredients, `${grams} g ingredients`);
    assert.equal(two.yield, one.yield);
    assert.equal(two.notes, one.notes);
    assert.deepEqual(two.steps.slice(0, -1), one.steps.slice(0, -1), `${grams} g steps`);
    // Every measured crema line doubles. The MSG is counted in whole pinches, at least one.
    one.optionalIngredients.slice(0, -1).forEach((line, index) => {
      assert.ok(Math.abs(leadingGrams(two.optionalIngredients[index]) - 2 * leadingGrams(line)) <= 0.011, `${grams} g: ${line}`);
    });
    const pinches = Math.max(1, Math.round((2 * grams) / salmonReferenceGrams));
    assert.match(two.optionalIngredients.at(-1), new RegExp(`\\(${pinches === 1 ? "a small pinch" : `${pinches} small pinches`}\\) MSG`));
  }
});

test("Versions 1 and 2 keep a single crema batch and 425°F", () => {
  for (const number of [1, 2]) {
    const { entry } = versionOf(number);
    const scaled = scaleCajunBlackenedSalmon(salmonReferenceGrams, number);
    for (const key of Object.keys(scaled)) assert.deepEqual(entry[key], scaled[key], `Version ${number} ${key}`);
    assert.equal(entry.temperature, "425°F");
    assert.ok(entry.optionalIngredients.includes("60 g (about ¼ cup) sour cream or Greek yogurt"));
    assert.equal(entry.steps.at(-1), "Optional Cajun lime crema. Mix the optional ingredients and serve the crema on the side.");
  }
});

test("the Version 3 card shows the crema badge on 2× and the earlier versions don't", () => {
  const markup = cardMarkup(3);
  const badge = markup.match(/<div class="batch-badge" role="group" aria-labelledby="crema-title">(.*?)<\/div>/)?.[1];
  assert.ok(badge, "crema badge");
  assert.match(markup, /<h4 class="optional-ingredients" id="crema-title">Optional Cajun lime crema<\/h4>/);
  assert.match(badge, /<button type="button" aria-pressed="false">1×<span class="sr-only"> batch<\/span><\/button>/);
  assert.match(badge, /<button type="button" aria-pressed="true">2×<span class="sr-only"> batch<\/span><\/button>/);
  assert.ok(markup.includes("120 g (about ½ cup) sour cream or Greek yogurt"));
  assert.ok(markup.includes("Or longer, until 145°F"));
  assert.ok(markup.includes('id="recipe-weight"'), "salmon weight scaler");

  for (const number of [1, 2]) {
    const earlier = cardMarkup(number);
    assert.ok(!earlier.includes("batch-badge"), `Version ${number}`);
    assert.ok(earlier.includes("60 g (about ¼ cup) sour cream or Greek yogurt"), `Version ${number}`);
    assert.ok(earlier.includes('id="recipe-weight"'), `Version ${number} scaler`);
  }
});
