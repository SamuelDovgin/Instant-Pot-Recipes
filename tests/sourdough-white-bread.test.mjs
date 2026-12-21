import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardScaler } from "../lib/card-scalers.ts";
import { ingredientGroups, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import {
  defaultLoaves, doughGramsPerLoaf, isLoafChoiceVersion, isLoafCount, loafChoiceHelp, loafOptions, referenceLoaves,
  scaleSourdoughWhiteBread, sourdoughWhiteBreadDraft, sourdoughWhiteBreadId,
} from "../lib/sourdough-white-bread.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const recipe = () => starterRecipes.find(({ id }) => id === sourdoughWhiteBreadId);
/** The card as the diary shows it at this many loaves. */
const card = (loaves) => ({ ...latest(recipe()).entry, ...scaleSourdoughWhiteBread(loaves) });
/** The weight a line leads with: "1,200 g (about 10 US cups) all-purpose flour" is 1200. */
const grams = (line) => Number(line.match(/^(?:About )?([\d,.]+) g\b/)[1].replaceAll(",", ""));
const group = (entry, title) => ingredientGroups(entry.ingredients).find((item) => item.title === title).lines;
const render = (item, version) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: item, version, canSave: true, onVersion: () => {}, onEdit: () => {},
}));

test("the bread is a new December 20 card that opens on 2 loaves", () => {
  const { versions } = recipe();
  assert.equal(versions.length, 1);
  const [first] = versions;
  assert.equal(first.number, 1);
  assert.equal(first.publishedOn, "2026-12-20");
  assert.ok(entrySchema.safeParse(first.entry).success);
  assert.match(first.entry.change, /^December 20, 2026: /);
  assert.equal(first.entry.cookingMethod, "Oven");
  assert.equal(defaultLoaves, 2);
  for (const [key, value] of Object.entries(scaleSourdoughWhiteBread(defaultLoaves))) assert.deepEqual(first.entry[key], value, key);
  // The loaves are a count choice in the diary, not a weight input.
  assert.equal(cardScaler(sourdoughWhiteBreadId, 1), undefined);
  assert.ok(isLoafChoiceVersion(1));
  assert.deepEqual(loafOptions, [1, 2, 3]);
  assert.ok(isLoafCount(3) && !isLoafCount(4) && !isLoafCount("2"));
});

test("one loaf is the saved recipe as written", () => {
  const one = scaleSourdoughWhiteBread(referenceLoaves);
  const [flour, starter, water, salt] = group(one, "Dough").map(grams);
  assert.deepEqual([flour, starter, water, salt], [400, 200, 250, 10]);
  assert.equal(flour + starter + water + salt, 860);
  assert.equal(doughGramsPerLoaf, 860);
  // 70% hydration counting the starter as equal parts flour and water, and salt at 2% of the flour.
  assert.equal((water + starter / 2) / (flour + starter / 2), 0.7);
  assert.equal(salt / (flour + starter / 2), 0.02);
  assert.deepEqual(group(one, "Starter feed").map(grams), [100, 100]);
  assert.ok(group(one, "Starter feed").every((line) => line.endsWith("or 105 g if your starter is running low")));
  assert.equal(one.yield, "1 loaf, about 860 g of dough");
  assert.match(sourdoughWhiteBreadDraft, /Your usual starter feeding: 100 g flour \+ 100 g water\./);
  assert.equal(latest(recipe()).entry.draft, sourdoughWhiteBreadDraft);
});

test("every line follows the loaves, and 2 loaves feed the starter 200 g flour and 200 g water", () => {
  for (const loaves of loafOptions) {
    const entry = scaleSourdoughWhiteBread(loaves);
    assert.deepEqual(group(entry, "Starter feed").map(grams), [100 * loaves, 100 * loaves]);
    assert.deepEqual(group(entry, "Dough").map(grams), [400, 200, 250, 10].map((amount) => amount * loaves));
    for (const line of group(entry, "Starter feed")) assert.ok(line.endsWith(`or ${105 * loaves} g if your starter is running low`), line);
    // The feed makes the starter the dough uses, and what was in the jar goes back to the fridge.
    const [feedFlour, feedWater] = group(entry, "Starter feed").map(grams);
    assert.equal(feedFlour + feedWater, grams(group(entry, "Dough")[1]));
    assert.equal(entry.yield, loaves === 1 ? "1 loaf, about 860 g of dough" : `${loaves} loaves, about 860 g of dough each`);
  }
  const two = scaleSourdoughWhiteBread(2);
  assert.deepEqual(group(two, "Starter feed"), [
    "200 g (about 1⅝ US cups) all-purpose flour, or 210 g if your starter is running low",
    "200 g (about ⅞ US cup) water, or 210 g if your starter is running low",
  ]);
  assert.deepEqual(group(two, "Dough"), [
    "800 g (about 6⅝ US cups) all-purpose flour",
    "400 g (about 1¾ US cups) active sourdough starter, from the feed",
    "500 g (about 2⅛ US cups) water",
    "20 g (about 1 tbsp) fine salt",
  ]);
  assert.deepEqual(group(scaleSourdoughWhiteBread(3), "Dough")[0], "1,200 g (about 10 US cups) all-purpose flour");
});

test("each count groups the list by stage and opens each stage's amounts from the directions", () => {
  for (const loaves of loafOptions) {
    const entry = card(loaves);
    assertStagedCard(entry, `${loaves} loaves`);
    assert.deepEqual(ingredientGroups(entry.ingredients).map(({ title }) => title), ["Starter feed", "Dough"]);
    const dough = group(entry, "Dough");
    assert.deepEqual(mentionedLines(entry.steps[0]), group(entry, "Starter feed"));
    assert.deepEqual(mentionedLines(entry.steps[1]), dough.slice(0, 3));
    assert.deepEqual(mentionedLines(entry.steps[3]), dough.slice(3));
    for (const step of entry.steps.slice(4)) assert.deepEqual(mentionedLines(step), []);
    for (const step of entry.steps) assert.ok(step.length <= 2000);
    assert.ok(entry.notes.length <= 2000, `${loaves} loaves: notes are ${entry.notes.length} characters`);
  }
});

test("the method keeps the recipe's times and temperatures, and more loaves bake one after another", () => {
  for (const loaves of loafOptions) {
    const text = card(loaves).steps.map(plainStep).join(" ");
    for (const phrase of ["15–20 minutes", "3–4 sets of stretch-and-folds", "risen about 40–60%", "refrigerate for 8–14 hours",
      "bake at 475°F (245°C) for 20–24 minutes", "convection at 450°F (230°C), and bake for 12–20 minutes more", "at least 1 hour before slicing"]) {
      assert.ok(text.includes(phrase), `${loaves} loaves: ${phrase}`);
    }
    const several = loaves > 1;
    assert.equal(/Divide and shape/.test(text), several, `${loaves} loaves divide`);
    assert.equal(/reheat for 15–20 minutes/.test(text), several, `${loaves} loaves reheat`);
    assert.ok(text.includes("the center reads about 205–210°F (96–99°C)"), `${loaves} loaves doneness`);
    assert.equal(/Repeat for the third loaf/.test(text), loaves === 3);
    assert.equal(/Start baking by about (\d+) hours/.exec(text)?.[1], { 1: undefined, 2: "13", 3: "12" }[loaves]);
  }
  const { entry } = latest(recipe());
  // 20–24 minutes covered plus 12–20 minutes uncovered.
  assert.deepEqual([entry.minutes, entry.maxMinutes], [32, 44]);
});

test("the diary shows the loaf choice, opening on 2 loaves", () => {
  const html = render(recipe(), latest(recipe()));
  assert.match(html, /<h3 id="loaf-count-title">How many loaves<\/h3>/);
  assert.match(html, /aria-pressed="false">1 loaf<\/button>/);
  assert.match(html, /aria-pressed="true">2 loaves<\/button>/);
  assert.match(html, /aria-pressed="false">3 loaves<\/button>/);
  assert.ok(html.includes(loafChoiceHelp(2)));
  assert.match(html, /<div class="ingredient-group"><h4>Starter feed<\/h4>/);
  assert.match(html, /<span>200 g \(about 1⅝ US cups\) all-purpose flour, or 210 g if your starter is running low<\/span>/);
  assert.doesNotMatch(html, /\{\{|\}\}/);

  // A personal version saved from the card keeps its own text and has no loaf choice.
  const saved = { number: 2, savedAt: "2026-12-20T12:00:00.000Z", entry: latest(recipe()).entry };
  assert.doesNotMatch(render({ ...recipe(), versions: [...recipe().versions, saved] }, saved), /How many loaves/);
});

test("search finds the bread", () => {
  for (const query of ["sourdough", "bread", "starter", "Dutch oven"]) {
    assert.ok(searchRecipes(starterRecipes, query).some(({ id }) => id === sourdoughWhiteBreadId), query);
  }
});
