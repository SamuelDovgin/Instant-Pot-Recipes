import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import {
  burgerPatties, burgerPattyGrams, burgerReferenceGrams, scaleAirFryerBurgers, scaleAirFryerBurgersByStage,
} from "../lib/air-fryer-burgers.ts";
import { cardScaler } from "../lib/card-scalers.ts";
import { ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { gramsPerPound } from "../lib/weight.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const id = "air-fryer-burgers";
const recipe = () => starterRecipes.find((item) => item.id === id);
const version = (number) => recipe().versions.find((item) => item.number === number);
const markup = (shown = latest(recipe())) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: recipe(), version: shown, canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const pounds = (amount) => amount * gramsPerPound;
const scaler = () => cardScaler(id, 5);
const stageStep = (card, start) => {
  const found = card.steps.map(plainStep).find((line) => line.startsWith(start));
  assert.ok(found, start);
  return found;
};

test("Version 5 is dated December 20 and keeps every earlier version", () => {
  assert.deepEqual(recipe().versions.map(({ number, publishedOn }) => [number, publishedOn]), [
    [1, "2026-12-10"], [2, "2026-12-10"], [3, "2026-12-10"], [4, "2026-12-17"], [5, "2026-12-20"],
  ]);
  assert.equal(latest(recipe()).number, 5);
  assert.match(version(5).entry.change, /^December 20, 2026: Grouped the ingredients by stage/);
  assert.ok(entrySchema.safeParse(version(5).entry).success);
  // Version 4 still has its own weight input and plain list.
  assert.ok(cardScaler(id, 4));
  assert.deepEqual(version(4).entry.ingredients, scaleAirFryerBurgers(burgerReferenceGrams).ingredients);
  assert.ok(!version(4).entry.ingredients.some((line) => line.startsWith("## ")));
  assert.match(version(4).entry.steps[1], /^Divide the beef into 12 portions of about 89 g each\./);
});

test("Version 5 groups the list by stage and points to amounts from the steps", () => {
  const { entry } = version(5);
  assert.deepEqual(ingredientGroups(entry.ingredients).map(({ title }) => title), ["Patties", "Seasoning", "Topping"]);
  assert.deepEqual(entry.ingredients, [
    "## Patties",
    "1,066 g (2.35 lb) ground beef, 85/15 or 80/20, divided into 12 patties of about 89 g each",
    "## Seasoning",
    "10.5 g (1¾ tsp) iodized table salt",
    "2.3 g (1 tsp) ground black pepper",
    "2 g (½ tsp) MSG",
    "## Topping",
    "About 168 g (8 slices at 21 g each) American cheese, ⅔ slice per burger",
  ]);
  // The smallest practical size is one patty, the largest a 10 lb case.
  for (const grams of [50, 89, 100, 454, 907, burgerReferenceGrams, 1361, pounds(5), pounds(10)]) {
    assertStagedCard({ ...entry, ...scaler().scale(grams) }, `burgers v5 at ${grams} g`);
  }
  assert.deepEqual(mentionedLines(entry.steps[0]), entry.ingredients.slice(3, 6));
  assert.deepEqual(mentionedLines(entry.steps[1]), [entry.ingredients[1]]);
  assert.deepEqual(mentionedLines(entry.steps[6]), [entry.ingredients[7]]);
  // Only the seasoning mix's own dose per patty and its total stay in the directions.
  assert.ok(entry.steps.map(plainStep).every((step) => !/\d g\b/.test(step)));
  assert.match(plainStep(entry.steps[3]), /Use a little over ¼ tsp of the seasoning mix per patty \(about 0\.27 tsp total\)/);
});

test("Version 5 cooks the same food as Version 4 at its default", () => {
  const before = version(4).entry;
  const { entry: after } = version(5);
  for (const key of ["title", "category", "yield", "cookingMethod", "program", "temperature", "mode", "pressure", "minutes", "release", "keepWarm", "finish", "equipment", "source", "draft"]) {
    assert.deepEqual(after[key], before[key], key);
  }
  assert.equal(after.description, before.description.replace("per batch", "per load"));
  // The same four amounts plus the cheese, with the patty size on the beef line.
  assert.deepEqual(ingredientLines(after.ingredients), [`${before.ingredients[0]}, divided into 12 patties of about 89 g each`, ...before.ingredients.slice(1)]);
  const plain = after.steps.map(plainStep);
  assert.equal(plain.length, before.steps.length);
  for (const index of [0, 2, 5]) assert.equal(plain[index], before.steps[index], `step ${index + 1}`);
  assert.equal(plain[1], "Divide the beef into 12 equal portions. Gently flatten them into thin patties of even thickness without packing the meat tightly.");
  assert.equal(plain[6], "Transfer the cooked patties to a plate. Top each with its share of the American cheese and let it melt during the 2-minute rest.");
  // The 3 minutes per side, the 160°F check, and the dose per patty are Version 4's.
  assert.match(plain[4], /^Air fry on MAX for 3 minutes\. Flip the patties and cook for 3 minutes more\./);
  assert.match(plain[3], /Use a little over ¼ tsp of the seasoning mix per patty \(about 0\.27 tsp total\)\. Just before cooking each load, sprinkle half on each side\. Arrange the patties in a single layer without overlapping\.$/);
  for (const paragraph of before.notes.split("\n\n").slice(1)) assert.ok(after.notes.includes(paragraph), paragraph);
  assert.match(after.notes, /^Scaling: enter your raw ground beef\. It makes whole patties of about 89 g, and each gets the same seasoning, ⅔ slice of cheese, and 3 minutes per side\./);
});

test("the weight input at its default reproduces Version 5, and loads are not batches", () => {
  const input = scaler();
  assert.equal(input.defaultGrams, burgerReferenceGrams);
  assert.equal(input.defaultUnit, "g");
  assert.equal(input.fallback, "1,066 g (2.35 lb)");
  assert.deepEqual(input.presets, cardScaler(id, 4).presets);
  for (const [key, value] of Object.entries(input.scale(input.defaultGrams))) assert.deepEqual(version(5).entry[key], value, key);
  assert.equal(input.batch, undefined);
  assert.equal(input.defaultPlan, undefined);
  assert.equal(cardScaler(id, 6), undefined);

  const html = markup();
  assert.ok(html.includes('id="recipe-weight"'));
  assert.ok(html.includes('value="1066"'));
  assert.doesNotMatch(html, /Batch plan/);
  assert.match(html, /<div class="ingredient-group"><h4>Patties<\/h4>/);
  assert.match(html, /<div class="ingredient-group"><h4>Topping<\/h4>/);
  assert.match(html, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the salt, pepper, and MSG<\/span>/);
  assert.doesNotMatch(html, /\{\{|\}\}/);
  // The earlier version keeps its plain markup.
  assert.doesNotMatch(markup(version(4)), /ingredient-group|class="mention"/);
});

test("a bigger batch cooks in single-layer loads of 6 minutes from one prep", () => {
  assert.deepEqual([0, 100, 360, 450, 1066, 1361].map((grams) => burgerPatties(grams)), [1, 1, 4, 5, 12, 15]);

  // The card records no basket size, so the directions don't guess how many patties fit a load.
  const twelve = scaler().scale(burgerReferenceGrams);
  assert.match(stageStep(twelve, "Cook in loads"), /^Cook in loads that fit your basket, and keep the patties that are waiting covered in the refrigerator\. Use a little over/);
  assert.match(stageStep(twelve, "Air fry on MAX"), /Cook any remaining loads the same way, 6 minutes each\.$/);
  assert.match(twelve.notes, /A bigger pack just means more single-layer loads of the same 6 minutes\./);
  assert.match(twelve.notes, /Timing: preheat for 3–5 minutes, then 6 minutes per load, and a 2-minute rest\./);
  assert.doesNotMatch(`${twelve.notes} ${twelve.steps.map(plainStep).join(" ")}`, /about 4 patties|\d+ loads/);

  // One patty is one load, so the directions skip the waiting patties.
  const one = scaler().scale(100);
  assert.equal(one.yield, "1 burger (about 100 g beef each)");
  assert.ok(stageStep(one, "Use a little over"));
  assert.doesNotMatch(one.steps.map(plainStep).join(" "), /remaining loads|waiting/);

  const help = (grams) => scaler().help(grams);
  assert.equal(help(burgerReferenceGrams),
    "12 patties of about 89 g, cooked in single-layer loads of 6 minutes each. More patties just add loads. Tap a highlighted ingredient in the directions to see its amounts. Spoon and cup measures are approximate.");
  assert.match(help(100), /^1 patty of about 100 g, cooked in single-layer loads of 6 minutes each\./);
});

test("amounts follow whole 89 g patties, and the patty size rides on the beef line", () => {
  const card = (amount) => scaler().scale(pounds(amount));
  assert.equal(card(1).yield, "5 burgers (about 91 g beef each)");
  assert.equal(card(1).ingredients[1], "454 g (1 lb) ground beef, 85/15 or 80/20, divided into 5 patties of about 91 g each");
  assert.equal(card(3).ingredients[1], "1,361 g (3 lb) ground beef, 85/15 or 80/20, divided into 15 patties of about 91 g each");
  assert.equal(card(1).ingredients.at(-1), "About 70 g (3⅓ slices at 21 g each) American cheese, ⅔ slice per burger");
  assert.match(card(1).notes, /Cut each of the 4 cheese slices into 3 equal strips\./);

  const one = scaler().scale(100);
  assert.equal(one.yield, "1 burger (about 100 g beef each)");
  assert.equal(one.ingredients[1], "100 g (0.22 lb) ground beef, 85/15 or 80/20, for one patty");
  assert.match(plainStep(one.steps[1]), /^Gently flatten the beef into one thin patty/);
  assert.match(one.notes, /each patty is about 100 g instead of 89 g/);

  // The seasoning follows the patties and matches Version 4 at every weight.
  for (const grams of [100, 454, 907, burgerReferenceGrams, 1361, 3000]) {
    const before = scaleAirFryerBurgers(grams);
    const after = scaler().scale(grams);
    assert.deepEqual(ingredientLines(after.ingredients).slice(1), before.ingredients.slice(1), `${grams} g`);
    assert.equal(after.yield, before.yield, `${grams} g`);
  }
});

test("every weight from 1 g to 8 kg gives a card that can be saved", () => {
  for (let grams = 1; grams <= 8000; grams += 13) {
    const scaled = { ...version(5).entry, ...scaler().scale(grams) };
    assertStagedCard(scaled, `burgers v5 at ${grams} g`);
    for (const line of [...scaled.ingredients, ...scaled.steps, scaled.notes, scaled.yield, scaled.description, scaler().help(grams)]) {
      assert.doesNotMatch(line, /NaN|undefined|Infinity|\(\s*\)|\b0 g\b|\(0 /, `${grams} g: ${line}`);
    }
  }
  assert.equal(scaleAirFryerBurgersByStage(burgerReferenceGrams).steps.length, 7);
});
