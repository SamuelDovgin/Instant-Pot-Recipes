import assert from "node:assert/strict";
import { test } from "node:test";
import { koreanOxtailSoupDraft } from "../lib/korean-oxtail-soup-draft.ts";
import { koreanOxtailSoupId } from "../lib/korean-oxtail-soup.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";

const oxtailSoup = () => starterRecipes.find(({ id }) => id === koreanOxtailSoupId);
const leadingGrams = (line) => Number(line.match(/^(?:About |Up to about )?([\d,.]+) g\b/)[1].replace(/,/g, ""));

test("every built-in card version passes the recipe schema", () => {
  for (const recipe of starterRecipes) {
    for (const { number, entry } of recipe.versions) {
      const result = entrySchema.safeParse(entry);
      assert.ok(result.success, `${recipe.id} Version ${number}: ${result.success ? "" : JSON.stringify(result.error.issues)}`);
    }
  }
});

test("the oxtail card opens on the whole-package recipe and keeps the radish and half-batch versions", () => {
  const recipe = oxtailSoup();
  assert.deepEqual(recipe.versions.map(({ number, publishedOn, entry }) => [number, publishedOn, entry.title]), [
    [1, "2026-12-13", "Korean oxtail soup with radish (kkori gomtang)"],
    [2, "2026-12-13", "Korean oxtail soup in half batches"],
    [3, "2026-12-13", "Korean oxtail soup (kkori gomtang)"],
  ]);
  assert.equal(latest(recipe).number, 3);
  for (const { entry } of recipe.versions) {
    assert.equal(entry.draft, koreanOxtailSoupDraft);
    assert.ok(entry.change.length > 0);
  }
});

test("each oxtail version's settings, directions, and timing notes agree", () => {
  for (const { number, entry } of oxtailSoup().versions) {
    const label = `Version ${number}`;
    assert.deepEqual([entry.program, entry.mode, entry.pressure, entry.minutes, entry.maxMinutes, entry.keepWarm],
      ["Pressure Cook", "Custom", "High", 60, 70, "Off"], label);

    const [, fastest, slowest] = entry.release.match(/^Full natural release, about (\d+)–(\d+) min/);
    const pressureStep = entry.steps.find((step) => step.startsWith("Pressure cook."));
    const releaseStep = entry.steps.find((step) => step.startsWith("Release the pressure naturally."));
    assert.match(pressureStep, /Seal\. Select Pressure Cook, Custom, High, and 60 minutes, or 70 minutes /, label);
    assert.match(pressureStep, /Turn Keep Warm and Reminder off\./, label);
    assert.match(releaseStep, new RegExp(`until the float valve drops, about ${fastest}–${slowest} minutes`), label);
    assert.match(entry.notes, new RegExp(`60–70 min on High,? (?:and|then) about ${fastest}–${slowest} min of natural release`), label);

    // The phone check-in is the earliest total from Start in the notes.
    const [, hours, minutes] = pressureStep.match(/phone check-in for (\d) hours? (\d+) minutes/);
    assert.match(entry.notes, new RegExp(`roughly ${hours} hr ${minutes} min–`), label);
  }
});

test("both half batches add up to the whole-package amounts", () => {
  const [, half, whole] = oxtailSoup().versions.map(({ entry }) => entry);
  const pairs = [
    ["beef oxtail", "beef oxtail"],
    ["yellow onion", "yellow onion"],
    ["garlic, peeled", "garlic, peeled"],
    ["green onions", "green onions"],
    ["fine table salt", "fine table salt"],
  ];
  for (const [halfName, wholeName] of pairs) {
    const halfGrams = leadingGrams(half.ingredients.find((line) => line.includes(halfName)));
    const wholeGrams = leadingGrams(whole.ingredients.find((line) => line.includes(wholeName)));
    assert.ok(Math.abs(halfGrams * 2 - wholeGrams) <= 1, `${halfName}: ${halfGrams} g × 2 vs ${wholeGrams} g`);
  }
  const halfWater = leadingGrams(half.ingredients.find((line) => line.includes("cold water for pressure cooking")));
  const wholeWater = ["cold water for pressure cooking", "water to dilute"]
    .map((name) => leadingGrams(whole.ingredients.find((line) => line.includes(name))))
    .reduce((sum, grams) => sum + grams, 0);
  assert.equal(halfWater * 2, wholeWater);
});
