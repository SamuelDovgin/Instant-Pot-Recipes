import assert from "node:assert/strict";
import { test } from "node:test";
import { koreanOxtailSoupDraft, koreanOxtailSoupRedRadishDraft, koreanOxtailSoupServeFirstDraft } from "../lib/korean-oxtail-soup-draft.ts";
import { koreanOxtailSoupId, oxtailBatches, oxtailReferenceGrams, oxtailScalerVersion, scaleKoreanOxtailSoup } from "../lib/korean-oxtail-soup.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { gramsPerPound } from "../lib/weight.ts";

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
  ]);
  assert.equal(latest(recipe).number, 6);
  const redRadishDrafts = { 5: koreanOxtailSoupRedRadishDraft, 6: koreanOxtailSoupServeFirstDraft };
  for (const { number, entry } of recipe.versions) {
    assert.equal(entry.draft, redRadishDrafts[number] ?? koreanOxtailSoupDraft, `Version ${number}`);
    assert.ok(entry.change.length > 0);
  }
  assert.deepEqual(recipe.versions.map(({ number }) => oxtailScalerVersion(number)), [undefined, undefined, undefined, 4, 5, 6]);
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
