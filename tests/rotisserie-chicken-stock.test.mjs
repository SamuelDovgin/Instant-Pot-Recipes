import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardScaler } from "../lib/card-scalers.ts";
import { entrySchema, latest, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import { carcassChoiceHelp, carcassChoiceVersion, rotisserieChickenStockId, scaleRotisserieChickenStock, stockMinutes, stockTimeline } from "../lib/rotisserie-chicken-stock.ts";

const gramWeight = /^(?:About |Under |Up to about |<)?[\d,.]+(?:–[\d,.]+)? g\b/;
const recipe = () => starterRecipes.find(({ id }) => id === rotisserieChickenStockId);
const card = () => latest(recipe()).entry;
const batch = (count) => ({ ...card(), ...scaleRotisserieChickenStock(count) });
const markup = (version = latest(recipe())) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: recipe(), version, canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const step = (entry, label) => {
  const found = entry.steps.find((line) => line.startsWith(label));
  assert.ok(found, label);
  return found;
};
/** "2 hours 10 minutes" → 130 */
const minutesOf = (text) => {
  const [, hours = "0", minutes = "0"] = text.match(/^(?:(\d+) hours?)?\s*(?:(\d+) minutes?)?$/);
  return Number(hours) * 60 + Number(minutes);
};

test("the stock card is a new December 20 card that opens on one carcass", () => {
  const { versions, illustration } = recipe();
  assert.equal(illustration, "pot");
  assert.equal(versions.length, 1);
  const [{ number, publishedOn, entry }] = versions;
  assert.equal(number, carcassChoiceVersion);
  assert.equal(publishedOn, "2026-12-20");
  assert.ok(entry.change);
  assert.ok(entrySchema.safeParse(entry).success);
  assert.equal(entry.category, "Soup");
  assert.equal(entry.cookingMethod, undefined);
  assert.deepEqual([entry.program, entry.mode, entry.pressure, entry.minutes, entry.maxMinutes, entry.keepWarm],
    ["Pressure Cook", "Custom", "High", stockMinutes, undefined, "Off"]);
  for (const [key, value] of Object.entries(scaleRotisserieChickenStock(1))) assert.deepEqual(entry[key], value, key);
  assert.match(entry.ingredients[0], /^1 picked Costco rotisserie chicken carcass with its skin.*container juices and jelly/);
  assert.equal(entry.ingredients[1], "1,900 g (about 8 US cups) cold water");
});

test("every ingredient leads with grams except the carcass, which says what to weigh", () => {
  for (const count of [1, 2]) {
    const entry = batch(count);
    const [carcass, ...weighed] = entry.ingredients;
    assert.match(carcass, /\(weight varies; weigh them together to record it\)$/);
    assert.doesNotMatch(carcass, gramWeight);
    for (const ingredient of [...weighed, ...entry.optionalIngredients]) assert.match(ingredient, gramWeight, ingredient);
  }
});

test("two carcasses get more water, a longer wait, and a richer stock", () => {
  const one = batch(1);
  const two = batch(2);
  assert.ok(entrySchema.safeParse(two).success);
  assert.match(two.ingredients[0], /^2 picked Costco rotisserie chicken carcasses with their skin/);
  assert.equal(two.ingredients[1], "2,400 g (about 10 US cups) cold water");
  assert.match(step(two, "Load the pot."), /Pour in 2,400 g \(about 10 US cups\) cold water\..*stop at the line/);
  assert.match(two.yield, /richer/);
  assert.deepEqual(two.optionalIngredients, one.optionalIngredients);
  assert.ok(stockTimeline(2).low > stockTimeline(1).low && stockTimeline(2).high > stockTimeline(1).high);
  assert.equal(two.minutes, one.minutes);
});

test("the settings, directions, and timeline agree for each batch", () => {
  for (const count of [1, 2]) {
    const entry = batch(count);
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
    assert.ok(step(entry, "Load the pot.").includes(`Pour in ${water} cold water.`));
    assert.ok(carcassChoiceHelp(count).includes(water));
    assert.match(step(entry, "Load the pot."), /Don’t add salt/);
    assert.ok(entry.notes.length <= 2000);
  }
});

test("the carcass choice shows on the built-in card only", () => {
  const html = markup();
  assert.match(html, /<h3 id="carcass-count-title">How many carcasses<\/h3>/);
  assert.match(html, /aria-pressed="true">1 carcass<\/button>/);
  assert.match(html, /aria-pressed="false">2 carcasses<\/button>/);
  assert.ok(html.includes(carcassChoiceHelp(1)));
  assert.ok(html.includes("1,900 g (about 8 US cups) cold water"));
  assert.ok(!html.includes('id="recipe-weight"'));
  assert.equal(cardScaler(rotisserieChickenStockId, carcassChoiceVersion), undefined);

  const saved = { ...latest(recipe()), number: 2, savedAt: "2026-12-21T00:00:00.000Z", publishedOn: undefined };
  assert.ok(!markup(saved).includes("carcass-count-title"));
});

test("search finds the card by Costco, carcass, and stock", () => {
  for (const query of ["costco", "carcass stock", "rotisserie"]) {
    assert.ok(searchRecipes(starterRecipes, query).some(({ id }) => id === rotisserieChickenStockId), query);
  }
});
