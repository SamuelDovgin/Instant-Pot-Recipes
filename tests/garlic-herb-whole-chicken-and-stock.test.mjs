import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardScaler } from "../lib/card-scalers.ts";
import { headingTitle, ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { gramsPerPound } from "../lib/weight.ts";
import {
  scaleWholeChicken, scaleWholeChickenByStage, scaleWholeChickenWithCrispingFat, wholeChickenLargeGrams, wholeChickenLargePounds, wholeChickenMinutes,
  wholeChickenReferenceGrams,
} from "../lib/whole-chicken.ts";
import { assertStagedCard, gramWeight } from "./helpers/staged-card.mjs";
import { weightVaries, withCarcassWeight } from "./helpers/weight-varies.mjs";

const id = "garlic-herb-whole-chicken-and-stock";
const recipe = () => starterRecipes.find((item) => item.id === id);
const version = (number) => recipe().versions.find((item) => item.number === number);
const grams = (pounds) => pounds * gramsPerPound;
/** Version 3 for a bird of this many pounds. */
const staged = (pounds) => ({ ...version(3).entry, ...scaleWholeChickenByStage(grams(pounds)) });
const markup = (item) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: recipe(), version: item, canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const linesOf = (entry) => ingredientLines(entry.ingredients);
const headings = (entry) => entry.ingredients.filter((item) => headingTitle(item)).map(headingTitle);
/** The weight a line leads with: "Up to about 1,420–1,890 g" is 1420. */
const lead = (item) => Number(item.match(/^(?:About |Up to about )?([\d,.]+)/)[1].replaceAll(",", ""));
const tokens = (steps) => steps.map(plainStep).join(" ").match(/\d+(?:–\d+)?(?:°F|°C| minutes?\b| seconds?\b|-minute|-hour| hours?\b)/g);
const checkIn = (minutes) => Math.round((minutes + 35) / 5) * 5;
const without = (entry, keys) => Object.fromEntries(Object.entries(entry).filter(([key]) => !keys.includes(key)));

test("Version 3 is the December 20 card, with Version 2's settings and the same weight input", () => {
  assert.deepEqual(recipe().versions.map(({ number, publishedOn }) => [number, publishedOn]), [[1, "2026-11-29"], [2, "2026-12-17"], [3, "2026-12-20"], [4, "2026-12-20"]]);
  const newest = version(3);
  assert.equal(newest.number, 3);
  assert.match(newest.entry.change, /^December 20, 2026: /);
  assert.ok(newest.entry.change.length <= 500);
  assert.ok(entrySchema.safeParse(newest.entry).success);

  // Everything outside the list, directions, and notes is Version 2's, and so are the yield and the starting time.
  const changed = ["ingredients", "steps", "notes", "change"];
  assert.deepEqual(without(version(3).entry, changed), without(version(2).entry, changed));
  assert.notEqual(version(3).entry.change, version(2).entry.change);
});

test("the list groups by stage, with the bird leading, and the starting weight reproduces the card", () => {
  const entry = version(3).entry;
  assert.deepEqual(headings(entry), ["Dry brine", "Rub and sear", "Pot", "Stock"]);
  assert.match(entry.ingredients[1], /^2,608 g \(5\.75 lb\) whole chicken, fully thawed$/);

  const scaler = cardScaler(id, 3);
  assert.equal(scaler.defaultGrams, wholeChickenReferenceGrams);
  for (const [key, value] of Object.entries(scaler.scale(scaler.defaultGrams))) assert.deepEqual(entry[key], value, key);
  // Version 2 keeps its own card and input, and Version 3 has the same input and no batch plan.
  const two = cardScaler(id, 2);
  for (const [key, value] of Object.entries(two.scale(two.defaultGrams))) assert.deepEqual(version(2).entry[key], value, `2 ${key}`);
  assert.equal(cardScaler(id, 1), undefined);
  for (const key of ["ingredient", "label", "defaultGrams", "defaultUnit", "fallback", "presets"]) assert.deepEqual(scaler[key], two[key], key);
  assert.equal(scaler.batch, undefined);
  assert.equal(scaler.choice, undefined);
});

test("birds from 3 to 8 lb give staged cards with grams first", () => {
  for (const pounds of [3, 3.5, 4, 4.5, 5, 5.5, 5.75, 6, 6.5, 7, 8]) {
    const entry = staged(pounds);
    // The leftover carcass is the one line without grams, because carcasses vary.
    assertStagedCard(withCarcassWeight(entry), `${pounds} lb`);
    assert.deepEqual(headings(entry), ["Dry brine", "Rub and sear", "Pot", "Stock"]);
    assert.ok(entry.notes.length <= 2000, `${pounds} lb`);
    for (const step of entry.steps) assert.ok(step.length <= 2000, `${pounds} lb`);
  }
});

test("every weight from 100 g to 8 kg gives a Version 3 card that can be saved", () => {
  const scaler = cardScaler(id, 3);
  for (let weight = 100; weight <= 8000; weight += 37) {
    const entry = { ...version(3).entry, ...scaler.scale(weight) };
    assert.ok(entrySchema.safeParse(entry).success, `${weight} g`);
    for (const text of [...entry.ingredients, ...entry.steps, entry.notes, entry.yield, scaler.help(weight)]) {
      assert.doesNotMatch(text, /NaN|undefined|Infinity/, `${weight} g`);
    }
    assert.ok(!headingTitle(entry.ingredients.at(-1)), `${weight} g`);
    for (const item of linesOf(entry)) {
      if (!weightVaries.test(item)) assert.match(item, gramWeight, `${weight} g: ${item}`);
    }
  }
});

test("Version 3 is the same food as Version 2 at each size", () => {
  for (const pounds of [4, 5, 5.75, 6]) {
    const was = scaleWholeChicken(grams(pounds));
    const now = scaleWholeChickenByStage(grams(pounds));
    assert.equal(now.yield, was.yield, `${pounds} lb`);
    assert.equal(now.minutes, was.minutes, `${pounds} lb`);

    // Every weight is Version 2's. The one divided oil line is now the rub and the searing oil, which add up to it.
    const oldLines = was.ingredients.filter((item) => !weightVaries.test(item));
    const newLines = linesOf(now).filter((item) => !weightVaries.test(item));
    const [oldOil] = oldLines.filter((item) => item.includes("avocado oil"));
    const newOils = newLines.filter((item) => item.includes("avocado oil"));
    assert.equal(newOils.length, 2);
    assert.match(newOils[0], /, for the rub$/);
    assert.match(newOils[1], /, for searing$/);
    assert.ok(Math.abs(lead(newOils[0]) + lead(newOils[1]) - lead(oldOil)) <= 1, `${pounds} lb oil`);
    const rest = (lines) => lines.filter((item) => !item.includes("avocado oil")).map(lead);
    assert.deepEqual(rest(newLines), rest(oldLines), `${pounds} lb`);

    // The same times and temperatures, in the same order, and Version 2's wording once the taps show their labels.
    assert.deepEqual(tokens(now.steps), tokens(was.steps), `${pounds} lb`);
    assert.deepEqual(now.steps.map((text) => plainStep(text).split(". ")[0]), was.steps.map((text) => text.split(". ")[0]));
    for (const index of [4, 5, 8, 9]) assert.equal(now.steps[index], was.steps[index], `step ${index + 1} has no amounts to move`);

    // The timeline paragraph and the stock yield paragraph are Version 2's. The scaling paragraph is the one that changed.
    const [timeline, scaling, stock] = now.notes.split("\n\n");
    const [oldTimeline, oldScaling, oldStock] = was.notes.split("\n\n");
    assert.equal(timeline, oldTimeline);
    assert.equal(stock, oldStock);
    assert.notEqual(scaling, oldScaling);
    assert.equal(now.notes.split("\n\n").length, 3);
  }
  // The stock stage is the same for every bird.
  const stockLines = (pounds) => ingredientGroups(staged(pounds).ingredients).find(({ title }) => title === "Stock").lines;
  assert.deepEqual(stockLines(4), stockLines(6));
  assert.equal(stockLines(5).length, 10);
  // Version 2 listed the bay leaves as "(2)"; Version 3 says what the 2 are.
  assert.ok(stockLines(5).includes("About 0.3 g (2 dried bay leaves)"));
});

test("each stage's directions open that stage's amounts", () => {
  const entry = version(3).entry;
  const groups = Object.fromEntries(ingredientGroups(entry.ingredients).map(({ title, lines }) => [title, lines]));
  const [bird, salt] = groups["Dry brine"];
  // Seven seasonings, then the rub oil and the searing oil.
  assert.equal(groups["Rub and sear"].length, 9);
  assert.deepEqual(mentionedLines(entry.steps[0]), [bird, salt]);
  assert.deepEqual(mentionedLines(entry.steps[1]), groups["Rub and sear"]);
  assert.deepEqual(mentionedLines(entry.steps[2]), groups.Pot);
  assert.deepEqual(mentionedLines(entry.steps[3]), [bird]);
  assert.deepEqual(mentionedLines(entry.steps[6]), groups.Stock.slice(0, 2));
  assert.deepEqual(mentionedLines(entry.steps[7]), groups.Stock.slice(2));
  for (const index of [4, 5, 8, 9]) assert.deepEqual(mentionedLines(entry.steps[index]), []);
});

test("the cook time follows the bird at 6 minutes per pound, with the check-in and release unchanged", () => {
  for (const [pounds, minutes] of [[4, 24], [4.5, 27], [5, 30], [5.5, 33], [5.75, 35], [6, 36]]) {
    const entry = staged(pounds);
    assert.equal(entry.minutes, minutes, `${pounds} lb`);
    assert.equal(wholeChickenMinutes(grams(pounds)), minutes);
    const cook = plainStep(entry.steps[3]);
    assert.ok(cook.includes(`Set ${minutes} minutes for this bird, about 6 minutes per pound.`), `${pounds} lb`);
    assert.match(cook, new RegExp(`Press Start and set a ${checkIn(minutes)}-minute phone check-in\\.$`));
    assert.match(entry.ingredients[1], new RegExp(`\\(${pounds} lb\\) whole chicken, fully thawed$`));
    assert.deepEqual(mentionedLines(entry.steps[3]), [entry.ingredients[1]]);
    assert.ok(entry.notes.includes(`${minutes} minutes on High for a ${pounds} lb bird, then 15 minutes for the timed natural release. Check in at ${checkIn(minutes)} minutes.`));
  }
  const entry = version(3).entry;
  assert.match(entry.steps[4], /^Chicken · Release and check\. After pressure cooking ends, allow 15 minutes of natural release\./);
  assert.match(entry.steps[8], /for 90 minutes\..*set a 2-hour-20-minute phone check-in\. Leave the cooker sealed for a full natural release and open when the float valve drops\.$/);
  assert.match(entry.notes, /Stock: about 15–30 minutes to pressurize, 90 minutes on High, then about 30–60 minutes for full natural release\. Check in at 2 hours 20 minutes/);
});

test("one bird is one batch, and the card plans for a bird up to 6 lb", () => {
  assert.equal(wholeChickenLargePounds, 6);
  assert.equal(wholeChickenLargeGrams, 2722);
  const scaler = cardScaler(id, 3);
  const limit = "The card plans for a bird up to about 6 lb (2,722 g) in the 6-quart pot.";
  for (const pounds of [4, 5.75, 6]) {
    const entry = staged(pounds);
    assert.doesNotMatch(entry.yield, /batch/);
    assert.ok(entry.notes.includes("One bird is one batch: the card plans for a bird up to about 6 lb (2,722 g), the top of its time chart, in the 6-quart pot. A bigger bird may not fit below PC MAX with the trivet, aromatics, and water, so choose a smaller one, or cook two birds one after the other, each with its own water and time."));
    assert.ok(scaler.help(grams(pounds)).includes(limit), `${pounds} lb`);
    assert.doesNotMatch(scaler.help(grams(pounds)), /may not fit|below the card/);
  }
  assert.doesNotMatch(scaler.help(wholeChickenLargeGrams), /may not fit/);
  assert.match(scaler.help(wholeChickenLargeGrams + 5), /A bird this large may not fit below PC MAX, so check the loaded pot or choose a smaller bird\./);
  assert.match(scaler.help(grams(7)), /A bird this large may not fit below PC MAX/);
  assert.match(scaler.help(grams(3.5)), /This is below the card’s 4 lb chart, so check the temperature early\./);
  assert.match(scaler.help(grams(5)), /^Set 30 minutes on High\. Salt, spices, and directions update as you type, and the stock ingredients stay the same\. Tap a highlighted ingredient in the directions to see its amounts\./);
  // Version 2's help is unchanged.
  assert.equal(cardScaler(id, 2).help(grams(7)), "Set 42 minutes on High. Salt, spices, and directions update as you type, and the stock ingredients stay the same. A bird this large may not fit below PC MAX.");
});

test("the diary shows the weight input, stage headings, and tappable amounts on Version 3 only", () => {
  const html = markup(version(3));
  assert.ok(html.includes('id="recipe-weight"'));
  for (const title of ["Dry brine", "Rub and sear", "Pot", "Stock"]) {
    assert.match(html, new RegExp(`<div class="ingredient-group"><h4>${title}</h4>`), title);
  }
  assert.match(html, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the bird<\/span>/);
  assert.match(html, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">this bird<\/span>/);
  assert.doesNotMatch(html, /\{\{|\}\}|Batch plan/);
  const scaler = cardScaler(id, 3);
  assert.ok(html.includes(scaler.help(scaler.defaultGrams)));

  const earlier = markup(version(2));
  assert.ok(earlier.includes('id="recipe-weight"'));
  assert.doesNotMatch(earlier, /ingredient-group|class="mention"/);
  assert.ok(!markup(version(1)).includes('id="recipe-weight"'));
});

test("Version 4 lists the crisping fat and is Version 3 everywhere else", () => {
  const newest = latest(recipe());
  assert.equal(newest.number, 4);
  assert.equal(newest.publishedOn, "2026-12-20");
  const { entry } = newest;
  assert.match(entry.change, /^December 20, 2026: Listed the fat for the optional crisping step/);
  assert.ok(entry.change.length <= 500);
  assert.ok(entrySchema.safeParse(entry).success);
  const changed = ["ingredients", "steps", "change"];
  assert.deepEqual(without(entry, changed), without(version(3).entry, changed));

  assert.deepEqual(headings(entry), ["Dry brine", "Rub and sear", "Pot", "Crisp", "Stock"]);
  const crisp = ingredientGroups(entry.ingredients).find(({ title }) => title === "Crisp").lines;
  assert.deepEqual(crisp, ["About 7 g (1½ tsp) avocado oil or melted butter, for brushing (optional)"]);
  assert.deepEqual(entry.ingredients.filter((line) => !crisp.includes(line) && line !== "## Crisp"), version(3).entry.ingredients);
  entry.steps.forEach((step, index) => {
    if (index !== 5) assert.equal(step, version(3).entry.steps[index], `step ${index + 1}`);
  });
  assert.equal(plainStep(entry.steps[5]), version(3).entry.steps[5].replace("brush lightly with oil or melted butter", "brush lightly with the avocado oil or melted butter"));
  assert.deepEqual(mentionedLines(entry.steps[5]), crisp);
  assertStagedCard(withCarcassWeight(entry), "whole chicken v4");

  // The fat follows the bird like the rub, and the weight input reproduces the card.
  const scaler = cardScaler(id, 4);
  for (const [key, value] of Object.entries(scaler.scale(scaler.defaultGrams))) assert.deepEqual(entry[key], value, key);
  for (const key of ["ingredient", "label", "defaultGrams", "defaultUnit", "fallback", "presets"]) assert.deepEqual(scaler[key], cardScaler(id, 3)[key], key);
  for (const pounds of [3.5, 5.75, 7]) assert.equal(scaler.help(grams(pounds)), cardScaler(id, 3).help(grams(pounds)), `${pounds} lb help`);
  for (const [pounds, line] of [[3.5, "About 4.3 g (⅞ tsp)"], [4, "About 4.9 g (1 tsp)"], [6, "About 7.3 g (1½ tsp)"]]) {
    const scaled = scaleWholeChickenWithCrispingFat(grams(pounds));
    assert.ok(ingredientLines(scaled.ingredients).includes(`${line} avocado oil or melted butter, for brushing (optional)`), `${pounds} lb`);
    assertStagedCard(withCarcassWeight({ ...entry, ...scaled }), `whole chicken v4 at ${pounds} lb`);
    const before = scaleWholeChickenByStage(grams(pounds));
    assert.deepEqual(without(scaled, ["ingredients", "steps"]), without(before, ["ingredients", "steps"]), `${pounds} lb`);
  }
  assert.match(markup(newest), /<div class="ingredient-group"><h4>Crisp<\/h4>/);
  for (let weight = 100; weight <= 8000; weight += 37) {
    const card = { ...entry, ...scaler.scale(weight) };
    assert.ok(entrySchema.safeParse(card).success, `${weight} g`);
    for (const item of linesOf(card)) {
      if (!weightVaries.test(item)) assert.match(item, gramWeight, `${weight} g: ${item}`);
    }
  }
});
