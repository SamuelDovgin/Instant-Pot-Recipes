import assert from "node:assert/strict";
import { test } from "node:test";
import { cookTimeLabel, entrySchema, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import { formatGrams } from "../lib/weight.ts";
import { formatScaledGreensRecipe, scaleGreensCard, sesameGarlicGreensId, greensOptions, scaleGreensSeasoning, sesameGarlicGreensRecipe, sesameGarlicGreensStandard, sesameGarlicGreensWithGochugaru, sesameGarlicGreensWithSugarAndVinegar } from "../lib/sesame-garlic-greens.ts";

test("250 g matches the supplied seasoning weights and rounded measures", () => {
  const sharedMeasures = ["1¼ tsp", "1 clove", "1¾ tbsp", "1¾ tsp", "⅛ tsp", "⅛ tsp"];
  const references = {
    microgreens: [[7.67, 7.19, 2.5, 10, 5, 1, 0.4], "1¾ tsp", "3–4 min"],
    sprouts: [[7.67, 7.19, 2.5, 10, 5, 0.75, 0.4], "1¾ tsp", "2–3 min"],
    pea: [[9.2, 7.19, 3, 10, 5, 1, 0.4], "2 tsp", "2–3 min"],
  };
  for (const [greens, [weights, oil, boil]] of Object.entries(references)) {
    const seasoning = scaleGreensSeasoning(greens, 250);
    assert.deepEqual(seasoning.map(({ grams }) => grams), weights);
    assert.deepEqual(seasoning.map(({ measure }) => measure), [oil, ...sharedMeasures]);
    assert.equal(greensOptions[greens].boil, boil);
  }
});

test("scales from unrounded grams and uses practical units for small and large batches", () => {
  const [oil, , garlic] = scaleGreensSeasoning("microgreens", 100);
  assert.equal(formatGrams(oil.grams), "3.07 g");
  assert.equal(oil.measure, "⅝ tsp");
  assert.equal(garlic.measure, "½ clove");
  assert.equal(scaleGreensSeasoning("sprouts", 200)[5].measure, "⅛ tsp");
  assert.equal(scaleGreensSeasoning("sprouts", 100)[6].measure, "Small pinch");
  assert.equal(formatGrams(scaleGreensSeasoning("sprouts", 1)[6].grams), "<0.01 g");
  const doubleBatch = scaleGreensSeasoning("pea", 500);
  assert.equal(doubleBatch[0].grams, 18.4);
  assert.equal(doubleBatch[0].measure, "1¼ tbsp");
  assert.equal(doubleBatch[2].measure, "2 cloves");
});

test("copy includes the selected greens, scaled seasonings and open-pot directions", () => {
  const copied = formatScaledGreensRecipe("sprouts", 500);
  assert.match(copied, /500 g raw traditional mung bean sprouts/);
  assert.match(copied, /1\.5 g \(¼ tsp\) fine salt/);
  assert.match(copied, /0\.8 g \(¼ tsp\) MSG/);
  assert.match(copied, /lid off, select Sauté on High/);
  assert.match(copied, /return to a rolling boil\. Start a separate 3-minute timer/);
  assert.match(copied, /thoroughly cooked and tender/);
});

test("Version 2 scales the new seasonings and lighter salt for each type of greens", () => {
  for (const greens of Object.keys(greensOptions)) {
    const reference = scaleGreensSeasoning(greens, 250, 2);
    assert.deepEqual(reference.filter(({ name }) => ["Viet Huong fish sauce", "Gochugaru", "Fine salt"].includes(name)), [
      { name: "Viet Huong fish sauce", grams: 1.5, measure: "¼ tsp" },
      { name: "Gochugaru", grams: 1, measure: "½ tsp" },
      { name: "Fine salt", grams: 0.5, measure: "⅛ tsp" },
    ]);
  }
  const copied = formatScaledGreensRecipe("sprouts", 500, 2);
  assert.match(copied, /3 g \(½ tsp\) Viet Huong fish sauce/);
  assert.match(copied, /2 g \(1 tsp\) gochugaru/);
  assert.match(copied, /1 g \(⅛ tsp\) fine salt/);
});

test("Version 2 card and copy use the same cool rinse and draining directions", () => {
  const copied = formatScaledGreensRecipe("microgreens", 250, 2);
  for (const step of sesameGarlicGreensWithGochugaru.steps) assert.ok(copied.includes(step));
  assert.match(copied, /cool running water for 15–30 seconds.*\n.*Drain for 2–3 minutes.*lightly press out any remaining water/);
  assert.match(copied, /finish with toasted sesame seeds/);
  assert.doesNotMatch(formatScaledGreensRecipe("microgreens", 250, 1), /gochugaru|fish sauce|cool running water/);
});

test("Version 3 restores optional sugar and rice vinegar while preserving Version 2's seasoning", () => {
  for (const greens of Object.keys(greensOptions)) {
    const seasoning = scaleGreensSeasoning(greens, 250, 3);
    const [optional, base] = [
      seasoning.filter(({ name }) => name.endsWith("(optional)")),
      seasoning.filter(({ name }) => !name.endsWith("(optional)")),
    ];
    assert.deepEqual(base, scaleGreensSeasoning(greens, 250, 2));
    assert.deepEqual(optional, [
      { name: "Sugar (optional)", grams: 0.8, measure: "¼ tsp" },
      { name: "Unseasoned rice vinegar (optional)", grams: 2.1, measure: "⅜ tsp" },
    ]);
  }
  const copied = formatScaledGreensRecipe("sprouts", 500, 3);
  assert.match(copied, /1\.6 g \(⅜ tsp\) sugar \(optional\)/);
  assert.match(copied, /4\.2 g \(⅞ tsp\) unseasoned rice vinegar \(optional\)/);
  assert.match(copied, /Stir in the sugar and unseasoned rice vinegar if using/);
  assert.match(copied, /cool running water for 15–30 seconds/);
});

test("Version 4 scales the preferred salt and MSG totals and reserves vinegar for after tasting", () => {
  for (const greens of Object.keys(greensOptions)) {
    const amounts = Object.fromEntries(scaleGreensSeasoning(greens, 250, 4).map(({ name, grams }) => [name, grams]));
    assert.equal(amounts["Fine salt"], 1);
    assert.equal(amounts.MSG, 0.9);
    assert.equal(amounts[greens === "microgreens" ? "Sugar" : "Sugar (optional)"], 0.8);
    assert.equal(amounts["Unseasoned rice vinegar (optional)"], 2.1);
    assert.equal(amounts["Viet Huong fish sauce"], 1.5);
    assert.equal(amounts.Gochugaru, 1);
  }
  const copied = formatScaledGreensRecipe("microgreens", 500, 4);
  assert.match(copied, /2 g \(⅜ tsp\) fine salt/);
  assert.match(copied, /1\.8 g \(½ tsp\) MSG/);
  assert.match(copied, /Stir in the sugar\. Toss .*Taste .*after tasting, toss again with the unseasoned rice vinegar/);
  assert.match(formatScaledGreensRecipe("sprouts", 250, 4), /Stir in the sugar if using/);
  assert.ok(sesameGarlicGreensStandard.ingredients.includes("1 g (about ⅛ tsp) fine salt"));
  assert.ok(sesameGarlicGreensStandard.ingredients.includes("0.9 g (about ¼ tsp) MSG"));
});

test("ingredient checklists include the calculator's seasoning weights for each saved formula", () => {
  const entries = [
    sesameGarlicGreensRecipe,
    sesameGarlicGreensWithGochugaru,
    sesameGarlicGreensWithSugarAndVinegar,
    sesameGarlicGreensStandard,
  ];
  for (const [index, entry] of entries.entries()) {
    const weights = scaleGreensSeasoning("microgreens", 250, index + 1);
    assert.deepEqual(
      entry.ingredients.slice(2).map((row) => row.match(/^(?:About )?([\d.]+ g)/)?.[1]),
      weights.map(({ grams }) => formatGrams(grams)),
    );
  }
  assert.ok(sesameGarlicGreensStandard.ingredients.includes("About 1 g (½ tsp) gochugaru"));
  assert.ok(sesameGarlicGreensStandard.ingredients.includes("0.8 g (about ¼ tsp) sugar"));
});

test("Version 5 opens on cleaned soybean sprouts and keeps earlier versions available", () => {
  const recipe = searchRecipes(starterRecipes, "soybean sprouts").find(({ id }) => id === sesameGarlicGreensId);
  assert.deepEqual(recipe.versions.map(({ number }) => number), [1, 2, 3, 4, 5]);
  assert.equal(recipe.versions[3].entry, sesameGarlicGreensStandard);
  const { entry, publishedOn } = recipe.versions.at(-1);
  assert.equal(publishedOn, "2026-12-11");
  assert.deepEqual(entry, scaleGreensCard("soybean", 250));
  assert.equal(cookTimeLabel(entry), "4–5 min");
  assert.equal(entry.pressure, "Not applicable");
  assert.match(entry.change, /soybean sprouts/);
  assert.deepEqual(scaleGreensSeasoning("soybean", 250, 5), scaleGreensSeasoning("sprouts", 250, 4));
});

test("soybean sprout cleaning, timing and seasoning travel with the scaled copy", () => {
  const copy = formatScaledGreensRecipe("soybean", 500, 5);
  assert.match(copy, /500 g .*raw soybean sprouts, weighed after rinsing and draining/);
  assert.match(copy, /20 g .*scallions.*2 small stalks/);
  assert.match(copy, /1\.8 g .*MSG/);
  assert.match(copy, /loose skins.*yellow heads.*thin roots/);
  assert.match(copy, /cool running water without soap.*weigh the raw sprouts/);
  assert.match(copy, /rolling boil.*4–5 minutes.*thoroughly cooked.*heads are tender/);
  assert.doesNotMatch(copy, /3-minute timer|mung bean microgreens/);
});

test("the Version 5 settings, checklist, directions and copy agree for every option", () => {
  for (const [greens, { boil }] of Object.entries(greensOptions)) {
    const card = scaleGreensCard(greens, 375);
    entrySchema.parse(card);
    assert.equal(cookTimeLabel(card), boil);
    const copy = formatScaledGreensRecipe(greens, 375, 5);
    for (const line of [...card.ingredients, ...card.steps]) assert.ok(copy.includes(line), line);
    if (greens !== "soybean") {
      assert.doesNotMatch(copy, /yellow heads/);
      assert.deepEqual(scaleGreensSeasoning(greens, 375, 5), scaleGreensSeasoning(greens, 375, 4));
    }
  }
});
