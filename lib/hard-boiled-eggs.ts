// Hard-boiled eggs Version 3 (December 20, 2026) groups the list as Pot and Ice bath and moves the
// amounts out of the directions into tappable mentions. It cooks what Version 2 cooks. Nothing but
// the number of eggs changes, so the card scales with a note, which now gives the one-batch limit
// and the plan past it.

import { splitBatches } from "./batch-plan";
import { cupMeasure, gramText } from "./kitchen-measures";
import { ingredientHeading, mention } from "./recipe-text";
import type { Entry } from "./recipes";
import { defaultVesselId, minuteRange, potEquipment, potMinutes, vessels, type MinuteRange, type VesselId } from "./vessels";

const cupGrams = 236.588;
const iceCupGrams = 150;
/** The recipe's water, which only makes steam under the trivet. */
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
const potWater = (grams: number) => `${gramText(grams)} (about ${cupMeasure(grams / cupGrams)}) cold tap water`;
const ice = `${gramText(iceGrams)} (about ${cupMeasure(iceGrams / iceCupGrams)}) ice`;
const iceBathWater = `${gramText(iceBathWaterGrams)} (about ${cupMeasure(iceBathWaterGrams / cupGrams)}) water, or enough to submerge the eggs`;

// The parts of the card that Versions 3 to 5 share. The ones that state the water or the minutes
// take them as arguments: Versions 3 and 4 give the 6-quart figures, and Version 5 its pot's.
const stagedIngredients = (waterGrams: number) => [
  ingredientHeading("Pot"), eggs, potWater(waterGrams),
  ingredientHeading("Ice bath"), ice, iceBathWater,
];
const loadThePot = (waterGrams: number) => `Pour ${mention("the cold tap water", [potWater(waterGrams)])} into the inner pot without preheating. Insert the trivet and put ${mention("the eggs", [eggs])} straight from the refrigerator onto it with their shells intact.`;
const prepareIceBath = `While the eggs cook, prepare ${mention("the ice bath", [ice, iceBathWater])}.`;
const anyNumberNote = (waterGrams: number) => `Any number of eggs: keep the ${gramText(waterGrams)} water and 4-5-5 (4 minutes on High, 5 minutes natural release, 5 minutes in ice). The time depends on each egg going in cold, not on how many there are.`;
const oneBatchNote = (waterGrams: number, minutes: string, sizeNote = "") => `One batch is 6–12 large eggs (about 340–680 g in their shells), the range this card is written for.${sizeNote} Past ${eggBatchLimit}, split the eggs into the fewest batches of ${eggBatchLimit} or fewer, as even as you can: ${example(18)}, and ${example(30)}. Every batch gets fresh cold tap water in the pot (${gramText(waterGrams)}) and a fresh ice bath (${gramText(iceGrams)} of ice with ${gramText(iceBathWaterGrams)} of water), then the same 4-5-5. Keep the eggs that are waiting in the refrigerator so each one goes in cold, and add about ${minutes} minutes for each batch.`;
const storageNote = "Refrigerate at 40°F (4°C) or below and use within 7 days, peeled or unpeeled.";

/** Version 3, built on the previous version's settings, equipment, and unchanged directions. */
export const stagedHardBoiledEggs = (previous: Entry): Entry => ({
  ...previous,
  ingredients: stagedIngredients(potWaterGrams),
  steps: [
    loadThePot(potWaterGrams),
    previous.steps[1],
    `${prepareIceBath} When cooking ends, use a separate timer and wait 5 minutes with the switch still set to Seal.`,
    ...previous.steps.slice(3),
  ],
  notes: [anyNumberNote(potWaterGrams), oneBatchNote(potWaterGrams, "20–25"), storageNote].join("\n\n"),
  change: `December 20, 2026: Grouped the ingredients as Pot and Ice bath and moved the amounts out of the directions: tap a highlighted ingredient to see its amounts. The note now gives the one-batch limit of ${eggBatchLimit} eggs and how to split past it. Same eggs, water, and 4-5-5.`,
});

// Version 4 (December 20, 2026) adds a phone check-in from pressing Start and the timeline behind
// it. Pressurizing 375 g of cold water with 6–12 cold eggs takes about 5–10 minutes, so the
// 4 minutes on High end 9–14 minutes after Start, and the 9-minute check-in brings the cook back
// before the earliest end. The release stays a timed 5 minutes: a full natural release would keep
// cooking the eggs.

/** Minutes from pressing Start to the phone check-in: the fastest pressurizing plus the 4 minutes on High. */
export const eggCheckInMinutes = 9;

const startAndCheckIn = (toPressure: string) => `Lock the lid and set the steam-release switch to Seal. Choose Pressure Cook, set High for 4 minutes, and turn Keep Warm and Reminder off. Press Start and set a ${eggCheckInMinutes}-minute phone check-in. The pot takes about ${toPressure} minutes to reach pressure before it counts down the 4 minutes.`;
const timedRelease = "When cooking ends, start a separate 5-minute timer with the switch still set to Seal. Don’t wait for a full natural release, which would keep cooking the eggs.";
const timeline = (toPressure: string, inAll: string) => `Timeline from pressing Start (estimates): about ${toPressure} minutes to reach pressure, 4 minutes on High, the 5-minute release on its own timer, about a minute to vent until the float valve drops, and 5 minutes in ice, or about ${inAll} minutes in all. The ${eggCheckInMinutes}-minute phone check-in brings you back before the 4 minutes can end. It isn’t the release timer.`;

/** Version 4, built on Version 3: the same eggs, water, and 4-5-5, with the check-in and the timeline. */
export const hardBoiledEggsWithTimeline = (previous: Entry): Entry => {
  const releaseSentence = "When cooking ends, use a separate timer and wait 5 minutes with the switch still set to Seal.";
  if (!previous.steps[2].endsWith(releaseSentence)) throw new Error("Version 3's ice bath step no longer ends with the timed release.");
  return {
    ...previous,
    steps: [
      previous.steps[0],
      startAndCheckIn("5–10"),
      `${previous.steps[2].slice(0, -releaseSentence.length)}${timedRelease}`,
      ...previous.steps.slice(3),
    ],
    notes: [timeline("5–10", "20–25"), previous.notes].join("\n\n"),
    change: `December 20, 2026: Added a ${eggCheckInMinutes}-minute phone check-in from pressing Start and a timeline: about 5–10 minutes to reach pressure, 4 minutes on High, the timed 5-minute release, and 5 minutes in ice, about 20–25 minutes in all. The eggs, water, and 4-5-5 are unchanged.`,
  };
};

// Version 5 (December 24, 2026) works the same card out for the pot it is cooked in, and in the
// 6-quart it reads as Version 4. The water only makes steam, so it is the recipe's 375 g or the
// pot's minimum, whichever is more. The eggs don't follow the pot: 12 is the size the card was
// written for, not a fill line, so a batch and its ice bath stay the same in every pot. The wait
// for pressure is an estimate, so it widens in a pot the card hasn't been cooked in and the total
// follows. The check-in comes from the card's own range, so it stays at 9 minutes.
//
// The card is written out in full because the diary asks for it by pot alone, and this module can't
// read Version 4 from recipes.ts, which loads this module first. The card's test holds the 6-quart
// card equal to Version 4.

/** The pots whose figures are this card's own: the 6-quart it is written for, plus any pot a version records a cook in. */
export const hardBoiledEggsCookedIn: readonly VesselId[] = ["pro-6"];

/** The card's own estimate of the minutes to reach pressure, with cold water and cold eggs. */
const pressurizeMinutes: MinuteRange = [5, 10];
/** The rest, the same in every pot: 4 minutes on High, the 5-minute release, about 1 to vent, and 5 in ice. */
const afterPressureMinutes = 4 + 5 + 1 + 5;

/** Version 5, the whole card worked out for this pot. In the 6-quart it is the saved entry. */
export function hardBoiledEggsInPot(vesselId: VesselId): Entry {
  const pot = vessels[vesselId];
  const waterGrams = Math.max(potWaterGrams, pot.minimumLiquidMl);
  const extraWaterGrams = waterGrams - potWaterGrams;
  // The range widens for a pot the card hasn't been cooked in, and not again for a bigger load: a
  // batch never passes the 6-quart's 12 eggs, and the extra water is only the pot's minimum.
  const [low, high] = potMinutes(pressurizeMinutes, vesselId, hardBoiledEggsCookedIn);
  const toPressure = minuteRange([low, high]);
  const inAll = minuteRange([low + afterPressureMinutes, high + afterPressureMinutes]);
  return {
    title: "Hard-boiled eggs (4-5-5)",
    category: "Breakfast",
    description: `Fully set whites and golden, slightly creamy yolks. Allow 2 minutes to prep and about ${inAll} minutes total.`,
    yield: "6–12 eggs",
    program: "Pressure Cook",
    mode: "Custom",
    pressure: "High",
    minutes: 4,
    release: "5 min natural, then quick",
    keepWarm: "Off",
    finish: "5 min in an ice bath",
    equipment: potEquipment("6-quart Instant Pot Pro and stainless steel trivet", vesselId),
    ingredients: stagedIngredients(waterGrams),
    steps: [
      loadThePot(waterGrams),
      startAndCheckIn(toPressure),
      `${prepareIceBath} ${timedRelease}`,
      "Vent any remaining pressure. Once the float valve drops, open the lid and move the eggs straight into the ice bath.",
      "Chill in the ice bath for 5 minutes, then peel or refrigerate.",
    ],
    notes: [
      timeline(toPressure, inAll),
      `${anyNumberNote(waterGrams)}${extraWaterGrams
        ? ` The ${pot.short} needs at least ${pot.minimumLiquidMl} mL of water to build pressure, ${gramText(extraWaterGrams)} more than the recipe was written with. The water stays under the trivet and only makes steam, so there is nothing else to adjust.`
        : ""}`,
      oneBatchNote(waterGrams, inAll, vesselId === defaultVesselId ? "" : ` That isn’t the most the ${pot.pot} holds.`),
      storageNote,
    ].join("\n\n"),
    change: `December 24, 2026: Added the pot choice. The card works out the water and the time estimates for the 6-quart or the 8-quart Instant Pot Pro. The 8-quart needs at least ${vessels["pro-8"].minimumLiquidMl} mL of water and about 20–30 minutes in all. One batch stays at 6–${eggBatchLimit} eggs in either pot, because that is the range the card is written for, not what the pot holds. The 8-quart figures are calculated and stay estimates until a cook in it is recorded. In the 6-quart the card is unchanged.`,
    source: "",
    draft: "",
  };
}

/** Version 5 as saved: the 6-quart card. */
export const potAwareHardBoiledEggs: Entry = hardBoiledEggsInPot(defaultVesselId);
