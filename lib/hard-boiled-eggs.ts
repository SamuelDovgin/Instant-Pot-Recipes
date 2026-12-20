// Hard-boiled eggs Version 3 (December 20, 2026) groups the list as Pot and Ice bath and moves the
// amounts out of the directions into tappable mentions. It cooks what Version 2 cooks. Nothing but
// the number of eggs changes, so the card scales with a note, which now gives the one-batch limit
// and the plan past it.

import { splitBatches } from "./batch-plan";
import { cupMeasure, gramText } from "./kitchen-measures";
import { ingredientHeading, mention } from "./recipe-text";
import type { Entry } from "./recipes";

const cupGrams = 236.588;
const iceCupGrams = 150;
const potWaterGrams = 375;
const iceGrams = 300;
const iceBathWaterGrams = 1000;

/** The card is written for 6–12 large eggs on the trivet, so one batch is at most 12. */
export const eggBatchLimit = 12;

/** The fewest batches of at most 12 eggs, as even as the count allows. */
export function eggBatches(eggs: number) {
  const { count } = splitBatches(eggs, eggBatchLimit);
  return { count, eggsPerBatch: Math.ceil(eggs / count) };
}

const countWords = ["", "one", "two", "three", "four", "five", "six"];
const example = (eggs: number) => {
  const { count, eggsPerBatch } = eggBatches(eggs);
  return `${eggs} eggs is ${countWords[count] ?? count} batches of ${eggsPerBatch}`;
};

const eggs = "About 340–680 g (6–12 large refrigerated eggs, weighed in their shells)";
const potWater = `${gramText(potWaterGrams)} (about ${cupMeasure(potWaterGrams / cupGrams)}) cold tap water`;
const ice = `${gramText(iceGrams)} (about ${cupMeasure(iceGrams / iceCupGrams)}) ice`;
const iceBathWater = `${gramText(iceBathWaterGrams)} (about ${cupMeasure(iceBathWaterGrams / cupGrams)}) water, or enough to submerge the eggs`;

/** Version 3, built on the previous version's settings, equipment, and unchanged directions. */
export const stagedHardBoiledEggs = (previous: Entry): Entry => ({
  ...previous,
  ingredients: [
    ingredientHeading("Pot"), eggs, potWater,
    ingredientHeading("Ice bath"), ice, iceBathWater,
  ],
  steps: [
    `Pour ${mention("the cold tap water", [potWater])} into the inner pot without preheating. Insert the trivet and put ${mention("the eggs", [eggs])} straight from the refrigerator onto it with their shells intact.`,
    previous.steps[1],
    `While the eggs cook, prepare ${mention("the ice bath", [ice, iceBathWater])}. When cooking ends, use a separate timer and wait 5 minutes with the switch still set to Seal.`,
    ...previous.steps.slice(3),
  ],
  notes: [
    `Any number of eggs: keep the ${gramText(potWaterGrams)} water and 4-5-5 (4 minutes on High, 5 minutes natural release, 5 minutes in ice). The time depends on each egg going in cold, not on how many there are.`,
    `One batch is 6–12 large eggs (about 340–680 g in their shells), the range this card is written for. Past ${eggBatchLimit}, split the eggs into the fewest batches of ${eggBatchLimit} or fewer, as even as you can: ${example(18)}, and ${example(30)}. Every batch gets fresh cold tap water in the pot (${gramText(potWaterGrams)}) and a fresh ice bath (${gramText(iceGrams)} of ice with ${gramText(iceBathWaterGrams)} of water), then the same 4-5-5. Keep the eggs that are waiting in the refrigerator so each one goes in cold, and add about 20–25 minutes for each batch.`,
    "Refrigerate at 40°F (4°C) or below and use within 7 days, peeled or unpeeled.",
  ].join("\n\n"),
  change: `December 20, 2026: Grouped the ingredients as Pot and Ice bath and moved the amounts out of the directions: tap a highlighted ingredient to see its amounts. The note now gives the one-batch limit of ${eggBatchLimit} eggs and how to split past it. Same eggs, water, and 4-5-5.`,
});
