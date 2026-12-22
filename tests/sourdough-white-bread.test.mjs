import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardScaler } from "../lib/card-scalers.ts";
import { ingredientGroups, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import {
  defaultLoaves, doughGramsPerLoaf, hydration, isLoafChoiceVersion, isLoafCount, lessWaterVersion, loafChoiceHelp,
  loafChoiceVersion, loafOptions, referenceLoaves, scaleSourdoughWhiteBread, sourdoughWhiteBreadDraft,
  sourdoughWhiteBreadId, waterPerLoaf,
} from "../lib/sourdough-white-bread.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const recipe = () => starterRecipes.find(({ id }) => id === sourdoughWhiteBreadId);
const version = (number) => recipe().versions.find((item) => item.number === number);
const published = [loafChoiceVersion, lessWaterVersion];
/** The card as the diary shows it at this version and this many loaves. */
const card = (loaves, number) => ({ ...version(number).entry, ...scaleSourdoughWhiteBread(loaves, number) });
/** Each version's dough for one loaf: flour, starter, water, and salt. */
const dough = { [loafChoiceVersion]: [400, 200, 250, 10], [lessWaterVersion]: [400, 200, 237.5, 10] };
const doughText = { [loafChoiceVersion]: "860 g", [lessWaterVersion]: "848 g" };
/** The weight a line leads with: "1,200 g (about 10 US cups) all-purpose flour" is 1200. */
const grams = (line) => Number(line.match(/^(?:About )?([\d,.]+) g\b/)[1].replaceAll(",", ""));
const group = (entry, title) => ingredientGroups(entry.ingredients).find((item) => item.title === title).lines;
const render = (item, shown) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: item, version: shown, canSave: true, onVersion: () => {}, onEdit: () => {},
}));

test("the bread is a December 20 card with a December 22 version, and both open on 2 loaves", () => {
  const { versions } = recipe();
  assert.deepEqual(versions.map(({ number, publishedOn }) => [number, publishedOn]), [[1, "2026-12-20"], [2, "2026-12-22"]]);
  assert.equal(latest(recipe()).number, lessWaterVersion);
  assert.equal(defaultLoaves, 2);
  for (const number of published) {
    const { entry } = version(number);
    assert.ok(entrySchema.safeParse(entry).success, `Version ${number}`);
    assert.equal(entry.cookingMethod, "Oven");
    for (const [key, value] of Object.entries(scaleSourdoughWhiteBread(defaultLoaves, number))) assert.deepEqual(entry[key], value, `Version ${number} ${key}`);
    // The loaves are a count choice in the diary, not a weight input.
    assert.equal(cardScaler(sourdoughWhiteBreadId, number), undefined);
  }
  assert.match(version(loafChoiceVersion).entry.change, /^December 20, 2026: /);
  assert.match(version(lessWaterVersion).entry.change, /^December 22, 2026: 5% less water in the dough, 475 g instead of 500 g for 2 loaves, /);
  assert.deepEqual([0, 1, 2, 3].map(isLoafChoiceVersion), [false, true, true, false]);
  assert.deepEqual(loafOptions, [1, 2, 3]);
  assert.ok(isLoafCount(3) && !isLoafCount(4) && !isLoafCount("2"));
});

test("one loaf of Version 1 is the saved recipe as written", () => {
  const one = scaleSourdoughWhiteBread(referenceLoaves, loafChoiceVersion);
  const [flour, starter, water, salt] = group(one, "Dough").map(grams);
  assert.deepEqual([flour, starter, water, salt], [400, 200, 250, 10]);
  assert.equal(flour + starter + water + salt, 860);
  assert.equal(doughGramsPerLoaf(loafChoiceVersion), 860);
  // 70% hydration counting the starter as equal parts flour and water, and salt at 2% of the flour.
  assert.equal((water + starter / 2) / (flour + starter / 2), 0.7);
  assert.equal(hydration(loafChoiceVersion), 0.7);
  assert.equal(salt / (flour + starter / 2), 0.02);
  assert.deepEqual(group(one, "Starter feed").map(grams), [100, 100]);
  assert.ok(group(one, "Starter feed").every((line) => line.endsWith("or 105 g if your starter is running low")));
  assert.equal(one.yield, "1 loaf, about 860 g of dough");
  assert.match(sourdoughWhiteBreadDraft, /Your usual starter feeding: 100 g flour \+ 100 g water\./);
  for (const number of published) assert.equal(version(number).entry.draft, sourdoughWhiteBreadDraft);
});

test("Version 2 takes 5% off the dough water at every count and changes nothing else in the recipe", () => {
  assert.equal(waterPerLoaf(lessWaterVersion) / waterPerLoaf(loafChoiceVersion), 0.95);
  assert.equal(hydration(lessWaterVersion), 0.675);
  const waterLines = {
    1: ["250 g (about 1 US cup) water", "238 g (about 1 US cup) water"],
    2: ["500 g (about 2⅛ US cups) water", "475 g (about 2 US cups) water"],
    3: ["750 g (about 3⅛ US cups) water", "713 g (about 3 US cups) water"],
  };
  for (const loaves of loafOptions) {
    const was = card(loaves, loafChoiceVersion);
    const now = card(loaves, lessWaterVersion);
    const [before, after] = waterLines[loaves];
    // One line of the list changes, and the mix step's tap shows the same new line.
    assert.ok(was.ingredients.includes(before), `${loaves} loaves: ${before}`);
    assert.deepEqual(now.ingredients, was.ingredients.map((line) => line === before ? after : line));
    assert.deepEqual(now.steps, was.steps.map((step) => step.replace(before, after)));
    assert.notDeepEqual(now.steps, was.steps);
    assert.match(now.description, /at 67\.5% hydration/);
    assert.match(was.description, /at 70% hydration/);
    assert.match(now.notes, /Hydration: 67\.5% counting the starter\. Version 1 was 70% and came out a little moist, so this version takes 5% off the dough water\. Each loaf has 500 g flour and about 338 g water in all/);
    assert.match(now.notes, /Each loaf takes 400 g all-purpose flour, 200 g active starter, about 238 g water, and 10 g salt, about 848 g of dough/);
    assert.doesNotMatch(now.notes, /250 g|860 g/);
    // The settings, equipment, and times are Version 1's.
    for (const key of ["title", "category", "cookingMethod", "program", "temperature", "mode", "minutes", "maxMinutes", "release", "finish", "equipment", "source"]) {
      assert.deepEqual(now[key], was[key], key);
    }
  }
  assert.match(loafChoiceHelp(1, lessWaterVersion), /^One loaf: feed the starter 100 g flour and 100 g water the night before, for about 848 g of dough\. /);
  assert.match(loafChoiceHelp(1, loafChoiceVersion), /^One loaf is the recipe as written: .* about 860 g of dough\. /);
  // Without a version, the functions give the recipe as written.
  assert.deepEqual(scaleSourdoughWhiteBread(2), scaleSourdoughWhiteBread(2, loafChoiceVersion));
  assert.equal(loafChoiceHelp(2), loafChoiceHelp(2, loafChoiceVersion));
});

test("every line follows the loaves, and 2 loaves feed the starter 200 g flour and 200 g water", () => {
  for (const number of published) for (const loaves of loafOptions) {
    const entry = scaleSourdoughWhiteBread(loaves, number);
    assert.deepEqual(group(entry, "Starter feed").map(grams), [100 * loaves, 100 * loaves]);
    assert.deepEqual(group(entry, "Dough").map(grams), dough[number].map((amount) => Math.round(amount * loaves)));
    for (const line of group(entry, "Starter feed")) assert.ok(line.endsWith(`or ${105 * loaves} g if your starter is running low`), line);
    // The feed makes the starter the dough uses, and what was in the jar goes back to the fridge.
    const [feedFlour, feedWater] = group(entry, "Starter feed").map(grams);
    assert.equal(feedFlour + feedWater, grams(group(entry, "Dough")[1]));
    assert.equal(entry.yield, loaves === 1 ? `1 loaf, about ${doughText[number]} of dough` : `${loaves} loaves, about ${doughText[number]} of dough each`);
  }
  const two = scaleSourdoughWhiteBread(2, loafChoiceVersion);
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
  for (const number of published) for (const loaves of loafOptions) {
    const entry = card(loaves, number);
    assertStagedCard(entry, `Version ${number}, ${loaves} loaves`);
    assert.deepEqual(ingredientGroups(entry.ingredients).map(({ title }) => title), ["Starter feed", "Dough"]);
    const dough = group(entry, "Dough");
    assert.deepEqual(mentionedLines(entry.steps[0]), group(entry, "Starter feed"));
    assert.deepEqual(mentionedLines(entry.steps[1]), dough.slice(0, 3));
    assert.deepEqual(mentionedLines(entry.steps[3]), dough.slice(3));
    for (const step of entry.steps.slice(4)) assert.deepEqual(mentionedLines(step), []);
    for (const step of entry.steps) assert.ok(step.length <= 2000);
    assert.ok(entry.notes.length <= 2000, `Version ${number}, ${loaves} loaves: notes are ${entry.notes.length} characters`);
  }
});

test("the method keeps the recipe's times and temperatures, and more loaves bake one after another", () => {
  for (const number of published) for (const loaves of loafOptions) {
    const text = card(loaves, number).steps.map(plainStep).join(" ");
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
  // 20–24 minutes covered plus 12–20 minutes uncovered.
  for (const number of published) assert.deepEqual([version(number).entry.minutes, version(number).entry.maxMinutes], [32, 44]);
});

test("the diary shows the loaf choice on both versions, opening on 2 loaves with that version's water", () => {
  const water = { [loafChoiceVersion]: "500 g (about 2⅛ US cups) water", [lessWaterVersion]: "475 g (about 2 US cups) water" };
  for (const number of published) {
    const html = render(recipe(), version(number));
    assert.match(html, /<h3 id="loaf-count-title">How many loaves<\/h3>/);
    assert.match(html, /aria-pressed="false">1 loaf<\/button>/);
    assert.match(html, /aria-pressed="true">2 loaves<\/button>/);
    assert.match(html, /aria-pressed="false">3 loaves<\/button>/);
    assert.ok(html.includes(loafChoiceHelp(2, number)));
    assert.match(html, /<div class="ingredient-group"><h4>Starter feed<\/h4>/);
    assert.match(html, /<span>200 g \(about 1⅝ US cups\) all-purpose flour, or 210 g if your starter is running low<\/span>/);
    for (const other of published) assert.equal(html.includes(`<span>${water[other]}</span>`), other === number, `Version ${number}: ${water[other]}`);
    assert.doesNotMatch(html, /\{\{|\}\}/);
  }

  // A personal version saved from the card keeps its own text and has no loaf choice.
  const saved = { number: 3, savedAt: "2026-12-22T12:00:00.000Z", entry: latest(recipe()).entry };
  assert.doesNotMatch(render({ ...recipe(), versions: [...recipe().versions, saved] }, saved), /How many loaves/);
});

test("search finds the bread", () => {
  for (const query of ["sourdough", "bread", "starter", "Dutch oven"]) {
    assert.ok(searchRecipes(starterRecipes, query).some(({ id }) => id === sourdoughWhiteBreadId), query);
  }
});
