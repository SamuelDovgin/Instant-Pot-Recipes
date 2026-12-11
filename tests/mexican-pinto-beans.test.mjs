import assert from "node:assert/strict";
import { test } from "node:test";
import {
  beanBowlCapacity,
  beanBowlDefaultMl,
  beanBowlMaxMl,
  beanBowlMinMl,
  mexicanPintoBeans,
  mexicanPintoBeansId,
  beanWaterPlans,
  scaleBeansByWeight,
  scaleMexicanPintoBeans,
} from "../lib/mexican-pinto-beans.ts";
import { entrySchema, starterRecipes } from "../lib/recipes.ts";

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
  const latest = versions.at(-1);
  assert.equal(latest.number, 4);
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
