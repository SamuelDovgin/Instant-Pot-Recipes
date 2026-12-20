import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardScaler } from "../lib/card-scalers.ts";
import {
  hamBroccoliQuicheId, isQuicheChoiceVersion, quicheChoiceHelp, quicheChoiceVersion, quichesPerSheet, scaleQuiche, stagedQuicheVersion,
} from "../lib/ham-broccoli-quiche.ts";
import { headingTitle, ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const recipe = () => starterRecipes.find(({ id }) => id === hamBroccoliQuicheId);
const version = (number) => recipe().versions.find((item) => item.number === number);
const six = () => version(quicheChoiceVersion).entry;
const seven = () => version(stagedQuicheVersion).entry;
/** Version 6 as published at this count. */
const before = (count) => ({ ...six(), ...scaleQuiche(count) });
/** Version 7 at this count. */
const after = (count) => ({ ...seven(), ...scaleQuiche(count, stagedQuicheVersion) });
const markup = (item) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: recipe(), version: item, canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const linesOf = (entry) => ingredientLines(entry.ingredients);
const line = (entry, text) => {
  const found = linesOf(entry).filter((item) => item.includes(text));
  assert.equal(found.length, 1, text);
  return found[0];
};
/** The weight a line leads with: "About 1,420–1,890 g" is 1420. */
const grams = (item) => Number(item.match(/^(?:About )?([\d,.]+)(?:–[\d,.]+)? g\b/)[1].replaceAll(",", ""));
const tokens = (steps) => steps.map(plainStep).join(" ").match(/\d+(?:–\d+)?(?:°F| minutes?\b| times\b)/g);
const sum = (items) => items.reduce((total, item) => total + grams(item), 0);
const names = { 1: "1 quiche", 2: "2 quiches" };
const without = (entry, keys) => Object.fromEntries(Object.entries(entry).filter(([key]) => !keys.includes(key)));

test("Version 7 is the December 20 card, with Version 6's description, yield, and settings", () => {
  const { versions } = recipe();
  assert.equal(versions.length, 7);
  const newest = latest(recipe());
  assert.equal(newest.number, stagedQuicheVersion);
  assert.equal(newest.publishedOn, "2026-12-20");
  assert.match(newest.entry.change, /^December 20, 2026: /);
  assert.ok(newest.entry.change.length <= 500);
  assert.ok(entrySchema.safeParse(newest.entry).success);

  // Everything outside the list, directions, and notes is Version 6's.
  const changed = ["ingredients", "steps", "notes", "change"];
  assert.deepEqual(without(seven(), changed), without(six(), changed));
  assert.notEqual(seven().change, six().change);
  // The card opens on two quiches, as Version 6 did.
  for (const [key, value] of Object.entries(scaleQuiche(2, stagedQuicheVersion))) assert.deepEqual(seven()[key], value, key);
});

test("both counts group the list by stage, anchored on whole crusts, and open each stage's amounts from the directions", () => {
  for (const count of [1, 2]) {
    const entry = after(count);
    assertStagedCard(entry, names[count]);
    assert.deepEqual(entry.ingredients.filter((item) => headingTitle(item)).map(headingTitle), ["Crusts", "Broccoli", "Filling", "Custard", "Topping"]);
    assert.match(entry.ingredients[1], new RegExp(`^About [\\d–]+ g \\(${count} frozen 9-inch pie crusts?, depending on brand and depth\\)$`));

    const groups = Object.fromEntries(ingredientGroups(entry.ingredients).map(({ title, lines }) => [title, lines]));
    assert.deepEqual(mentionedLines(entry.steps[1]), groups.Crusts);
    assert.deepEqual(mentionedLines(entry.steps[4]), groups.Filling);
    assert.deepEqual(mentionedLines(entry.steps[5]), groups.Custard);
    assert.deepEqual(mentionedLines(entry.steps[6]), groups.Topping);
    // The first step shows the raw broccoli and the weight to keep after roasting.
    assert.deepEqual(mentionedLines(entry.steps[0]), [...groups.Broccoli, groups.Filling[0]]);
    // Dicing the SPAM shows the filling and topping shares, and the topping is set aside from it.
    assert.deepEqual(mentionedLines(entry.steps[3]).slice(0, 2), [groups.Filling[1], groups.Topping[0]]);
    assert.deepEqual(mentionedLines(entry.steps[3]).slice(2), groups.Topping);

    for (const step of entry.steps) assert.ok(step.length <= 2000);
    assert.ok(entry.notes.length <= 2000);
  }
});

test("the food is Version 6's at both counts: the same custard, crusts, bake, and totals", () => {
  for (const count of [1, 2]) {
    const was = before(count);
    const now = after(count);
    for (const key of ["description", "yield", "temperature"]) assert.equal(now[key], was[key], `${count} ${key}`);

    // The custard, bouillon, pepper, and crust lines are Version 6's exactly. The green onions add their per-crust share.
    for (const text of ["large eggs", "half-and-half", "chicken bouillon powder", "ground black pepper", "frozen 9-inch pie crust"]) {
      assert.equal(line(now, text), line(was, text), `${count} ${text}`);
    }
    assert.ok(line(now, "green onions").startsWith(line(was, "green onions")));

    // The SPAM and Gruyère are split into the filling and the topping, and the two parts make Version 6's whole.
    const spam = linesOf(now).filter((item) => item.includes("SPAM"));
    const cheese = linesOf(now).filter((item) => item.includes("Gruyère"));
    assert.equal(spam.length, 2);
    assert.equal(cheese.length, 2);
    assert.equal(sum(spam), grams(line(was, "SPAM")), `${count} SPAM`);
    assert.equal(sum(cheese), grams(line(was, "Gruyère")), `${count} Gruyère`);
    assert.ok(now.notes.includes(count === 2
      ? "One 340 g (12 oz) can of SPAM is 250 g in the filling and 90 g on top, and one 200 g block of Gruyère is 150 g in the filling and 50 g on top."
      : "Half of a 340 g can of SPAM (170 g) is 125 g in the filling and 45 g on top, and half of a 200 g block of Gruyère (100 g) is 75 g in the filling and 25 g on top."));

    // The raw broccoli line and the roasted weight are the two halves of Version 6's broccoli line.
    const [, roasted] = line(was, "raw broccoli").match(/, for ([\d,.]+) g weighed after roasting and chopped small$/);
    assert.ok(line(was, "raw broccoli").startsWith(line(now, "raw broccoli")));
    assert.equal(grams(line(now, "roasted broccoli")), Number(roasted));

    // Times and temperatures are the same, in the same order. The steps that carried no amounts are Version 6's word for word.
    assert.deepEqual(tokens(now.steps), tokens(was.steps), `${count} times and temperatures`);
    // Each step opens with the same sentence once Version 6's inline weight, such as "about 170 g", is taken out.
    assert.deepEqual(now.steps.map((step) => plainStep(step).split(". ")[0]), was.steps.map((step) => step.split(". ")[0].replace(/, about [\d,.]+ g$/, "")));
    for (const index of [2, 7, 8]) assert.equal(now.steps[index], was.steps[index], `step ${index + 1}`);

    // Only the first notes paragraph changes, and one paragraph is new: the SPAM and Gruyère split.
    const oldParagraphs = was.notes.split("\n\n");
    const newParagraphs = now.notes.split("\n\n");
    assert.equal(newParagraphs.length, oldParagraphs.length + 1);
    assert.deepEqual(oldParagraphs.slice(1).filter((paragraph) => !newParagraphs.includes(paragraph)), []);
    assert.ok(newParagraphs[0].startsWith(oldParagraphs[0]));
  }
});

test("each line's per-crust and per-quiche share adds up to the batch, and one quiche is half of two", () => {
  const two = linesOf(after(2));
  const shared = two.filter((item) => /\([\d,.]+ g per (?:crust|quiche)\)$/.test(item));
  assert.equal(shared.length, 6);
  for (const item of shared) {
    const [, share] = item.match(/\(([\d,.]+) g per (?:crust|quiche)\)$/);
    assert.equal(grams(item), 2 * Number(share), item);
  }
  // With one quiche every line is already for one crust, so no share is repeated.
  const one = linesOf(after(1));
  assert.ok(!one.some((item) => /per (?:crust|quiche)/.test(item)));
  assert.equal(one.length, two.length);
  one.forEach((item, index) => assert.ok(Math.abs(grams(two[index]) - 2 * grams(item)) <= 1, `${item} vs ${two[index]}`));
});

test("the card stops at two quiches, the most one rimmed baking sheet holds", () => {
  assert.equal(quichesPerSheet, 2);
  for (const count of [1, 2]) {
    const entry = after(count);
    assert.ok(entry.notes.includes("A rimmed baking sheet holds two 9-inch crusts, so the card stops at two. For more, make the recipe again for each pair and bake the pairs one after the other."));
    assert.match(plainStep(entry.steps[1]), /on a rimmed baking sheet\./);
  }
  assert.match(mentionedLines(after(2).steps[1])[0], /\(2 frozen 9-inch pie crusts,/);
  assert.match(quicheChoiceHelp(stagedQuicheVersion), /One rimmed baking sheet holds two crusts, so for more quiches make the recipe again for each pair and bake the pairs one after the other\./);
  assert.match(quicheChoiceHelp(stagedQuicheVersion), /Tap a highlighted ingredient in the directions to see its amounts\./);
  // Version 6 keeps its own help and notes.
  assert.equal(quicheChoiceHelp(quicheChoiceVersion), "Ingredients and directions update. The bake time stays the same.");
  assert.ok(!scaleQuiche(2).notes.includes("rimmed baking sheet holds"));
});

test("the 1 or 2 quiche choice shows on Versions 6 and 7 only, opens on two, and has no weight input", () => {
  assert.deepEqual([5, 6, 7, 8].map(isQuicheChoiceVersion), [false, true, true, false]);
  for (const number of [quicheChoiceVersion, stagedQuicheVersion]) {
    const html = markup(version(number));
    assert.match(html, /<h3 id="quiche-count-title">/, number);
    assert.match(html, /aria-pressed="true">2 quiches<\/button>/, number);
    assert.match(html, /aria-pressed="false">1 quiche<\/button>/, number);
    assert.ok(html.includes(quicheChoiceHelp(number)), number);
    assert.ok(!html.includes('id="recipe-weight"'), number);
    assert.doesNotMatch(html, /Batch plan/, number);
    assert.equal(cardScaler(hamBroccoliQuicheId, number), undefined, number);
  }
  assert.ok(!markup(version(5)).includes("quiche-count-title"));
  // A saved copy keeps its own amounts and shows no choice.
  const saved = { ...version(stagedQuicheVersion), number: 8, savedAt: "2026-12-21T00:00:00.000Z", publishedOn: undefined };
  assert.ok(!markup(saved).includes("quiche-count-title"));
});

test("the diary shows the stage headings and tappable amounts on Version 7 only", () => {
  const html = markup(version(stagedQuicheVersion));
  for (const title of ["Crusts", "Broccoli", "Filling", "Custard", "Topping"]) {
    assert.match(html, new RegExp(`<div class="ingredient-group"><h4>${title}</h4>`), title);
  }
  assert.match(html, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the roasted broccoli, SPAM, cheese, and green onions<\/span>/);
  assert.doesNotMatch(html, /\{\{|\}\}/);
  assert.doesNotMatch(markup(version(quicheChoiceVersion)), /ingredient-group|class="mention"/);
});

test("Version 6 and the default scaleQuiche stay as published", () => {
  for (const count of [1, 2]) {
    assert.deepEqual(scaleQuiche(count, quicheChoiceVersion), scaleQuiche(count));
    assert.ok(!scaleQuiche(count).ingredients.some((item) => headingTitle(item)));
    assert.ok(scaleQuiche(count).steps.every((step) => !step.includes("{{")));
  }
  for (const [key, value] of Object.entries(scaleQuiche(2))) assert.deepEqual(six()[key], value, key);
});
