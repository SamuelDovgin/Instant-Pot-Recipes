import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { batchPlanHelp, batchPlanLabel, planBatches } from "../lib/batch-plan.ts";
import { cardPot, potFit, suggestCardPot } from "../lib/card-pots.ts";
import { cardScaler, openingPlan } from "../lib/card-scalers.ts";
import { koreanOxtailSoupDraft, koreanOxtailSoupRedRadishDraft, koreanOxtailSoupServeFirstDraft } from "../lib/korean-oxtail-soup-draft.ts";
import { koreanOxtailSoupCookedIn, koreanOxtailSoupId, oxtailAdjustedPotGrams, oxtailBatchChoice, oxtailBatches, oxtailBatchLimit, oxtailOnePotGrams, oxtailPotLimit, oxtailReferenceGrams, oxtailScalerVersion, scaleKoreanOxtailSoup, scaleKoreanOxtailSoupByStage, scaleKoreanOxtailSoupWithBatchChoice, scaleKoreanOxtailSoupWithDayTotal } from "../lib/korean-oxtail-soup.ts";
import { ingredientGroups, ingredientHeading, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { vessels } from "../lib/vessels.ts";
import { gramsPerPound } from "../lib/weight.ts";
import { assertPotCard } from "./helpers/pot-card.mjs";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const oxtailSoup = () => starterRecipes.find(({ id }) => id === koreanOxtailSoupId);
const leadingGrams = (line) => Number(line.match(/^(?:About |Up to about )?([\d,.]+) g\b/)[1].replace(/,/g, ""));
const gramWeight = /^(?:About |Under |Up to about |<)?[\d,.]+(?:–[\d,.]+)? g\b/;
const versionEntry = (number) => oxtailSoup().versions.find((version) => version.number === number).entry;
const scaledCard = (grams, version = 4) => ({ ...versionEntry(version), ...scaleKoreanOxtailSoup(grams, version) });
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

// The second pressure cook gets its own settings, release, and check-in.
function assertSecondCookAgrees(entry, label) {
  const title = /^(?:Optional second|Second) pressure cook/;
  const step = entry.steps.find((text) => title.test(text));
  assert.ok(step, label);
  assert.match(step, /Seal, and select Pressure Cook, Custom, High, and 60 minutes\. Turn Keep Warm and Reminder off\./, label);
  assert.match(step, /release naturally, without venting, until the float valve drops/, label);
  const [, fastest, slowest] = step.match(/until the float valve drops, about (\d+)–(\d+) minutes/);
  assert.ok(entry.release.includes(`${fastest}–${slowest} min`), `${label}: ${entry.release}`);
  const [, hours, minutes] = step.match(/phone check-in for (\d) hours? (\d+) minutes/);
  const timing = entry.notes.split("\n\n").find((text) => title.test(text));
  assert.match(timing, new RegExp(`60 min on High, and about ${fastest}–${slowest} min of natural release, or roughly ${hours} hr ${minutes} min–`), label);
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
    [5, "2026-12-13", "Korean oxtail soup with red radishes (kkori gomtang)"],
    [6, "2026-12-13", "Korean oxtail soup with red radishes (kkori gomtang)"],
    [7, "2026-12-20", "Korean oxtail soup with red radishes (kkori gomtang)"],
    [8, "2026-12-20", "Korean oxtail soup with red radishes (kkori gomtang)"],
    [9, "2026-12-23", "Korean oxtail soup with red radishes (kkori gomtang)"],
    [10, "2026-12-24", "Korean oxtail soup with red radishes (kkori gomtang)"],
  ]);
  assert.equal(latest(recipe).number, 10);
  const redRadishDrafts = { 5: koreanOxtailSoupRedRadishDraft, 6: koreanOxtailSoupServeFirstDraft, 7: koreanOxtailSoupServeFirstDraft, 8: koreanOxtailSoupServeFirstDraft, 9: koreanOxtailSoupServeFirstDraft, 10: koreanOxtailSoupServeFirstDraft };
  for (const { number, entry } of recipe.versions) {
    assert.equal(entry.draft, redRadishDrafts[number] ?? koreanOxtailSoupDraft, `Version ${number}`);
    assert.ok(entry.change.length > 0);
  }
  // The older weight input is wired in the diary for Versions 4–6 only. Versions 7–10 have their own CardScalers.
  assert.deepEqual(recipe.versions.map(({ number }) => oxtailScalerVersion(number)), [undefined, undefined, undefined, 4, 5, 6, undefined, undefined, undefined, undefined]);
  assert.deepEqual(recipe.versions.map(({ number }) => Boolean(cardScaler(koreanOxtailSoupId, number))), [false, false, false, false, false, false, true, true, true, true]);
});

test("each oxtail version's settings, directions, and timing notes agree", () => {
  for (const { number, entry } of oxtailSoup().versions) assertTimingAgrees(entry, `Version ${number}`);
  assertSecondCookAgrees(versionEntry(5), "Version 5");
  assertSecondCookAgrees(versionEntry(6), "Version 6");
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
  for (const version of [4, 5]) {
    for (const grams of scaledWeights) {
      const entry = scaledCard(grams, version);
      const label = `Version ${version} at ${grams} g`;
      const result = entrySchema.safeParse(entry);
      assert.ok(result.success, `${label}: ${result.success ? "" : JSON.stringify(result.error.issues)}`);
      for (const ingredient of [...entry.ingredients, ...entry.optionalIngredients]) assert.match(ingredient, gramWeight, `${label}: ${ingredient}`);
      assertTimingAgrees(entry, label);
      if (version === 5) assertSecondCookAgrees(entry, label);

      // Water in the pot never drops below the minimum or exceeds what fits below PC MAX.
      const potWater = leadingGrams(line(entry, version === 5 ? "cold water for the first pressure cook" : "cold water for pressure cooking"));
      assert.ok(potWater >= 375 && potWater <= 2900, `${label}: ${potWater} g of water`);
      if (version === 5) {
        const secondWater = leadingGrams(line(entry, "water for the optional second pressure cook"));
        assert.ok(secondWater >= 375 && secondWater <= 1200, `${label}: ${secondWater} g of water for the second cook`);
      }
    }
  }
});

test("Version 5 follows the red radish notes for the 1,955 g package", () => {
  const entry = versionEntry(5);
  assert.equal(entry.draft, koreanOxtailSoupRedRadishDraft);
  for (const [name, grams] of [
    ["beef oxtail", 1955],
    ["cold water for the first pressure cook", 1800],
    ["water for the optional second pressure cook", 1000],
    ["yellow onion", 200],
    ["garlic, peeled", 30],
    ["green onions", 90],
    ["red radishes", 350],
    ["fine table salt", 9],
  ]) {
    assert.equal(leadingGrams(line(entry, name)), grams, name);
  }
  // The amounts come from the source notes kept in the draft.
  for (const amount of ["Up to 1,800 mL", "1,000 mL, plus any water omitted", "| 200 g |", "| 30 g (~7–10 cloves) |", "350 g (prepared weight)"]) {
    assert.ok(entry.draft.includes(amount), amount);
  }
  assert.match(line(entry, "red radishes"), /^350 g \(about 3 US cups\) red radishes, trimmed, peeled, and halved or quartered/);
  assert.equal(line(entry, "turnips"), undefined);
  assert.ok(!entry.optionalIngredients.some((ingredient) => ingredient.includes("in place of radish")));

  const stepIndex = (start) => entry.steps.findIndex((step) => step.startsWith(start));
  assert.match(entry.steps[stepIndex("Prep the vegetables.")], /peel them so the red skin can’t tint the broth pink/);
  assert.match(entry.steps[stepIndex("Load the pot.")], /If less than about 1,200 g fits, cook it in two batches of about 978 g instead/);
  assert.match(entry.steps[stepIndex("Optional second pressure cook.")], /phone check-in for 1 hour 35 minutes/);
  assert.match(entry.steps[stepIndex("Optional second pressure cook.")], /Or, for a milkier broth, boil the bones .* for 60–90 minutes/);
  assert.match(entry.steps[stepIndex("Combine.")], /If you skipped the second pressure cook, stir in the saved water the same way instead, up to about 1,000 g/);
  assert.match(entry.steps[stepIndex("Optional milky broth.")], /^Optional milky broth\. Taste first: a clear broth is traditional too/);
  assert.match(entry.steps[stepIndex("Simmer the radishes.")], /simmer gently for 10–15 minutes, until fork-tender/);
  assert.match(entry.steps[stepIndex("Season.")], /Return the meat, or the oxtail if you skipped the second pressure cook, .*165°F \(74°C\)/);
  const order = ["Pressure cook.", "Release the pressure naturally.", "Strain and skim.", "Optional second pressure cook.", "Combine.", "Optional milky broth.", "Simmer the radishes.", "Season."].map(stepIndex);
  assert.ok(order.every((index, position) => index >= 0 && (position === 0 || index > order[position - 1])), String(order));

  assert.equal(entry.release, "Full natural release, about 30–45 min (20–40 min after the optional second cook). Don’t vent the fatty broth.");
  assert.match(entry.notes, /Optional second pressure cook, from Start \(estimates\): about 15–25 min to reach pressure, 60 min on High, and about 20–40 min of natural release, or roughly 1 hr 35 min–2 hr 5 min\./);
  assert.match(entry.description, /Allow about 3½–5 hours, or 5½–7½ hours with the second pressure cook/);
  assert.match(entry.change, /^Added the double-extraction notes with peeled red radishes\./);

  // The 4.31 lb preset shows the same card.
  const fromPounds = scaleKoreanOxtailSoup(4.31 * gramsPerPound, 5);
  for (const field of ["description", "release", "ingredients", "optionalIngredients", "steps", "notes"]) {
    assert.deepEqual(fromPounds[field], entry[field], field);
  }
});

test("Version 5 scales its batches, second cooks, and small pots", () => {
  const twoBatches = scaledCard(3000, 5);
  assert.match(twoBatches.ingredients[0], /^About 1,500 g \(3\.31 lb\) frozen bone-in beef oxtail per batch, in two batches from 6\.61 lb \(3,000 g\)\./);
  assert.match(twoBatches.release, /^Full natural release, about 30–45 min per batch \(20–40 min after each optional second cook\)\./);
  assert.ok(twoBatches.steps.some((step) => step.startsWith("Optional second pressure cook for each batch.")));
  assert.ok(twoBatches.steps.some((step) => step.startsWith("Cook the second batch.")));
  assert.match(twoBatches.steps.find((step) => step.startsWith("Combine.")), /stockpot of 12 quarts or more/);
  assert.match(twoBatches.notes, /Both batches together use 3,000 g oxtail, about 4,300 g water for the soup, 310 g onion, 46 g garlic, 138 g green onions, 540 g radishes/);
  assert.match(twoBatches.description, /or 9½–13 hours with the second pressure cooks/);

  const threeBatches = scaledCard(4500, 5);
  assert.ok(threeBatches.steps.some((step) => step.startsWith("Cook the remaining batches.")));

  const small = scaledCard(200, 5);
  assert.equal(line(small, "cold water for the first pressure cook"), "375 g (about 1½ US cups) cold water for the first pressure cook, the minimum for the pot");
  assert.equal(line(small, "water for the optional second pressure cook"), "375 g (about 1½ US cups) water for the optional second pressure cook, the minimum for the pot");
  assert.equal(line(small, "fine table salt"), "1.2 g (about ¼ tsp) fine table salt to start, plus more to taste");
  assert.equal(small.release, "Full natural release, about 15–25 min after each pressure cook. Don’t vent the fatty broth.");
  assert.match(small.steps.find((step) => step.startsWith("Optional second pressure cook.")), /with 375 g of water, the minimum for the pot,/);

  const halfPackage = scaledCard(oxtailReferenceGrams / 2, 5);
  for (const [name, grams] of [["cold water for the first pressure cook", 900], ["water for the optional second pressure cook", 500], ["yellow onion", 100], ["garlic, peeled", 15], ["red radishes", 175]]) {
    assert.equal(leadingGrams(line(halfPackage, name)), grams, name);
  }
  assert.match(halfPackage.release, /^Full natural release, about 20–35 min \(15–25 min after the optional second cook\)\./);
});

test("Version 6 serves the milky first broth before making the second broth", () => {
  const stepTitles = ["Separate the meat", "Make the first broth milky.", "Serve the first bowl.",
    "Second pressure cook", "Combine the broths.", "Finish and season."];

  for (const weight of scaledWeights) {
    const entry = scaledCard(weight, 6);
    const steps = stepTitles.map((title) => entry.steps.findIndex((step) => step.startsWith(title)));
    assert.ok(steps.every((step, index) => step > (index === 0 ? -1 : steps[index - 1])), `${weight} g`);
    assert.match(entry.steps[steps[1]], /vigorous rolling boil, boil for 20–30 minutes/);
    assert.match(entry.steps[steps[2]], /Refrigerate the remaining broth, meat, and radishes separately in shallow containers/);
    const water = line(entry, "fresh water for the second pressure cook").split(" fresh water")[0];
    assert.ok(entry.steps[steps[3]].includes(`${water} of fresh water`));
    assert.match(entry.steps[steps[3]], /Strain the second broth/);
    assert.match(entry.steps[steps[4]], /another 10–20 minutes/);
    assertTimingAgrees(entry, `${weight} g`);
    assertSecondCookAgrees(entry, `${weight} g`);
    assert.ok(entrySchema.safeParse(entry).success, `${weight} g`);
  }

  assert.equal(leadingGrams(line(versionEntry(6), "fresh water")), 1000);
  assert.equal(leadingGrams(line(scaledCard(977.5, 6), "fresh water")), 500);
  assert.equal(leadingGrams(line(scaledCard(200, 6), "fresh water")), 375);
  assert.match(scaledCard(3000, 6).steps.find((step) => step.startsWith("Combine the broths.")), /finish one batch at a time/);
});

// Version 7 (December 20, 2026): the same food as Version 6, grouped by stage, with the amounts in tappable
// mentions and a batch plan past about 2 kg.
const stagedCard = (grams) => ({ ...versionEntry(7), ...scaleKoreanOxtailSoupByStage(grams) });
const stagedWeights = [50, 120, 200, 262, 407, 454, 907, 977.5, 1299, 1300, 1361, 1700, 1955, 2000, 2001, 3000, 4000, 4500, 6500, 10000, 25000];
const stageHeadings = ["Parboil", "First cook", "Radishes", "Second cook", "Season", "To serve"];
const allLines = (card) => ingredientLines([...card.ingredients, ...card.optionalIngredients]);
const stepTitle = (step) => step.match(/^[^.]+\./)[0];
const spoonOf = (text) => text.match(/(?:^|\()(?:about )?(a pinch|[\d⅛¼⅜½⅝¾⅞]+ (?:tsp|tbsp))\b/i)?.[1].toLowerCase();
const seasonings = ["pure ground or granulated dried ginger", "ground black pepper", "MSG", "fine table salt", "gochugaru", "soy sauce", "toasted sesame oil"];

// Version 6's list lines as Version 7 words them: the stage heading carries the context.
const versionSevenLine = (text) => text
  .replace(" water for parboiling,", " cold water,")
  .replace(" cold water for the first pressure cook", " cold water")
  .replace(" fresh water for the second pressure cook", " fresh water")
  .replace(/, for serving$/, " (optional)")
  .replace(/, for the spicy paste$/, "")
  .replace(/(glass noodles \(dangmyeon\) per bowl)$/, "$1 (optional)");

// Version 6's steps with the amounts taken out, which is all Version 7 changes in them (plus the word
// "rounds" for loads that share one prep, which a batch no longer means).
const withoutAmounts = (step, several) => {
  const text = step
    .replace(/ \(about [\d,.]+ g\)/g, "")
    .replace(/\b[\d,]+ g \(about [^)]+\) of ((?:cold|fresh) water)/g, "the $1")
    .replace(/\b([\d,]+) g (of liquid|fits)/g, "$1 mL $2")
    .replace(/Use at least 375 g\./, "Use at least 375 mL.")
    .replace(/ batches of about [\d,.]+ g(?= instead|\.)/, " equal batches")
    .replace("parboil in two batches in the Instant Pot", "parboil in two rounds in the Instant Pot")
    .replace(/^Plan the batches\. (\w+ batches) of about [\d,.]+ g cook back to back, since more than about 2 kg won’t fit below PC MAX in one pot\. The amounts listed are per batch\./,
      "Plan the batches. $1 cook back to back, since more than about 2 kg (4.4 lb) of oxtail won’t fit below PC MAX in one pot. Every amount on this card is for one batch of oxtail, so use the amounts once for each batch.");
  // Version 6 says "this batch's radishes" even for one batch.
  return several ? text : text.replace("Add this batch’s radishes", "Add the radishes");
};

test("Version 7 groups the oxtail card by stage and gives every line grams and spoons", () => {
  const card = versionEntry(7);
  assertStagedCard(card, "Version 7");
  assert.deepEqual(ingredientGroups(card.ingredients).map(({ title }) => title), stageHeadings);
  assert.deepEqual(ingredientGroups(card.optionalIngredients).map(({ title }) => title), ["Spicy paste"]);
  assert.equal(card.steps.length, 17);
  assert.match(card.change, /^December 20, 2026: /);

  // The ginger, pepper, and MSG had spoons only in Version 6. Each of the 8 optional lines has grams too.
  assert.deepEqual(ingredientGroups(card.ingredients).map(({ lines }) => lines.length), [2, 5, 1, 1, 3, 4]);
  for (const expected of [
    "1,955 g (4.31 lb, one Costco package) frozen bone-in beef oxtail",
    "About 45 g (from 6 medium) green onions, white and pale green parts",
    "About 1 g (½ tsp) pure ground or granulated dried ginger (optional)",
    "Up to about 1,800 g (about 7½ US cups) cold water, stopping at the PC MAX line",
    "1,000 g (about 4¼ US cups) fresh water",
    "9 g (1½ tsp) fine table salt to start, plus more to taste",
    "About 1.2 g (½ tsp) ground black pepper, plus more at the table",
    "About 2 g (½ tsp) MSG (optional)",
    "About 45 g (from the same 6 medium) green onions, green tops, thinly sliced",
  ]) assert.ok(card.ingredients.includes(expected), expected);
  assert.deepEqual(card.optionalIngredients, [
    ingredientHeading("Spicy paste"),
    "About 12 g (2 tbsp) gochugaru",
    "About 18 g (1 tbsp) soy sauce",
    "About 14 g (1 tbsp) toasted sesame oil",
    "About 3 g (1 clove) garlic, minced",
  ]);
  // Nothing says "divided" or points back at a stage the heading already names.
  assert.ok(!allLines(card).some((text) => /divided|for the (?:first|second) pressure cook|for parboiling|for the spicy paste/.test(text)));

  // Every card line sits behind a tappable step amount, and Version 6 and earlier keep their plain lines.
  const mentioned = new Set(card.steps.flatMap(mentionedLines));
  assert.ok(allLines(card).every((text) => mentioned.has(text)));
  for (const { number, entry } of oxtailSoup().versions.filter(({ number }) => number < 7)) {
    assert.ok(!entry.steps.some((step) => step.includes("{{")), `Version ${number}`);
  }
});

test("Version 7 stays staged, gram-first, and in agreement at every size", () => {
  for (const grams of stagedWeights) {
    const card = stagedCard(grams);
    const label = `Version 7 at ${grams} g`;
    assertStagedCard(card, label);
    assertTimingAgrees(card, label);
    assertSecondCookAgrees(card, label);
    assert.deepEqual(ingredientGroups(card.ingredients).map(({ title }) => title), stageHeadings, label);
    assert.deepEqual(ingredientGroups(card.optionalIngredients).map(({ title }) => title), ["Spicy paste"], label);
    const batches = oxtailBatches(grams).count;
    assert.equal(card.steps.length, batches > 1 ? 19 : 17, label);
    assert.equal(card.steps.some((step) => plainStep(step).startsWith("Plan the batches.")), batches > 1, label);
    if (batches > 1) assert.match(card.yield, new RegExp(`^\\d+(?:–\\d+)? servings? per batch · ${batches} batches$`), label);
    else assert.doesNotMatch(card.yield, /batch/, label);
    assert.match(card.change, /^December 20, 2026: /);
    for (const field of ["description", "release", "finish", "equipment", "yield", "notes", "change"]) assert.ok(card[field].length > 0, `${label}: ${field}`);
    for (const step of card.steps) assert.ok(step.length <= 2000, `${label}: ${step.length} characters`);
    assert.ok(card.notes.length <= 2000, `${label}: ${card.notes.length} characters of notes`);
  }
});

test("Version 7 keeps every Version 6 amount, step, setting, and timing at every size", () => {
  for (const grams of stagedWeights) {
    const label = `${grams} g`;
    const before = scaledCard(grams, 6);
    const after = stagedCard(grams);
    const several = oxtailBatches(grams).count > 1;
    for (const field of ["title", "description", "release", "finish", "equipment", "program", "mode", "pressure", "minutes", "maxMinutes", "keepWarm", "draft"]) {
      assert.deepEqual(after[field], before[field], `${label}: ${field}`);
    }
    // One batch keeps Version 6's servings. Several batches say how many each one makes.
    if (!several) assert.equal(after.yield, before.yield, label);
    else {
      const [, fewest, most] = after.yield.match(/^(\d+)(?:–(\d+))? servings? per batch/).map(Number);
      const [, totalFewest, totalMost] = before.yield.match(/^(\d+)(?:–(\d+))? servings?/).map(Number);
      const count = oxtailBatches(grams).count;
      assert.ok(Math.abs(fewest * count - totalFewest) <= count && Math.abs((most || fewest) * count - (totalMost || totalFewest)) <= count, `${label}: ${after.yield} vs ${before.yield}`);
    }

    // The same lines with the same amounts. The green onions go on two lines, and the ginger, pepper,
    // MSG, and spicy paste gain the grams that Version 6 left out at some sizes.
    const beforeLines = allLines(before);
    const afterLines = allLines(after);
    assert.equal(afterLines.length, beforeLines.length + 1, label);
    for (const text of beforeLines) {
      if (text.includes("green onions")) {
        const [, weight, stalks, whites, tops] = text.match(/^About (\d+) g \((\d+) medium\) green onions, trimmed and divided: about ([\d,.]+) g white and pale green parts for cooking and ([\d,.]+) g green tops for serving$/);
        assert.equal(Number(whites) + Number(tops), Number(weight), `${label}: ${text}`);
        assert.ok(afterLines.includes(`About ${whites} g (from ${stalks} medium) green onions, white and pale green parts`), `${label}: ${text}`);
        assert.ok(afterLines.includes(`About ${tops} g (from the same ${stalks === "1" ? "stalk" : `${stalks} medium`}) green onions, green tops, thinly sliced`), `${label}: ${text}`);
        continue;
      }
      const name = seasonings.find((candidate) => text.includes(candidate));
      if (name) {
        const next = afterLines.find((candidate) => candidate.includes(name));
        assert.ok(next, `${label}: ${text}`);
        assert.equal(spoonOf(next), spoonOf(text), `${label}: ${text} vs ${next}`);
        const grams = text.match(/^(?:About )?([\d,.]+) g\b/)?.[1];
        if (grams) assert.equal(next.match(/^(?:About )?([\d,.]+) g\b/)[1], grams, `${label}: ${text} vs ${next}`);
        assert.match(next, gramWeight, label);
        continue;
      }
      assert.ok(afterLines.includes(versionSevenLine(text)), `${label}: ${versionSevenLine(text)}`);
    }

    // The steps are Version 6's with the amounts taken out, in the same order.
    assert.deepEqual(after.steps.map((step) => stepTitle(plainStep(step))), before.steps.map(stepTitle), label);
    before.steps.forEach((step, index) => {
      assert.equal(plainStep(after.steps[index]), withoutAmounts(step, several), `${label}: step ${index + 1}`);
    });
    // Version 6's timing notes come first, unchanged, and Version 7 adds the scaling note after them.
    assert.ok(after.notes.startsWith(before.notes), label);
    assert.match(after.notes.slice(before.notes.length), /^\n\nScaling: the frozen oxtail weight sets every amount, scaled from the 1,955 g package,/, label);
  }
});

test("Version 7's amounts at the 1,955 g package are Version 6's", () => {
  const before = versionEntry(6);
  const after = versionEntry(7);
  assert.equal(after.yield, "6–8 servings");
  assert.equal(after.release, before.release);
  assert.equal(after.finish, before.finish);
  assert.equal(after.notes.split("\n\n").slice(0, 3).join("\n\n"), before.notes);
  for (const [name, grams] of [
    ["beef oxtail", 1955], ["cold water, stopping at", 1800], ["fresh water", 1000], ["yellow onion", 200],
    ["garlic, peeled", 30], ["white and pale green", 45], ["green tops", 45], ["red radishes", 350], ["fine table salt", 9],
  ]) {
    assert.equal(leadingGrams(line(after, name)), grams, name);
  }
  assert.equal(line(after, "enough to cover"), "About 3,000–4,000 g (3–4 US quarts) cold water, enough to cover; discarded");
  assert.match(after.notes, /If less than about 1,200 mL of water fits in the first cook, cook two batches of about 978 g instead\./);
  assert.match(plainStep(after.steps.find((step) => step.startsWith("Load the pot."))), /If less than about 1,200 mL fits, cook it in two equal batches instead so the broth has enough water\.$/);
});

test("Version 7's weight input is the old input as a CardScaler with a 2 kg batch limit", () => {
  const scaler = cardScaler(koreanOxtailSoupId, 7);
  assert.deepEqual([scaler.ingredient, scaler.label, scaler.defaultGrams, scaler.defaultUnit, scaler.fallback],
    ["oxtail", "Frozen oxtail weight", oxtailReferenceGrams, "g", "original 1,955 g (4.31 lb)"]);
  assert.deepEqual(scaler.presets, { g: [454, 907, 1361, oxtailReferenceGrams], lb: [1, 2, 3, 4.31] });
  assert.equal(scaler.batch(), oxtailBatchLimit);
  assert.equal(scaler.choice, undefined);
  assert.equal(scaler.defaultPlan, undefined);
  assert.match(scaler.help(oxtailReferenceGrams), /^Ingredients, servings, directions, and timing update as you type\. Tap a highlighted ingredient in the directions to see its amounts\./);

  // The starting weight reproduces the card Version 7 opens on, as does the 4.31 lb preset.
  const card = versionEntry(7);
  for (const input of [scaler.defaultGrams, 4.31 * gramsPerPound]) {
    const scaled = scaler.scale(input);
    for (const field of ["description", "yield", "release", "finish", "equipment", "ingredients", "optionalIngredients", "steps", "notes"]) {
      assert.deepEqual(scaled[field], card[field], `${input} g: ${field}`);
    }
  }
  // Each preset makes a valid staged card in one batch, and the scaler is the one the diary looks up.
  for (const grams of [454, 907, 1361, 1, 2, 3].map((value, index) => index < 3 ? value : value * gramsPerPound)) {
    assertStagedCard({ ...card, ...scaler.scale(grams) }, `preset ${grams} g`);
  }

  // Versions 4–6 keep the diary's own input, and Version 7 never claims it.
  assert.equal(oxtailScalerVersion(7), undefined);
  assert.deepEqual([4, 5, 6].map(oxtailScalerVersion), [4, 5, 6]);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((number) => cardScaler(koreanOxtailSoupId, number)), Array(6).fill(undefined));
});

test("one pot holds about 2 kg of oxtail as written, and more splits into equal batches with no adjusted plan", () => {
  assert.equal(oxtailBatchLimit.maxGrams, oxtailOnePotGrams);
  assert.equal(oxtailBatchLimit.maxGrams, 2000);
  assert.equal(oxtailBatchLimit.adjusted, undefined);
  assert.match(oxtailBatchLimit.reason, /^Past about 2 kg \(4\.4 lb\) of oxtail, .* past PC MAX\.$/);

  // The diary's batch plan and the card always agree on how many batches there are, and never offer a choice.
  for (const grams of [...stagedWeights, 1999.9, 2000.0000001, 2000.01, 3999.99, 4000, 4000.0000001, 4000.01, 6000.5]) {
    const planned = planBatches(grams, oxtailBatchLimit);
    assert.deepEqual([planned.choice, planned.plan, planned.adjusted], [false, "tested", undefined], String(grams));
    assert.deepEqual([planBatches(grams, oxtailBatchLimit, "adjusted").plan, planBatches(grams, oxtailBatchLimit, "adjusted").count], ["tested", planned.count], String(grams));
    const card = scaleKoreanOxtailSoupByStage(grams);
    assert.equal(Number(card.yield.match(/ · (\d+) batches$/)?.[1] ?? 1), planned.count, String(grams));
    assert.equal(card.steps.some((step) => plainStep(step).startsWith("Plan the batches.")), planned.count > 1, String(grams));
    // Version 6 splits the same way, except within float noise of an exact multiple of 2 kg.
    if (Math.abs(grams / 2000 - Math.round(grams / 2000)) > 1e-6) assert.equal(oxtailBatches(grams).count, planned.count, String(grams));
  }
  assert.deepEqual([1955, 2000, 2001, 4000, 4001].map((grams) => planBatches(grams, oxtailBatchLimit).count), [1, 1, 2, 2, 3]);
  assert.equal(batchPlanLabel("tested", planBatches(3000, oxtailBatchLimit)), "2 batches as written");
  assert.deepEqual(scaleKoreanOxtailSoupByStage(2000.0000001), scaleKoreanOxtailSoupByStage(2000));

  // The largest single pot as written: 2 kg still leaves about 1,750 mL below PC MAX for the first cook,
  // above the 1,200 mL the recipe aims for. One gram more is two batches of about 1,000 g each.
  const largest = scaleKoreanOxtailSoupByStage(2000);
  assert.equal(largest.yield, "6–8 servings");
  assert.ok(largest.ingredients.includes("Up to about 1,750 g (about 7½ US cups) cold water, stopping at the PC MAX line"));
  assert.ok(largest.ingredients.includes("2,000 g (4.41 lb) frozen bone-in beef oxtail"));
  assert.match(plainStep(largest.steps.find((step) => step.startsWith("Load the pot."))), /If less than about 1,250 mL fits, cook it in two equal batches instead/);
  assert.ok(1750 > 1200);

  const split = scaleKoreanOxtailSoupByStage(2001);
  assert.equal(split.ingredients[1], "About 1,001 g (2.21 lb) frozen bone-in beef oxtail per batch, in two batches from 4.41 lb (2,001 g). Every other amount is per batch.");
  assert.match(plainStep(split.steps[0]), /^Plan the batches\. Two batches cook back to back, since more than about 2 kg \(4\.4 lb\) of oxtail won’t fit below PC MAX in one pot\. Every amount on this card is for one batch of oxtail, so use the amounts once for each batch\./);
  assert.deepEqual(mentionedLines(split.steps[0]), [split.ingredients[1]]);
  assert.match(split.release, /after the second per batch\.$|after the second per batch\. Keep the switch on Seal until the float valve drops\.$/);
  assert.match(split.notes, /Every amount on this card is for one batch, so shop for two batches\. Both batches take about \d+(?:½)?–\d+(?:½)? hours from thawing to serving, since each batch repeats both pressure cooks \(an estimate\)\.$/);
  assert.doesNotMatch(split.notes, /If less than about/);

  const three = scaleKoreanOxtailSoupByStage(4500);
  assert.equal(three.yield, "5–6 servings per batch · 3 batches");
  assert.match(three.notes, /shop for three batches\. All three batches take about /);
  assert.ok(three.ingredients.includes("About 1,500 g (3.31 lb) frozen bone-in beef oxtail per batch, in three batches from 9.92 lb (4,500 g). Every other amount is per batch."));
  assert.ok(three.steps.some((step) => step.startsWith("Cook the remaining batches.")));
  assert.equal(three.ingredients.filter((text) => /^About 1,400 g/.test(text) || /^Up to about 1,400 g/.test(text)).length, 1);

  // The scaling note says why there is no adjusted plan, at one batch and at several.
  for (const card of [versionEntry(7), split, three]) {
    assert.match(card.notes, /There is no adjusted one-pot plan: the first cook already takes only the water that fits below PC MAX, and the radishes already wait until after pressure cooking\./);
    assert.match(card.notes, /One pot holds about 2 kg \(4\.4 lb\) of oxtail, an estimate, so more is cooked in equal batches as written\./);
  }
});

test("a small Version 7 batch keeps the pot's 375 mL minimum with grams on every line", () => {
  const small = stagedCard(200);
  assert.ok(small.ingredients.includes("375 g (about 1½ US cups) cold water, the minimum for the pot"));
  assert.ok(small.ingredients.includes("375 g (about 1½ US cups) fresh water, the minimum for the pot"));
  assert.ok(small.ingredients.includes("About 0.1 g (a pinch) pure ground or granulated dried ginger (optional)"));
  assert.ok(small.ingredients.includes("1.2 g (¼ tsp) fine table salt to start, plus more to taste"));
  assert.ok(small.optionalIngredients.includes("About 1.2 g (⅝ tsp) gochugaru"));
  assert.match(plainStep(small.steps.find((step) => step.startsWith("Load the pot."))), /Pour in the cold water, the minimum for the pot\. The broth starts thinner than usual, so simmer it down after cooking if you like\.$/);
  assert.match(plainStep(small.steps.find((step) => step.startsWith("Check the meat."))), /make sure the pot holds at least 375 mL of liquid/);
  assert.equal(small.yield, "1 serving");
});

test("the diary shows Version 7's stage headings and tappable amounts with the old weight input", () => {
  const recipe = oxtailSoup();
  const markup = (version) => renderToStaticMarkup(createElement(RecipeCard, { recipe, version, canSave: true, onVersion: () => {}, onEdit: () => {} }));
  const seven = markup(recipe.versions.find(({ number }) => number === 7));
  assert.match(seven, /<div class="ingredient-group"><h4>Parboil<\/h4>/);
  assert.match(seven, /<div class="ingredient-group"><h4>Spicy paste<\/h4>/);
  assert.match(seven, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the gochugaru, soy sauce, sesame oil, and minced garlic<\/span>/);
  assert.doesNotMatch(seven, /\{\{|\}\}/);
  assert.equal(seven.split('id="recipe-weight"').length - 1, 1);
  assert.match(seven, /<label for="recipe-weight">Frozen oxtail weight<\/label>/);
  assert.match(seven, /Tap a highlighted ingredient in the directions to see its amounts\./);
  // One package is one batch, so there is no batch plan until the weight passes 2 kg.
  assert.doesNotMatch(seven, /Batch plan/);

  // Version 6 keeps its plain markup and its own weight input.
  const six = markup(recipe.versions.find(({ number }) => number === 6));
  assert.equal(six.split('id="recipe-weight"').length - 1, 1);
  assert.match(six, /<label for="recipe-weight">Frozen oxtail weight<\/label>/);
  assert.doesNotMatch(six, /ingredient-group|class="mention"|Batch plan/);
});

// Version 8's total time adds up the stages its own timing notes list, plus about 5–10 minutes to
// reload the pot with the bones, so this reads them back out of the notes.
const range = (text, pattern) => {
  const found = text.match(pattern);
  assert.ok(found, String(pattern));
  return found.slice(1).map(Number);
};
const hours = ([low, high]) => {
  const half = (minutes) => Math.round((minutes / 60) * 2) / 2;
  const text = (value) => `${Math.floor(value) || ""}${value % 1 ? "½" : ""}`;
  return half(low) === half(high) ? text(half(high)) : `${text(half(low))}–${text(half(high))}`;
};

test("Version 8 gives one batch a total time that adds up the stages in its notes", () => {
  const card = versionEntry(8);
  const seven = versionEntry(7);
  assert.match(card.change, /^December 20, 2026: The description now gives the total time/);
  assert.ok(card.change.length <= 500);
  assert.ok(entrySchema.safeParse(card).success);
  for (const key of Object.keys(seven)) {
    if (["description", "change"].includes(key)) continue;
    assert.deepEqual(card[key], seven[key], key);
  }
  assert.equal(card.description, `${seven.description} Allow about 6–9 hours, mostly hands-off, with the first bowl after about 4–6.`);

  for (const grams of [200, 700, 1000, 1361, oxtailReferenceGrams, 2000]) {
    const scaled = scaleKoreanOxtailSoupWithDayTotal(grams);
    const { notes } = scaled;
    const [thaw, parboil, load] = [/(\d+)–(\d+) min to thaw/, /(\d+)–(\d+) min to parboil and clean up/, /(\d+)–(\d+) min to load/].map((pattern) => range(notes, pattern));
    const [reachLow, reachHigh, onHighLow, onHighHigh, releaseLow, releaseHigh] = range(notes, /First pressure cook, from Start \(estimates\): about (\d+)–(\d+) min to reach pressure, longest with icy pieces, then (\d+)–(\d+) min on High and about (\d+)–(\d+) min of natural release/);
    const afterFirst = range(notes, /After the first release, allow roughly (\d+)–(\d+) min/);
    const [secondReachLow, secondReachHigh, secondOnHigh, secondReleaseLow, secondReleaseHigh] = range(notes, /Second pressure cook, from Start \(estimates\): about (\d+)–(\d+) min to reach pressure, (\d+) min on High, and about (\d+)–(\d+) min of natural release/);
    const [strain, boilMore] = [/After the second release, allow about (\d+)–(\d+) min/, /plus (\d+)–(\d+) min if the combined broth needs more boiling/].map((pattern) => range(notes, pattern));
    const add = (...ranges) => ranges.reduce(([low, high], [a, b]) => [low + a, high + b], [0, 0]);
    const firstBowl = add(thaw, parboil, load, [reachLow, reachHigh], [onHighLow, onHighHigh], [releaseLow, releaseHigh], afterFirst);
    // Reload the pot with the bones, run the second cook, then strain and combine, with the extra boil only if needed.
    const all = add(firstBowl, [5, 10], [secondReachLow, secondReachHigh], [secondOnHigh, secondOnHigh], [secondReleaseLow, secondReleaseHigh], strain, [0, boilMore[1]]);
    assert.ok(scaled.description.endsWith(` Allow about ${hours(all)} hours, mostly hands-off, with the first bowl after about ${hours(firstBowl)}.`), `${grams} g: ${scaled.description}`);
    assert.equal(scaled.notes, scaleKoreanOxtailSoupByStage(grams).notes, `${grams} g`);
    assert.ok(scaled.description.length <= 500, `${grams} g`);
  }
});

test("Version 8 gives several batches a total that counts each batch's milky boil", () => {
  const two = scaleKoreanOxtailSoupWithDayTotal(2 * oxtailReferenceGrams);
  assert.match(two.description, / Allow about 10½–15½ hours for both batches, mostly hands-off, or spread them over more than one day\.$/);
  const three = scaleKoreanOxtailSoupWithDayTotal(4500);
  assert.match(three.description, / Allow about 15–21½ hours for all three batches, mostly hands-off, or spread them over more than one day\.$/);
  for (const card of [two, three]) {
    const batches = card.notes.split("\n\n").at(-1);
    assert.match(batches, /^Every amount on this card is for one batch, so shop for (?:two|three) batches\. Each batch keeps the pot busy for about 4½–6¼ hours, since it repeats both pressure cooks and the milky boil \(an estimate\)\. To cook some batches on another day, thaw the oxtail in the refrigerator, as the first step says\.$/);
    assert.doesNotMatch(card.notes, /from thawing to serving/);
  }
  // Version 7's estimate stays on Version 7.
  assert.match(scaleKoreanOxtailSoupByStage(4500).notes, /All three batches take about 13–18½ hours from thawing to serving/);

  for (const grams of stagedWeights) {
    const card = { ...versionEntry(8), ...scaleKoreanOxtailSoupWithDayTotal(grams) };
    const label = `Version 8 at ${grams} g`;
    const earlier = scaleKoreanOxtailSoupByStage(grams);
    for (const key of ["yield", "release", "finish", "equipment", "ingredients", "optionalIngredients", "steps"]) assert.deepEqual(card[key], earlier[key], `${label}: ${key}`);
    assertStagedCard(card, label);
    assertTimingAgrees(card, label);
    assertSecondCookAgrees(card, label);
    assert.ok(entrySchema.safeParse(card).success, label);
    assert.ok(card.description.startsWith(earlier.description), label);
  }
  const scaler = cardScaler(koreanOxtailSoupId, 8);
  for (const [key, value] of Object.entries(scaler.scale(scaler.defaultGrams))) assert.deepEqual(versionEntry(8)[key], value, key);
  assert.equal(scaler.batch(), oxtailBatchLimit);
  for (const key of ["ingredient", "label", "defaultGrams", "defaultUnit", "fallback", "presets"]) assert.deepEqual(scaler[key], cardScaler(koreanOxtailSoupId, 7)[key], key);
});

// Version 9 (December 23, 2026): Version 8 with a one-batch choice past 2 kg.
const packGrams = 4.61 * gramsPerPound;
const choiceCard = (grams, plan) => ({ ...versionEntry(9), ...scaleKoreanOxtailSoupWithBatchChoice(grams, plan) });
const stepStarting = (card, title) => plainStep(card.steps.find((step) => step.startsWith(title)));
const scalingNote = (card) => card.notes.split("\n\n").find((paragraph) => paragraph.startsWith("Scaling:"));

test("Version 9 recommends the split past 2 kg and offers one batch up to about 5 lb", () => {
  const { maxGrams, reason, adjusted } = oxtailBatchChoice;
  assert.deepEqual([maxGrams, adjusted.maxGrams], [oxtailOnePotGrams, oxtailAdjustedPotGrams]);
  assert.equal(oxtailAdjustedPotGrams, 2300);
  assert.match(reason, /^Past about 2 kg \(4\.4 lb\) of oxtail, .* past PC MAX, so splitting is recommended\.$/);
  // The fill line is the first thing the one-batch plan says.
  assert.match(adjusted.summary, /^Don’t fill the pot past the PC MAX line, counting the oxtail and the water\. /);
  assert.match(adjusted.summary, /up to about 5 lb \(2\.3 kg\) this way, an estimate until it has been cooked\.$/);

  const at = (grams, plan) => planBatches(grams, oxtailBatchChoice, plan);
  const summary = ({ choice, plan, count }) => [choice, plan, count];
  for (const grams of [200, oxtailReferenceGrams, 2000]) assert.deepEqual(summary(at(grams, "adjusted")), [false, "tested", 1], String(grams));
  for (const grams of [2001, packGrams, 5 * gramsPerPound, 2300]) {
    assert.deepEqual(summary(at(grams)), [true, "tested", 2], String(grams));
    assert.deepEqual(summary(at(grams, "adjusted")), [true, "adjusted", 1], String(grams));
  }
  for (const grams of [2301, 3000, 4000]) assert.deepEqual(summary(at(grams, "adjusted")), [false, "tested", 2], String(grams));
  assert.deepEqual(summary(at(4500, "adjusted")), [true, "adjusted", 2]);
  assert.equal(batchPlanLabel("tested", at(packGrams).tested), "2 batches as written");
  assert.equal(batchPlanLabel("adjusted", at(packGrams).adjusted), "One batch, adjusted");
  assert.equal(batchPlanHelp(oxtailBatchChoice, at(packGrams)),
    `${reason} This weight makes 2 batches of about 1,046 g (2.31 lb). Each batch follows the recipe as written, and the amounts below are per batch.`);
  assert.equal(batchPlanHelp(oxtailBatchChoice, at(packGrams, "adjusted")), adjusted.summary);

  // The card opens on the split, with the same weight input as before, and its default reproduces the version.
  const scaler = cardScaler(koreanOxtailSoupId, 9);
  assert.equal(scaler.batch(), oxtailBatchChoice);
  assert.equal(scaler.defaultPlan, undefined);
  for (const key of ["ingredient", "label", "defaultGrams", "defaultUnit", "fallback", "presets", "help"]) assert.deepEqual(scaler[key], cardScaler(koreanOxtailSoupId, 8)[key], key);
  for (const plan of [undefined, "tested", "adjusted"]) {
    for (const [key, value] of Object.entries(scaler.scale(scaler.defaultGrams, undefined, plan))) assert.deepEqual(versionEntry(9)[key], value, `${plan}: ${key}`);
  }
  assert.deepEqual(scaler.scale(packGrams, undefined, "adjusted"), scaleKoreanOxtailSoupWithBatchChoice(packGrams, "adjusted"));
});

test("one batch at 4.61 lb lists the whole pack and stops at PC MAX", () => {
  const card = choiceCard(packGrams, "adjusted");
  assert.equal(card.yield, "6–9 servings");
  assert.match(card.description, /made from 4\.61 lb \(2,091 g\) of frozen oxtail\. .* Allow about 6–9 hours, mostly hands-off, with the first bowl after about 4–6\.$/);
  for (const expected of [
    "2,091 g (4.61 lb) frozen bone-in beef oxtail",
    "215 g (about 1 medium) yellow onion, peeled and halved",
    "Up to about 1,650 g (about 7 US cups) cold water, stopping at the PC MAX line",
    "1,350 g (about 5¾ US cups) fresh water, plus any first-cook water that didn’t fit",
    "9.6 g (1½ tsp) fine table salt to start, plus more to taste",
  ]) assert.ok(card.ingredients.includes(expected), expected);

  // One batch has no batches to plan, and no step sends the cook back to two pots after parboiling.
  assert.equal(card.steps.length, 17);
  assert.doesNotMatch([...card.ingredients, ...card.steps, card.notes].join(" "), /per batch|Plan the batches|two equal batches|Refrigerate the waiting batches/);
  assert.match(stepStarting(card, "Thaw just enough"), /Before parboiling, check the fit: stack the raw pieces in the inner pot\. They should sit below the PC MAX line with a little room for the onion\. If they don’t, choose “2 batches as written” under Batch plan instead\.$/);
  assert.match(stepStarting(card, "Load the pot."), /whichever comes first\. Don’t fill past the line, counting the oxtail as well as the water\. Use at least 375 mL, and save any that’s left for the second pressure cook\.$/);
  assert.match(scalingNote(card), /This adjusted plan is an estimate that hasn’t been cooked yet\./);

  // The split at the same weight still reads as it did, and its first step points to the other plan.
  const split = choiceCard(packGrams);
  assert.equal(split.yield, "3–4 servings per batch · 2 batches");
  assert.match(split.description, / Allow about 9½–14 hours for both batches/);
  assert.match(plainStep(split.steps[0]), /^Plan the batches\. Two batches cook back to back, since one pot holds about 2 kg \(4\.4 lb\) of oxtail as written\. To cook one fuller batch instead, choose “One batch, adjusted” under Batch plan\. Every amount on this card is for one batch of oxtail,/);
  assert.match(versionEntry(9).change, /^December 23, 2026: .* At 4\.61 lb, one batch takes about 6–9 hours instead of 9½–14 for two\./);
});

test("an adjusted pot fits below PC MAX and moves the water that doesn't into the second cook", () => {
  // The fill the card has always planned for: the 1,955 g package at 1.1 mL per gram, with 1,800 mL of water.
  const plannedFill = 1.1 * oxtailReferenceGrams + 1800;
  for (const grams of [2001, 2050, packGrams, 2200, 5 * gramsPerPound, 2300, 4001, 4500, 4600, 6500, 6900]) {
    const { count, grams: batchGrams, plan } = planBatches(grams, oxtailBatchChoice, "adjusted");
    assert.equal(plan, "adjusted", String(grams));
    const card = choiceCard(grams, "adjusted");
    const factor = batchGrams / oxtailReferenceGrams;
    const first = leadingGrams(line(card, "cold water, stopping at the PC MAX line"));
    const second = leadingGrams(line(card, "fresh water"));
    // Water is listed to the nearest 50 g.
    assert.ok(1.1 * batchGrams + first <= plannedFill + 25, `${grams} g: ${first} g`);
    assert.ok(first >= 1200 * factor - 25, `${grams} g: ${first} g is less than the notes aim for`);
    assert.ok(first < 1800 * factor, `${grams} g: ${first} g`);
    assert.ok(Math.abs(first + second - 2800 * factor) <= 25, `${grams} g: ${first} + ${second} g`);
    assert.ok(Math.abs(leadingGrams(line(card, "beef oxtail")) - batchGrams) <= 0.5, `${grams} g`);
    assert.equal(Number(card.yield.match(/ · (\d+) batches$/)?.[1] ?? 1), count, `${grams} g`);
  }
  // Fuller pots still split a big enough load, and say so.
  const two = choiceCard(4500, "adjusted");
  assert.match(plainStep(two.steps[0]), /^Plan the batches\. Two batches cook back to back, each filled no higher than the PC MAX line\. Every amount/);
  assert.match(stepStarting(two, "Thaw and divide."), /stack one batch of raw pieces in the inner pot\. .* choose “3 batches as written” under Batch plan instead\.$/);
  assert.match(plainStep(choiceCard(4500).steps[0]), /To cook two fuller batches instead, choose “Two batches, adjusted” under Batch plan\./);
});

test("Version 9 stays staged and in agreement in both plans, and the split is Version 8's", () => {
  for (const grams of [...stagedWeights, packGrams, 2300, 2300.0000001, 2301, 4600, 6900]) {
    for (const plan of ["tested", "adjusted"]) {
      const card = choiceCard(grams, plan);
      const label = `Version 9 at ${grams} g, ${plan}`;
      assertStagedCard(card, label);
      assertTimingAgrees(card, label);
      assertSecondCookAgrees(card, label);
      assert.deepEqual(ingredientGroups(card.ingredients).map(({ title }) => title), stageHeadings, label);
      const planned = planBatches(grams, oxtailBatchChoice, plan);
      assert.equal(card.steps.some((step) => step.startsWith("Plan the batches.")), planned.count > 1, label);
      // The steps name the other plan only where the diary shows its button.
      assert.equal(card.steps.some((step) => step.includes("under Batch plan")), planned.choice, label);
      assert.doesNotMatch(card.notes, /There is no adjusted one-pot plan/, label);
      if (planned.plan === "adjusted") continue;

      // As written, only the plan's wording changes: the first step of a split, and the scaling note.
      const eight = scaleKoreanOxtailSoupWithDayTotal(grams);
      for (const key of ["description", "yield", "release", "finish", "equipment", "ingredients", "optionalIngredients"]) assert.deepEqual(card[key], eight[key], `${label}: ${key}`);
      const from = planned.count > 1 ? 1 : 0;
      assert.deepEqual(card.steps.slice(from), eight.steps.slice(from), label);
      assert.equal(card.notes.replace(scalingNote(card), ""), eight.notes.replace(scalingNote(eight), ""), label);
    }
  }
  assert.deepEqual(scaleKoreanOxtailSoupWithBatchChoice(2300.0000001, "adjusted"), scaleKoreanOxtailSoupWithBatchChoice(2300, "adjusted"));
});

// Version 10 (December 24, 2026): Version 9 worked out for the pot the cook picks.
const bothPots = ["pro-6", "pro-8"];
const bothPlans = ["tested", "adjusted"];
const inPot = (grams, vesselId, plan = "tested") => ({ ...versionEntry(10), ...cardScaler(koreanOxtailSoupId, 10).scale(grams, undefined, plan, vesselId) });
const firstWater = (card) => ingredientLines(card.ingredients).find((text) => /cold water(?!, enough to cover)/.test(text));
const secondWater = (card) => line(card, "fresh water");
/** The fill the card plans for: the 1,955 g package at 1.1 mL per gram with 1,800 mL of water in the 6-quart, scaled to the pot's PC MAX line. */
const potFill = (vesselId) => (1.1 * oxtailReferenceGrams + 1800) * vessels[vesselId].pcMaxMl / vessels["pro-6"].pcMaxMl;
// From a very small batch to many, with both sides of each size where the 8-quart card changes.
const potWeights = [50, 200, 349, 350, 454, 543, 544, 800, 978, 1361, 1700, 1733, 1734, 1955, 1982, 1983, 2000, 2001, packGrams, 2300, 2301, 2420, 2421, 2666, 2667, 2900, 3000, 3001, 4000, 5000, 5332, 5333, 6000, 8000, 9000, 25000];

test("Version 10 is the latest oxtail card, and in the 6-quart it reads exactly as Version 9", () => {
  const ten = latest(oxtailSoup());
  const nine = cardScaler(koreanOxtailSoupId, 9);
  const scaler = cardScaler(koreanOxtailSoupId, 10);
  assert.deepEqual([ten.number, ten.publishedOn], [10, "2026-12-24"]);
  assert.deepEqual({ ...ten.entry, change: "" }, { ...versionEntry(9), change: "" });
  assert.deepEqual(koreanOxtailSoupCookedIn, ["pro-6"]);
  assert.deepEqual([cardPot(koreanOxtailSoupId, 10).cooked, cardPot(koreanOxtailSoupId, 9)], [["pro-6"], undefined]);

  assert.deepEqual(oxtailPotLimit("pro-6"), oxtailBatchChoice);
  assert.deepEqual([scaler.batch(), scaler.batch(undefined, "pro-6")], [nine.batch(), nine.batch()]);
  for (const key of ["ingredient", "label", "defaultGrams", "defaultUnit", "fallback", "presets", "help"]) assert.deepEqual(scaler[key], nine[key], key);
  // No adjusted cook has been recorded in any pot, so the card opens on the split in all of them.
  for (const vesselId of bothPots) assert.equal(openingPlan(scaler, vesselId), "tested", vesselId);

  const weights = [...potWeights, 2000.0000001, 2300.0000001];
  for (let grams = 100; grams <= 9000; grams += 37) weights.push(grams);
  for (const grams of weights) {
    for (const plan of [undefined, ...bothPlans]) {
      const before = nine.scale(grams, undefined, plan);
      assert.deepEqual(scaler.scale(grams, undefined, plan, "pro-6"), before, `${grams} g, ${plan}`);
      assert.deepEqual(scaler.scale(grams, undefined, plan), before, `${grams} g, ${plan}, no pot given`);
      // The earlier version stays a 6-quart card even when the diary hands it another pot.
      assert.deepEqual(nine.scale(grams, undefined, plan, "pro-8"), before, `${grams} g, ${plan}, Version 9`);
    }
  }
});

test("Version 10's note gives the 8-quart figures the card works out", () => {
  const { change } = versionEntry(10);
  const eight = oxtailPotLimit("pro-8");
  const pounds = (grams) => Math.floor(grams / gramsPerPound * 10) / 10;
  assert.match(change, /^December 24, 2026: Added the pot choice\. .* The 8-quart figures are calculated and stay estimates until a cook in it is recorded\. In the 6-quart the card is unchanged\.$/);
  assert.ok(change.includes(`The 8-quart needs at least ${vessels["pro-8"].minimumLiquidMl} mL of water in each cook and holds about ${pounds(eight.maxGrams)} lb of oxtail as written, or ${pounds(eight.adjusted.maxGrams)} lb adjusted.`));
  assert.ok(change.length <= 500, String(change.length));
});

test("the 8-quart holds what the card's own fill estimate allows at its PC MAX line", () => {
  const { maxGrams, reason, adjusted } = oxtailPotLimit("pro-8");
  assert.deepEqual([maxGrams, adjusted.maxGrams], [2666, 3000]);
  // As written, the oxtail and its water grow together, so the limit is the 6-quart's 2 kg times the ratio of the fill lines.
  assert.equal(maxGrams, Math.floor(oxtailOnePotGrams * potFill("pro-8") / potFill("pro-6")));
  // Adjusted, a gram of oxtail takes 1.1 mL plus its share of the 1,200 mL the notes aim for at least. The limit is rounded down to 100 g.
  const load = (grams, vesselId) => 1.1 * grams + Math.max(vessels[vesselId].minimumLiquidMl, 1200 * grams / oxtailReferenceGrams);
  for (const vesselId of bothPots) {
    const most = oxtailPotLimit(vesselId).adjusted.maxGrams;
    assert.ok(load(most, vesselId) <= potFill(vesselId), vesselId);
    assert.ok(load(most + 100, vesselId) > potFill(vesselId), vesselId);
  }

  assert.equal(reason, "Past about 2.6 kg (5.8 lb) of oxtail, the pieces and all their first-cook water are estimated to fill the 8-quart pot past PC MAX, so splitting is recommended.");
  assert.match(adjusted.summary, /^Don’t fill the pot past the PC MAX line, .* One pot holds up to about 6\.6 lb \(3 kg\) this way, an estimate until it has been cooked\.$/);
  // The weights the card names are rounded down, so typing one in still gives one batch.
  assert.ok(2600 <= maxGrams && 5.8 * gramsPerPound <= maxGrams && 6.6 * gramsPerPound <= adjusted.maxGrams);

  const at = (grams, plan) => {
    const { choice, plan: chosen, count } = planBatches(grams, oxtailPotLimit("pro-8"), plan);
    return [choice, chosen, count];
  };
  // A 4.61 lb pack is two batches in the 6-quart and one in the 8-quart.
  for (const grams of [oxtailReferenceGrams, packGrams, 2666]) assert.deepEqual(at(grams, "adjusted"), [false, "tested", 1], String(grams));
  for (const grams of [2667, 3000]) {
    assert.deepEqual(at(grams), [true, "tested", 2], String(grams));
    assert.deepEqual(at(grams, "adjusted"), [true, "adjusted", 1], String(grams));
  }
  assert.deepEqual([at(3001, "adjusted"), at(5000, "adjusted"), at(5500, "adjusted")], [[false, "tested", 2], [false, "tested", 2], [true, "adjusted", 2]]);
});

test("each cook's water is the recipe's share, between the pot's minimum and its PC MAX line", () => {
  const share = (grams, ofPackage) => Math.max(50, Math.round(ofPackage * grams / oxtailReferenceGrams / 50) * 50);
  for (const vesselId of bothPots) {
    const minimum = vessels[vesselId].minimumLiquidMl;
    for (const grams of potWeights) {
      const { grams: batchGrams } = planBatches(grams, oxtailPotLimit(vesselId));
      const card = inPot(grams, vesselId);
      const room = Math.round((potFill(vesselId) - 1.1 * batchGrams) / 50) * 50;
      assert.equal(leadingGrams(firstWater(card)), Math.max(minimum, Math.min(share(batchGrams, 1800), room)), `${grams} g in ${vesselId}: ${firstWater(card)}`);
      assert.equal(leadingGrams(secondWater(card)), Math.max(minimum, share(batchGrams, 1000)), `${grams} g in ${vesselId}: ${secondWater(card)}`);
    }
  }

  // The first cook's share reaches the pot's minimum at 408 g of oxtail in the 6-quart and 544 g in the 8-quart.
  for (const [vesselId, smallest] of [["pro-6", 408], ["pro-8", 544]]) {
    assert.match(firstWater(inPot(smallest - 1, vesselId)), /cold water, the minimum for the pot$/, vesselId);
    assert.doesNotMatch(firstWater(inPot(smallest, vesselId)), /the minimum for the pot/, vesselId);
  }
  // From 1,300 g of oxtail the 6-quart is full enough to watch the PC MAX line. The 8-quart gets there at 4/3 of that.
  for (const [vesselId, fills] of [["pro-6", 1300], ["pro-8", 1734]]) {
    assert.match(firstWater(inPot(fills - 1, vesselId)), /^About [\d,]+ g \(about \S+ US cups\) cold water$/, vesselId);
    assert.match(firstWater(inPot(fills, vesselId)), /^Up to about [\d,]+ g \(about \S+ US cups\) cold water, stopping at the PC MAX line$/, vesselId);
  }
  // Under the minimum, the 8-quart card says how much more water that takes and gives the card's own remedy.
  const extra = (grams, vesselId) => scalingNote(inPot(grams, vesselId)).match(/needs at least 500 mL of water\. At this weight that’s about ([\d,]+) g more water over the two cooks than the oxtail calls for, so the soup starts thinner\. Simmer it down after cooking if you like\. One pot/)?.[1];
  assert.deepEqual([200, 454, 800, 978, oxtailReferenceGrams].map((grams) => extra(grams, "pro-8")), ["700", "350", "100", undefined, undefined]);
  // The 6-quart card doesn't say so, and it stays as it was.
  for (const grams of [200, 454, 700]) assert.match(scalingNote(inPot(grams, "pro-6")), /needs at least 375 mL of water\. One pot holds about 2 kg /, `${grams} g`);
  assert.match(stepStarting(inPot(200, "pro-8"), "Load the pot."), /Pour in the cold water, the minimum for the pot\. The broth starts thinner than usual, so simmer it down after cooking if you like\.$/);

  // The food is the same in both pots. The seasoning follows the water only while a pot's minimum is more than all the oxtail's share.
  for (let grams = 350; grams <= 2000; grams += 30) {
    const [six, eight] = bothPots.map((vesselId) => {
      const card = inPot(grams, vesselId);
      return [card.yield, ...card.ingredients.filter((text) => ![firstWater(card), secondWater(card)].includes(text)), ...card.optionalIngredients];
    });
    assert.deepEqual(eight, six, `${grams} g`);
  }
});

test("the 8-quart card at the whole package lists the same food and states its own pot", () => {
  const card = inPot(oxtailReferenceGrams, "pro-8");
  assert.equal(card.equipment, "8-quart Instant Pot Pro, 8-quart or larger stockpot for parboiling (optional), colander, tongs, fine-mesh strainer, ladle, vegetable peeler, and food thermometer");
  assert.equal(card.release, "Full natural release, about 30–50 min after the first cook and 20–45 min after the second. Keep the switch on Seal until the float valve drops.");
  for (const key of ["description", "yield", "finish", "ingredients", "optionalIngredients"]) assert.deepEqual(card[key], versionEntry(9)[key], key);
  assert.equal(firstWater(card), "Up to about 1,800 g (about 7½ US cups) cold water, stopping at the PC MAX line");
  assert.equal(secondWater(card), "1,000 g (about 4¼ US cups) fresh water");
  assert.match(stepStarting(card, "Check the meat."), /make sure the pot holds at least 500 mL of liquid, /);
  assert.match(scalingNote(card), /each pressure cook needs at least 500 mL of water\. One pot holds about 2\.6 kg \(5\.8 lb\) of oxtail, an estimate, .* Past 2\.6 kg, the batch plan also offers fuller pots of up to about 6\.6 lb \(3 kg\), which move/);

  // The 4.61 lb pack is one batch as written, with the recipe's full share of water.
  const pack = inPot(packGrams, "pro-8");
  assert.equal(pack.yield, "6–9 servings");
  assert.equal(firstWater(pack), "Up to about 1,950 g (about 8¼ US cups) cold water, stopping at the PC MAX line");
  assert.equal(secondWater(pack), "1,050 g (about 4½ US cups) fresh water");
  assert.match(pack.description, / Allow about 6–9½ hours, mostly hands-off, with the first bowl after about 4–6½\.$/);

  // Two batches name the 8-quart's own limit and its fuller batch.
  assert.match(plainStep(inPot(2900, "pro-8").steps[0]), /^Plan the batches\. Two batches cook back to back, since one pot holds about 2\.6 kg \(5\.8 lb\) of oxtail as written\. To cook one fuller batch instead, choose “One batch, adjusted” under Batch plan\./);
});

test("an adjusted 8-quart batch moves the water that doesn't fit into the second cook and stays an estimate", () => {
  for (const grams of [2667, 2800, 2900, 3000, 5333, 5500, 6000, 8001, 9000]) {
    const { count, grams: batchGrams, plan, tested } = planBatches(grams, oxtailPotLimit("pro-8"), "adjusted");
    assert.equal(plan, "adjusted", String(grams));
    const card = inPot(grams, "pro-8", "adjusted");
    const factor = batchGrams / oxtailReferenceGrams;
    const [first, second] = [firstWater(card), secondWater(card)].map(leadingGrams);
    // Water is listed to the nearest 50 g.
    assert.ok(1.1 * batchGrams + first <= potFill("pro-8") + 25, `${grams} g: ${first} g`);
    assert.ok(first >= 1200 * factor - 25, `${grams} g: ${first} g is less than the notes aim for`);
    assert.ok(Math.abs(first + second - 2800 * factor) <= 25, `${grams} g: ${first} + ${second} g`);
    assert.match(secondWater(card), / fresh water, plus any first-cook water that didn’t fit$/);
    assert.equal(Number(card.yield.match(/ · (\d+) batches$/)?.[1] ?? 1), count, `${grams} g`);
    // If the raw pieces don't fit, the card points back to this pot's own split.
    assert.ok(stepStarting(card, "Thaw").endsWith(` If they don’t, choose “${batchPlanLabel("tested", tested)}” under Batch plan instead.`), `${grams} g`);
    // A batch this size is always a bigger load than the 6-quart card has times for.
    assert.ok(batchGrams > oxtailAdjustedPotGrams, `${grams} g`);
    assert.match(scalingNote(card), /This adjusted plan is an estimate that hasn’t been cooked yet\. It’s a bigger load than the card has times for, so the estimates above allow longer to reach pressure and to release\.$/);
  }
  const card = inPot(3000, "pro-8", "adjusted");
  assert.equal(firstWater(card), "Up to about 1,950 g (about 8¼ US cups) cold water, stopping at the PC MAX line");
  assert.equal(secondWater(card), "2,350 g (about 10 US cups) fresh water, plus any first-cook water that didn’t fit");
  assert.match(stepStarting(card, "Load the pot."), /Don’t fill past the line, counting the oxtail as well as the water\. Use at least 500 mL, and save any that’s left for the second pressure cook\.$/);
});

test("the 8-quart's time estimates grow at the top, and the phone check-ins don't move", () => {
  const times = (grams, vesselId, plan) => inPot(grams, vesselId, plan).notes.split("\n\n").slice(0, 2)
    .map((paragraph) => range(paragraph, /about (\d+)–(\d+) min to reach pressure.* about (\d+)–(\d+) min of natural release/));
  assert.deepEqual(times(oxtailReferenceGrams, "pro-6"), [[20, 35, 30, 45], [15, 25, 20, 40]]);
  assert.deepEqual(times(oxtailReferenceGrams, "pro-8"), [[20, 40, 30, 50], [15, 30, 20, 45]]);
  assert.deepEqual(times(454, "pro-8"), [[10, 25, 15, 30], [10, 25, 15, 30]]);
  // More first-cook water than the 6-quart ever takes, from 1,983 g, is a bigger load than the card has times for. So is more oxtail.
  assert.deepEqual(times(1982, "pro-8"), times(oxtailReferenceGrams, "pro-8"));
  for (const [grams, plan] of [[1983, "tested"], [packGrams, "tested"], [2666, "tested"], [3000, "adjusted"]]) assert.deepEqual(times(grams, "pro-8", plan), [[20, 45, 30, 55], [15, 35, 20, 50]], `${grams} g`);

  const checkIns = (grams, vesselId) => inPot(grams, vesselId).steps.flatMap((step) => [...step.matchAll(/(?:check-in for|, or) (\d hours? \d+ minutes)/g)].map((match) => match[1]));
  assert.deepEqual(checkIns(oxtailReferenceGrams, "pro-8"), ["1 hour 50 minutes", "2 hours 5 minutes", "1 hour 35 minutes"]);
  for (let grams = 100; grams <= 2000; grams += 19) assert.deepEqual(checkIns(grams, "pro-8"), checkIns(grams, "pro-6"), `${grams} g`);

  // The totals are rebuilt from the wider ranges, for each cook and for the day.
  const add = (...ranges) => ranges.reduce(([low, high], [a, b]) => [low + a, high + b], [0, 0]);
  const clock = (text) => [...text.match(/roughly ([^.]+)\./)[1].matchAll(/(\d+) hr(?: (\d+) min)?/g)].map(([, hr, min = 0]) => 60 * Number(hr) + Number(min));
  for (const grams of [200, 700, 1361, oxtailReferenceGrams, packGrams, 2666]) {
    const { notes, description } = inPot(grams, "pro-8");
    const [first, second] = times(grams, "pro-8").map(([reachLow, reachHigh, releaseLow, releaseHigh]) => [reachLow + releaseLow, reachHigh + releaseHigh]);
    const cooks = [add(first, [60, 70]), add(second, [60, 60])];
    assert.deepEqual(notes.split("\n\n").slice(0, 2).map(clock), cooks, `${grams} g`);
    const [thaw, parboil, load, afterFirst] = [/(\d+)–(\d+) min to thaw/, /(\d+)–(\d+) min to parboil and clean up/, /(\d+)–(\d+) min to load/, /After the first release, allow roughly (\d+)–(\d+) min/].map((pattern) => range(notes, pattern));
    const firstBowl = add(thaw, parboil, load, cooks[0], afterFirst);
    // 5–10 minutes to reload with the bones, then 10–20 to strain and combine and up to 20 more to boil.
    const all = add(firstBowl, [5, 10], cooks[1], [10, 40]);
    assert.ok(description.endsWith(` Allow about ${hours(all)} hours, mostly hands-off, with the first bowl after about ${hours(firstBowl)}.`), `${grams} g: ${description}`);
  }
});

test("Version 10 stays staged and in agreement in both pots and both plans", () => {
  const { thinLiquid } = cardPot(koreanOxtailSoupId, 10);
  for (const vesselId of bothPots) {
    for (const grams of potWeights) {
      for (const plan of bothPlans) {
        const card = inPot(grams, vesselId, plan);
        const label = `Version 10 at ${grams} g, ${plan}, ${vesselId}`;
        const planned = planBatches(grams, oxtailPotLimit(vesselId), plan);
        assertStagedCard(card, label);
        assertPotCard(card, vesselId, cardPot(koreanOxtailSoupId, 10), label);
        assertTimingAgrees(card, label);
        assertSecondCookAgrees(card, label);
        assert.deepEqual(ingredientGroups(card.ingredients).map(({ title }) => title), stageHeadings, label);
        assert.deepEqual(ingredientLines(card.ingredients).filter((text) => thinLiquid.test(text)), [firstWater(card), secondWater(card)], label);
        assert.equal(card.steps.some((step) => step.startsWith("Plan the batches.")), planned.count > 1, label);
        assert.equal(card.steps.some((step) => step.includes("under Batch plan")), planned.choice, label);
        if (vesselId === "pro-8") assert.doesNotMatch([...card.steps.map(plainStep), card.notes].join(" "), /(?<![\d,])375\b/, label);

        // The parboiling stockpot is no more than ¾ full, at 0.9 mL per gram of oxtail. In the 6-quart that is always 8 quarts.
        const parboil = stepStarting(card, "Parboil");
        const quarts = Number(parboil.match(/in a stockpot of (\d+) quarts or more/)[1]);
        assert.ok(leadingGrams(line(card, "enough to cover; discarded").replace(/–[\d,]+/, "")) + 0.9 * planned.grams <= 0.75 * 946.353 * quarts, `${label}: ${quarts} quarts`);
        assert.ok(Number(card.equipment.match(/(\d+)-quart or larger stockpot/)[1]) >= quarts, label);
        if (vesselId === "pro-6") assert.equal(quarts, 8, label);
        // Parboiling in the inner pot stays at about 1 kg a round in every pot.
        assert.equal(parboil.match(/ in (\w+) rounds in the Instant Pot with the lid off/)?.[1] ?? "one", ["one", "two", "three"][Math.ceil(planned.grams / 1000) - 1], `${label}: ${parboil}`);
      }
    }
  }
});

test("the oxtail card suggests the pot that takes the fewest batches as written", () => {
  const suggest = (grams, owned = bothPots) => suggestCardPot(koreanOxtailSoupId, 10, owned, grams);
  assert.deepEqual(suggest(oxtailReferenceGrams), { id: "pro-6", reason: "Both pots take one batch as written, and this card is written for the 6-quart Pro." });
  assert.deepEqual(suggest(), suggest(oxtailReferenceGrams));
  // The 6-quart's adjusted batch would match the 8-quart here, but it hasn't been cooked, so the reason only says so.
  assert.deepEqual(suggest(packGrams), { id: "pro-8", reason: "The 8-quart Pro takes this in one batch as written. The 6-quart Pro would take two batches as written, or one batch with the adjusted recipe, which hasn’t been cooked in that pot." });
  assert.deepEqual(suggest(2500), { id: "pro-8", reason: "The 8-quart Pro takes this in one batch as written. The 6-quart Pro would take two batches." });
  assert.deepEqual(suggest(2800), { id: "pro-6", reason: "Both pots take two batches as written, and this card is written for the 6-quart Pro. The 8-quart Pro could take it in one batch with the adjusted recipe, which hasn’t been cooked in that pot." });
  assert.deepEqual(suggest(5000), { id: "pro-8", reason: "The 8-quart Pro takes this in two batches as written. The 6-quart Pro would take three batches." });
  assert.deepEqual([suggest(packGrams, ["pro-6"]).id, suggest(oxtailReferenceGrams, ["pro-8"]).id], ["pro-6", "pro-8"]);
  // The 6-quart's adjusted batch hasn't been cooked either, so neither pot counts on one.
  assert.deepEqual(potFit(koreanOxtailSoupId, 10, "pro-6", packGrams), { count: 2, adjusted: false, cooked: true, stretched: 1 });
  assert.deepEqual(potFit(koreanOxtailSoupId, 10, "pro-8", packGrams), { count: 1, adjusted: false, cooked: false });
});

test("the diary shows the oxtail card's pot row and works the card out for the 8-quart alone", () => {
  const recipe = oxtailSoup();
  const markup = (pots) => renderToStaticMarkup(createElement(RecipeCard, { recipe, version: latest(recipe), canSave: true, onVersion: () => {}, onEdit: () => {}, ...pots ? { pots } : {} }));
  // One 6-quart pot: no pot row, as in Version 9.
  const six = markup();
  assert.doesNotMatch(six, /id="pot-title"/);
  assert.ok(six.includes("<strong>Equipment</strong> 6-quart Instant Pot Pro, 8-quart or larger stockpot for parboiling (optional)"));

  // Both pots at the 1,955 g default: one batch either way, so the pot the card is written for is suggested.
  const two = markup(bothPots);
  assert.match(two, /<h4 id="pot-title">Pot<\/h4>/);
  assert.match(two, /aria-pressed="true">6-quart Pro<span class="pot-suggested"> · suggested<\/span><\/button>/);
  assert.match(two, /aria-pressed="false">8-quart Pro<\/button>/);
  assert.ok(two.includes("Both pots take one batch as written, and this card is written for the 6-quart Pro."));
  assert.doesNotMatch(two, /Not yet cooked in|Batch plan/);

  // Only the 8-quart: its own minimum and times, and the note that they are estimates. A 60-minute cook gets no trial note.
  const eight = markup(["pro-8"]);
  assert.ok(eight.includes("This card is worked out for the 8-quart Pro, the pot you have."));
  assert.ok(eight.includes("Not yet cooked in the 8-quart Pro. The amounts are worked out from the 6-quart Pro card with the 8-quart’s 500 mL minimum and its fill lines"));
  assert.ok(eight.includes("<strong>Equipment</strong> 8-quart Instant Pot Pro, 8-quart or larger stockpot for parboiling (optional)"));
  assert.ok(eight.includes("Full natural release, about 30–50 min after the first cook and 20–45 min after the second."));
  assert.doesNotMatch(eight, /6-quart Instant Pot Pro, |pot-suggested|treat the first one in|375 mL/);
});
