import assert from "node:assert/strict";
import { test } from "node:test";
import { salmonWeightInGrams, salmonWeightInputValue } from "../lib/salmon-weight.ts";

test("converts decimal pounds at full precision before rounding the displayed number", () => {
  const grams = salmonWeightInGrams("2.54", "lb");
  assert.ok(Math.abs(grams - 1152.1246198) < 1e-9);
  assert.equal(salmonWeightInputValue(grams, "g"), "1152.12");
  assert.equal(salmonWeightInputValue(grams, "lb"), "2.54");
});

test("keeps the original gram input and shows a practical pound equivalent", () => {
  assert.equal(salmonWeightInGrams("1134", "g"), 1134);
  assert.equal(salmonWeightInputValue(1134, "lb"), "2.5");
  assert.ok(Number(salmonWeightInputValue(0.001, "lb")) > 0);
});

test("rejects missing, nonpositive, and nonfinite weights in either unit", () => {
  for (const unit of ["g", "lb"]) {
    for (const input of ["", "0", "-1", "bad", "Infinity", "1e309"]) {
      assert.equal(salmonWeightInGrams(input, unit), undefined);
    }
  }
});
