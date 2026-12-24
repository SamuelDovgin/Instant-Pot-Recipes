import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardPot, potFit, suggestCardPot } from "../lib/card-pots.ts";
import { cardScaler } from "../lib/card-scalers.ts";
import { headingTitle, ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { scaleFill, vesselIds, vessels } from "../lib/vessels.ts";
import { gramsPerPound } from "../lib/weight.ts";
import {
  scaleWholeChicken, scaleWholeChickenByStage, scaleWholeChickenWithCrispingFat, wholeChickenCookedIn, wholeChickenLargeGrams, wholeChickenLargePounds,
  wholeChickenLiquid, wholeChickenMinutes, wholeChickenReferenceGrams, wholeChickenWaits,
} from "../lib/whole-chicken.ts";
import { assertPotCard, assertPotWording, leadingGrams } from "./helpers/pot-card.mjs";
import { assertStagedCard, gramWeight } from "./helpers/staged-card.mjs";
import { weightVaries, withCarcassWeight } from "./helpers/weight-varies.mjs";

const id = "garlic-herb-whole-chicken-and-stock";
const recipe = () => starterRecipes.find((item) => item.id === id);
const version = (number) => recipe().versions.find((item) => item.number === number);
const grams = (pounds) => pounds * gramsPerPound;
/** Version 3 for a bird of this many pounds. */
const staged = (pounds) => ({ ...version(3).entry, ...scaleWholeChickenByStage(grams(pounds)) });
/** Version 5 for a bird of this many pounds in this pot, as the diary shows it. */
const inPot = (pounds, vesselId) => ({ ...version(5).entry, ...cardScaler(id, 5).scale(grams(pounds), undefined, undefined, vesselId) });
const helpInPot = (pounds, vesselId) => cardScaler(id, 5).help(grams(pounds), undefined, undefined, vesselId);
const markup = (item, pots) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: recipe(), version: item, canSave: true, onVersion: () => {}, onEdit: () => {}, ...pots ? { pots } : {},
}));
const linesOf = (entry) => ingredientLines(entry.ingredients);
const headings = (entry) => entry.ingredients.filter((item) => headingTitle(item)).map(headingTitle);
/** The weight a line leads with: "Up to about 1,420–1,890 g" is 1420. */
const lead = (item) => Number(item.match(/^(?:About |Up to about )?([\d,.]+)/)[1].replaceAll(",", ""));
const tokens = (steps) => steps.map(plainStep).join(" ").match(/\d+(?:–\d+)?(?:°F|°C| minutes?\b| seconds?\b|-minute|-hour| hours?\b)/g);
const checkIn = (minutes) => Math.round((minutes + 35) / 5) * 5;
const without = (entry, keys) => Object.fromEntries(Object.entries(entry).filter(([key]) => !keys.includes(key)));

test("Version 3 is the December 20 card, with Version 2's settings and the same weight input", () => {
  assert.deepEqual(recipe().versions.map(({ number, publishedOn }) => [number, publishedOn]), [[1, "2026-11-29"], [2, "2026-12-17"], [3, "2026-12-20"], [4, "2026-12-20"], [5, "2026-12-24"]]);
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
  const newest = version(4);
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

// Version 5 (December 24, 2026) knows its pot. The shared checks are in tests/pot-cards.test.mjs.

test("Version 5 is the latest card and is Version 4 in the 6-quart", () => {
  const newest = latest(recipe());
  assert.equal(newest.number, 5);
  assert.equal(newest.publishedOn, "2026-12-24");
  const { change } = newest.entry;
  assert.match(change, /^December 24, 2026: Added the pot choice\. .* In the 6-quart the card is unchanged\.$/);
  assert.ok(entrySchema.safeParse(newest.entry).success);
  assert.deepEqual({ ...newest.entry, change: "" }, { ...version(4).entry, change: "" });
  assert.deepEqual(wholeChickenCookedIn, ["pro-6"]);
  assert.ok(cardScaler(id, 5) && cardPot(id, 5));
  for (const number of [1, 2, 3, 4]) assert.equal(cardPot(id, number), undefined, `Version ${number}`);
  // The note's 8-quart figures are typed, because a saved note doesn't change. They match the ones the card works out.
  assert.ok(change.includes(`The 8-quart needs at least ${vessels["pro-8"].minimumLiquidMl} mL of water under the bird`));
  assert.ok(change.includes(`has room for all ${Math.round(wholeChickenLiquid("pro-8").stockWater[0] / 236.588)} US cups of water added to the stock`));
  assert.ok(change.includes(`The largest bird stays at ${wholeChickenLargePounds} lb, the top of the card’s time chart.`));
});

test("in the 6-quart Version 5 reads exactly as Version 4 for every bird", () => {
  const four = cardScaler(id, 4);
  const five = cardScaler(id, 5);
  for (const key of ["ingredient", "label", "defaultGrams", "defaultUnit", "fallback", "presets"]) assert.deepEqual(five[key], four[key], key);
  // Both edges of the time chart, to the gram, as well as the sweep.
  const weights = [1811, 1812, 1813, 1814, 1815, grams(4), grams(6), 2721, 2722, 2723, 2724, 2725];
  for (let weight = 100; weight <= 9000; weight += 37) weights.push(weight);
  for (const weight of weights) {
    const { equipment, ...card } = five.scale(weight, undefined, undefined, "pro-6");
    const { description, ...rest } = card;
    assert.deepEqual(rest, four.scale(weight), `${weight} g`);
    assert.deepEqual([equipment, description], [version(4).entry.equipment, version(4).entry.description]);
    assert.equal(five.help(weight, undefined, undefined, "pro-6"), four.help(weight), `${weight} g help`);
    // Without a pot the card answers for the 6-quart and leaves the saved equipment line alone.
    assert.deepEqual(five.scale(weight), card, `${weight} g, no pot`);
    assert.equal(five.help(weight), four.help(weight), `${weight} g help, no pot`);
  }
});

test("Versions 2 to 4 stay the 6-quart card when the diary passes a pot", () => {
  for (const number of [2, 3, 4]) {
    const scaler = cardScaler(id, number);
    for (const pounds of [3, 5.75, 7]) {
      assert.deepEqual(scaler.scale(grams(pounds), undefined, "tested", "pro-8"), scaler.scale(grams(pounds)), `Version ${number} at ${pounds} lb`);
      assert.equal(scaler.help(grams(pounds), undefined, "tested", "pro-8"), scaler.help(grams(pounds)), `Version ${number} help at ${pounds} lb`);
    }
  }
});

test("the water under the bird takes the pot's minimum, and the stock takes the room the pot has", () => {
  const six = wholeChickenLiquid("pro-6");
  const eight = wholeChickenLiquid("pro-8");
  assert.deepEqual(six, { water: 475, extraWater: 0, cookingLiquid: [475, 710], stockWater: [1420, 1890], stock: [1900, 2400] });
  assert.deepEqual(eight, { water: 500, extraWater: 25, cookingLiquid: [500, 735], stockWater: [1890, 1890], stock: [2395, 2425] });
  assert.deepEqual(wholeChickenLiquid(), six);

  for (const vesselId of vesselIds) {
    const liquid = wholeChickenLiquid(vesselId);
    // Method water: the recipe's 475 g, or the pot's minimum when that is more. The stock starts from it.
    assert.equal(liquid.water, Math.max(475, vessels[vesselId].minimumLiquidMl), vesselId);
    assert.equal(liquid.cookingLiquid[0], liquid.water, vesselId);
    // Fill-capped water: the 6-quart's 6–8 US cups by the pot's PC MAX, and never past the recipe's 8.
    assert.deepEqual(liquid.stockWater, [1420, 1890].map((amount) => Math.min(1890, Math.round(scaleFill(amount, vesselId)))), vesselId);
  }
  assert.ok(scaleFill(1420, "pro-8") >= 1890, "what always fits in the 6-quart, carried to the 8-quart, is the recipe's full 8 cups");

  // The card's own list says the same. With all 8 US cups in, at about 1 mL per gram, everything but the
  // carcass leaves the 8-quart over 1.6 L below PC MAX and the 6-quart under 0.4 L, too little for the bones.
  const roomForCarcass = (vesselId) => {
    const inTheStock = ingredientGroups(inPot(5.75, vesselId).ingredients).filter(({ title }) => title === "Pot" || title === "Stock").flatMap(({ lines }) => lines);
    const solids = inTheStock.filter((line) => !cardPot(id, 5).thinLiquid.test(line) && !weightVaries.test(line)).map(leadingGrams);
    return vessels[vesselId].pcMaxMl - solids.reduce((total, amount) => total + amount) - wholeChickenLiquid(vesselId).cookingLiquid[1] - 1890;
  };
  assert.ok(roomForCarcass("pro-6") > 0 && roomForCarcass("pro-6") < 400, `${roomForCarcass("pro-6")} mL in the 6-quart`);
  assert.ok(roomForCarcass("pro-8") > 1600, `${roomForCarcass("pro-8")} mL in the 8-quart`);
});

test("only the water lines change in the 8-quart, and the notes say why", () => {
  const { thinLiquid } = cardPot(id, 5);
  const waterLines = (entry) => linesOf(entry).filter((line) => thinLiquid.test(line));
  const waterIn = {
    "pro-6": [
      "475 g (about 2 US cups) water",
      "About 475–710 g (2–3 US cups) cooking liquid from the chicken, use all remaining liquid",
      "Up to about 1,420–1,890 g (6–8 US cups) additional water, as space allows",
    ],
    "pro-8": [
      "500 g (about 2⅛ US cups) water",
      "About 500–735 g (2⅛–3⅛ US cups) cooking liquid from the chicken, use all remaining liquid",
      "Up to about 1,890 g (8 US cups) additional water, as space allows",
    ],
  };
  for (const pounds of [3, 4, 5.75, 6, 7]) {
    const [six, eight] = vesselIds.map((vesselId) => inPot(pounds, vesselId));
    // The water is the same for any bird, and everything that follows the bird is the same in both pots.
    assert.deepEqual(waterLines(six), waterIn["pro-6"], `${pounds} lb`);
    assert.deepEqual(waterLines(eight), waterIn["pro-8"], `${pounds} lb`);
    const rest = (entry) => entry.ingredients.filter((line) => !thinLiquid.test(line));
    assert.deepEqual(rest(eight), rest(six), `${pounds} lb`);
    assert.equal(eight.yield, six.yield.replace("8–10 cups stock", "10 cups stock"), `${pounds} lb`);
    // Tapping the water in the directions shows this pot's amounts.
    assert.deepEqual([2, 6, 7].map((index) => mentionedLines(eight.steps[index]).at(-1)), waterIn["pro-8"], `${pounds} lb`);
  }

  const eight = inPot(5.75, "pro-8");
  assert.equal(eight.equipment, "8-quart Instant Pot Pro, stainless-steel trivet, thermometer, and fine-mesh strainer");
  assert.equal(eight.yield, "About 1,130–1,590 g meat and 10 cups stock");
  assert.match(eight.notes, /The searing oil, the 500 g of water, and the stock ingredients stay the same for any bird\. The water under the bird is the 500 mL the 8-quart Pro needs, about 25 g more than the recipe calls for\. It ends up in the stock, so if the stock tastes weak, simmer it uncovered after straining\./);
  assert.match(eight.notes, /Stock yield is about 2\.4 L \(10 US cups\), because the 8-quart pot has room below PC MAX for all 8 US cups of the added water\. Freeze in roughly/);
  assert.doesNotMatch(inPot(5.75, "pro-6").notes, /more than the recipe calls for|has room below PC MAX/);
});

test("the largest bird stays at 6 lb in the 8-quart, and one bird is one batch in both pots", () => {
  assert.equal(cardScaler(id, 5).batch, undefined);
  const planned = "The card plans for a bird up to about 6 lb (2,722 g)";
  const tested = `${planned}, the top of its time chart. That is the size the card is written for, not the most the 8-quart pot holds.`;
  for (const pounds of [3, 4, 5.75, 6, 6.5, 8]) {
    const { notes, yield: servings } = inPot(pounds, "pro-8");
    assert.doesNotMatch(servings, /batch/, `${pounds} lb`);
    assert.ok(notes.includes(`One bird is one batch: ${tested[0].toLowerCase()}${tested.slice(1)} A bigger bird may fit, but its time is an estimate past the chart. Check that the loaded pot is below PC MAX and judge doneness with the thermometer, or cook two birds one after the other, each with its own water and time.`), `${pounds} lb`);
    assert.ok(helpInPot(pounds, "pro-8").includes(tested), `${pounds} lb`);
    assert.doesNotMatch(notes + helpInPot(pounds, "pro-8"), /may not fit/, `${pounds} lb`);
  }
  // Past the chart the 8-quart's help calls the time an estimate, where the 6-quart's says the bird may not fit.
  assert.match(helpInPot(7, "pro-8"), /^Set 42 minutes on High\..* This bird is past the chart, so its time is an estimate\. Check that the loaded pot is below PC MAX and judge doneness with the thermometer\. Spoon and cup measures are approximate\.$/);
  assert.match(helpInPot(7, "pro-6"), /A bird this large may not fit below PC MAX, so check the loaded pot or choose a smaller bird\./);
  for (const pounds of [4, 6]) assert.doesNotMatch(helpInPot(pounds, "pro-8"), /past the chart|below the card/, `${pounds} lb`);
  for (const vesselId of vesselIds) assert.match(helpInPot(3.5, vesselId), /This is below the card’s 4 lb chart, so check the temperature early\./, vesselId);
});

test("time estimates widen at the top in the 8-quart, and the cook and check-ins stay", () => {
  const waits = (pounds, vesselId) => Object.values(wholeChickenWaits(grams(pounds), vesselId));
  // Chicken to pressure, its full natural release, stock to pressure, and its release.
  const card = [[10, 20], [20, 35], [15, 30], [30, 60]];
  for (const pounds of [3, 5.75, 6, 7]) assert.deepEqual(waits(pounds, "pro-6"), card, `${pounds} lb`);
  for (const pounds of [3, 5.75, 6]) assert.deepEqual(waits(pounds, "pro-8"), card.map(([low, high]) => [low, high + 5]), `${pounds} lb`);
  // A bird past the chart is bigger than any the card has times for, so the top widens again.
  assert.deepEqual(waits(7, "pro-8"), card.map(([low, high]) => [low, high + 10]));

  const [timeline] = inPot(5.75, "pro-8").notes.split("\n\n");
  assert.equal(timeline, "Timing from Start (estimates)\nChicken: 10–25 minutes to pressurize, 35 minutes on High for a 5.75 lb bird, then 15 minutes for the timed natural release. Check in at 70 minutes. Allow roughly 20–40 minutes after cooking for full natural release, potentially longer with Keep Warm on.\nStock: about 15–35 minutes to pressurize, 90 minutes on High, then about 30–65 minutes for full natural release. Check in at 2 hours 20 minutes and wait for the float valve.");

  // The cooking day adds what the pot adds to the three waits in it: 15 minutes, or 30 past the chart.
  const day = (pounds, vesselId) => inPot(pounds, vesselId).description.match(/Budget about (\S+) hours on cooking day/)[1];
  assert.deepEqual([day(5.75, "pro-6"), day(7, "pro-6"), day(5.75, "pro-8"), day(6, "pro-8"), day(7, "pro-8")], ["4", "4", "4¼", "4¼", "4½"]);

  for (const pounds of [3, 4, 5, 5.75, 6, 7, 8]) {
    const [six, eight] = vesselIds.map((vesselId) => inPot(pounds, vesselId));
    assert.equal(eight.minutes, wholeChickenMinutes(grams(pounds)), `${pounds} lb`);
    // The directions carry the program, the release, and both check-ins, and read the same in both pots.
    assert.deepEqual(eight.steps.map(plainStep), six.steps.map(plainStep), `${pounds} lb`);
    const same = (entry) => without(entry, ["description", "yield", "equipment", "ingredients", "steps", "notes"]);
    assert.deepEqual(same(eight), same(six), `${pounds} lb`);
    for (const entry of [six, eight]) {
      assert.ok(plainStep(entry.steps[3]).endsWith(`set a ${checkIn(entry.minutes)}-minute phone check-in.`), `${pounds} lb`);
      assert.ok(entry.notes.includes(`Check in at ${checkIn(entry.minutes)} minutes.`), `${pounds} lb`);
      assert.ok(entry.notes.includes("Check in at 2 hours 20 minutes and wait for the float valve."), `${pounds} lb`);
    }
  }
});

test("Version 5 is a complete staged card in both pots at every size", () => {
  for (const vesselId of vesselIds) {
    for (const pounds of [1, 2.5, 3, 4, 5, 5.75, 6, 6.5, 7, 8, 12]) {
      const entry = inPot(pounds, vesselId);
      const label = `whole chicken v5 at ${pounds} lb, ${vesselId}`;
      assertStagedCard(withCarcassWeight(entry), label);
      assertPotCard(entry, vesselId, cardPot(id, 5), label);
      assertPotWording(helpInPot(pounds, vesselId), vesselId, `${label}, help`);
      assert.deepEqual(headings(entry), ["Dry brine", "Rub and sear", "Pot", "Crisp", "Stock"], label);
      assert.doesNotMatch([...entry.ingredients, ...entry.steps, entry.notes, entry.yield, entry.description].join("\n"), /NaN|undefined|Infinity/, label);
    }
  }
  // assertPotCard holds each thin-liquid line to the pot's minimum, so the water of both cooks has to be among them.
  const { thinLiquid } = cardPot(id, 5);
  assert.equal(linesOf(inPot(5.75, "pro-8")).filter((line) => thinLiquid.test(line)).length, 3);
});

test("a bird on the chart is one batch in either pot, so the card suggests the pot it is written for", () => {
  const cookedHere = { id: "pro-6", reason: "The pot doesn’t change the batches on this card, and it is written for the 6-quart Pro." };
  assert.deepEqual(suggestCardPot(id, 5, vesselIds), cookedHere);
  for (const pounds of [3, 4, 5.75, 6]) {
    assert.deepEqual(suggestCardPot(id, 5, vesselIds, grams(pounds)), cookedHere, `${pounds} lb`);
    assert.deepEqual(potFit(id, 5, "pro-6", grams(pounds)), { count: 1, adjusted: false, cooked: true, fixed: true }, `${pounds} lb`);
    assert.deepEqual(potFit(id, 5, "pro-8", grams(pounds)), { count: 1, adjusted: false, cooked: false, fixed: true }, `${pounds} lb`);
  }
  // A cook with one pot gets that pot for any bird.
  for (const vesselId of vesselIds) {
    for (const pounds of [3, 5.75, 8]) assert.equal(suggestCardPot(id, 5, [vesselId], grams(pounds)).id, vesselId, `${pounds} lb`);
  }
});

test("a bird past the chart can't be split, so the card suggests the pot with the most room", () => {
  // 6 lb is the largest bird the card is written for in either pot, and nothing bigger is recorded in one.
  assert.equal(cardPot(id, 5).largest("pro-6"), wholeChickenLargeGrams);
  assert.equal(cardPot(id, 5).largest("pro-8"), wholeChickenLargeGrams);
  for (const pounds of [6.1, 7.5, 9]) {
    assert.deepEqual(suggestCardPot(id, 5, vesselIds, grams(pounds)), {
      id: "pro-8",
      reason: "This is past the largest size the card is written for in either pot, so the card suggests the 8-quart Pro, which has the most room.",
    }, `${pounds} lb`);
    for (const vesselId of vesselIds) {
      assert.deepEqual(potFit(id, 5, vesselId, grams(pounds)),
        { count: 1, adjusted: false, cooked: vesselId === "pro-6", fixed: true, past: true }, `${pounds} lb in ${vesselId}`);
    }
  }
  // Each pot's help agrees with that: the 6-quart may not hold the bird, and in the 8-quart the time is an estimate.
  const help = (vesselId) => cardScaler(id, 5).help(grams(7.5), undefined, "tested", vesselId);
  assert.match(help("pro-6"), /A bird this large may not fit below PC MAX, so check the loaded pot or choose a smaller bird\./);
  assert.match(help("pro-8"), /This bird is past the chart, so its time is an estimate\. Check that the loaded pot is below PC MAX/);
});

test("the diary shows the pot row with both pots and works the card out for the 8-quart alone", () => {
  // One 6-quart pot: the card opens as Version 4 did, with no pot row.
  const six = markup(version(5));
  assert.doesNotMatch(six, /id="pot-title"/);
  assert.ok(six.includes("<strong>Equipment</strong> 6-quart Instant Pot Pro, stainless-steel trivet, thermometer, and fine-mesh strainer"));
  assert.ok(six.includes("475 g (about 2 US cups) water"));

  // Both pots: the 6-quart is suggested, and the card still opens as it was.
  const both = markup(version(5), [...vesselIds]);
  assert.match(both, /<h4 id="pot-title">Pot<\/h4>/);
  assert.match(both, /aria-pressed="true">6-quart Pro<span class="pot-suggested"> · suggested<\/span><\/button>/);
  assert.match(both, /aria-pressed="false">8-quart Pro<\/button>/);
  assert.ok(both.includes("The pot doesn’t change the batches on this card, and it is written for the 6-quart Pro."));
  assert.ok(both.includes("475 g (about 2 US cups) water"));
  assert.doesNotMatch(both, /Not yet cooked in|Batch plan/);

  // Only the 8-quart: its water, its times, and the note about estimates. 35 minutes is no short cook, so no trial note.
  const eight = markup(version(5), ["pro-8"]);
  assert.match(eight, /<h4 id="pot-title">Pot<\/h4>/);
  assert.ok(eight.includes("This card is worked out for the 8-quart Pro, the pot you have."));
  assert.ok(eight.includes("Not yet cooked in the 8-quart Pro. The amounts are worked out from the 6-quart Pro card with the 8-quart’s 500 mL minimum and its fill lines"));
  assert.ok(eight.includes("<strong>Equipment</strong> 8-quart Instant Pot Pro, stainless-steel trivet, thermometer, and fine-mesh strainer"));
  for (const words of ["500 g (about 2⅛ US cups) water", "Up to about 1,890 g (8 US cups) additional water, as space allows", "About 1,130–1,590 g meat and 10 cups stock", "Budget about 4¼ hours on cooking day", helpInPot(5.75, "pro-8")]) {
    assert.ok(eight.includes(words), words);
  }
  assert.doesNotMatch(eight, /pot-suggested|Batch plan|This is a short cook/);
});
