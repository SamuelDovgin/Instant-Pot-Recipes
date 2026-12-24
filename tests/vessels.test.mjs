import assert from "node:assert/strict";
import { test } from "node:test";
import {
  biggerLoadMinutes, cookedInNote, cookedInNotePattern, defaultVesselId, fillRatio, isVesselId, largestBatch, minuteRange,
  ownedVessels, potEquipment, potMinutes, scaleFill, suggestVessel, trialCookNote, untestedPotMinutes, untestedPotNote,
  vesselIds, vessels,
} from "../lib/vessels.ts";

test("the pots carry the manual's sizes and minimum liquid", () => {
  assert.deepEqual(vesselIds, ["pro-6", "pro-8"]);
  assert.equal(defaultVesselId, "pro-6");
  const six = vessels["pro-6"];
  const eight = vessels["pro-8"];
  assert.deepEqual([six.quarts, six.watts, six.minimumLiquidMl], [6, 1200, 375]);
  assert.deepEqual([eight.quarts, eight.watts, eight.minimumLiquidMl], [8, 1400, 500]);
  assert.deepEqual([six.name, six.short, six.pot], ["6-quart Instant Pot Pro", "6-quart Pro", "6-quart pot"]);
  assert.deepEqual([eight.name, eight.short, eight.pot], ["8-quart Instant Pot Pro", "8-quart Pro", "8-quart pot"]);
  // The 6-quart figures are the ones the cards were worked out with. The 8-quart's are theirs by size.
  assert.deepEqual([six.pcMaxMl, six.halfFillMl, six.fillIsEstimate], [3750, 2839, false]);
  assert.deepEqual([eight.pcMaxMl, eight.halfFillMl, eight.fillIsEstimate], [5000, 3785, true]);
  assert.ok(isVesselId("pro-8"));
  assert.ok(!isVesselId("pro-10") && !isVesselId(undefined) && !isVesselId("toString"));
});

test("the pots a cook owns are known ids, smallest first, and never empty", () => {
  assert.deepEqual(ownedVessels(["pro-8", "pro-6"]), ["pro-6", "pro-8"]);
  assert.deepEqual(ownedVessels(["pro-8"]), ["pro-8"]);
  assert.deepEqual(ownedVessels(["pro-8", "pro-8", "stockpot"]), ["pro-8"]);
  for (const nothing of [[], undefined, null, "pro-8", {}]) assert.deepEqual(ownedVessels(nothing), ["pro-6"]);
});

test("fill lines and one-pot limits carry to the 8-quart by size", () => {
  assert.equal(fillRatio("pro-6"), 1);
  assert.equal(fillRatio("pro-8"), 4 / 3);
  assert.ok(Math.abs(fillRatio("pro-8", "halfFill") - 4 / 3) < 0.001);
  assert.equal(scaleFill(3750, "pro-6"), 3750);
  assert.equal(scaleFill(3750, "pro-8"), 5000);
  assert.equal(Math.round(scaleFill(3800, "pro-8")), 5067);

  // A load of 1.5 mL per gram plus 375 mL of liquid, against 3,750 mL: 2,250 g fits and 2,251 g doesn't.
  const load = (grams) => grams * 1.5 + 375;
  assert.equal(largestBatch(load, 3750), 2250);
  assert.ok(load(2250) <= 3750 && load(2251) > 3750);
  // A floor on the liquid: the limit is where the real load crosses the line.
  const floored = (minimum) => (grams) => grams * 1.2 + Math.max(minimum, grams * 0.25);
  assert.equal(largestBatch(floored(375), 3750), 2586);
  assert.equal(largestBatch(floored(500), 5000), 3448);
  assert.equal(largestBatch(() => 9999, 3750), 0);
  assert.equal(largestBatch(() => 1, 3750, 4000), 4000);
});

test("time estimates keep their low end and widen at the top in a pot with no recorded cook", () => {
  assert.deepEqual([untestedPotMinutes, biggerLoadMinutes], [5, 5]);
  assert.deepEqual(potMinutes([10, 20], "pro-6", ["pro-6"]), [10, 20]);
  assert.deepEqual(potMinutes([10, 20], "pro-6", ["pro-6"], true), [10, 20]);
  assert.deepEqual(potMinutes([10, 20], "pro-8", ["pro-6"]), [10, 25]);
  assert.deepEqual(potMinutes([10, 20], "pro-8", ["pro-6"], true), [10, 30]);
  assert.deepEqual(potMinutes([10, 20], "pro-8", ["pro-6", "pro-8"], true), [10, 20]);
  assert.equal(minuteRange([10, 25]), "10–25");
  assert.equal(minuteRange([5, 5]), "5");
});

test("a card names its pot through the shared wording", () => {
  assert.equal(potEquipment("6-quart Instant Pot Pro and food thermometer. Immersion blender optional.", "pro-6"),
    "6-quart Instant Pot Pro and food thermometer. Immersion blender optional.");
  assert.equal(potEquipment("6-quart Instant Pot Pro, 8-quart or larger stockpot for parboiling (optional), and tongs", "pro-8"),
    "8-quart Instant Pot Pro, 8-quart or larger stockpot for parboiling (optional), and tongs");
  assert.throws(() => potEquipment("Blender", "pro-8"), /doesn’t name the 6-quart Instant Pot Pro/);

  assert.equal(untestedPotNote("pro-6", ["pro-6"]), "");
  assert.equal(untestedPotNote("pro-8", ["pro-6", "pro-8"]), "");
  assert.equal(untestedPotNote("pro-8", ["pro-6"]),
    "Not yet cooked in the 8-quart Pro. The amounts are worked out from the 6-quart Pro card with the 8-quart’s 500 mL minimum and its fill lines, and the times to reach pressure and to release are estimates. Check the loaded pot against the fill line before sealing, and record the first cook in a new version.");
  assert.equal(untestedPotNote("pro-8", ["pro-6"], { pressure: false }),
    "Not yet cooked in the 8-quart Pro. The recipe is the same as in the 6-quart Pro, and the times are estimates. Record the first cook in a new version.");
  assert.equal(trialCookNote("pro-6", ["pro-6"]), "");
  assert.equal(trialCookNote("pro-8", ["pro-6"]),
    "This is a short cook, so treat the first one in the 8-quart Pro as a trial: the time to reach pressure is part of the cooking and hasn’t been measured in this pot. Check doneness before serving.");

  const note = cookedInNote("pro-6", "December 19, 2026", "about 2,404 g (5.3 lb) of thighs fit in one pot.");
  assert.equal(note, "Cooked in the 6-quart Pro on December 19, 2026: about 2,404 g (5.3 lb) of thighs fit in one pot.");
  assert.match(note, cookedInNotePattern);
  assert.doesNotMatch("The stock never drops below the 375 mL the 6-quart Pro needs.", cookedInNotePattern);
});

test("the suggestion takes the fewest batches, then as written, then a cooked pot, then the smaller pot", () => {
  const both = ["pro-6", "pro-8"];
  const fits = (six, eight) => (id) => ({ count: 1, adjusted: false, cooked: id === "pro-6", ...(id === "pro-6" ? six : eight) });

  // 1. Fewest batches, even in the pot the card hasn't been cooked in.
  assert.deepEqual(suggestVessel(both, fits({ count: 2 }, { count: 1 })), {
    id: "pro-8", reason: "The 8-quart Pro takes this in one batch as written. The 6-quart Pro would take two batches.",
  });
  assert.equal(suggestVessel(both, fits({ count: 1, adjusted: true }, { count: 2 })).id, "pro-6");
  assert.equal(suggestVessel(both, fits({ count: 1, adjusted: true }, { count: 2 })).reason,
    "The 6-quart Pro takes this in one batch with the adjusted recipe. The 8-quart Pro would take two batches.");
  assert.equal(suggestVessel(both, fits({ count: 3 }, { count: 2 })).reason,
    "The 8-quart Pro takes this in two batches as written. The 6-quart Pro would take three batches.");

  // 2. On the same count, the recipe as written before an adjusted one.
  assert.deepEqual(suggestVessel(both, fits({ count: 1, adjusted: true }, { count: 1 })), {
    id: "pro-8", reason: "Both pots take one batch. The 8-quart Pro holds it as written, and the 6-quart Pro needs the adjusted recipe.",
  });

  // 3. Then the pot the card is written for, or one it has been cooked in.
  assert.deepEqual(suggestVessel(both, fits({}, {})), {
    id: "pro-6", reason: "Both pots take one batch as written, and this card is written for the 6-quart Pro.",
  });
  assert.equal(suggestVessel(both, fits({ cooked: false }, { cooked: true })).id, "pro-8");

  // 4. Then the smaller pot.
  assert.deepEqual(suggestVessel(both, fits({ count: 2 }, { count: 2, cooked: true })), {
    id: "pro-6", reason: "Both pots take two batches as written, so the card suggests the smaller one.",
  });

  // An adjusted recipe nobody has cooked in a pot doesn't change the suggestion, but the reason mentions it.
  assert.deepEqual(suggestVessel(both, fits({ count: 2 }, { count: 2, stretched: 1 })), {
    id: "pro-6", reason: "Both pots take two batches as written, and this card is written for the 6-quart Pro. The 8-quart Pro could take it in one batch with the adjusted recipe, which hasn’t been cooked in that pot.",
  });
  assert.equal(suggestVessel(both, fits({ count: 3 }, { count: 2, stretched: 1 })).reason,
    "The 8-quart Pro takes this in two batches as written. The 6-quart Pro would take three batches. It could take it in one batch with the adjusted recipe, which hasn’t been cooked in that pot.");
  // When it would only match the suggestion, the other pot's count is given as the as-written one.
  assert.equal(suggestVessel(both, fits({ count: 1 }, { count: 2, stretched: 1 })).reason,
    "The 6-quart Pro takes this in one batch as written. The 8-quart Pro would take two batches as written, or one batch with the adjusted recipe, which hasn’t been cooked in that pot.");
  assert.equal(suggestVessel(both, fits({ count: 1, adjusted: true }, { count: 2, stretched: 1 })).reason,
    "The 6-quart Pro takes this in one batch with the adjusted recipe. The 8-quart Pro would take two batches as written, or one batch with the adjusted recipe, which hasn’t been cooked in that pot.");
  assert.equal(suggestVessel(both, fits({ count: 2 }, { count: 3, stretched: 2 })).reason,
    "The 6-quart Pro takes this in two batches as written. The 8-quart Pro would take three batches as written, or two batches with the adjusted recipe, which hasn’t been cooked in that pot.");

  // A card with no limit that follows the pot says so and gives no count.
  const fixed = (six, eight) => fits({ fixed: true, ...six }, { fixed: true, ...eight });
  assert.deepEqual(suggestVessel(both, fixed({}, {})), {
    id: "pro-6", reason: "The pot doesn’t change the batches on this card, and it is written for the 6-quart Pro.",
  });
  assert.deepEqual(suggestVessel(both, fixed({}, { cooked: true })), {
    id: "pro-6", reason: "The pot doesn’t change the batches on this card, so the card suggests the smaller one.",
  });

  // A food that can't be split, past the largest size the card is written for: a pot that still
  // holds it as written, or the pot with the most room when none does.
  assert.deepEqual(suggestVessel(both, fixed({ past: true }, { past: true })), {
    id: "pro-8", reason: "This is past the largest size the card is written for in either pot, so the card suggests the 8-quart Pro, which has the most room.",
  });
  assert.deepEqual(suggestVessel(both, fixed({ past: true }, {})), {
    id: "pro-8", reason: "This is past the largest size the card is written for in the 6-quart Pro.",
  });
  assert.deepEqual(suggestVessel(both, fixed({}, { past: true, cooked: true })), {
    id: "pro-6", reason: "This is past the largest size the card is written for in the 8-quart Pro.",
  });
  assert.equal(suggestVessel(["pro-6"], fixed({ past: true }, {})).reason, "The 6-quart Pro is the pot you have.");

  // An amount below the smallest batch a card makes: a pot that still makes it, or the pot that needs the least.
  assert.deepEqual(suggestVessel(both, fits({}, { short: true })), {
    id: "pro-6", reason: "This is below the smallest batch the card makes in the 8-quart Pro.",
  });
  assert.deepEqual(suggestVessel(both, fits({ short: true, count: 1 }, { count: 2 })), {
    id: "pro-8", reason: "This is below the smallest batch the card makes in the 6-quart Pro.",
  });
  assert.deepEqual(suggestVessel(both, fits({ short: true }, { short: true })), {
    id: "pro-6", reason: "This is below the smallest batch the card makes in either pot, so the card suggests the 6-quart Pro, which needs the least.",
  });

  // One pot is no choice, and the order the pots are listed in doesn't matter.
  assert.equal(suggestVessel(["pro-8"], fits({}, { count: 3 })).id, "pro-8");
  assert.equal(suggestVessel([], fits({}, {})).id, "pro-6");
  assert.deepEqual(suggestVessel(["pro-8", "pro-6"], fits({ count: 2 }, { count: 1 })), suggestVessel(both, fits({ count: 2 }, { count: 1 })));
});
