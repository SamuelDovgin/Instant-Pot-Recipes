import assert from "node:assert/strict";
import { test } from "node:test";
import { koreanOxtailSoupDraft } from "../lib/korean-oxtail-soup-draft.ts";
import { koreanOxtailSoupId, oxtailBatches, oxtailReferenceGrams, scaleKoreanOxtailSoup } from "../lib/korean-oxtail-soup.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { gramsPerPound } from "../lib/weight.ts";

const oxtailSoup = () => starterRecipes.find(({ id }) => id === koreanOxtailSoupId);
const leadingGrams = (line) => Number(line.match(/^(?:About |Up to about )?([\d,.]+) g\b/)[1].replace(/,/g, ""));
const gramWeight = /^(?:About |Under |Up to about |<)?[\d,.]+(?:–[\d,.]+)? g\b/;
const scaledCard = (grams) => ({ ...latest(oxtailSoup()).entry, ...scaleKoreanOxtailSoup(grams) });
const line = (entry, name) => entry.ingredients.find((ingredient) => ingredient.includes(name));
const scaledWeights = [50, 120, 200, 454, 977.5, 1361, 1700, 1955, 2000, 2001, 3000, 4000, 6500, 10000];

function assertTimingAgrees(entry, label) {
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

test("every built-in card version passes the recipe schema", () => {
  for (const recipe of starterRecipes) {
    for (const { number, entry } of recipe.versions) {
      const result = entrySchema.safeParse(entry);
      assert.ok(result.success, `${recipe.id} Version ${number}: ${result.success ? "" : JSON.stringify(result.error.issues)}`);
    }
  }
});

test("the oxtail card opens on the scaled whole-package recipe and keeps the earlier versions", () => {
  const recipe = oxtailSoup();
  assert.deepEqual(recipe.versions.map(({ number, publishedOn, entry }) => [number, publishedOn, entry.title]), [
    [1, "2026-12-13", "Korean oxtail soup with radish (kkori gomtang)"],
    [2, "2026-12-13", "Korean oxtail soup in half batches"],
    [3, "2026-12-13", "Korean oxtail soup (kkori gomtang)"],
    [4, "2026-12-13", "Korean oxtail soup (kkori gomtang)"],
  ]);
  assert.equal(latest(recipe).number, 4);
  for (const { entry } of recipe.versions) {
    assert.equal(entry.draft, koreanOxtailSoupDraft);
    assert.ok(entry.change.length > 0);
  }
});

test("each oxtail version's settings, directions, and timing notes agree", () => {
  for (const { number, entry } of oxtailSoup().versions) assertTimingAgrees(entry, `Version ${number}`);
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

test("Version 4 at the 1,955 g package matches Version 3's amounts and timing", () => {
  const versions = oxtailSoup().versions.map(({ entry }) => entry);
  const [fixed, scaled] = [versions[2], versions[3]];
  for (const field of ["description", "yield", "release", "finish", "equipment", "notes"]) {
    if (field !== "notes") assert.equal(scaled[field], fixed[field], field);
  }
  assert.deepEqual(scaled.ingredients, fixed.ingredients);
  assert.deepEqual(scaled.optionalIngredients, fixed.optionalIngredients);
  assert.equal(scaled.steps.length, fixed.steps.length);
  scaled.steps.forEach((step, index) => {
    if (!step.startsWith("Load the pot.")) assert.equal(step, fixed.steps[index]);
  });
  assert.match(scaled.steps.find((step) => step.startsWith("Load the pot.")), /cook it in two batches of about 978 g instead\.$/);
  assert.match(scaled.change, /^Added an oxtail weight input/);

  // The 4.31 lb preset lands a few hundredths of a gram under 1,955 g and shows the same card.
  const fromPounds = scaleKoreanOxtailSoup(4.31 * gramsPerPound);
  for (const field of ["description", "ingredients", "optionalIngredients", "steps", "notes"]) {
    assert.deepEqual(fromPounds[field], scaled[field], field);
  }
});

test("half the package scales to Version 2's per-batch amounts and timing", () => {
  const half = oxtailSoup().versions[1].entry;
  const scaled = scaleKoreanOxtailSoup(oxtailReferenceGrams / 2);
  for (const [halfName, scaledName] of [
    ["beef oxtail", "beef oxtail"],
    ["cold water for pressure cooking", "cold water for pressure cooking"],
    ["yellow onion", "yellow onion"],
    ["garlic, peeled", "garlic, peeled"],
    ["green onions", "green onions"],
    ["fine table salt", "fine table salt"],
  ]) {
    assert.equal(leadingGrams(line(scaled, scaledName)), leadingGrams(line(half, halfName)), halfName);
  }
  assert.equal(line(scaled, "water to dilute"), undefined);
  assert.match(scaled.release, /^Full natural release, about 20–35 min\./);
  assert.match(scaled.steps.find((step) => step.startsWith("Pressure cook.")), /phone check-in for 1 hour 35 minutes, or 1 hour 50 minutes/);
  assert.match(scaled.description, /Allow about 3–4½ hours/);
});

test("more than about 2 kg of oxtail splits into equal batches with per-batch amounts", () => {
  assert.deepEqual(oxtailBatches(oxtailReferenceGrams), { count: 1, grams: oxtailReferenceGrams });
  assert.deepEqual(oxtailBatches(2000), { count: 1, grams: 2000 });
  assert.deepEqual(oxtailBatches(2001), { count: 2, grams: 1000.5 });
  assert.deepEqual(oxtailBatches(4500), { count: 3, grams: 1500 });

  const twoBatches = scaleKoreanOxtailSoup(3000);
  assert.match(twoBatches.ingredients[0], /^About 1,500 g \(3\.31 lb\) frozen bone-in beef oxtail per batch, in two batches from 6\.61 lb \(3,000 g\)\./);
  assert.equal(twoBatches.yield, "9–12 servings from two batches");
  assert.match(twoBatches.release, / min per batch\./);
  assert.match(twoBatches.steps[0], /^Plan the batches\. Two batches of about 1,500 g cook back to back/);
  assert.ok(twoBatches.steps.some((step) => step.startsWith("Cook the second batch.")));
  assert.match(twoBatches.notes, /Both batches together use 3,000 g oxtail, about 4,300 g water for the soup/);
  assert.match(twoBatches.equipment, /12-quart or larger stockpot for parboiling and combining/);

  // Two full-size batches keep the PC MAX limit and the diluting water, per batch.
  const twoPackages = scaleKoreanOxtailSoup(4000);
  assert.equal(leadingGrams(line(twoPackages, "cold water for pressure cooking")), 1750);
  assert.equal(leadingGrams(line(twoPackages, "water to dilute")), 1100);
  assert.match(twoPackages.steps.find((step) => step.startsWith("Strain, skim, and combine.")), /up to about 2,200 g more, or about 5,700 g of water in all/);

  const threeBatches = scaleKoreanOxtailSoup(4500);
  assert.ok(threeBatches.steps.some((step) => step.startsWith("Cook the remaining batches.")));
  assert.match(threeBatches.notes, /All three batches together use 4,500 g oxtail/);
});

test("a small batch keeps the pot's 375 g minimum and seasons that much water", () => {
  const small = scaleKoreanOxtailSoup(200);
  assert.equal(line(small, "cold water for pressure cooking"), "375 g (about 1½ US cups) cold water for pressure cooking, the minimum for the pot");
  assert.equal(line(small, "water to dilute"), undefined);
  assert.equal(line(small, "fine table salt"), "1.2 g (about ¼ tsp) fine table salt to start, plus more to taste");
  assert.match(small.steps.find((step) => step.startsWith("Load the pot.")), /Pour in 375 g \(about 1½ US cups\) of cold water, the minimum for the pot\./);
  assert.match(small.release, /^Full natural release, about 15–25 min\./);
});

test("the scaled oxtail card stays valid, gram-first, and in agreement at any weight", () => {
  for (const grams of scaledWeights) {
    const entry = scaledCard(grams);
    const label = `${grams} g`;
    const result = entrySchema.safeParse(entry);
    assert.ok(result.success, `${label}: ${result.success ? "" : JSON.stringify(result.error.issues)}`);
    for (const ingredient of [...entry.ingredients, ...entry.optionalIngredients]) assert.match(ingredient, gramWeight, `${label}: ${ingredient}`);
    assertTimingAgrees(entry, label);

    // Water in the pot never drops below the minimum or exceeds what fits below PC MAX.
    const potWater = leadingGrams(line(entry, "cold water for pressure cooking"));
    assert.ok(potWater >= 375 && potWater <= 2900, `${label}: ${potWater} g of water`);
  }
});
