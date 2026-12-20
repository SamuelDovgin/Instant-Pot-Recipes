import assert from "node:assert/strict";
import { test } from "node:test";
import { batchPlanHelp, planBatches } from "../lib/batch-plan.ts";

const limit = {
  maxGrams: 1000,
  reason: "Past 1,000 g the pot passes PC MAX.",
  adjusted: { maxGrams: 1200, summary: "Trimming the stock fits about 1,200 g in one pot." },
};

test("the batch plan help gives the split in grams first, or the adjusted summary", () => {
  assert.equal(batchPlanHelp(limit, planBatches(900, limit)), "Past 1,000 g the pot passes PC MAX.");
  assert.equal(batchPlanHelp(limit, planBatches(1100, limit, "adjusted")), "Trimming the stock fits about 1,200 g in one pot.");
  assert.equal(batchPlanHelp(limit, planBatches(1100, limit, "tested")),
    "Past 1,000 g the pot passes PC MAX. This weight makes 2 batches of about 550 g (1.21 lb). Each batch follows the recipe as written, and the amounts below are per batch.");
  // A food that can't be adjusted only splits.
  const asWritten = { maxGrams: limit.maxGrams, reason: limit.reason };
  assert.equal(batchPlanHelp(asWritten, planBatches(2449, asWritten)),
    "Past 1,000 g the pot passes PC MAX. This weight makes 3 batches of about 816 g (1.8 lb). Each batch follows the recipe as written, and the amounts below are per batch.");
});
