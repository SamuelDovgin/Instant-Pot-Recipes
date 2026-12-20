import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { eggBatchLimit, eggBatches, eggCheckInMinutes } from "../lib/hard-boiled-eggs.ts";
import { ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const eggs = starterRecipes.find(({ id }) => id === "hard-boiled-eggs-4-5-5");
const versionOf = (number) => eggs.versions.find((version) => version.number === number);
const markup = (number) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: eggs, version: versionOf(number), canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const leadingGrams = (lines) => ingredientLines(lines).map((line) => line.match(/^(?:About )?([\d,.–]+) g/)[1]);

test("Version 3 groups the list as Pot and Ice bath and points to the amounts from the steps", () => {
  const { number, publishedOn, entry } = versionOf(3);
  assert.equal(number, 3);
  assert.equal(publishedOn, "2026-12-20");
  assert.match(entry.change, /^December 20, 2026: /);
  assertStagedCard(entry, "hard-boiled eggs v3");
  const groups = ingredientGroups(entry.ingredients);
  assert.deepEqual(groups.map(({ title }) => title), ["Pot", "Ice bath"]);
  const [pot, bath] = groups;
  assert.equal(pot.lines[0], "About 340–680 g (6–12 large refrigerated eggs, weighed in their shells)");
  assert.deepEqual(mentionedLines(entry.steps[0]), [pot.lines[1], pot.lines[0]]);
  assert.deepEqual(mentionedLines(entry.steps[2]), bath.lines);
  assert.ok(!entry.ingredients.some((line) => /for the pot|for the ice bath/.test(line)));
  assert.deepEqual(entry.ingredients.slice(3), ["## Ice bath", "300 g (about 2 US cups) ice", "1,000 g (about 4¼ US cups) water, or enough to submerge the eggs"]);
  assert.equal(pot.lines[1], "375 g (about 1⅝ US cups) cold tap water");
});

test("Version 3 cooks what Version 2 cooks", () => {
  const before = versionOf(2).entry;
  const after = versionOf(3).entry;
  for (const key of ["title", "category", "description", "yield", "program", "mode", "pressure", "minutes", "release", "keepWarm", "finish", "equipment", "source", "draft"]) {
    assert.deepEqual(after[key], before[key], key);
  }
  assert.deepEqual(leadingGrams(after.ingredients), leadingGrams(before.ingredients));
  assert.equal(plainStep(after.steps[0]), before.steps[0].replace("the 375 g of cold tap water", "the cold tap water"));
  for (const index of [1, 2, 3, 4]) assert.equal(plainStep(after.steps[index]), before.steps[index], `step ${index + 1}`);
  assert.equal(after.steps.length, before.steps.length);
});

test("the note gives the one-batch limit and the plan past it", () => {
  const { notes } = versionOf(3).entry;
  assert.equal(eggBatchLimit, 12);
  assert.ok(entrySchema.safeParse(versionOf(3).entry).success);
  for (const [count, batches, perBatch] of [[1, 1, 1], [6, 1, 6], [12, 1, 12], [13, 2, 7], [18, 2, 9], [24, 2, 12], [25, 3, 9], [30, 3, 10], [36, 3, 12], [37, 4, 10]]) {
    assert.deepEqual(eggBatches(count), { count: batches, eggsPerBatch: perBatch }, `${count} eggs`);
  }
  for (let count = 1; count <= 200; count++) {
    const { count: batches, eggsPerBatch } = eggBatches(count);
    assert.equal(batches, Math.ceil(count / eggBatchLimit), `${count} eggs`);
    assert.ok(eggsPerBatch <= eggBatchLimit && eggsPerBatch * batches >= count, `${count} eggs`);
  }
  assert.match(notes, /^Any number of eggs: keep the 375 g water and 4-5-5 \(4 minutes on High, 5 minutes natural release, 5 minutes in ice\)/);
  assert.match(notes, /One batch is 6–12 large eggs \(about 340–680 g in their shells\)/);
  assert.match(notes, /Past 12, split the eggs into the fewest batches of 12 or fewer/);
  assert.match(notes, /18 eggs is two batches of 9, and 30 eggs is three batches of 10/);
  assert.match(notes, /fresh cold tap water in the pot \(375 g\) and a fresh ice bath \(300 g of ice with 1,000 g of water\)/);
  assert.match(notes, /Keep the eggs that are waiting in the refrigerator/);
  assert.match(notes, /Refrigerate at 40°F \(4°C\) or below and use within 7 days, peeled or unpeeled\.$/);
});

test("Version 4 adds a check-in from Start and the timeline, and cooks what Version 3 cooks", () => {
  const { number, publishedOn, entry } = latest(eggs);
  const before = versionOf(3).entry;
  assert.equal(number, 4);
  assert.equal(publishedOn, "2026-12-20");
  assert.match(entry.change, /^December 20, 2026: Added a 9-minute phone check-in from pressing Start/);
  assert.ok(entrySchema.safeParse(entry).success);
  assertStagedCard(entry, "hard-boiled eggs v4");
  for (const key of ["title", "category", "description", "yield", "program", "mode", "pressure", "minutes", "release", "keepWarm", "finish", "equipment", "source", "draft", "ingredients"]) {
    assert.deepEqual(entry[key], before[key], key);
  }
  assert.equal(entry.steps.length, before.steps.length);
  for (const index of [0, 3, 4]) assert.equal(entry.steps[index], before.steps[index], `step ${index + 1}`);
  assert.equal(eggCheckInMinutes, 9);
  assert.equal(entry.steps[1], `${before.steps[1]} and set a 9-minute phone check-in. The pot takes about 5–10 minutes to reach pressure before it counts down the 4 minutes.`.replace("Press Start. and", "Press Start and"));
  assert.match(plainStep(entry.steps[2]), /When cooking ends, start a separate 5-minute timer with the switch still set to Seal\. Don’t wait for a full natural release, which would keep cooking the eggs\.$/);
  assert.deepEqual(mentionedLines(entry.steps[2]), mentionedLines(before.steps[2]));
  // The timeline adds up to the description's total, and the check-in comes before the earliest end of cooking.
  const [timeline, ...rest] = entry.notes.split("\n\n");
  assert.equal(rest.join("\n\n"), before.notes);
  assert.match(timeline, /^Timeline from pressing Start \(estimates\): about 5–10 minutes to reach pressure, 4 minutes on High, the 5-minute release on its own timer/);
  assert.match(timeline, /or about 20–25 minutes in all\. The 9-minute phone check-in/);
  assert.match(entry.description, /about 20–25 minutes total/);
  assert.equal(eggCheckInMinutes, 5 + entry.minutes);
});

test("the diary shows the groups and tappable water, eggs, and ice bath, and keeps Version 2 plain", () => {
  const html = markup(3);
  assert.match(html, /<div class="ingredient-group"><h4>Pot<\/h4>/);
  assert.match(html, /<div class="ingredient-group"><h4>Ice bath<\/h4>/);
  for (const label of ["the cold tap water", "the eggs", "the ice bath"]) {
    assert.match(html, new RegExp(`aria-controls="mention-\\d+-\\d+">${label}</span>`), label);
  }
  // A note is enough: nothing but the number of eggs changes.
  assert.doesNotMatch(html, /\{\{|\}\}|Batch plan|recipe-weight/);

  const earlier = markup(2);
  assert.doesNotMatch(earlier, /ingredient-group|class="mention"/);
  assert.match(earlier, /<span>Pour the 375 g of cold tap water into the inner pot/);
});
