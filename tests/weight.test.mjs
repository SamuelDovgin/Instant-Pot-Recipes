import assert from "node:assert/strict";
import { test } from "node:test";
import { weightInGrams, weightInputValue } from "../lib/weight.ts";

test("converts decimal pounds at full precision before rounding the displayed number", () => {
  const grams = weightInGrams("2.54", "lb");
  assert.ok(Math.abs(grams - 1152.1246198) < 1e-9);
  assert.equal(weightInputValue(grams, "g"), "1152.12");
  assert.equal(weightInputValue(grams, "lb"), "2.54");
});

test("keeps the original gram input and shows a practical pound equivalent", () => {
  assert.equal(weightInGrams("1134", "g"), 1134);
  assert.equal(weightInputValue(1134, "lb"), "2.5");
  assert.equal(weightInputValue(Math.round(5.3 * 453.59237), "lb"), "5.3");
  assert.equal(weightInputValue(1000, "lb"), "2.2046");
  assert.ok(Number(weightInputValue(0.001, "lb")) > 0);
});

test("rejects missing, nonpositive, and nonfinite weights in either unit", () => {
  for (const unit of ["g", "lb"]) {
    for (const input of ["", "0", "-1", "bad", "Infinity", "1e309"]) {
      assert.equal(weightInGrams(input, unit), undefined);
    }
  }
});
