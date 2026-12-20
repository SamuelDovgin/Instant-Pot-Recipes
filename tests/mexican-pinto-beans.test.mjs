import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BeanBowlControls } from "../app/bean-bowl-controls.tsx";
import { RecipeCard } from "../app/diary.tsx";
import { planBatches } from "../lib/batch-plan.ts";
import {
  beanBatchLimit,
  beanBowlCapacity,
  beanBowlDefaultMl,
  beanBowlMaxMl,
  beanBowlMinMl,
  beanOnePot,
  defaultBeanGrams,
  maxBeanGrams,
  mexicanPintoBeans,
  mexicanPintoBeansId,
  mexicanPintoBeansStaged,
  beanWaterPlans,
  scaleBeansByWeight,
  scaleMexicanPintoBeans,
} from "../lib/mexican-pinto-beans.ts";
import { ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, starterRecipes } from "../lib/recipes.ts";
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
const beanMarkup = (number) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: beanRecipe, version: beanVersion(number), canSave: true, onVersion: () => {}, onEdit: () => {},
}));

test("version 5 opens on the staged card and reproduces version 4's beans at its default", () => {
  const latest = beanRecipe.versions.at(-1);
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
