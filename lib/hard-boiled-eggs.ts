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

// Version 4 (December 20, 2026) adds a phone check-in from pressing Start and the timeline behind
// it. Pressurizing 375 g of cold water with 6–12 cold eggs takes about 5–10 minutes, so the
// 4 minutes on High end 9–14 minutes after Start, and the 9-minute check-in brings the cook back
// before the earliest end. The release stays a timed 5 minutes: a full natural release would keep
// cooking the eggs.

/** Minutes from pressing Start to the phone check-in: the fastest pressurizing plus the 4 minutes on High. */
export const eggCheckInMinutes = 9;

const startAndCheckIn = `Lock the lid and set the steam-release switch to Seal. Choose Pressure Cook, set High for 4 minutes, and turn Keep Warm and Reminder off. Press Start and set a ${eggCheckInMinutes}-minute phone check-in. The pot takes about 5–10 minutes to reach pressure before it counts down the 4 minutes.`;
const timedRelease = "When cooking ends, start a separate 5-minute timer with the switch still set to Seal. Don’t wait for a full natural release, which would keep cooking the eggs.";
const timeline = `Timeline from pressing Start (estimates): about 5–10 minutes to reach pressure, 4 minutes on High, the 5-minute release on its own timer, about a minute to vent until the float valve drops, and 5 minutes in ice, or about 20–25 minutes in all. The ${eggCheckInMinutes}-minute phone check-in brings you back before the 4 minutes can end. It isn’t the release timer.`;

/** Version 4, built on Version 3: the same eggs, water, and 4-5-5, with the check-in and the timeline. */
export const hardBoiledEggsWithTimeline = (previous: Entry): Entry => {
  const releaseSentence = "When cooking ends, use a separate timer and wait 5 minutes with the switch still set to Seal.";
  if (!previous.steps[2].endsWith(releaseSentence)) throw new Error("Version 3's ice bath step no longer ends with the timed release.");
  return {
    ...previous,
    steps: [
      previous.steps[0],
      startAndCheckIn,
      `${previous.steps[2].slice(0, -releaseSentence.length)}${timedRelease}`,
      ...previous.steps.slice(3),
    ],
    notes: [timeline, previous.notes].join("\n\n"),
    change: `December 20, 2026: Added a ${eggCheckInMinutes}-minute phone check-in from pressing Start and a timeline: about 5–10 minutes to reach pressure, 4 minutes on High, the timed 5-minute release, and 5 minutes in ice, about 20–25 minutes in all. The eggs, water, and 4-5-5 are unchanged.`,
  };
};
