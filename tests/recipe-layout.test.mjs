import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { batchPlanLabel, planBatches, splitBatches } from "../lib/batch-plan.ts";
import { butterChickenBatchLimit, butterChickenReferenceGrams, scaleButterChickenByStage } from "../lib/butter-chicken.ts";
import { cardScaler } from "../lib/card-scalers.ts";
import { butterMeasure, gramsWithSpoons } from "../lib/kitchen-measures.ts";
import { ingredientGroups, ingredientHeading, ingredientLines, mention, mentionedLines, plainStep, stepParts } from "../lib/recipe-text.ts";
import { latest, starterRecipes } from "../lib/recipes.ts";
import { gramsPerPound } from "../lib/weight.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const butter = "classic-instant-pot-butter-chicken";
const recipeOf = (id) => starterRecipes.find((recipe) => recipe.id === id);

test("stage headings group the ingredient list", () => {
  const lines = ["1 g salt", ingredientHeading("Sauce"), "2 g pepper", ingredientHeading("Empty"), ingredientHeading("Finish"), "3 g sugar"];
  assert.deepEqual(ingredientGroups(lines), [
    { lines: ["1 g salt"] },
    { title: "Sauce", lines: ["2 g pepper"] },
    { title: "Finish", lines: ["3 g sugar"] },
  ]);
  assert.deepEqual(ingredientLines(lines), ["1 g salt", "2 g pepper", "3 g sugar"]);
  assert.throws(() => ingredientHeading(" "));
});

test("step mentions keep their lines and read as plain text", () => {
  const step = `Melt ${mention("the butter", ["28 g (2 tbsp) unsalted butter"])} and add ${mention("the spices", ["About 2 g (1 tsp) ground cumin", "About 1.5 g (½ tsp) ground turmeric"])}.`;
  assert.equal(plainStep(step), "Melt the butter and add the spices.");
  assert.deepEqual(mentionedLines(step), ["28 g (2 tbsp) unsalted butter", "About 2 g (1 tsp) ground cumin", "About 1.5 g (½ tsp) ground turmeric"]);
  assert.deepEqual(stepParts("No mentions here."), [{ text: "No mentions here." }]);
  assert.throws(() => mention("the {butter}", ["28 g butter"]));
  assert.throws(() => mention("the butter", ["28 g | butter"]));
  assert.throws(() => mention("the butter", []));
});

test("butter and seasoning measures", () => {
  assert.equal(butterMeasure(28), "2 tbsp");
  assert.equal(butterMeasure(113), "1 stick or 8 tbsp");
  assert.equal(butterMeasure(200), "about 1¾ sticks or 14¼ tbsp");
  assert.equal(gramsWithSpoons(2.3, 1), "About 2.3 g (1 tsp)");
  assert.equal(gramsWithSpoons(9, 1.5, true), "9 g (1½ tsp)");
});

test("batch plans split as written or adjust to fit fewer batches", () => {
  const limit = { maxGrams: 1000, reason: "", adjusted: { maxGrams: 1600, summary: "" } };
  assert.deepEqual(splitBatches(2500, 1000), { count: 3, grams: 2500 / 3 });
  assert.equal(splitBatches(1000, 1000).count, 1);
  assert.equal(planBatches(900, limit, "adjusted").plan, "tested");
  assert.equal(planBatches(900, limit, "adjusted").choice, false);
  const past = planBatches(1500, limit, "adjusted");
  assert.deepEqual([past.plan, past.count, past.tested.count, past.choice], ["adjusted", 1, 2, true]);
  assert.equal(planBatches(1500, limit).count, 2);
  // At 1,700 g the adjusted plan still needs two batches, so there is nothing to choose.
  assert.deepEqual([planBatches(1700, limit, "adjusted").choice, planBatches(1700, limit, "adjusted").count], [false, 2]);
  assert.equal(planBatches(1500, { ...limit, adjusted: undefined }, "adjusted").plan, "tested");
  assert.equal(batchPlanLabel("tested", { count: 2 }), "2 batches as written");
  assert.equal(batchPlanLabel("adjusted", { count: 1 }), "One batch, adjusted");
  assert.equal(batchPlanLabel("adjusted", { count: 2 }), "Two batches, adjusted");
});

test("butter chicken v8 groups the list by stage and points to amounts from the steps", () => {
  const version = recipeOf(butter).versions.find(({ number }) => number === 8);
  assert.equal(version.number, 8);
  assert.equal(version.publishedOn, "2026-12-20");
  const scaler = cardScaler(butter, 8);
  for (const pounds of [1, 3, 4, 5.3, 6, 8]) {
    for (const plan of ["tested", "adjusted"]) {
      const card = { ...version.entry, ...scaler.scale(pounds * gramsPerPound, undefined, plan) };
      assertStagedCard(card, `butter chicken v8 at ${pounds} lb, ${plan}`);
    }
  }
  assert.deepEqual(ingredientGroups(version.entry.ingredients).map(({ title }) => title), ["Marinade", "Sauce", "Finish", "To serve"]);
  assert.deepEqual(scaler.scale(scaler.defaultGrams, undefined, "adjusted").ingredients, version.entry.ingredients);
  assert.ok(!version.entry.ingredients.some((line) => /for the (?:marinade|sauce)|, divided/.test(line)));
});

test("butter chicken v8 offers one adjusted batch past about 3.75 lb", () => {
  const { maxGrams, adjusted } = butterChickenBatchLimit;
  assert.ok(maxGrams > 1690 && maxGrams < 1710, String(maxGrams));
  assert.ok(adjusted.maxGrams > 2490 && adjusted.maxGrams < 2500, String(adjusted.maxGrams));
  const at = (pounds, plan) => planBatches(pounds * gramsPerPound, butterChickenBatchLimit, plan);
  assert.deepEqual([at(3, "adjusted").choice, at(3, "adjusted").count], [false, 1]);
  assert.deepEqual([at(5.3, "adjusted").count, at(5.3, "tested").count, at(5.3).choice], [1, 2, true]);
  assert.deepEqual([at(6, "adjusted").choice, at(6, "adjusted").count], [false, 2]);
  assert.deepEqual([at(8, "adjusted").count, at(8, "tested").count], [2, 3]);

  // 3 lb is the recipe as written: the 375 mL minimum stock and one can, all before pressure cooking.
  const original = scaleButterChickenByStage(butterChickenReferenceGrams, "adjusted");
  assert.ok(original.ingredients.includes("About 375 g (1⅝ US cups) unsalted chicken stock"));
  assert.ok(original.ingredients.includes("794 g (one 28 oz can) crushed tomatoes"));
  assert.ok(original.ingredients.includes("28 g (2 tbsp) unsalted butter"));
  assert.ok(original.ingredients.includes("85 g (¾ stick or 6 tbsp) unsalted butter"));
  assert.doesNotMatch(original.steps.join(" "), /reserved tomatoes|Plan \w+ batches/);

  // 5.3 lb adjusted matches the December 19 cook: one can in, one can after, 612 g stock.
  const cooked = scaleButterChickenByStage(5.3 * gramsPerPound, "adjusted");
  assert.ok(cooked.ingredients.includes("794 g (one 28 oz can) crushed tomatoes, before pressure cooking"));
  assert.ok(cooked.ingredients.includes("794 g (one 28 oz can) crushed tomatoes, after pressure cooking"));
  assert.ok(cooked.ingredients.includes("About 612 g (2⅝ US cups) unsalted chicken stock"));
  const split = scaleButterChickenByStage(5.3 * gramsPerPound, "tested");
  assert.match(split.yield, /per batch · 2 batches/);
  assert.match(plainStep(split.steps[0]), /^Plan two batches\./);
});

test("the diary shows stage headings, tappable mentions, and the batch plan", () => {
  const recipe = recipeOf(butter);
  const markup = renderToStaticMarkup(createElement(RecipeCard, {
    recipe, version: latest(recipe), canSave: true, onVersion: () => {}, onEdit: () => {},
  }));
  assert.match(markup, /<div class="ingredient-group"><h4>Marinade<\/h4>/);
  assert.match(markup, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the garam masala, paprika, cumin, coriander, turmeric, and optional cayenne<\/span>/);
  assert.doesNotMatch(markup, /\{\{|\}\}/);
  assert.match(markup, /<h4 id="batch-plan-title">Batch plan<\/h4>/);
  assert.match(markup, /aria-pressed="false">2 batches as written<\/button>/);
  assert.match(markup, /aria-pressed="true">One batch, adjusted<\/button>/);

  // Versions without headings or mentions keep their plain markup, such as the eggs' Version 2.
  const eggs = recipeOf("hard-boiled-eggs-4-5-5");
  const plain = renderToStaticMarkup(createElement(RecipeCard, {
    recipe: eggs, version: eggs.versions.find(({ number }) => number === 2), canSave: true, onVersion: () => {}, onEdit: () => {},
  }));
  assert.doesNotMatch(plain, /ingredient-group|class="mention"|Batch plan/);
  assert.match(plain, /<li><span class="step-number" aria-hidden="true">1<\/span><span>Pour the 375 g/);
});
