import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardScaler } from "../lib/card-scalers.ts";
import { fineSpoonMeasure } from "../lib/kitchen-measures.ts";
import { entrySchema, latest, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import { thaiRedCurryBologneseDraft } from "../lib/thai-red-curry-bolognese-draft.ts";
import { bologneseReferenceGrams, scaleThaiRedCurryBolognese, thaiRedCurryBologneseId } from "../lib/thai-red-curry-bolognese.ts";
import { gramsPerPound } from "../lib/weight.ts";

const recipe = () => starterRecipes.find(({ id }) => id === thaiRedCurryBologneseId);
const card = () => latest(recipe()).entry;
const scaler = () => cardScaler(thaiRedCurryBologneseId, 1);
const markup = (version = latest(recipe())) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: recipe(), version, canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const ending = (lines, text) => {
  const found = lines.find((line) => line.endsWith(text));
  assert.ok(found, text);
  return found;
};
const step = (card, label) => {
  const found = card.steps.find((line) => line.startsWith(label));
  assert.ok(found, label);
  return found;
};

test("the Bolognese card is the November 3 recipe, grams first, on the stovetop", () => {
  const { versions } = recipe();
  assert.equal(versions.length, 1);
  const [{ number, publishedOn, entry }] = versions;
  assert.equal(number, 1);
  assert.equal(publishedOn, "2026-12-17");
  assert.ok(entrySchema.safeParse(entry).success);
  assert.equal(entry.cookingMethod, "Stovetop");
  assert.equal(entry.pressure, "Not applicable");
  assert.equal(entry.yield, "8–10 servings");
  assert.deepEqual([entry.minutes, entry.maxMinutes], [60, 80]);
  assert.deepEqual(entry.ingredients, [
    "1,066 g (2.35 lb) ground beef, 85/15",
    "680 g (1.5 lb) dry elbow macaroni",
    "About 500 g (2 large) onions, diced",
    "170 g (about 3 medium) carrots, finely diced",
    "About 15 g (5 cloves) garlic, minced",
    "About 30 g (2 tbsp) Thai red curry paste",
    "About 1.5 g (¾ tsp) crushed red pepper flakes",
    "170 g (one 6 oz can) tomato paste",
    "794 g (one 28 oz can) crushed tomatoes",
    "454 g (two 8 oz cans) tomato sauce",
    "237 g (1 US cup) water",
    "183 g (¾ US cup) 2% milk",
    "28 g (2 tbsp) butter",
    "12 g (2 tsp) iodized table salt, divided",
    "About 3.5 g (1½ tsp) ground black pepper, divided",
  ]);
  assert.equal(entry.steps.length, 7);
  assert.match(step(entry, "Brown the beef."), /Add all 1,066 g \(2\.35 lb\) of ground beef without any oil/);
  assert.match(step(entry, "Cook the macaroni."), /680 g \(1\.5 lb\) of elbow macaroni.*Reserve about 237 g \(1 US cup\) of the pasta water/);
  assert.match(step(entry, "Finish with milk and butter."), /183 g \(¾ US cup\) 2% milk and 28 g \(2 tbsp\) butter/);
  assert.match(entry.notes, /August 20, 2026 version had no butter, ¾ cup whole milk, 1 tsp salt, 1 tsp pepper, and a 20–30 minute simmer/);
  assert.match(entry.notes, /5 cloves is an estimate/);
  assert.equal(entry.draft, thaiRedCurryBologneseDraft);
  assert.match(entry.draft, /^can you pull full bolognese recipe/);
  assert.match(entry.draft, /with a longer reduction time and a richer finish\.$/);
});

test("the salt and pepper split as the recipe does: 1½ + ½ tsp and 1⅛ + ⅜ tsp", () => {
  assert.match(step(card(), "Build and simmer the sauce."), /237 g \(1 US cup\) water, 9 g \(1½ tsp\) of the salt, and about 2\.6 g \(1⅛ tsp\) of the pepper/);
  assert.match(step(card(), "Combine and adjust."), /remaining 3 g \(½ tsp\) salt and about 0\.9 g \(⅜ tsp\) pepper/);
  assert.equal(fineSpoonMeasure(1.125), "1⅛ tsp");
  assert.equal(fineSpoonMeasure(0.375), "⅜ tsp");
  assert.equal(fineSpoonMeasure(2.9), "2⅞ tsp");
  assert.equal(fineSpoonMeasure(3), "1 tbsp");
  assert.equal(fineSpoonMeasure(0.01), "a pinch");
});

test("the weight input starts at 1,066 g and reproduces the card", () => {
  assert.equal(scaler().defaultGrams, bologneseReferenceGrams);
  assert.equal(scaler().defaultUnit, "g");
  assert.deepEqual(scaler().presets, { g: [454, 907, 1066, 1361], lb: [1, 2, 2.35, 3] });
  for (const [key, value] of Object.entries(scaler().scale(scaler().defaultGrams))) assert.deepEqual(card()[key], value, key);
  const html = markup();
  assert.ok(html.includes('id="recipe-weight"'));
  assert.ok(html.includes('value="1066"'));
  assert.match(html, /Scale by (?:<!-- -->)?beef(?:<!-- -->)? weight/);
  assert.ok(html.includes("Stovetop settings"));
});

test("personal versions keep their saved text without the weight input", () => {
  assert.equal(cardScaler(thaiRedCurryBologneseId, 2), undefined);
  const personal = { number: 2, entry: card(), savedAt: "2026-12-17T20:00:00.000Z" };
  assert.ok(!markup(personal).includes('id="recipe-weight"'));
});

test("every amount follows the beef, and cans round to whole cans within 10%", () => {
  const pound = scaleThaiRedCurryBolognese(gramsPerPound);
  assert.equal(pound.yield, "3–4 servings");
  assert.equal(ending(pound.ingredients, "ground beef, 85/15"), "454 g (1 lb) ground beef, 85/15");
  assert.equal(ending(pound.ingredients, "dry elbow macaroni"), "289 g (0.64 lb) dry elbow macaroni");
  assert.equal(ending(pound.ingredients, "onion, diced"), "About 213 g (1 large) onion, diced");
  assert.equal(ending(pound.ingredients, "tomato paste"), "About 72 g (about ⅜ of a 6 oz can) tomato paste");
  assert.match(pound.notes, /Refrigerate or freeze what’s left of an opened can\./);

  const near = scaleThaiRedCurryBolognese(1000);
  assert.equal(ending(near.ingredients, "tomato paste"), "170 g (one 6 oz can) tomato paste");
  assert.equal(ending(near.ingredients, "crushed tomatoes"), "794 g (one 28 oz can) crushed tomatoes");
  assert.equal(ending(near.ingredients, "tomato sauce"), "454 g (two 8 oz cans) tomato sauce");
  assert.doesNotMatch(near.notes, /opened can/);

  const double = scaleThaiRedCurryBolognese(2 * bologneseReferenceGrams);
  assert.equal(double.yield, "16–20 servings");
  assert.equal(ending(double.ingredients, "dry elbow macaroni"), "1,360 g (3 lb) dry elbow macaroni");
  assert.equal(ending(double.ingredients, "onions, diced"), "About 1,000 g (4 large) onions, diced");
  assert.equal(ending(double.ingredients, "crushed tomatoes"), "1,588 g (two 28 oz cans) crushed tomatoes");
  assert.equal(ending(double.ingredients, "tomato sauce"), "907 g (four 8 oz cans) tomato sauce");
  assert.equal(ending(double.ingredients, "2% milk"), "366 g (1½ US cups) 2% milk");
});

test("bigger and smaller batches say the browning and simmer run longer or shorter", () => {
  const simmer = (grams) => step(scaleThaiRedCurryBolognese(grams), "Build and simmer the sauce.");
  assert.match(simmer(1361), /A batch this size can take longer, so go by the thickness\./);
  assert.match(step(scaleThaiRedCurryBolognese(1361), "Brown the beef."), /about 10–15 minutes, or longer for a batch this size\./);
  assert.match(scaler().help(1361), /A bigger batch takes longer to brown and to thicken\.$/);
  assert.match(simmer(454), /A batch this size can thicken sooner, so start checking early\./);
  assert.match(scaler().help(454), /A smaller batch browns and thickens sooner\.$/);
  assert.doesNotMatch(simmer(bologneseReferenceGrams), /batch this size/);
  assert.equal(scaler().help(bologneseReferenceGrams), "Ingredients, servings, and directions update as you type. Spoon and cup measures are approximate.");
});

test("every weight from 1 g to 8 kg gives a card that can be saved", () => {
  for (let grams = 1; grams <= 8000; grams += 13) {
    const scaled = { ...card(), ...scaler().scale(grams) };
    assert.ok(entrySchema.safeParse(scaled).success, `${grams} g`);
    for (const line of [...scaled.ingredients, ...scaled.steps, scaled.notes, scaled.yield, scaler().help(grams)]) {
      assert.doesNotMatch(line, /NaN|undefined|Infinity|about Under|\(\s*\)|of a 0|\b0 cans/, `${grams} g: ${line}`);
    }
    for (const line of scaled.ingredients) {
      assert.match(line, /^(?:About |Under )?[\d,.]+ g\b/, `${grams} g: ${line}`);
    }
  }
});

test("search finds the card by its curry paste and pasta", () => {
  for (const query of ["bolognese", "thai curry paste", "elbow macaroni"]) {
    assert.ok(searchRecipes(starterRecipes, query).some(({ id }) => id === thaiRedCurryBologneseId), query);
  }
});
