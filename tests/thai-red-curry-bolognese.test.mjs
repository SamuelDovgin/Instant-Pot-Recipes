import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { planBatches } from "../lib/batch-plan.ts";
import { cardScaler } from "../lib/card-scalers.ts";
import { fineSpoonMeasure } from "../lib/kitchen-measures.ts";
import { ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import { thaiRedCurryBologneseDraft } from "../lib/thai-red-curry-bolognese-draft.ts";
import { bologneseBatchLimit, bologneseBatchSize, bologneseReferenceGrams, scaleThaiRedCurryBolognese, scaleThaiRedCurryBologneseByStage, thaiRedCurryBologneseId } from "../lib/thai-red-curry-bolognese.ts";
import { gramsPerPound } from "../lib/weight.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const recipe = () => starterRecipes.find(({ id }) => id === thaiRedCurryBologneseId);
// card() and scaler() are Version 1, the November 3 card as saved. staged() and stagedScaler() are Version 2.
const card = () => recipe().versions[0].entry;
const scaler = () => cardScaler(thaiRedCurryBologneseId, 1);
const staged = () => recipe().versions[1].entry;
const stagedScaler = () => cardScaler(thaiRedCurryBologneseId, 2);
const markup = (version = recipe().versions[0]) => renderToStaticMarkup(createElement(RecipeCard, {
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
  assert.equal(versions.length, 2);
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
  assert.equal(cardScaler(thaiRedCurryBologneseId, 3), undefined);
  const personal = { number: 3, entry: card(), savedAt: "2026-12-17T20:00:00.000Z" };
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

// Version 2 (December 20, 2026): stage groups, tappable amounts, and equal batches past about 3 lb.
const leadingGrams = (line) => Number(line.match(/^(?:About |Under |Up to about )?([\d,.]+)/)[1].replaceAll(",", ""));
const at = (grams, plan) => ({ ...staged(), ...stagedScaler().scale(grams, undefined, plan) });

test("Version 2 is the December 20 card, grouped by stage, and opens on the same 1,066 g batch", () => {
  const [first, second] = recipe().versions;
  assert.deepEqual([second.number, second.publishedOn], [2, "2026-12-20"]);
  assert.equal(latest(recipe()), second);
  assert.match(second.entry.change, /^December 20, 2026: /);
  assert.ok(second.entry.change.length <= 500);
  assert.ok(entrySchema.safeParse(second.entry).success);
  assert.deepEqual(ingredientGroups(staged().ingredients).map(({ title }) => title), ["Sauce", "Pasta", "Finish"]);
  assert.equal(ingredientGroups(staged().ingredients)[0].lines[0], "1,066 g (2.35 lb) ground beef, 85/15");
  assert.deepEqual(ingredientLines(staged().ingredients), [
    "1,066 g (2.35 lb) ground beef, 85/15",
    "About 500 g (2 large) onions, diced",
    "170 g (about 3 medium) carrots, finely diced",
    "About 15 g (5 cloves) garlic, minced",
    "About 30 g (2 tbsp) Thai red curry paste",
    "About 1.5 g (¾ tsp) crushed red pepper flakes",
    "170 g (one 6 oz can or about 10¾ tbsp) tomato paste",
    "794 g (one 28 oz can) crushed tomatoes",
    "454 g (two 8 oz cans) tomato sauce",
    "237 g (1 US cup) water",
    "9 g (1½ tsp) iodized table salt",
    "About 2.6 g (1⅛ tsp) ground black pepper",
    "680 g (1.5 lb) dry elbow macaroni",
    "About 237 g (1 US cup) pasta cooking water, reserved before draining",
    "183 g (¾ US cup) 2% milk",
    "28 g (2 tbsp) butter",
    "Up to about 3 g (½ tsp) iodized table salt",
    "Up to about 0.9 g (⅜ tsp) ground black pepper",
  ]);
  assert.ok(!staged().ingredients.some((line) => /divided|for the sauce|for the end/.test(line)));
  // Everything but the amounts, the steps, the notes, and the change note carries forward.
  for (const key of Object.keys(first.entry)) {
    if (!["ingredients", "steps", "notes", "change"].includes(key)) assert.deepEqual(second.entry[key], first.entry[key], key);
  }
});

test("Version 2 cooks the same food as Version 1 at its default", () => {
  const before = card().ingredients.map(leadingGrams);
  const after = ingredientLines(staged().ingredients).map(leadingGrams);
  // The divided salt (12 g) and pepper (3.5 g) are now one line per stage, and the pasta water is a line of its own.
  const sum = (amounts) => Math.round(amounts.reduce((total, amount) => total + amount, 0) * 10) / 10;
  assert.equal(sum([after[10], after[16]]), before[13]);
  assert.equal(sum([after[11], after[17]]), before[14]);
  assert.equal(after[13], before[10]);
  const kept = after.filter((_, index) => ![10, 11, 13, 16, 17].includes(index));
  const unchanged = before.filter((_, index) => ![13, 14].includes(index));
  assert.deepEqual(kept.toSorted((a, b) => a - b), unchanged.toSorted((a, b) => a - b));
  // The same seven steps, in the same order, with the same times and heat.
  const titles = (entry) => entry.steps.map((step) => plainStep(step).match(/^[^.]+\./)[0]);
  assert.deepEqual(titles(staged()), titles(card()));
  for (const text of ["10–15 minutes", "8–10 minutes", "2–3 minutes", "35–50 minutes", "about 5 minutes", "medium-high heat", "medium-low", "al dente"]) {
    assert.ok(staged().steps.some((step) => plainStep(step).includes(text)), text);
  }
  assert.equal(staged().yield, card().yield);
  // Version 2 keeps Version 1's presets and adds 4 lb, which opens the batch plan.
  assert.deepEqual(stagedScaler().presets, { g: [...scaler().presets.g, 1814], lb: [...scaler().presets.lb, 4] });
  assert.equal(planBatches(1814, bologneseBatchLimit).count, 2);
  assert.equal(stagedScaler().defaultGrams, bologneseReferenceGrams);
  assert.equal(stagedScaler().defaultPlan, undefined);
});

test("the Version 2 weight input at its default reproduces the card exactly", () => {
  for (const [key, value] of Object.entries(stagedScaler().scale(stagedScaler().defaultGrams, undefined, "tested"))) assert.deepEqual(staged()[key], value, key);
  assert.deepEqual(stagedScaler().scale(stagedScaler().defaultGrams, undefined, "adjusted"), stagedScaler().scale(stagedScaler().defaultGrams, undefined, "tested"));
  // The earlier version's input is untouched.
  for (const [key, value] of Object.entries(scaler().scale(scaler().defaultGrams))) assert.deepEqual(card()[key], value, key);
});

test("Version 2 points to its amounts from the steps at every practical size", () => {
  for (const grams of [227, 454, 907, 1066, 1361, 1398, 1399, 1500, 2132, 3000, 8000]) {
    assertStagedCard(at(grams), `Version 2 at ${grams} g`);
    assertStagedCard(at(grams, "adjusted"), `Version 2 at ${grams} g, adjusted`);
  }
  const [brown, vegetables, bloom, build, macaroni, finish, combine] = staged().steps;
  assert.deepEqual(mentionedLines(brown), ["1,066 g (2.35 lb) ground beef, 85/15"]);
  assert.equal(mentionedLines(vegetables).length, 3);
  assert.deepEqual(mentionedLines(bloom), ["About 30 g (2 tbsp) Thai red curry paste", "About 1.5 g (¾ tsp) crushed red pepper flakes", "170 g (one 6 oz can or about 10¾ tbsp) tomato paste"]);
  assert.deepEqual(mentionedLines(build).slice(-2), ["9 g (1½ tsp) iodized table salt", "About 2.6 g (1⅛ tsp) ground black pepper"]);
  assert.deepEqual(mentionedLines(macaroni), ["680 g (1.5 lb) dry elbow macaroni", "About 237 g (1 US cup) pasta cooking water, reserved before draining"]);
  assert.deepEqual(mentionedLines(finish), ["183 g (¾ US cup) 2% milk", "28 g (2 tbsp) butter"]);
  assert.deepEqual(mentionedLines(combine), ["About 237 g (1 US cup) pasta cooking water, reserved before draining", "Up to about 3 g (½ tsp) iodized table salt", "Up to about 0.9 g (⅜ tsp) ground black pepper"]);
  assert.match(plainStep(build), /Add the crushed tomatoes, tomato sauce, water, and three-quarters of the salt and pepper\./);
  assert.match(plainStep(build), /If the pot is more than three-quarters full, divide the sauce between two pots and toss each with half the pasta at the end\./);
  assert.match(plainStep(combine), /add as much of the remaining salt and pepper as it needs\.$/);
});

test("the tomato paste gets a spoon measure at 16 g per tablespoon, whole cans or not", () => {
  const paste = (grams) => ingredientLines(at(grams).ingredients).find((line) => line.endsWith("tomato paste"));
  assert.equal(paste(1066), "170 g (one 6 oz can or about 10¾ tbsp) tomato paste");
  assert.equal(paste(2 * 1066 / 2), "170 g (one 6 oz can or about 10¾ tbsp) tomato paste");
  assert.equal(paste(454), "About 72 g (about ⅜ of a 6 oz can or about 4½ tbsp) tomato paste");
  assert.equal(paste(1361), "About 217 g (about 1¼ cans, 6 oz each, or about 13½ tbsp) tomato paste");
  // Version 1's own line is the same as it was.
  assert.ok(card().ingredients.includes("170 g (one 6 oz can) tomato paste"));
  assert.equal(ingredientLines(scaleThaiRedCurryBolognese(454).ingredients).find((line) => line.endsWith("tomato paste")), "About 72 g (about ⅜ of a 6 oz can) tomato paste");
});

test("one pot holds about 3 lb, and past it the beef splits into equal batches as written", () => {
  const { maxGrams, adjusted, reason } = bologneseBatchLimit;
  assert.ok(maxGrams > 1390 && maxGrams < 1405, String(maxGrams));
  assert.ok(maxGrams >= bologneseReferenceGrams && maxGrams >= 3 * gramsPerPound);
  assert.equal(adjusted, undefined);
  assert.match(reason, /^Past about 3 lb \(1\.4 kg\) of beef/);
  assert.match(reason, /estimate/);
  assert.equal(stagedScaler().batch().maxGrams, maxGrams);

  const batches = (grams, plan) => planBatches(grams, bologneseBatchLimit, plan);
  for (const grams of [454, 907, 1066, 3 * gramsPerPound, maxGrams]) {
    assert.deepEqual([batches(grams).count, batches(grams).choice], [1, false], `${grams} g`);
  }
  assert.deepEqual([batches(maxGrams + 1).count, batches(maxGrams + 1).choice], [2, false]);
  assert.equal(batches(2 * maxGrams).count, 2);
  assert.equal(batches(2 * maxGrams + 1).count, 3);
  // There is no adjusted plan: asking for one still gives the split as written.
  assert.deepEqual([batches(2000, "adjusted").plan, batches(2000, "adjusted").count], ["tested", 2]);
  assert.deepEqual(stagedScaler().scale(2000, undefined, "adjusted"), stagedScaler().scale(2000, undefined, "tested"));

  // Twice the tested batch is two tested batches: every line is the default's.
  const double = stagedScaler().scale(2 * bologneseReferenceGrams);
  assert.deepEqual(double.ingredients, staged().ingredients);
  assert.equal(double.yield, "8–10 servings per batch · 2 batches");
  assert.match(plainStep(double.steps[0]), /^Plan two batches\. Every amount on this card is for one batch of ground beef, so brown, simmer, and finish the sauce in two pots, each with its own amounts\./);
  assert.deepEqual(mentionedLines(double.steps[0]), ["1,066 g (2.35 lb) ground beef, 85/15"]);
  assert.equal(double.steps.length, staged().steps.length + 1);
  assert.match(double.notes, /Every amount on this card is for one batch, so shop for 2 batches\./);
  assert.match(double.notes, /Salt and pepper in all, per batch: 12 g \(2 tsp\)/);

  const several = stagedScaler().scale(8000);
  assert.match(several.yield, /per batch · 6 batches$/);
  assert.match(plainStep(several.steps[0]), /^Plan six batches\./);
  assert.match(several.notes, /shop for 6 batches/);
  const single = stagedScaler().scale(maxGrams);
  assert.doesNotMatch(single.yield, /batches/);
  assert.doesNotMatch(single.steps.join(" "), /Plan \w+ batches/);
  assert.doesNotMatch(single.notes, /shop for/);
});

test("the note and the batch limit say the same thing", () => {
  assert.match(staged().notes, /One pot holds about 3 lb \(1\.4 kg\) of beef with the pasta stirred in, an estimate for an 8-quart pot filled to three-quarters\./);
  assert.match(staged().notes, /Past that, the card splits the beef into equal batches as written, each with its own amounts\./);
  assert.match(staged().notes, /Salt and pepper in all: 12 g \(2 tsp\) iodized table salt and about 3\.5 g \(1½ tsp\) ground black pepper, split between the sauce and the end\./);
  for (const text of ["Timing: about 15 min of prep", "Keep all the beef fat.", "Estimates: the garlic amount", "This card follows your November 3, 2026 revision."]) {
    assert.ok(staged().notes.includes(text), text);
  }
  assert.ok(staged().notes.length <= 2000);
  // The limit's weights are the tested batch's whole list at about 1 mL per gram, in an 8-quart pot at three-quarters.
  const load = 1066 + 680 + 500 + 170 + 15 + 30 + 1.5 + 170 + 794 + 454 + 237 + 183 + 28;
  assert.equal(bologneseBatchLimit.maxGrams, Math.floor(1066 * 8 * 946.353 * 0.75 / load));
});

test("Version 2 still says a bigger or smaller batch browns and thickens later or sooner", () => {
  assert.equal(bologneseBatchSize(1361), "large");
  assert.equal(bologneseBatchSize(454), "small");
  // The class follows one batch, so a doubled amount is two standard batches.
  assert.equal(bologneseBatchSize(2 * bologneseReferenceGrams), "standard");
  const big = scaleThaiRedCurryBologneseByStage(1361);
  assert.match(plainStep(big.steps[0]), /about 10–15 minutes, or longer for a batch this size\./);
  assert.match(plainStep(big.steps[3]), /A batch this size can take longer, so go by the thickness\./);
  const small = scaleThaiRedCurryBologneseByStage(454);
  assert.match(plainStep(small.steps[0]), /about 10–15 minutes, or less for a batch this size\./);
  assert.match(plainStep(small.steps[3]), /A batch this size can thicken sooner, so start checking early\./);
  assert.doesNotMatch(plainStep(staged().steps[3]), /batch this size/);
  assert.match(stagedScaler().help(1361), /A bigger batch takes longer to brown and to thicken\.$/);
  assert.match(stagedScaler().help(454), /A smaller batch browns and thickens sooner\.$/);
  assert.equal(stagedScaler().help(bologneseReferenceGrams), "Ingredients, servings, and directions update as you type. Tap a highlighted ingredient in the directions to see its amounts. Spoon and cup measures are approximate.");
});

test("every weight from 1 g to 8 kg gives a Version 2 card that can be saved", () => {
  for (let grams = 1; grams <= 8000; grams += 13) {
    const scaled = at(grams);
    assert.ok(entrySchema.safeParse(scaled).success, `${grams} g`);
    for (const line of [...scaled.ingredients, ...scaled.steps, scaled.notes, scaled.yield, stagedScaler().help(grams)]) {
      assert.doesNotMatch(line, /NaN|undefined|Infinity|about Under|\(\s*\)|of a 0|\b0 cans/, `${grams} g: ${line}`);
    }
    for (const line of ingredientLines(scaled.ingredients)) {
      assert.match(line, /^(?:About |Under |Up to about )?[\d,.]+ g\b/, `${grams} g: ${line}`);
    }
  }
});

test("the diary shows the stage groups and tappable amounts, and a batch plan only past the limit", () => {
  const html = markup(recipe().versions[1]);
  assert.match(html, /<div class="ingredient-group"><h4>Sauce<\/h4>/);
  assert.match(html, /<div class="ingredient-group"><h4>Pasta<\/h4>/);
  assert.match(html, /<div class="ingredient-group"><h4>Finish<\/h4>/);
  assert.match(html, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the curry paste, red pepper flakes, and all of the tomato paste<\/span>/);
  assert.doesNotMatch(html, /\{\{|\}\}/);
  assert.doesNotMatch(html, /Batch plan/);
  assert.ok(html.includes('id="recipe-weight"'));
  assert.ok(html.includes('value="1066"'));
  assert.ok(html.includes("Tap a highlighted ingredient in the directions to see its amounts."));
  // Version 1 keeps its plain markup.
  const plain = markup(recipe().versions[0]);
  assert.doesNotMatch(plain, /ingredient-group|class="mention"/);
  assert.ok(plain.includes("Add all 1,066 g (2.35 lb) of ground beef without any oil"));
});
