import assert from "node:assert/strict";
import { test } from "node:test";
import {
  beanBowlCapacity,
  beanBowlDefaultMl,
  beanBowlMaxMl,
  beanBowlMinMl,
  mexicanPintoBeans,
  scaleMexicanPintoBeans,
} from "../lib/mexican-pinto-beans.ts";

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
