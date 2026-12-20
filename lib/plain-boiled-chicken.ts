// Plain boiled chicken Version 5 (December 20, 2026) moves the chicken and water out of the
// directions into tappable mentions. It cooks what Version 4 cooks. Nothing but the chicken
// changes, so the card scales with a note, which now gives the one-batch limit and the plan past it.

import { splitBatches } from "./batch-plan";
import { cupMeasure, gramText, poundNumber } from "./kitchen-measures";
import { mention } from "./recipe-text";
import type { Entry } from "./recipes";
import { gramsPerPound } from "./weight";

const cupGrams = 236.588;
const waterGrams = 375;

/**
 * One batch is the 5 lb (2,268 g) this card is cooked at. With the water that loads about 2.6 L,
 * roughly 70% of the 6-quart pot's PC MAX line (about 3.8 L, at about 1 mL per gram of chicken),
 * which leaves the space between pieces the recipe needs. The loaded pot is the deciding check.
 */
export const plainChickenBatchLimitGrams = 2268;
const pcMaxMl = 3800;

/** The fewest equal batches of at most 5 lb. */
export const plainChickenBatches = (grams: number) => splitBatches(grams, plainChickenBatchLimitGrams);

const chicken = `${gramText(plainChickenBatchLimitGrams)} (5 lb) boneless, skinless chicken breasts, thawed`;
const water = `${gramText(waterGrams)} (about ${cupMeasure(waterGrams / cupGrams)}) cold water`;

const countWords = ["", "one", "two", "three", "four", "five", "six"];
const sixPounds = plainChickenBatches(6 * gramsPerPound);
const loadMl = plainChickenBatchLimitGrams + waterGrams;

/** Version 5, built on the previous version's settings and its unchanged directions and timing. */
export const stagedPlainBoiledChicken = (previous: Entry): Entry => {
  // Version 4's notes read: scaling, measuring the water, then the timeline.
  const [, measureWater, timeline] = previous.notes.split("\n\n");
  return {
    ...previous,
    ingredients: [chicken, water],
    steps: [
      `Pour ${mention("the cold water", [water])} into the inner pot. Add ${mention("the fully thawed breasts", [chicken])} directly to the water, with space between pieces. Keep the chicken and water below the PC MAX line. If the breasts only fit tightly packed or reach the line, split them into equal batches and measure fresh water for each batch.`,
      ...previous.steps.slice(1),
    ],
    notes: [
      `Any amount of chicken: keep the ${gramText(waterGrams)} water, 10 minutes on High, and the same release, as long as the breasts are similar thickness. The water is only there to build pressure, and the cook time follows the thickness of each breast, not the total weight.`,
      `One batch holds up to ${gramText(plainChickenBatchLimitGrams)} (5 lb) of breasts, the size this card is cooked at. At about 1 mL per gram, that load plus the water takes an estimated ${(loadMl / 1000).toFixed(1)} L, roughly ${Math.round(loadMl / pcMaxMl * 100)}% of the 6-quart pot’s PC MAX line (about ${(pcMaxMl / 1000).toFixed(1)} L), which leaves the space between pieces the recipe needs. The loaded pot below PC MAX is the deciding check. Past 5 lb, split the chicken into the fewest equal batches, such as ${countWords[sixPounds.count]} batches of ${gramText(sixPounds.grams)} (${poundNumber(sixPounds.grams / gramsPerPound)} lb) for 6 lb, each with fresh water, the same 10 minutes, and the same release. Keep any chicken that is waiting in the refrigerator, and add each batch’s full cycle (about 50–70 minutes from Start) plus a rinse and reload to the total.`,
      measureWater,
      timeline,
    ].join("\n\n"),
    change: "December 20, 2026: Moved the chicken and water out of the directions into highlighted ingredients: tap one to see its amount. The note now gives the one-batch limit of 5 lb and how to split past it. Same chicken, water, 10 minutes on High, and release.",
  };
};
