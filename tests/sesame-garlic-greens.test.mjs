import assert from "node:assert/strict";
import { test } from "node:test";
import { formatGrams, formatScaledGreensRecipe, greensOptions, scaleGreensSeasoning } from "../lib/sesame-garlic-greens.ts";

test("250 g matches the supplied seasoning weights and rounded measures", () => {
  const sharedMeasures = ["1¼ tsp", "1 clove", "1¾ tbsp", "1¾ tsp", "⅛ tsp", "⅛ tsp"];
  const references = {
    microgreens: [[7.67, 7.19, 2.5, 10, 5, 1, 0.4], "1¾ tsp", "3–4 min"],
    sprouts: [[7.67, 7.19, 2.5, 10, 5, 0.75, 0.4], "1¾ tsp", "2–3 min"],
    pea: [[9.2, 7.19, 3, 10, 5, 1, 0.4], "2 tsp", "2–3 min"],
  };
  for (const [greens, [weights, oil, boil]] of Object.entries(references)) {
    const seasoning = scaleGreensSeasoning(greens, 250);
    assert.deepEqual(seasoning.map(({ grams }) => grams), weights);
    assert.deepEqual(seasoning.map(({ measure }) => measure), [oil, ...sharedMeasures]);
    assert.equal(greensOptions[greens].boil, boil);
  }
});

test("scales from unrounded grams and uses practical units for small and large batches", () => {
  const [oil, , garlic] = scaleGreensSeasoning("microgreens", 100);
  assert.equal(formatGrams(oil.grams), "3.07 g");
  assert.equal(oil.measure, "⅝ tsp");
  assert.equal(garlic.measure, "½ clove");
  assert.equal(scaleGreensSeasoning("sprouts", 200)[5].measure, "⅛ tsp");
  assert.equal(scaleGreensSeasoning("sprouts", 100)[6].measure, "Small pinch");
  assert.equal(formatGrams(scaleGreensSeasoning("sprouts", 1)[6].grams), "<0.01 g");
  const doubleBatch = scaleGreensSeasoning("pea", 500);
  assert.equal(doubleBatch[0].grams, 18.4);
  assert.equal(doubleBatch[0].measure, "1¼ tbsp");
  assert.equal(doubleBatch[2].measure, "2 cloves");
});

test("copy includes the selected greens, scaled seasonings and open-pot directions", () => {
  const copied = formatScaledGreensRecipe("sprouts", 500);
  assert.match(copied, /500 g raw traditional mung bean sprouts/);
  assert.match(copied, /1\.5 g \(¼ tsp\) fine salt/);
  assert.match(copied, /0\.8 g \(¼ tsp\) MSG/);
  assert.match(copied, /lid off, select Sauté on High/);
  assert.match(copied, /return to a rolling boil\. Start a separate 3-minute timer/);
  assert.match(copied, /thoroughly cooked and tender/);
});
