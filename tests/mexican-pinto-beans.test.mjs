import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BeanBowlControls } from "../app/bean-bowl-controls.tsx";
import { RecipeCard } from "../app/diary.tsx";
import { planBatches } from "../lib/batch-plan.ts";
import { cardPot, potFit, suggestCardPot } from "../lib/card-pots.ts";
import {
  beanBatchLimit,
  beanBatchPlanHelp,
  beanBowlCapacity,
  beanBowlDefaultMl,
  beanBowlHelp,
  beanBowlMaxMl,
  beanBowlMinMl,
  beanLoadMl,
  beanOnePot,
  beanPotLimit,
  beanPotPlan,
  beanStorageBowlMl,
  beanWeightError,
  beanWeightHelp,
  defaultBeanGrams,
  maxBeanGrams,
  mexicanPintoBeans,
  mexicanPintoBeansCookedIn,
  mexicanPintoBeansId,
  mexicanPintoBeansPotAware,
  mexicanPintoBeansPotSamples,
  mexicanPintoBeansStaged,
  beanWaterPlans,
  scaleBeansByWeight,
  scaleMexicanPintoBeans,
} from "../lib/mexican-pinto-beans.ts";
import { ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, starterRecipes } from "../lib/recipes.ts";
import { vessels } from "../lib/vessels.ts";
import { assertPotCard, assertPotWording } from "./helpers/pot-card.mjs";
import { assertStagedCard } from "./helpers/staged-card.mjs";

test("version 3 opens at 1 lb and preserves both earlier recipes", () => {
  const { versions } = starterRecipes.find(({ id }) => id === mexicanPintoBeansId);
  const revision = versions.find(({ number }) => number === 3);
  assert.equal(revision.publishedOn, "2026-12-10");
  assert.deepEqual(revision.entry, scaleBeansByWeight("454", 3).entry);
  assert.match(revision.entry.ingredients[0], /454 g \(1 lb\)/);
  assert.match(revision.entry.ingredients[1], /887 g .*3¾ US cups/);
  assert.match(revision.entry.change, /3¾ US cups/);
  for (const { entry } of versions.slice(0, 2)) {
    assert.equal(entry.minutes, 45);
    assert.match(entry.ingredients[1], /1,185 g/);
  }
});

test("half the dry beans scales the seasonings and water but retains the pressure cycle", () => {
  const { entry } = scaleBeansByWeight("227", 3);
  assert.match(entry.ingredients[0], /227 g \(½ lb\)/);
  assert.match(entry.ingredients[1], /444 g .*1⅞ US cups/);
  assert.match(entry.ingredients[2], /75 g .*½ medium/);
  assert.match(entry.ingredients[3], /5 g .*1 ½ cloves/);
  assert.match(entry.ingredients[4], /7 g .*1 ½ tsp/);
  assert.match(entry.ingredients[6], /⅜ tsp.*salt/);
  assert.match(entry.ingredients[7], /½ tsp.*ground cumin/);
  assert.match(entry.ingredients.at(-1), /½ dried bay leaf/);
  for (const batch of [entry, scaleBeansByWeight("454", 3).entry, scaleMexicanPintoBeans(800, "pot-in-pot", 3).entry]) {
    entrySchema.parse(batch);
    assert.equal(batch.minutes, 50);
    assert.equal(batch.pressure, "High");
    assert.equal(batch.keepWarm, "Off");
    assert.equal(batch.release, "Full natural release");
    assert.match(batch.steps.join(" "), /High.*50 minutes.*float valve drops/);
    assert.match(batch.notes, /75–100 minutes total.*75 minutes after pressing Start/);
    assert.doesNotMatch(batch.steps.join(" ") + batch.notes, /45 minutes|Keep the broth/);
  }
});

test("direct cooking enforces the smallest weight that yields 375 mL at 3¾ US cups per pound", () => {
  assert.equal(beanWaterPlans[3].minBeanGrams, 192);
  for (const invalid of ["", "-1", "0", "191", "192.5", "568", "Infinity", "abc"]) {
    assert.equal(scaleBeansByWeight(invalid, 3), undefined);
  }
  for (let grams = 192; grams <= 567; grams++) {
    const batch = scaleBeansByWeight(String(grams), 3);
    assert.equal(batch.cookingWater, Math.round(grams / 454 * 3.75 * 236.588));
    assert.ok(batch.cookingWater >= 375 && !batch.extraBroth);
  }
});

test("v3 storage sizing observes the direct minimum and pot-in-pot uses separate trivet water", () => {
  const { minStorageBowlMl } = beanWaterPlans[3];
  assert.equal(scaleMexicanPintoBeans(minStorageBowlMl - 1, "storage", 3), undefined);
  const storage = scaleMexicanPintoBeans(minStorageBowlMl, "storage", 3);
  assert.equal(storage.beansGrams, 195);
  assert.equal(storage.cookingWater, 381);
  const insert = scaleMexicanPintoBeans(800, "pot-in-pot", 3);
  assert.equal(insert.beansGrams, 80);
  assert.equal(insert.cookingWater, 156);
  assert.match(insert.entry.ingredients.at(-1), /375 g .*beneath the trivet/);
  assert.equal(scaleMexicanPintoBeans(399, "pot-in-pot", 3), undefined);
});

test("uses an 800 mL bowl with headroom and separates the two waters", () => {
  const batch = scaleMexicanPintoBeans(beanBowlDefaultMl, "pot-in-pot");
  assert.equal(batch.beansGrams, 80);
  assert.equal(batch.halfFillMl, 400);
  assert.match(batch.entry.ingredients[1], /^209 g .*for the beans in the bowl$/);
  assert.match(batch.entry.ingredients.at(-1), /^375 g .*beneath the trivet$/);
  assert.ok(batch.entry.steps.some((step) => step.includes("at or below 400 mL")));
  assert.equal(batch.entry.minutes, mexicanPintoBeans.minutes);
  assert.equal(batch.entry.release, "Full natural release");
  assert.ok(batch.entry.steps.some((step) => step.includes("float valve drops")));
});

test("keeps direct cooking water at or above the cooker minimum", () => {
  const small = scaleMexicanPintoBeans(800, "storage");
  assert.match(small.entry.ingredients[1], /^375 g .*for the beans$/);
  assert.ok(small.extraBroth);
  const large = scaleMexicanPintoBeans(2000, "storage");
  assert.match(large.entry.ingredients[1], /^522 g /);
  assert.equal(large.extraBroth, false);
  assert.ok(!small.entry.ingredients.some((ingredient) => ingredient.includes("trivet")));
});

test("validates bowl sizes and rounds down without exceeding the starting budget", () => {
  for (const invalid of ["", "399", "800.5", "2501", "Infinity", "abc"]) {
    assert.equal(beanBowlCapacity(invalid), undefined);
  }
  let previousBeans = 0;
  for (const ml of [beanBowlMinMl, 799, 800, 850, 1200, beanBowlMaxMl]) {
    assert.equal(beanBowlCapacity(String(ml)), ml);
    const batch = scaleMexicanPintoBeans(ml, "pot-in-pot");
    assert.ok(batch.beansGrams >= previousBeans);
    assert.ok(batch.beansGrams * 5 <= batch.halfFillMl);
    previousBeans = batch.beansGrams;
  }
});

test("version 4 increases water to four cups per pound without changing seasonings or timing", () => {
  const { versions } = starterRecipes.find(({ id }) => id === mexicanPintoBeansId);
  const latest = versions.find(({ number }) => number === 4);
  assert.equal(latest.publishedOn, "2026-12-10");
  assert.deepEqual(latest.entry, scaleBeansByWeight("454").entry);
  assert.match(latest.entry.change, /on top were slightly firm/);
  for (const [grams, expected] of [["454", /946 g .*4 US cups/], ["227", /473 g .*2 US cups/]]) {
    const { entry } = scaleBeansByWeight(grams);
    const previous = scaleBeansByWeight(grams, 3).entry;
    entrySchema.parse(entry);
    assert.match(entry.ingredients[1], expected);
    assert.deepEqual(entry.ingredients.slice(2), previous.ingredients.slice(2));
    assert.equal(entry.minutes, 50);
    assert.equal(entry.release, "Full natural release");
    assert.match(entry.steps.join(" "), /float valve drops.*top and middle.*mash easily/);
    assert.match(entry.notes, /75–100 minutes total/);
  }
});

test("four-cup minimum, bowl sizing and separate trivet water follow the selected version", () => {
  assert.equal(beanWaterPlans[4].minBeanGrams, 180);
  assert.equal(scaleBeansByWeight("179"), undefined);
  assert.equal(scaleBeansByWeight("180").cookingWater, 375);
  assert.equal(scaleBeansByWeight("180", 3), undefined);
  for (let grams = 180; grams <= 567; grams++) {
    const batch = scaleBeansByWeight(String(grams));
    assert.equal(batch.cookingWater, Math.round(grams / 454 * 4 * 236.588));
    assert.ok(batch.cookingWater >= 375 && !batch.extraBroth);
  }
  assert.equal(scaleMexicanPintoBeans(1799, "storage", 4), undefined);
  assert.equal(scaleMexicanPintoBeans(1800, "storage", 4).cookingWater, 375);
  const insert = scaleMexicanPintoBeans(800, "pot-in-pot", 4);
  assert.equal(insert.cookingWater, 167);
  assert.match(insert.entry.ingredients.at(-1), /375 g .*beneath the trivet/);
});

// Version 5 (December 20, 2026): grams first, amounts in tappable mentions, equal batches past Half Fill.
const beanRecipe = starterRecipes.find(({ id }) => id === mexicanPintoBeansId);
const beanVersion = (number) => beanRecipe.versions.find((version) => version.number === number);
const leadingGrams = (lines) => ingredientLines(lines).map((line) => line.match(/^(?:About |Under )?([\d,.]+) g/)[1]);
const beanMarkup = (number, pots) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: beanRecipe, version: beanVersion(number), canSave: true, onVersion: () => {}, onEdit: () => {}, ...pots ? { pots } : {},
}));

test("version 5 opens on the staged card and reproduces version 4's beans at its default", () => {
  const latest = beanVersion(5);
  assert.equal(latest.number, 5);
  assert.equal(latest.publishedOn, "2026-12-20");
  assert.match(latest.entry.change, /^December 20, 2026: /);
  assert.deepEqual(latest.entry, scaleBeansByWeight(String(defaultBeanGrams), 5).entry);
  assert.deepEqual(latest.entry, mexicanPintoBeansStaged);
  assertStagedCard(latest.entry, "beans v5 default", { grouped: false });

  // The same food: every setting, every gram amount, and the directions from locking the lid on.
  const before = beanVersion(4).entry;
  for (const key of ["title", "category", "description", "program", "mode", "pressure", "minutes", "release", "keepWarm", "finish", "equipment", "source", "yield"]) {
    assert.deepEqual(latest.entry[key], before[key], key);
  }
  assert.deepEqual(leadingGrams(latest.entry.ingredients), leadingGrams(before.ingredients));
  assert.deepEqual(latest.entry.steps.slice(2), before.steps.slice(2));
  assert.equal(plainStep(latest.entry.steps[0]), before.steps[0]);
  assert.match(plainStep(latest.entry.steps[1]), /^Add the beans, onion, and garlic to the stainless steel inner pot with the water, olive oil, bouillon, salt, cumin, oregano, chili powder, optional MSG, and bay leaf\. Stir and level the beans\./);
  assert.deepEqual(latest.entry.ingredients, [
    "454 g (1 lb) dry pinto beans",
    "946 g (about 4 US cups) water",
    "About 150 g (1 medium) white onion, diced",
    "About 10 g (3 cloves) garlic, minced",
    "14 g (1 tbsp) olive oil",
    "About 4 g (1 tsp) chicken bouillon powder",
    "About 4.5 g (¾ tsp) salt",
    "About 2 g (1 tsp) ground cumin",
    "About 0.5 g (½ tsp) Mexican oregano",
    "About 1.4 g (½ tsp) chili powder",
    "About 1 g (¼ tsp) MSG (optional)",
    "About 0.15 g (1 dried bay leaf)",
  ]);
  // The prep step mentions the beans, onion, and garlic. The next step mentions the rest.
  const [beansLine, waterLine, onionLine, garlicLine, ...rest] = latest.entry.ingredients;
  assert.deepEqual(mentionedLines(latest.entry.steps[0]), [beansLine, onionLine, garlicLine]);
  assert.deepEqual(mentionedLines(latest.entry.steps[1]), [waterLine, ...rest]);
  assert.ok(!latest.entry.ingredients.some((line) => /for the beans/.test(line)));
});

test("version 5 passes the stage checks at every practical size and method", () => {
  // All direct and storage ingredients go in together, so they have no headings.
  for (const grams of [180, 192, 227, 340, 454, 567, 568, 700, 907, 1134, 1135, 2268, 5000]) {
    const { entry } = scaleBeansByWeight(String(grams), 5);
    assertStagedCard(entry, `beans v5 direct ${grams} g`, { grouped: false });
    assert.ok(ingredientGroups(entry.ingredients).every(({ title }) => !title));
  }
  for (const capacity of [1800, 2300, 2500]) {
    assertStagedCard(scaleMexicanPintoBeans(capacity, "storage", 5).entry, `beans v5 storage ${capacity} mL`, { grouped: false });
  }
  // Pot-in-pot has two vessels: the beans in the bowl and the water under the trivet.
  for (const capacity of [beanBowlMinMl, 600, beanBowlDefaultMl, 1500, beanBowlMaxMl]) {
    const { entry } = scaleMexicanPintoBeans(capacity, "pot-in-pot", 5);
    assertStagedCard(entry, `beans v5 pot-in-pot ${capacity} mL`);
    assert.deepEqual(ingredientGroups(entry.ingredients).map(({ title }) => title), ["Bowl", "Pot"]);
    const [bowl, pot] = ingredientGroups(entry.ingredients);
    assert.equal(pot.lines.length, 1);
    assert.match(pot.lines[0], /^375 g \(about 1⅝ US cups\) water, beneath the trivet$/);
    assert.deepEqual(mentionedLines(entry.steps[2]), pot.lines);
    assert.match(bowl.lines[0], /dry pinto beans$/);
    assert.match(plainStep(entry.steps[1]), /^Put the beans, onion, and garlic in the steel bowl with the water, olive oil/);
  }
  assert.match(scaleMexicanPintoBeans(beanBowlDefaultMl, "pot-in-pot", 5).entry.steps[1], /at or below 400 mL/);
});

test("version 5 lists grams first with US measures rounded like the other cards", () => {
  const half = scaleBeansByWeight("227", 5).entry;
  assert.deepEqual(half.ingredients, [
    "227 g (½ lb) dry pinto beans",
    "473 g (about 2 US cups) water",
    "About 75 g (about ½ medium) white onion, diced",
    "About 5 g (1½ cloves) garlic, minced",
    "7 g (1½ tsp) olive oil",
    "About 2 g (½ tsp) chicken bouillon powder",
    "About 2.3 g (⅜ tsp) salt",
    "About 1 g (½ tsp) ground cumin",
    "About 0.3 g (¼ tsp) Mexican oregano",
    "About 0.7 g (¼ tsp) chili powder",
    "About 0.5 g (⅛ tsp) MSG (optional)",
    "About 0.08 g (½ dried bay leaf)",
  ]);
  const small = scaleMexicanPintoBeans(beanBowlMinMl, "pot-in-pot", 5).entry;
  assert.equal(small.ingredients[1], "40 g (about 2¾ tbsp) dry pinto beans");
  assert.equal(small.ingredients[2], "83 g (about ⅜ US cup) water");
  assert.match(small.ingredients.at(-4), /^Under 0\.1 g \(a pinch\) MSG \(optional\)$/);
  assert.equal(scaleBeansByWeight("567", 5).entry.ingredients[1], "1,182 g (about 5 US cups) water", "thousands separators");
  // 1,000 g is two batches of 500 g, each with its own 1,042 g of water.
  assert.equal(scaleBeansByWeight("1000", 5).entry.ingredients[1], "1,042 g (about 4⅜ US cups) water");
});

test("version 5 splits past the Half Fill limit into equal batches and says so", () => {
  assert.equal(maxBeanGrams, 567);
  assert.equal(beanBatchLimit.maxGrams, maxBeanGrams);
  assert.equal(beanBatchLimit.adjusted, undefined, "beans have no adjusted plan");
  assert.equal(beanOnePot, "567 g (1¼ lb)");
  assert.equal(beanBatchLimit.reason, "Past 567 g (1¼ lb) of dry beans, the beans, water, and seasonings pass the Half Fill line of the 6-quart pot, and beans can’t go past it because they expand as they cook.");
  for (const [total, count] of [[180, 1], [454, 1], [567, 1], [568, 2], [907, 2], [1134, 2], [1135, 3], [1701, 3], [1702, 4], [5000, 9]]) {
    const plan = planBatches(total, beanBatchLimit, "adjusted");
    assert.deepEqual([plan.count, plan.plan, plan.choice], [count, "tested", false], `${total} g`);
    assert.equal(scaleBeansByWeight(String(total), 5).count, count, `${total} g`);
  }

  const single = scaleBeansByWeight("567", 5);
  assert.equal(single.count, 1);
  assert.doesNotMatch(single.entry.yield, /batch/);
  assert.doesNotMatch(single.entry.steps[0], /Plan /);
  assert.doesNotMatch(single.entry.notes, /Every amount on this card is for one batch/);
  assert.match(single.entry.notes, /One pot holds up to 567 g \(1¼ lb\) of dry beans, the Half Fill line\./);
  assert.match(single.entry.notes, /Past that, the beans split into equal batches, each with its own water\. Beans expand, so Half Fill is a hard limit and there is no one-pot adjusted plan\./);
  assert.equal(single.cookingWater, 1182);

  const two = scaleBeansByWeight("907", 5);
  assert.equal(two.beansGrams, 454);
  assert.equal(two.entry.yield, "454 g (1 lb) dry beans per batch · 2 batches");
  assert.match(plainStep(two.entry.steps[0]), /^Plan two batches\. Every amount on this card is for one batch of beans, so cook two equal batches one after another, each with its own water, 50 minutes on High, and a full natural release\. Wash the inner pot between batches\./);
  assert.deepEqual(mentionedLines(two.entry.steps[0]), ["454 g (1 lb) dry pinto beans"]);
  assert.match(two.entry.notes, /Every amount on this card is for one batch, so set out two batches’ worth of each ingredient\. Each batch takes about 75–100 minutes from Start, so two batches take about 150–200 minutes in all, plus time to wash and reload the pot\./);
  assert.deepEqual(two.entry.ingredients, scaleBeansByWeight("454", 5).entry.ingredients, "each batch is the recipe as written");
  assert.match(plainStep(scaleBeansByWeight("5000", 5).entry.steps[0]), /^Plan 9 batches\. .* cook 9 equal batches/);

  // Every weight keeps the 375 mL minimum and the tested pot load in each batch.
  for (let grams = 180; grams <= 6000; grams++) {
    const batch = scaleBeansByWeight(String(grams), 5);
    assert.ok(batch.beansGrams <= maxBeanGrams && batch.beansGrams >= 180, `${grams} g`);
    assert.ok(batch.cookingWater >= 375 && !batch.extraBroth, `${grams} g`);
    assert.ok(Math.abs(batch.count * batch.beansGrams - grams) <= batch.count / 2, `${grams} g`);
    assert.equal(batch.cookingWater, Math.round(batch.beansGrams / 454 * 4 * 236.588), `${grams} g`);
    assert.ok(entrySchema.safeParse(batch.entry).success, `${grams} g`);
  }
});

test("versions 3 and 4 keep their input limit, and version 5 opens it up", () => {
  for (const version of [3, 4]) {
    assert.equal(scaleBeansByWeight("568", version), undefined);
    assert.ok(scaleBeansByWeight("567", version));
  }
  assert.equal(beanWaterPlans[5].minBeanGrams, 180);
  assert.equal(beanWaterPlans[5].minStorageBowlMl, 1800);
  for (const invalid of ["", "-1", "0", "179", "180.5", "Infinity", "abc", "1e300", "9007199254740993"]) {
    assert.equal(scaleBeansByWeight(invalid, 5), undefined, invalid);
  }
  assert.equal(scaleBeansByWeight("180", 5).cookingWater, 375);
  assert.equal(scaleMexicanPintoBeans(1799, "storage", 5), undefined);
  assert.equal(scaleMexicanPintoBeans(1800, "storage", 5).cookingWater, 375);
  assert.equal(scaleMexicanPintoBeans(399, "pot-in-pot", 5), undefined);
  // Earlier versions keep their own wording.
  assert.match(beanVersion(4).entry.steps[1], /^Add all ingredients to the stainless steel inner pot\./);
  assert.match(beanVersion(4).entry.ingredients[1], /^946 g \(about 4 US cups\) water for the beans$/);
});

test("the diary opens version 5 with a bean weight that has no upper limit, and keeps version 4", () => {
  const html = beanMarkup(5);
  assert.match(html, /<input id="bean-weight" type="number" inputMode="numeric" min="180" step="1"[^>]*value="454"/);
  assert.doesNotMatch(html, /id="bean-weight"[^>]*max=/);
  assert.match(html, /aria-pressed="false">2 lb<\/button>/);
  assert.match(html, /One pot holds up to 567 g \(1¼ lb\) of dry beans\. More is split into equal batches\./);
  assert.match(html, /aria-controls="mention-\d+-\d+">the dry pinto beans<\/span>/);
  assert.match(html, /aria-controls="mention-\d+-\d+">the water, olive oil, bouillon, salt, cumin, oregano, chili powder, optional MSG, and bay leaf<\/span>/);
  assert.doesNotMatch(html, /\{\{|\}\}|ingredient-group|Batch plan/);

  const earlier = beanMarkup(4);
  assert.match(earlier, /id="bean-weight" type="number" inputMode="numeric" min="180" max="567" step="1"/);
  assert.doesNotMatch(earlier, /2 lb|One pot holds up to|class="mention"/);
  assert.match(earlier, /Enter a whole number from 180 to 567 g\.|<strong>946 g water<\/strong>/);
});

test("the bean controls show the batch plan past the limit and the minimum message for version 5", () => {
  const props = {
    method: "inner-pot", onMethod: () => {}, scaleForStorage: false, onScaleForStorage: () => {}, capacity: "2300", onCapacity: () => {},
    weightVersion: 5, onWeight: () => {}, onReset: () => {},
  };
  const render = (overrides) => renderToStaticMarkup(createElement(BeanBowlControls, { ...props, ...overrides }));

  const one = render({ weight: "454", waterGrams: 946, batches: { count: 1, grams: 454 } });
  assert.match(one, /<strong>946 g water<\/strong> at 4 US cups per pound\. Cook 50 minutes on High at any batch size\./);
  assert.doesNotMatch(one, /Batch plan|per batch/);

  const two = render({ weight: "907", waterGrams: 946, batches: { count: 2, grams: 454 } });
  assert.match(two, /<strong>946 g water per batch<\/strong> at 4 US cups per pound\./);
  assert.match(two, /<div class="batch-plan"><h4 id="bean-batch-plan-title">Batch plan<\/h4>/);
  assert.match(two, /Past 567 g \(1¼ lb\) of dry beans, the beans, water, and seasonings pass the Half Fill line of the 6-quart pot, and beans can’t go past it because they expand as they cook\. This weight makes 2 batches of 454 g\. Each batch follows the recipe as written, and the amounts below are per batch\./);
  assert.match(two, /aria-pressed="true">2 lb<\/button>/);
  assert.doesNotMatch(two, /aria-pressed="(?:true|false)">(?:One batch|2 batches as written)/, "beans have no batch choice");

  const invalid = render({ weight: "100", waterGrams: undefined });
  assert.match(invalid, /Enter a whole number of 180 g or more\./);
  assert.match(invalid, /aria-invalid="true"/);

  // Version 4's controls keep their cap and wording.
  const four = render({ weightVersion: 4, weight: "600", waterGrams: undefined });
  assert.match(four, /max="567"/);
  assert.match(four, /Enter a whole number from 180 to 567 g\./);
  assert.doesNotMatch(four, /Batch plan|2 lb|One pot holds up to/);
});

// Version 6 (December 24, 2026): the same card, worked out for the pot it is cooked in.
const bothPots = ["pro-6", "pro-8"];
const beanControls = (overrides) => renderToStaticMarkup(createElement(BeanBowlControls, {
  method: "inner-pot", onMethod: () => {}, scaleForStorage: false, onScaleForStorage: () => {}, capacity: "2300", onCapacity: () => {},
  weightVersion: 6, onWeight: () => {}, onReset: () => {}, ...overrides,
}));
/** The controls as the diary shows them for a bean weight in a pot. */
const weightControls = (weight, weightVersion, vessel) => {
  const batch = scaleBeansByWeight(weight, weightVersion, vessel);
  return beanControls({
    weightVersion, vessel, weight, waterGrams: batch?.cookingWater,
    batches: batch && { count: batch.count, grams: batch.beansGrams },
  });
};

test("version 6 is the latest card and changes only version 5's note", () => {
  const six = beanRecipe.versions.at(-1);
  assert.equal(six.number, 6);
  assert.equal(six.publishedOn, "2026-12-24");
  assert.deepEqual(six.entry, mexicanPintoBeansPotAware);
  assert.deepEqual({ ...six.entry, change: beanVersion(5).entry.change }, beanVersion(5).entry);
  assert.equal(six.entry.change, "December 24, 2026: Added the pot choice. The card works out the water, the smallest and largest batch, and the time estimates for the 6-quart or the 8-quart Instant Pot Pro. The 8-quart needs at least 500 mL of water, so beans cooked directly in it start at 240 g, and one batch holds up to 757 g (1.67 lb). A pot-in-pot bowl takes the same beans in either pot. The 8-quart figures are calculated and stay estimates until a cook in it is recorded. In the 6-quart the card is unchanged.");
  assert.deepEqual(mexicanPintoBeansCookedIn, ["pro-6"]);
  assert.ok(cardPot(mexicanPintoBeansId, 6));
  assert.equal(cardPot(mexicanPintoBeansId, 5), undefined);
});

test("in the 6-quart version 6 reads exactly as version 5 at every weight and bowl", () => {
  const withoutNote = (batch) => batch && { ...batch, entry: { ...batch.entry, change: "" } };
  for (let grams = 170; grams <= 6000; grams += grams < 1200 ? 1 : 37) {
    const five = withoutNote(scaleBeansByWeight(String(grams), 5));
    assert.deepEqual(withoutNote(scaleBeansByWeight(String(grams), 6)), five, `${grams} g`);
    assert.deepEqual(withoutNote(scaleBeansByWeight(String(grams), 6, "pro-6")), five, `${grams} g`);
  }
  for (const method of ["storage", "pot-in-pot"]) {
    for (let capacity = beanBowlMinMl - 1; capacity <= beanBowlMaxMl + 1; capacity++) {
      const five = withoutNote(scaleMexicanPintoBeans(capacity, method, 5));
      assert.deepEqual(withoutNote(scaleMexicanPintoBeans(capacity, method, 6)), five, `${capacity} mL, ${method}`);
      assert.deepEqual(withoutNote(scaleMexicanPintoBeans(capacity, method, 6, "pro-6")), five, `${capacity} mL, ${method}`);
    }
  }

  // The limits and the controls are the same too.
  assert.deepEqual(beanPotLimit("pro-6"), beanBatchLimit);
  assert.deepEqual(beanPotPlan(6, "pro-6"), beanWaterPlans[5]);
  assert.equal(beanStorageBowlMl(6, "pro-6"), 2300);
  assert.equal(beanWeightHelp(6, "pro-6"), "The 6-quart Pro needs at least 375 mL of water. That takes 180 g of beans at this ratio. For smaller batches, use pot-in-pot with separate water under the trivet. One pot holds up to 567 g (1¼ lb) of dry beans. More is split into equal batches.");
  assert.equal(beanWeightError(6, "pro-6"), "Enter a whole number of 180 g or more.");
  assert.equal(beanBowlHelp("pro-6"), "Measure how much water the empty bowl holds to the brim.");
  for (const weight of ["", "179", "180", "227", "454", "567", "568", "907", "2268"]) {
    assert.equal(weightControls(weight, 6, "pro-6"), weightControls(weight, 5), `${weight} g`);
  }

  // So is the card in the diary, apart from the version and its note.
  const body = (html) => html.slice(html.indexOf('class="card-body"'), html.indexOf('class="version-note"'));
  assert.ok(body(beanMarkup(6)).includes("946 g (about 4 US cups) water"));
  assert.equal(body(beanMarkup(6)), body(beanMarkup(5)));
  assert.equal(beanMarkup(6, ["pro-6"]), beanMarkup(6));
});

test("each pot's bean limit comes from the same load model with its own Half Fill line", () => {
  assert.equal(beanPotLimit("pro-6").maxGrams, 567);
  assert.equal(beanPotLimit("pro-8").maxGrams, 757);
  for (const vesselId of bothPots) {
    const { maxGrams, adjusted } = beanPotLimit(vesselId);
    assert.ok(beanLoadMl(maxGrams, vesselId) <= vessels[vesselId].halfFillMl, vesselId);
    assert.ok(beanLoadMl(maxGrams + 1, vesselId) > vessels[vesselId].halfFillMl, vesselId);
    assert.equal(adjusted, undefined, "beans have no adjusted plan in any pot");
  }
  // 5 mL per gram of beans, plus the water a small batch needs beyond the recipe's.
  assert.equal(beanLoadMl(454, "pro-8"), 2270);
  assert.equal(beanLoadMl(100, "pro-8") - beanLoadMl(100, "pro-6"), 125);
  assert.equal(beanPotLimit("pro-8").reason, "Past 757 g (1.67 lb) of dry beans, the beans, water, and seasonings pass the Half Fill line of the 8-quart pot, and beans can’t go past it because they expand as they cook.");

  for (const [total, count, each] of [[240, 1, 240], [757, 1, 757], [758, 2, 379], [907, 2, 454], [1514, 2, 757], [1515, 3, 505], [2268, 3, 756], [5000, 7, 714]]) {
    const batch = scaleBeansByWeight(String(total), 6, "pro-8");
    assert.deepEqual([batch.count, batch.beansGrams], [count, each], `${total} g`);
  }
  const full = scaleBeansByWeight("757", 6, "pro-8").entry;
  assert.equal(full.yield, "757 g dry beans");
  assert.equal(full.ingredients[1], "1,578 g (about 6⅝ US cups) water");
  assert.match(full.notes, /One pot holds up to 757 g \(1\.67 lb\) of dry beans, the Half Fill line\./);
  const split = scaleBeansByWeight("758", 6, "pro-8").entry;
  assert.equal(split.yield, "379 g dry beans per batch · 2 batches");
  assert.match(plainStep(split.steps[0]), /^Plan two batches\. .* each with its own water, 50 minutes on High, and a full natural release\./);
});

test("the 8-quart needs 500 mL of water, which sets its smallest batch and changes nothing above it", () => {
  assert.deepEqual(beanPotPlan(6, "pro-8"), { ...beanWaterPlans[6], minBeanGrams: 240, minStorageBowlMl: 2400 });
  assert.equal(Math.round(239 / 454 * 4 * 236.588), 498);
  assert.equal(scaleBeansByWeight("239", 6, "pro-8"), undefined);
  assert.equal(scaleBeansByWeight("240", 6, "pro-8").cookingWater, 500);
  assert.equal(scaleMexicanPintoBeans(2399, "storage", 6, "pro-8"), undefined);
  assert.equal(scaleMexicanPintoBeans(2400, "storage", 6, "pro-8").cookingWater, 500);
  for (let grams = 240; grams <= 6000; grams += 1) {
    const batch = scaleBeansByWeight(String(grams), 6, "pro-8");
    assert.ok(batch.beansGrams <= 757 && batch.beansGrams >= 240, `${grams} g`);
    assert.ok(batch.cookingWater >= 500 && !batch.extraBroth, `${grams} g`);
    assert.equal(batch.cookingWater, Math.round(batch.beansGrams / 454 * 4 * 236.588), `${grams} g`);
    // The recipe doesn't change with the pot: the same batch takes the same ingredients in both.
    if (batch.beansGrams <= maxBeanGrams) {
      assert.deepEqual(batch.entry.ingredients, scaleBeansByWeight(String(batch.beansGrams), 6, "pro-6").entry.ingredients, `${grams} g`);
    }
  }

  // Half a pound is too little water here, so the notes give the smallest batch instead.
  const notes = (vesselId) => scaleBeansByWeight("454", 6, vesselId).entry.notes;
  assert.match(notes("pro-6"), /Use the same pressure time for a half batch\. Smaller batches may come to pressure and release sooner\./);
  assert.match(notes("pro-8"), /Use the same pressure time for a smaller batch, down to 240 g of dry beans\. Below that the water falls short of the 500 mL the 8-quart Pro needs\. Smaller batches may come to pressure and release sooner\./);

  // The settings and directions are the 6-quart's.
  for (const key of ["program", "mode", "pressure", "minutes", "release", "keepWarm", "finish", "description"]) {
    assert.equal(scaleBeansByWeight("700", 6, "pro-8").entry[key], beanVersion(5).entry[key], key);
  }
});

test("a weight or bowl below the 8-quart's smallest batch gets the message the 6-quart gives below its own", () => {
  // 200 g is a direct batch in the 6-quart and too little water for the 8-quart.
  assert.equal(scaleBeansByWeight("200", 6, "pro-6").cookingWater, 417);
  assert.equal(scaleBeansByWeight("200", 6, "pro-8"), undefined);
  const short = weightControls("200", 6, "pro-8");
  assert.match(short, /min="240" step="1"[^>]*aria-invalid="true" value="200"/);
  assert.match(short, /role="status">Enter a whole number of 240 g or more\.<\/p>/);
  assert.ok(short.includes("The 8-quart Pro needs at least 500 mL of water. That takes 240 g of beans at this ratio. For smaller batches, use pot-in-pot with separate water under the trivet. One pot holds up to 757 g (1.67 lb) of dry beans. More is split into equal batches."));
  // The presets leave out ½ lb, which is below this pot's smallest batch.
  assert.match(weightControls("454", 6, "pro-6"), />Minimum<\/button><button[^>]*>½ lb</);
  assert.match(short, />Minimum<\/button><button[^>]*>¾ lb</);

  // The storage bowl opens at one that works, and a smaller one gets the message.
  assert.equal(beanStorageBowlMl(6, "pro-8"), 2400);
  assert.equal(scaleMexicanPintoBeans(beanStorageBowlMl(6, "pro-8"), "storage", 6, "pro-8").beansGrams, 240);
  const bowl = beanControls({ vessel: "pro-8", scaleForStorage: true, capacity: "2300", batch: scaleMexicanPintoBeans(2300, "storage", 6, "pro-8") });
  assert.match(bowl, /Enter a whole-number capacity from 2,400 to 2,500 mL\. For a smaller batch, choose pot-in-pot/);
  for (const words of [beanWeightHelp(6, "pro-8"), beanWeightError(6, "pro-8"), beanBatchPlanHelp({ count: 2, grams: 454 }, "pro-8"), beanBowlHelp("pro-8"), short, bowl]) {
    assertPotWording(words, "pro-8", "the 8-quart's bean controls");
  }
});

test("a pot-in-pot bowl takes the same beans in both pots, over each pot's own water", () => {
  for (const capacity of [beanBowlMinMl, 799, beanBowlDefaultMl, 2000, beanBowlMaxMl]) {
    const [six, eight] = bothPots.map((vesselId) => scaleMexicanPintoBeans(capacity, "pot-in-pot", 6, vesselId));
    assert.equal(eight.beansGrams, six.beansGrams);
    assert.equal(eight.halfFillMl, six.halfFillMl);
    const [bowl, pot] = ingredientGroups(eight.entry.ingredients);
    assert.deepEqual(bowl, ingredientGroups(six.entry.ingredients)[0]);
    assert.deepEqual(pot.lines, ["500 g (about 2⅛ US cups) water, beneath the trivet"]);
    assert.deepEqual(mentionedLines(eight.entry.steps[2]), pot.lines);
    assert.equal(eight.entry.equipment, "8-quart Instant Pot Pro, its stainless steel inner pot, trivet with handles, and a compatible stainless steel pressure-cooking insert");
  }
  // The bowls stop where they did, and the card says that isn't the pot's limit.
  assert.equal(scaleMexicanPintoBeans(beanBowlMaxMl + 1, "pot-in-pot", 6, "pro-8"), undefined);
  assert.equal(beanBowlHelp("pro-8"), "Measure how much water the empty bowl holds to the brim. Bowls stop at 2,500 mL because that is the largest this card was written for, not because of what the 8-quart Pro holds.");
});

test("the 8-quart's time estimates widen at the top and the check-in stays at 75 minutes", () => {
  const card = (grams, vesselId) => scaleBeansByWeight(String(grams), 6, vesselId).entry;
  const timeline = (pressurize, release, total) =>
    `From Start, plan on roughly ${pressurize} minutes to pressurize, 50 minutes at High pressure, and ${release} minutes for full natural release (about ${total} minutes total). Set a phone check-in for 75 minutes after pressing Start. `;
  const releaseStep = (range) => `Leave the switch at Seal for a full natural release. Allow roughly ${range} minutes after cooking. Open only once the float valve drops.`;
  for (const grams of [180, 454, 567, 568]) {
    assert.ok(card(grams, "pro-6").notes.startsWith(timeline("10–20", "15–30", "75–100")), `${grams} g`);
    assert.ok(card(grams, "pro-6").steps.includes(releaseStep("15–30")), `${grams} g`);
  }
  for (const grams of [240, 454, 567, 758]) {
    assert.ok(card(grams, "pro-8").notes.startsWith(timeline("10–25", "15–35", "75–110")), `${grams} g`);
    assert.ok(card(grams, "pro-8").steps.includes(releaseStep("15–35")), `${grams} g`);
  }
  // A batch bigger than the 6-quart has ever held has no times of its own, so the top widens again.
  for (const grams of [568, 757, 1500]) {
    assert.ok(card(grams, "pro-8").notes.startsWith(timeline("10–30", "15–40", "75–120")), `${grams} g`);
    assert.ok(card(grams, "pro-8").steps.includes(releaseStep("15–40")), `${grams} g`);
  }
  // Several batches add up from the same ranges.
  assert.match(card(758, "pro-6").notes, /Each batch takes about 75–100 minutes from Start, so two batches take about 150–200 minutes in all/);
  assert.match(card(758, "pro-8").notes, /Each batch takes about 75–110 minutes from Start, so two batches take about 150–220 minutes in all/);
  assert.match(card(1500, "pro-8").notes, /Each batch takes about 75–120 minutes from Start, so two batches take about 150–240 minutes in all/);
});

test("version 6 passes the stage and pot checks in both pots at every practical size and method", () => {
  const potCard = cardPot(mexicanPintoBeansId, 6);
  for (const vesselId of bothPots) {
    const { minBeanGrams, minStorageBowlMl } = beanPotPlan(6, vesselId);
    const { maxGrams } = beanPotLimit(vesselId);
    const check = (entry, label, options) => {
      assertStagedCard(entry, `beans v6 ${label}, ${vesselId}`, options);
      assertPotCard(entry, vesselId, potCard, `beans v6 ${label}, ${vesselId}`);
    };
    for (const grams of [minBeanGrams, 340, 454, 567, maxGrams, maxGrams + 1, 907, 1361, 2268, 5000]) {
      check(scaleBeansByWeight(String(grams), 6, vesselId).entry, `direct ${grams} g`, { grouped: false });
    }
    for (const capacity of [minStorageBowlMl, beanStorageBowlMl(6, vesselId), beanBowlMaxMl]) {
      check(scaleMexicanPintoBeans(capacity, "storage", 6, vesselId).entry, `storage ${capacity} mL`, { grouped: false });
    }
    for (const capacity of [beanBowlMinMl, beanBowlDefaultMl, 1500, beanBowlMaxMl]) {
      check(scaleMexicanPintoBeans(capacity, "pot-in-pot", 6, vesselId).entry, `pot-in-pot ${capacity} mL`);
    }
    // The shared checks get the smallest batch, the default, the largest, one gram past it, and the bowls.
    const labels = mexicanPintoBeansPotSamples(vesselId).map(({ label }) => label);
    for (const grams of [minBeanGrams, 454, maxGrams, maxGrams + 1]) assert.ok(labels.includes(`${grams} g of dry beans`), `${grams} g, ${vesselId}`);
    for (const bowl of [`${minStorageBowlMl} mL storage`, `${beanStorageBowlMl(6, vesselId)} mL storage`, "2500 mL storage", "400 mL pot-in-pot", "800 mL pot-in-pot", "2500 mL pot-in-pot"]) {
      assert.ok(labels.includes(`a ${bowl} bowl`), `${bowl}, ${vesselId}`);
    }
  }

  // The thin liquid is the water in the pot. A small bowl's own water has no minimum.
  const thin = ({ entry }) => ingredientLines(entry.ingredients).filter((line) => potCard.thinLiquid.test(line));
  assert.deepEqual(thin(scaleBeansByWeight("454", 6, "pro-8")), ["946 g (about 4 US cups) water"]);
  assert.deepEqual(thin(scaleBeansByWeight("180", 6, "pro-6")), ["375 g (about 1⅝ US cups) water"]);
  assert.deepEqual(thin(scaleMexicanPintoBeans(800, "pot-in-pot", 6, "pro-8")), ["500 g (about 2⅛ US cups) water, beneath the trivet"]);
  // A batch short of the pot's water still fails the check.
  const eightQuart = scaleBeansByWeight("454", 6, "pro-8").entry;
  const withWater = (line) => ({ ...eightQuart, ingredients: eightQuart.ingredients.with(1, line) });
  assert.throws(() => assertPotCard(withWater("417 g (about 1¾ US cups) water"), "pro-8", potCard), /below the 500 mL minimum/);
  assert.throws(() => assertPotCard(withWater("208 g (about ⅞ US cup) water"), "pro-8", potCard), /no ingredient line matches thinLiquid/);
});

test("the beans suggest the pot that takes the fewest batches", () => {
  const suggest = (grams, owned = bothPots) => suggestCardPot(mexicanPintoBeansId, 6, owned, grams);
  const cooked = (batches) => `Both pots take ${batches} as written, and this card is written for the 6-quart Pro.`;
  for (const grams of [240, 454, 567]) assert.deepEqual(suggest(grams), { id: "pro-6", reason: cooked("one batch") }, `${grams} g`);
  for (const grams of [568, 700, 757]) {
    assert.deepEqual(suggest(grams), { id: "pro-8", reason: "The 8-quart Pro takes this in one batch as written. The 6-quart Pro would take two batches." }, `${grams} g`);
  }
  for (const grams of [758, 907, 1134]) assert.deepEqual(suggest(grams), { id: "pro-6", reason: cooked("two batches") }, `${grams} g`);
  assert.deepEqual(suggest(1135), { id: "pro-8", reason: "The 8-quart Pro takes this in two batches as written. The 6-quart Pro would take three batches." });
  // A bowl sets its own amount, so there is no weight to split.
  assert.deepEqual(suggest(undefined), { id: "pro-6", reason: cooked("one batch") });
  assert.equal(suggest(700, ["pro-6"]).id, "pro-6");
  assert.equal(suggest(454, ["pro-8"]).id, "pro-8");
  assert.deepEqual(potFit(mexicanPintoBeansId, 6, "pro-6", 700), { count: 2, adjusted: false, cooked: true });
  assert.deepEqual(potFit(mexicanPintoBeansId, 6, "pro-8", 700), { count: 1, adjusted: false, cooked: false });
});

test("beans too few for the 8-quart go to the 6-quart, which still cooks them directly", () => {
  const suggest = (grams) => suggestCardPot(mexicanPintoBeansId, 6, bothPots, grams);
  const { smallest } = cardPot(mexicanPintoBeansId, 6);
  assert.deepEqual([smallest("pro-6"), smallest("pro-8")], [180, 240]);
  // From the 6-quart's smallest batch up to just under the 8-quart's, only the 6-quart makes the batch.
  for (const grams of [180, 200, 239]) {
    assert.deepEqual(suggest(grams), { id: "pro-6", reason: "This is below the smallest batch the card makes in the 8-quart Pro." }, `${grams} g`);
    assert.deepEqual(potFit(mexicanPintoBeansId, 6, "pro-8", grams), { count: 1, adjusted: false, cooked: false, short: true }, `${grams} g`);
    assert.ok(scaleBeansByWeight(String(grams), 6, "pro-6"), `${grams} g in the 6-quart`);
    assert.equal(scaleBeansByWeight(String(grams), 6, "pro-8"), undefined, `${grams} g in the 8-quart`);
  }
  // Below both, neither pot makes it, and the card points to the pot that needs the least.
  assert.deepEqual(suggest(150), {
    id: "pro-6",
    reason: "This is below the smallest batch the card makes in either pot, so the card suggests the 6-quart Pro, which needs the least.",
  });
  assert.equal(scaleBeansByWeight("150", 6, "pro-6"), undefined);
});

test("the diary shows the pot row with both pots and works the beans out for the 8-quart alone", () => {
  // One 6-quart pot: no pot row.
  assert.doesNotMatch(beanMarkup(6), /id="pot-title"/);

  // Both pots at the 1 lb default: the 6-quart is suggested, because the card has been cooked in it.
  const two = beanMarkup(6, bothPots);
  assert.match(two, /<h3 id="pot-title">Pot<\/h3>/);
  assert.match(two, /aria-pressed="true">6-quart Pro<span class="pot-suggested"> · suggested<\/span><\/button>/);
  assert.match(two, /aria-pressed="false">8-quart Pro<\/button>/);
  assert.ok(two.includes("Both pots take one batch as written, and this card is written for the 6-quart Pro."));
  assert.doesNotMatch(two, /Not yet cooked in/);
  assert.ok(two.indexOf('id="bean-bowl-title"') < two.indexOf('id="pot-title"'), "the pot comes after the bean controls");
  assert.doesNotMatch(beanMarkup(5, bothPots), /id="pot-title"/);

  // Only the 8-quart: its minimum, its limit, its times, and the note about estimates.
  const eight = beanMarkup(6, ["pro-8"]);
  assert.match(eight, /<input id="bean-weight" type="number" inputMode="numeric" min="240" step="1"[^>]*value="454"/);
  assert.ok(eight.includes(beanWeightHelp(6, "pro-8")));
  assert.ok(eight.includes("<strong>Equipment</strong> 8-quart Instant Pot Pro with its stainless steel inner pot"));
  assert.ok(eight.includes("946 g (about 4 US cups) water"));
  assert.ok(eight.includes("full natural release (about 75–110 minutes total). Set a phone check-in for 75 minutes after pressing Start."));
  assert.ok(eight.includes("This card is worked out for the 8-quart Pro, the pot you have."));
  assert.ok(eight.includes("Not yet cooked in the 8-quart Pro. The amounts are worked out from the 6-quart Pro card with the 8-quart’s 500 mL minimum and its fill lines"));
  // 50 minutes is a long cook, so there is no trial note.
  assert.doesNotMatch(eight, /This is a short cook|pot-suggested/);
});
