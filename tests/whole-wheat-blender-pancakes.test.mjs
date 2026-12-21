import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { planBatches } from "../lib/batch-plan.ts";
import { cardScaler } from "../lib/card-scalers.ts";
import { ingredientGroups, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import { gramsPerPound } from "../lib/weight.ts";
import {
  batterGramsPerPancake, berryGramsPerCup, pancakeBlenderLimit, pancakeCount, pancakeReferenceGrams, pancakeWeightHelp,
  referenceBatterGrams, savedPancakeRecipe, scaleWholeWheatBlenderPancakes, smallContainerGrams, wholeWheatBlenderPancakesDraft,
  wholeWheatBlenderPancakesId,
} from "../lib/whole-wheat-blender-pancakes.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const recipe = () => starterRecipes.find(({ id }) => id === wholeWheatBlenderPancakesId);
const scaler = () => cardScaler(wholeWheatBlenderPancakesId, 1);
/** The card as the diary shows it for this many grams of wheat berries. */
const card = (berries) => ({ ...latest(recipe()).entry, ...scaler().scale(berries, undefined, "tested") });
/** The weight a line leads with: "About 150 g (3 large eggs, without shells)" is 150, "15–30 g" is 15. */
const grams = (line) => Number(line.match(/^(?:About )?([\d,.]+)(?:–[\d,.]+)? g\b/)[1].replaceAll(",", ""));
const group = (entry, title) => ingredientGroups(entry.ingredients).find((item) => item.title === title).lines;
const render = (item, version) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: item, version, canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const limit = pancakeBlenderLimit.maxGrams;
/** The saved batter amounts, in list order, for 227 g of wheat berries. */
const savedBatter = ["milk", "vinegar", "eggs", "sugar", "bakingPowder", "bakingSoda", "salt", "oil", "vanilla"].map((key) => savedPancakeRecipe[key]);

test("the pancakes are a new December 21 card that scales from the wheat berries", () => {
  const { versions } = recipe();
  assert.equal(versions.length, 1);
  const [first] = versions;
  assert.equal(first.number, 1);
  assert.equal(first.publishedOn, "2026-12-21");
  assert.ok(entrySchema.safeParse(first.entry).success);
  assert.match(first.entry.change, /^December 21, 2026: /);
  assert.equal(first.entry.category, "Breakfast");
  assert.equal(first.entry.cookingMethod, "Stovetop");
  assert.equal(first.entry.program, "Nonstick griddle or skillet");
  assert.equal(first.entry.temperature, "Medium heat, or 350°F (175°C)");
  assert.equal(first.entry.pressure, "Not applicable");
  assert.deepEqual([first.entry.minutes, first.entry.maxMinutes], [3, 5]);
  assert.equal(first.entry.draft, wholeWheatBlenderPancakesDraft);

  const weight = scaler();
  assert.equal(weight.defaultGrams, pancakeReferenceGrams);
  assert.equal(weight.defaultUnit, "g");
  assert.deepEqual(weight.presets, { g: [113, 227, 340, 454], lb: [0.25, 0.5, 0.75, 1] });
  // A blender has no adjusted plan, so the card always opens on the split as written.
  assert.equal(weight.defaultPlan, undefined);
  assert.equal(weight.batch().adjusted, undefined);
  for (const [key, value] of Object.entries(weight.scale(weight.defaultGrams, undefined, "tested"))) {
    assert.deepEqual(first.entry[key], value, key);
  }
});

test("227 g of wheat berries is the saved recipe as written", () => {
  const entry = scaleWholeWheatBlenderPancakes(pancakeReferenceGrams);
  assert.deepEqual(ingredientGroups(entry.ingredients).map(({ title }) => title), ["Flour", "Batter", "To thin"]);
  assert.equal(grams(group(entry, "Flour")[0]), 227);
  // The cup measure follows the Ziyad label's ¼-cup servings, about 11 to the 454 g bag.
  assert.equal(berryGramsPerCup, 165);
  assert.deepEqual(group(entry, "Flour"), ["227 g (about 1⅜ US cups) whole wheat berries, such as Ziyad"]);
  assert.deepEqual(group(entry, "Batter"), [
    "375 g (about 1½ US cups) milk",
    "15 g (1 tbsp) white vinegar",
    "About 150 g (3 large eggs, without shells)",
    "25 g (2 tbsp) granulated sugar",
    "8 g (2 tsp) baking powder",
    "1.2 g (¼ tsp) baking soda",
    "6 g (1 tsp) fine salt",
    "82 g (6 tbsp) neutral oil",
    "5 g (1 tsp) vanilla extract",
  ]);
  assert.deepEqual(group(entry, "To thin"), ["15–30 g (1–2 tbsp) more milk, only if the rested batter is too thick (optional)"]);
  assert.equal(Math.round(referenceBatterGrams * 10) / 10, 894.2);
  assert.equal(pancakeCount(pancakeReferenceGrams), 14);
  assert.equal(entry.yield, `About 14 pancakes, about ${batterGramsPerPancake} g of batter each`);
  // The draft keeps the saved recipe and its notes word for word.
  for (const line of ["Milk\t375 g (1½ cups)", "Oil\t82 g (6 tbsp)", "Milk: Keep at 375 g, not the original 490 g.",
    "Extra milk: Only add 15–30 g if the batter is genuinely too thick.", "Use approximately 60 g batter per pancake."]) {
    assert.ok(wholeWheatBlenderPancakesDraft.includes(line), line);
  }
});

test("every line follows the wheat berries, and the eggs round to the nearest half egg", () => {
  for (const berries of [57, 113, 151, 227, 303, 340, limit]) {
    const entry = scaleWholeWheatBlenderPancakes(berries);
    const factor = berries / pancakeReferenceGrams;
    assert.equal(grams(group(entry, "Flour")[0]), Math.round(berries));
    group(entry, "Batter").map(grams).forEach((shown, index) => {
      const expected = savedBatter[index] * factor;
      assert.ok(Math.abs(shown - expected) <= (expected < 20 ? 0.05 : 0.5), `${berries} g: line ${index} shows ${shown}, expected ${expected}`);
    });
    assert.equal(grams(group(entry, "To thin")[0]), Number((15 * factor).toFixed(factor * 15 < 20 ? 1 : 0)));
    assert.equal(entry.yield.match(/About (\d+) pancakes?/)[1], String(pancakeCount(berries)));
  }
  const eggs = (berries) => group(scaleWholeWheatBlenderPancakes(berries), "Batter")[2];
  assert.equal(eggs(113), "About 75 g (1½ large eggs, beaten, then weighed)");
  assert.equal(eggs(151), "About 100 g (2 large eggs, without shells)");
  assert.equal(eggs(303), "About 200 g (4 large eggs, without shells)");
  assert.equal(eggs(340), "About 225 g (4½ large eggs, beaten, then weighed)");
  // Half the saved batch halves the seasonings too.
  const half = group(scaleWholeWheatBlenderPancakes(113.5), "Batter");
  assert.deepEqual(half.slice(3), [
    "12.5 g (1 tbsp) granulated sugar",
    "4 g (1 tsp) baking powder",
    "0.6 g (⅛ tsp) baking soda",
    "3 g (½ tsp) fine salt",
    "41 g (3 tbsp) neutral oil",
    "2.5 g (½ tsp) vanilla extract",
  ]);
});

test("one Vitamix container holds one blend, and past it the batter splits into equal blends as written", () => {
  // Vitamix's own whole wheat flour recipe grinds 375 g (2 cups) of kernels at once, and that batch's
  // rested batter still fits a 64 oz container by the card's estimate.
  assert.equal(limit, 375);
  assert.match(pancakeBlenderLimit.reason, /^Past 375 g \(0\.83 lb\) of wheat berries, one blend grinds more than Vitamix’s own flour recipe/);
  assert.equal(smallContainerGrams, 290);
  const notes = scaleWholeWheatBlenderPancakes(pancakeReferenceGrams).notes;
  assert.match(notes, /Container: the blend limit assumes a 64 oz container\. A 48 oz container holds the rested batter from about 290 g of wheat berries, an estimate\./);
  assert.match(notes, /Grinding: the saved grind is shorter than the 60 seconds on High/);
  assert.equal(planBatches(pancakeReferenceGrams, pancakeBlenderLimit).count, 1);
  assert.equal(planBatches(limit, pancakeBlenderLimit).count, 1);
  assert.equal(planBatches(limit + 1, pancakeBlenderLimit).count, 2);
  assert.deepEqual(planBatches(454, pancakeBlenderLimit, "adjusted"), planBatches(454, pancakeBlenderLimit, "tested"));

  const double = scaleWholeWheatBlenderPancakes(454);
  assert.equal(double.yield, "About 14 pancakes per blend · 2 blends");
  assert.match(plainStep(double.steps[0]), /^Plan two blends\./);
  assert.deepEqual(mentionedLines(double.steps[0]), [group(double, "Flour")[0]]);
  assert.equal(grams(group(double, "Flour")[0]), 227);
  assert.deepEqual(group(double, "Batter"), group(scaleWholeWheatBlenderPancakes(227), "Batter"));
  assert.match(plainStep(double.steps.at(-1)), /^Make the second blend\. When the batter is used up, scrape the container clean, tip in the next blend’s flour/);
  assert.match(double.notes, /so shop for two blends\./);

  const triple = scaleWholeWheatBlenderPancakes(1000);
  assert.match(triple.yield, /per blend · 3 blends$/);
  assert.match(plainStep(triple.steps[1]), /tip each blend’s flour into its own bowl as you go/);
  assert.match(plainStep(triple.steps.at(-1)), /^Make the next blends\..*repeat for each blend\.$/);
  assert.match(pancakeWeightHelp(454), /^About 14 pancakes per blend, 28 in all, of about 60 g batter\./);
});

test("each size groups the list by stage and opens each stage's amounts from the directions", () => {
  for (const berries of [30, 113, pancakeReferenceGrams, 340, limit, limit + 1, 454, 1000, 2 * gramsPerPound]) {
    const entry = card(berries);
    const label = `${berries} g of wheat berries`;
    assertStagedCard(entry, label);
    const several = planBatches(berries, pancakeBlenderLimit).count > 1;
    const steps = several ? entry.steps.slice(1) : entry.steps;
    assert.deepEqual(mentionedLines(steps[0]), group(entry, "Flour"), label);
    assert.deepEqual(mentionedLines(steps[1]), group(entry, "Batter"), label);
    assert.deepEqual(mentionedLines(steps[3]), group(entry, "To thin"), label);
    for (const step of entry.steps) assert.ok(step.length <= 2000, label);
    assert.ok(entry.notes.length <= 2000, `${label}: notes are ${entry.notes.length} characters`);
  }
});

test("the method keeps the saved recipe's times and portion", () => {
  for (const berries of [113, pancakeReferenceGrams, 454]) {
    const text = card(berries).steps.map(plainStep).join(" ");
    for (const phrase of ["clean, completely dry Vitamix container", "pulse 10–15 times, then blend on High for 20–30 seconds",
      "Blend on Low for 5–10 seconds, just until combined", "don’t blend longer once the wet ingredients are in",
      "Leave the batter in the container for 10 minutes", "over medium heat, or an electric griddle to 350°F (175°C)",
      "Only if it’s genuinely too thick", "about ¼ cup of batter for each pancake",
      "Cook for 2–3 minutes, until the edges look set, bubbles on top are just starting to break, and the bottom is golden",
      "Flip and cook for 1–2 minutes more"]) {
      assert.ok(text.includes(phrase), `${berries} g: ${phrase}`);
    }
  }
  const { entry } = latest(recipe());
  assert.equal(entry.finish, "2–3 min on the first side, then 1–2 min after flipping");
});

test("the diary shows the wheat berry weight with the batter's stage groups", () => {
  const html = render(recipe(), latest(recipe()));
  assert.match(html, /<h3 id="weight-scaler-title">Scale by wheat berry weight<\/h3>/);
  assert.match(html, /<label for="recipe-weight">Dry whole wheat berry weight<\/label>/);
  assert.match(html, /value="227"/);
  assert.match(html, /aria-pressed="true">227 g<\/button>/);
  assert.match(html, /aria-pressed="false">454 g<\/button>/);
  assert.ok(html.includes(pancakeWeightHelp(pancakeReferenceGrams)));
  assert.doesNotMatch(html, /Batch plan/);
  assert.match(html, /<div class="ingredient-group"><h4>Flour<\/h4>/);
  assert.match(html, /<div class="ingredient-group"><h4>To thin<\/h4>/);
  assert.match(html, /<span>82 g \(6 tbsp\) neutral oil<\/span>/);
  assert.match(html, /class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the milk, vinegar, eggs, sugar, baking powder, baking soda, salt, oil, and vanilla<\/span>/);
  assert.doesNotMatch(html, /\{\{|\}\}/);

  // A personal version saved from the card keeps its own text and has no weight input.
  const saved = { number: 2, savedAt: "2026-12-21T12:00:00.000Z", entry: latest(recipe()).entry };
  assert.doesNotMatch(render({ ...recipe(), versions: [...recipe().versions, saved] }, saved), /Scale by wheat berry weight/);
});

test("search finds the pancakes", () => {
  for (const query of ["pancakes", "Vitamix", "wheat berries", "blender", "Ziyad"]) {
    assert.ok(searchRecipes(starterRecipes, query).some(({ id }) => id === wholeWheatBlenderPancakesId), query);
  }
});
