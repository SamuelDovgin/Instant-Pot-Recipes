import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardScaler } from "../lib/card-scalers.ts";
import { headingTitle, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import {
  carcassChoiceHelp, carcassChoiceVersion, isCarcassChoiceVersion, rotisserieChickenStockId, scaleRotisserieChickenStock, stagedCarcassVersion, stockMinutes, stockTimeline,
} from "../lib/rotisserie-chicken-stock.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";
import { withCarcassWeight } from "./helpers/weight-varies.mjs";

const gramWeight = /^(?:About |Under |Up to about |<)?[\d,.]+(?:–[\d,.]+)? g\b/;
const recipe = () => starterRecipes.find(({ id }) => id === rotisserieChickenStockId);
const version = (number) => recipe().versions.find((item) => item.number === number);
/** The card as published at this version, for this many carcasses. */
const batch = (count, number = carcassChoiceVersion) => ({ ...version(number).entry, ...scaleRotisserieChickenStock(count, number) });
const markup = (item = latest(recipe())) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: recipe(), version: item, canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const step = (entry, label) => {
  const found = entry.steps.find((line) => line.startsWith(label));
  assert.ok(found, label);
  return found;
};
/** Whether "Load the pot." pours the water on the list: written out in Version 1, behind a tap in Version 2. */
const poursWater = (entry, number) => {
  const text = step(entry, "Load the pot.");
  return number === carcassChoiceVersion
    ? text.includes(`Pour in ${entry.ingredients[1]}.`)
    : plainStep(text).includes("Pour in the cold water.") && mentionedLines(text).includes(entry.ingredients[1]);
};
/** "2 hours 10 minutes" → 130 */
const minutesOf = (text) => {
  const [, hours = "0", minutes = "0"] = text.match(/^(?:(\d+) hours?)?\s*(?:(\d+) minutes?)?$/);
  return Number(hours) * 60 + Number(minutes);
};
const published = [carcassChoiceVersion, stagedCarcassVersion];

test("the stock card is a December 20 card with a second version that opens on one carcass", () => {
  const { versions, illustration } = recipe();
  assert.equal(illustration, "pot");
  assert.deepEqual(versions.map(({ number, publishedOn }) => [number, publishedOn]), [[1, "2026-12-20"], [2, "2026-12-20"]]);
  assert.equal(latest(recipe()).number, stagedCarcassVersion);
  for (const number of published) {
    const { entry } = version(number);
    assert.ok(entry.change, number);
    assert.ok(entrySchema.safeParse(entry).success, number);
    assert.equal(entry.category, "Soup");
    assert.equal(entry.cookingMethod, undefined);
    assert.deepEqual([entry.program, entry.mode, entry.pressure, entry.minutes, entry.maxMinutes, entry.keepWarm],
      ["Pressure Cook", "Custom", "High", stockMinutes, undefined, "Off"]);
    for (const [key, value] of Object.entries(scaleRotisserieChickenStock(1, number))) assert.deepEqual(entry[key], value, `${number} ${key}`);
    assert.match(entry.ingredients[0], /^1 picked Costco rotisserie chicken carcass with its skin.*container juices and jelly/);
    assert.equal(entry.ingredients[1], "1,900 g (about 8 US cups) cold water");
  }
  assert.match(version(stagedCarcassVersion).entry.change, /^December 20, 2026: /);
  assert.ok(version(stagedCarcassVersion).entry.change.length <= 500);
});

test("every ingredient leads with grams except the carcass, which says what to weigh", () => {
  for (const number of published) {
    for (const count of [1, 2]) {
      const entry = batch(count, number);
      const [carcass, ...weighed] = entry.ingredients;
      assert.match(carcass, /\(weight varies; weigh them together to record it\)$/);
      assert.doesNotMatch(carcass, gramWeight);
      for (const ingredient of [...weighed, ...entry.optionalIngredients]) assert.match(ingredient, gramWeight, ingredient);
    }
  }
});

test("two carcasses get more water, a longer wait, and a richer stock", () => {
  for (const number of published) {
    const one = batch(1, number);
    const two = batch(2, number);
    assert.ok(entrySchema.safeParse(two).success);
    assert.match(two.ingredients[0], /^2 picked Costco rotisserie chicken carcasses with their skin/);
    assert.equal(two.ingredients[1], "2,400 g (about 10 US cups) cold water");
    assert.ok(poursWater(two, number), number);
    assert.match(plainStep(step(two, "Load the pot.")), /stop at the line/);
    if (number === carcassChoiceVersion) assert.match(step(two, "Load the pot."), /Pour in 2,400 g \(about 10 US cups\) cold water\..*stop at the line/);
    assert.match(two.yield, /richer/);
    assert.deepEqual(two.optionalIngredients, one.optionalIngredients);
    assert.ok(stockTimeline(2).low > stockTimeline(1).low && stockTimeline(2).high > stockTimeline(1).high);
    assert.equal(two.minutes, one.minutes);
  }
});

test("the settings, directions, and timeline agree for each batch", () => {
  for (const number of published) {
    for (const count of [1, 2]) {
      const entry = batch(count, number);
      const { low, high, checkIn } = stockTimeline(count);
      const cook = step(entry, "Pressure cook.");
      const release = step(entry, "Release naturally.");
      assert.match(cook, new RegExp(`Seal\\..*Pressure Cook · Custom · High for ${entry.minutes} minutes\\. Set Keep Warm and Reminder Off\\.`));
      assert.match(entry.notes, new RegExp(`, ${entry.minutes} minutes on High, `));

      const [, wait] = entry.release.match(/^Full natural release, about (\d+–\d+) min$/);
      assert.match(release, new RegExp(`leave the switch on Seal.*about ${wait} minutes\\. Don’t vent.*float valve drops`));
      assert.match(entry.notes, new RegExp(`about ${wait} minutes for full natural release`));

      const [, pressurize] = entry.notes.match(/about (\d+–\d+) minutes to pressurize/);
      const [pLow, pHigh] = pressurize.split("–").map(Number);
      const [rLow, rHigh] = wait.split("–").map(Number);
      assert.deepEqual([low, high], [pLow + entry.minutes + rLow, pHigh + entry.minutes + rHigh]);
      const [, from, to] = entry.notes.match(/or roughly (.+?) to (.+?)\. /);
      assert.deepEqual([minutesOf(from), minutesOf(to)], [low, high]);
      assert.ok(entry.description.includes(`about ${from} to ${to} from Start`));

      const [, phone] = cook.match(/set a (.+?) phone check-in/);
      assert.equal(minutesOf(phone.replaceAll("-", " ")), checkIn);
      assert.ok(checkIn >= low && checkIn <= high, `${count}: check-in inside the window`);
      assert.ok(entry.notes.includes(`The ${phone} phone timer is a check-in`));

      const water = entry.ingredients[1].replace(/ cold water$/, "");
      assert.ok(poursWater(entry, number), `${number} ${count}`);
      assert.ok(carcassChoiceHelp(count, number).includes(water));
      assert.match(plainStep(step(entry, "Load the pot.")), /Don’t add salt/);
      assert.ok(entry.notes.length <= 2000);
    }
  }
});

test("Version 2 opens the carcass, the optional aromatics, and the water from the directions", () => {
  for (const count of [1, 2]) {
    const was = batch(count, carcassChoiceVersion);
    const entry = batch(count, stagedCarcassVersion);
    // Every ingredient goes in the pot together, so there are no stage headings.
    assertStagedCard(withCarcassWeight(entry), `${count} carcass${count === 1 ? "" : "es"}`, { grouped: false });
    assert.ok(!entry.ingredients.some((item) => headingTitle(item)));
    // The carcass line says what to weigh, and the six optional aromatics stay optional.
    assert.match(entry.ingredients[0], /\(weight varies; weigh them together to record it\)$/);
    assert.equal(entry.optionalIngredients.length, 6);

    // Same food, release, timeline, and phone check-in as Version 1.
    for (const key of ["description", "yield", "release", "minutes", "ingredients", "optionalIngredients"]) assert.deepEqual(entry[key], was[key], `${count} ${key}`);
    assert.deepEqual(entry.steps.slice(2), was.steps.slice(2), "the cook, release, strain, and storage steps have no amounts to move");
    const plain = entry.steps.slice(0, 2).map((text) => plainStep(text).replace("Pour in the cold water.", `Pour in ${entry.ingredients[1]}.`));
    assert.deepEqual(plain, was.steps.slice(0, 2), "the first two steps read as Version 1 once a tap shows its label");
    assert.deepEqual(mentionedLines(entry.steps[0]), [entry.ingredients[0]]);
    assert.deepEqual(mentionedLines(entry.steps[1]), [entry.ingredients[0], ...entry.optionalIngredients, entry.ingredients[1]]);
    assert.ok(entry.steps.every((text) => text.length <= 2000));

    // Only the saving-carcasses paragraph of the notes changed, to say what one batch holds.
    const oldNotes = was.notes.split("\n\n");
    const changed = entry.notes.split("\n\n").filter((paragraph, index) => paragraph !== oldNotes[index]);
    assert.equal(changed.length, 1);
    assert.match(changed[0], /^Saving carcasses: .*Two fill the pot and are the most one batch holds, so cook more in batches of 1 or 2 with fresh water in each\. Three may fit one batch/);
    assert.equal(entry.notes.split("\n\n").length, oldNotes.length);
  }
});

test("Version 2 says two carcasses are the most one batch holds, and Version 1's help is unchanged", () => {
  assert.match(carcassChoiceHelp(1, stagedCarcassVersion), /One batch holds up to 2 carcasses\./);
  assert.match(carcassChoiceHelp(2, stagedCarcassVersion), /That is the most one batch holds, so cook three or more carcasses in batches of 1 or 2\./);
  for (const count of [1, 2]) assert.match(carcassChoiceHelp(count, stagedCarcassVersion), /Tap a highlighted ingredient in the directions to see its amount\.$/);
  assert.equal(carcassChoiceHelp(1), "One carcass with 1,900 g (about 8 US cups) water. Ingredients, directions, and timing update.");
  assert.equal(carcassChoiceHelp(2), "Two carcasses with 2,400 g (about 10 US cups) water make a richer stock and fill the pot: stop at PC MAX if the water reaches it first. Cook more in batches of 1 or 2.");
  assert.deepEqual(scaleRotisserieChickenStock(1), scaleRotisserieChickenStock(1, carcassChoiceVersion));
  assert.ok(batch(1, carcassChoiceVersion).steps.every((text) => !text.includes("{{")));
});

test("the carcass choice shows on the built-in card only", () => {
  assert.deepEqual([0, 1, 2, 3].map(isCarcassChoiceVersion), [false, true, true, false]);
  for (const number of published) {
    const html = markup(version(number));
    assert.match(html, /<h3 id="carcass-count-title">How many carcasses<\/h3>/);
    assert.match(html, /aria-pressed="true">1 carcass<\/button>/);
    assert.match(html, /aria-pressed="false">2 carcasses<\/button>/);
    assert.ok(html.includes(carcassChoiceHelp(1, number)));
    assert.ok(html.includes("1,900 g (about 8 US cups) cold water"));
    assert.ok(!html.includes('id="recipe-weight"'));
    assert.doesNotMatch(html, /Batch plan/);
    assert.equal(cardScaler(rotisserieChickenStockId, number), undefined);

    const saved = { ...version(number), number: 3, savedAt: "2026-12-21T00:00:00.000Z", publishedOn: undefined };
    assert.ok(!markup(saved).includes("carcass-count-title"));
  }
});

test("the diary shows tappable amounts on Version 2 and plain directions on Version 1", () => {
  const html = markup(version(stagedCarcassVersion));
  assert.match(html, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the cold water<\/span>/);
  assert.match(html, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">any of the optional vegetables, scraps, bay leaves, and peppercorns<\/span>/);
  assert.doesNotMatch(html, /\{\{|\}\}|ingredient-group/);
  assert.doesNotMatch(markup(version(carcassChoiceVersion)), /class="mention"/);
});

test("search finds the card by Costco, carcass, and stock", () => {
  for (const query of ["costco", "carcass stock", "rotisserie"]) {
    assert.ok(searchRecipes(starterRecipes, query).some(({ id }) => id === rotisserieChickenStockId), query);
  }
});
