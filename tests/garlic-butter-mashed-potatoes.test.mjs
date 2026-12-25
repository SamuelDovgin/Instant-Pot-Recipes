import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardScaler } from "../lib/card-scalers.ts";
import { garlicButterMashedPotatoesDraft } from "../lib/garlic-butter-mashed-potatoes-draft.ts";
import {
  garlicButterMashedPotatoesId, mashedPotatoBatch, mashedPotatoHelp, mashedPotatoReferenceGrams, onePotPotatoGrams, peeledShare, potatoesToBuy,
  potatoPots, scaleGarlicButterMashedPotatoes,
} from "../lib/garlic-butter-mashed-potatoes.ts";
import { ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import { gramsPerPound } from "../lib/weight.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const recipe = () => starterRecipes.find(({ id }) => id === garlicButterMashedPotatoesId);
const scaler = () => cardScaler(garlicButterMashedPotatoesId, 1);
/** The card as the diary shows it for this weight of peeled potatoes. */
const card = (potatoes) => ({ ...latest(recipe()).entry, ...scaler().scale(potatoes) });
/** The weight a line leads with: "About 45 g (3 tbsp) jarred minced garlic" is 45. */
const grams = (line) => Number(line.match(/^(?:About |Under )?([\d,.]+) g\b/)[1].replaceAll(",", ""));
const directions = (entry) => entry.steps.map(plainStep).join(" ");
const render = (item, version) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: item, version, canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const sizes = [100, 250, 454, 933, 1361, mashedPotatoReferenceGrams, 2268, onePotPotatoGrams, onePotPotatoGrams + 1, 3732, 5700, 5701, 8000, 20000, 6 * gramsPerPound];

test("the mashed potatoes are a new December 25 card that opens on the saved batch", () => {
  const { versions, illustration } = recipe();
  assert.equal(versions.length, 1);
  assert.equal(illustration, "potato");
  const [{ number, publishedOn, entry }] = versions;
  assert.equal(number, 1);
  assert.equal(publishedOn, "2026-12-25");
  assert.ok(entrySchema.safeParse(entry).success);
  assert.match(entry.change, /^December 25, 2026: /);
  assert.equal(entry.title, "Garlic Butter Mashed Potatoes");
  assert.equal(entry.category, "Side dish");
  assert.equal(entry.cookingMethod, "Stovetop");
  assert.equal(entry.pressure, "Not applicable");
  assert.equal(entry.release, "Not applicable");
  assert.equal(entry.draft, garlicButterMashedPotatoesDraft);

  const weight = scaler();
  assert.equal(weight.defaultGrams, 1866);
  assert.equal(weight.defaultUnit, "g");
  // Boiling in several pots shares one prep, so there is no batch plan to choose.
  assert.equal(weight.batch, undefined);
  for (const [key, value] of Object.entries(weight.scale(weight.defaultGrams))) assert.deepEqual(entry[key], value, key);
});

test("the card keeps every amount and time from the saved October 19 recipe", () => {
  const { entry } = latest(recipe());
  assert.deepEqual(entry.ingredients, [
    "## Boil",
    "1,866 g (4.11 lb, about 11 medium) potatoes, weighed after peeling, cut into even chunks",
    "About 45 g (3 tbsp) jarred minced garlic",
    "## Mash",
    "142 g (1¼ sticks or 10 tbsp) salted butter",
    "About 183 g (¾ US cup) milk, warmed",
    "## Season",
    "About 9 g (1½ tsp) iodized table salt",
    "About 1.2 g (½ tsp) ground black pepper",
  ]);
  // Each measure in the saved table is on the line for that ingredient.
  const saved = Object.fromEntries(garlicButterMashedPotatoesDraft.split("\n").filter((line) => line.includes("\t")).map((line) => line.split("\t")));
  const lines = ingredientLines(entry.ingredients);
  for (const [name, savedAmount, line, measures] of [
    ["Peeled potatoes", "1,866 g (4.114 lb)", lines[0], ["1,866 g", "4.11"]],
    ["Jarred minced garlic", "3 tbsp", lines[1], ["3 tbsp"]],
    ["Salted butter", "10 tbsp (142 g)", lines[2], ["10 tbsp", "142 g"]],
    ["Milk", "¾ cup (180 mL)", lines[3], ["¾ US cup"]],
    ["Salt", "1½ tsp", lines[4], ["1½ tsp"]],
    ["Black pepper", "½ tsp", lines[5], ["½ tsp"]],
  ]) {
    assert.equal(saved[name], savedAmount, name);
    for (const measure of measures) assert.ok(line.includes(measure), `${name}: ${line}`);
  }

  // Boil 15–20 minutes, with the garlic in for the last 5–10, then steam-dry for 3–5.
  assert.deepEqual([entry.minutes, entry.maxMinutes], [15, 20]);
  const text = directions(entry);
  assert.match(text, /cook for 10 minutes\. Add the garlic\. Stir in the jarred minced garlic and boil for 5–10 minutes more, 15–20 minutes in all, until a fork slides easily/);
  assert.match(text, /3–5 minutes so the steam can escape/);
  // The saved order: butter first, then the warm milk a little at a time, then the salt and pepper.
  const order = ["Peel the potatoes", "Stir in the jarred minced garlic", "Drain", "Add the salted butter", "Pour in the warm milk a little at a time", "Mix in the salt and black pepper"];
  const places = order.map((phrase) => text.indexOf(phrase));
  assert.ok(places.every((place) => place >= 0), JSON.stringify(places));
  assert.deepEqual(places, places.toSorted((a, b) => a - b));
  assert.doesNotMatch([...entry.ingredients, text].join(" "), /cream|cheese/i);
});

test("the card says which details were filled in, and its figures agree with each other", () => {
  const { entry } = latest(recipe());
  assert.match(entry.notes, /^This is your October 19, 2026 recipe, .* Your older, creamier version from June isn’t on this card\./);
  assert.match(entry.notes, /Filled in: your saved recipe didn’t say how big to cut the chunks, how much water to use, how to keep the garlic when you drain, or how many it serves\./);
  assert.match(entry.notes, /Estimates: the gram weights for the garlic, milk, salt, and pepper, how much each pot holds, /);
  assert.match(entry.change, /The chunk size, water level, strainer, and servings weren’t in the saved recipe, so they’re filled in\.$/);

  // The pot limit in the notes and the change record is the one the card plans by.
  assert.equal(onePotPotatoGrams, 2850);
  assert.equal(Math.round(onePotPotatoGrams / gramsPerPound * 4) / 4, 6.25);
  for (const text of [entry.notes, entry.change]) assert.match(text, /about 2,850 g \(6¼ lb\)/);

  // Peeling leaves 81%, so the saved batch starts as 5.1 lb and a 5 lb bag falls just short of it.
  assert.equal(potatoesToBuy(mashedPotatoReferenceGrams), "about 2,300 g (5.1 lb)");
  assert.match(mashedPotatoHelp(mashedPotatoReferenceGrams), /For this much, buy about 2,300 g \(5\.1 lb\) of whole potatoes\./);
  assert.equal(Math.round(5 * gramsPerPound * peeledShare / 10) * 10, 1840);
  assert.match(entry.notes, /A 5 lb bag peels down to about 1,840 g, just short of your batch/);

  // Servings are ¾–1 US cup each.
  assert.equal(entry.yield, "10–14 servings · about 10½ US cups");
  assert.equal(card(2 * mashedPotatoReferenceGrams).yield, "21–28 servings · about 21½ US cups");
  assert.equal(card(250).yield, "1 serving · about 1½ US cups");
});

test("every line follows the peeled potato weight, and the times never change", () => {
  const { garlic, butter, milk, salt, pepper } = mashedPotatoBatch;
  for (const potatoes of sizes) {
    const entry = card(potatoes);
    const factor = potatoes / mashedPotatoReferenceGrams;
    const expected = [potatoes, garlic.grams * factor, butter.grams * factor, milk.grams * factor, salt.grams * factor, pepper.grams * factor];
    ingredientLines(entry.ingredients).forEach((line, index) => {
      const amount = expected[index];
      if (amount < 0.1) assert.match(line, /^Under 0\.1 g \(a pinch\)/, line);
      else assert.ok(Math.abs(grams(line) - amount) <= (amount < 20 ? 0.051 : 0.51), `${potatoes} g: ${line}, expected ${amount} g`);
    });
    assert.deepEqual([entry.minutes, entry.maxMinutes], [15, 20]);
    assert.match(directions(entry), /15–20 minutes in all/);
  }
  assert.match(scaleGarlicButterMashedPotatoes(2 * gramsPerPound).ingredients[1], /^907 g \(2 lb, about 5 medium\) potatoes/);
});

test("past one pot the potatoes boil in several, from one list for the whole batch", () => {
  assert.equal(potatoPots(onePotPotatoGrams), 1);
  assert.equal(potatoPots(onePotPotatoGrams + 1), 2);
  // An 8-quart pot is 24 US cups at three-quarters full, with 5 of them for the inch of water on top.
  const cupsInPot = (potatoes) => potatoes / 150 + 5;
  assert.ok(cupsInPot(onePotPotatoGrams) <= 24);
  assert.ok(cupsInPot(onePotPotatoGrams + 1) > 24);
  // The saved batch fills a 6-quart pot to just under three-quarters.
  assert.ok(cupsInPot(mashedPotatoReferenceGrams) <= 0.75 * 6 * 4);

  const saved = card(mashedPotatoReferenceGrams);
  assert.doesNotMatch(directions(saved), /Plan |pots/);
  assert.doesNotMatch(mashedPotatoHelp(mashedPotatoReferenceGrams), /Boil them in/);

  // Two saved batches: every amount doubles on one list, and the potatoes boil in two pots.
  const double = card(2 * mashedPotatoReferenceGrams);
  const [plan, ...rest] = double.steps;
  const lines = ingredientLines(double.ingredients);
  assert.match(plainStep(plan), /^Plan two pots\. .* put half of the potatoes and garlic in each of two pots and boil them side by side\./);
  assert.deepEqual(mentionedLines(plan), [lines[0], lines[1], ...lines.slice(2)]);
  assert.equal(rest.length, saved.steps.length);
  assert.match(plainStep(rest[1]), /Put the chunks in the pots .* keeping each pot no more than three-quarters full/);
  assert.match(plainStep(rest[3]), /to the hot pots, off the heat/);
  assert.match(lines[0], /^3,732 g \(8\.23 lb, about 22 medium\) potatoes/);
  assert.match(lines[2], /^284 g \(2½ sticks or 20 tbsp\) salted butter$/);
  assert.match(mashedPotatoHelp(2 * mashedPotatoReferenceGrams), / Boil them in 2 pots of about 1,866 g \(4\.11 lb\) each, side by side\.$/);
  assert.match(plainStep(card(3 * onePotPotatoGrams).steps[0]), /^Plan three pots\. .* put a third of /);
  assert.match(plainStep(card(20000).steps[0]), /^Plan 8 pots\. .* put an equal share of /);
});

test("each size groups the list by stage and opens each stage's amounts from the directions", () => {
  for (const potatoes of sizes) {
    const entry = card(potatoes);
    const label = `${potatoes} g of peeled potatoes`;
    assertStagedCard(entry, label);
    assert.deepEqual(ingredientGroups(entry.ingredients).map(({ title }) => title), ["Boil", "Mash", "Season"], label);
    const [potato, garlic, butter, milk, salt, pepper] = ingredientLines(entry.ingredients);
    const steps = potatoPots(potatoes) > 1 ? entry.steps.slice(1) : entry.steps;
    assert.deepEqual(steps.map(mentionedLines), [[potato], [], [garlic], [milk], [butter], [milk], [salt, pepper]], label);
    for (const text of [...entry.steps, entry.notes, entry.yield, mashedPotatoHelp(potatoes)]) assert.doesNotMatch(text, /NaN|undefined|Infinity/, label);
    for (const step of entry.steps) assert.ok(step.length <= 2000, label);
    assert.ok(entry.notes.length <= 2000, `${label}: notes are ${entry.notes.length} characters`);
    assert.ok(entry.yield.length <= 80, label);
  }
});

test("the diary opens on the saved weight with a peeled potato weight input", () => {
  const html = render(recipe(), latest(recipe()));
  assert.match(html, /<h3 id="weight-scaler-title">Scale by potato weight<\/h3>/);
  assert.match(html, /<label for="recipe-weight">Peeled potato weight<\/label>/);
  assert.match(html, /value="1866"/);
  assert.match(html, /aria-pressed="true">1,866 g<\/button>/);
  assert.ok(html.includes(mashedPotatoHelp(mashedPotatoReferenceGrams)));
  assert.match(html, /Stovetop settings/);
  assert.doesNotMatch(html, /Batch plan|Pressure release|Keep Warm/);
  for (const title of ["Boil", "Mash", "Season"]) assert.ok(html.includes(`<div class="ingredient-group"><h4>${title}</h4>`), title);
  assert.match(html, /class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the salted butter<\/span>/);
  assert.match(html, /mashed-potatoes\.webp/);
  assert.match(html, /<a href="https:\/\/unsplash\.com\/photos\/ZcJOzhbr5Qk" target="_blank" rel="noreferrer">David Todd McCarty<\/a> on Unsplash/);
  assert.match(html, /<summary>Original pasted recipe<\/summary>/);
  assert.doesNotMatch(html, /\{\{|\}\}/);

  // A personal version saved from the card keeps its own text and has no weight input.
  const own = { number: 2, savedAt: "2026-12-25T12:00:00.000Z", entry: latest(recipe()).entry };
  assert.doesNotMatch(render({ ...recipe(), versions: [...recipe().versions, own] }, own), /Scale by potato weight/);
});

test("search finds the mashed potatoes", () => {
  for (const query of ["mashed potatoes", "garlic butter", "potato side dish", "jarred minced garlic", "stovetop potatoes"]) {
    assert.ok(searchRecipes(starterRecipes, query).some(({ id }) => id === garlicButterMashedPotatoesId), query);
  }
});
