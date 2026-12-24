// Plain boiled chicken Version 5 (December 20, 2026) moves the chicken and water out of the
// directions into tappable mentions. It cooks what Version 4 cooks. Nothing but the chicken
// changes, so the card scales with a note, which now gives the one-batch limit and the plan past it.
//
// Version 6 (December 24, 2026) works the same card out for the pot it is cooked in: the water is
// the pot's own minimum, the time estimates widen in a pot the card hasn't been cooked in, and the
// 5 lb batch stays, because it is the size that has been cooked and not what a pot holds.

import { splitBatches } from "./batch-plan";
import { cupMeasure, gramText, poundNumber } from "./kitchen-measures";
import { plainChickenDraft } from "./plain-chicken-draft";
import { mention } from "./recipe-text";
import type { Entry } from "./recipes";
import { defaultVesselId, minuteRange, potEquipment, potMinutes, scaleFill, vessels, type MinuteRange, type VesselId } from "./vessels";
import { gramsPerPound } from "./weight";

const cupGrams = 236.588;
const waterGrams = 375;

/** The pots whose figures are this card's own: the 6-quart it is written for, plus any pot a version records a cook in. */
export const plainChickenCookedIn: readonly VesselId[] = ["pro-6"];

/**
 * One batch is the 5 lb (2,268 g) this card is cooked at. With the water that loads about 2.6 L,
 * roughly 70% of the 6-quart pot's PC MAX line (about 3.8 L, at about 1 mL per gram of chicken),
 * which leaves the space between pieces the recipe needs. The loaded pot is the deciding check.
 * It isn't a fill limit, so it doesn't grow with the pot: it stays 5 lb until a bigger batch is
 * recorded.
 */
export const plainChickenBatchLimitGrams = 2268;
const pcMaxMl = 3800;

/** The fewest equal batches of at most 5 lb. */
export const plainChickenBatches = (grams: number) => splitBatches(grams, plainChickenBatchLimitGrams);

/** The water only builds pressure, so any amount of chicken takes the card's 375 g or the pot's minimum, whichever is more. */
export const plainChickenWaterGrams = (vesselId: VesselId) => Math.max(waterGrams, vessels[vesselId].minimumLiquidMl);

/** The estimated mL in the loaded pot: the chicken at about 1 mL per gram, plus the water. */
export const plainChickenLoadMl = (grams: number, vesselId: VesselId) => grams + plainChickenWaterGrams(vesselId);

/** The volume this card plans to at the PC MAX line: its own 6-quart figure, carried to the pot. */
export const plainChickenPcMaxMl = (vesselId: VesselId) => scaleFill(pcMaxMl, vesselId);

// The programmed time, the timed release, and the phone check-in are the same in every pot. The time
// to reach pressure and the full natural release are estimates for the 5 lb batch in the 6-quart, so
// they widen in a pot the card hasn't been cooked in, and the totals are rebuilt from them. No batch
// is bigger than the 5 lb cooked in the 6-quart, so nothing widens again for a bigger load.
const cookMinutes = 10;
const timedReleaseMinutes = 20;
const checkInMinutes = 55;
const pressurizeMinutes: MinuteRange = [15, 25];
const fullReleaseMinutes: MinuteRange = [25, 35];

function timesIn(vesselId: VesselId) {
  const pressurize = potMinutes(pressurizeMinutes, vesselId, plainChickenCookedIn);
  const fullRelease = potMinutes(fullReleaseMinutes, vesselId, plainChickenCookedIn);
  const fromStart = ([low, high]: MinuteRange) => minuteRange([pressurize[0] + cookMinutes + low, pressurize[1] + cookMinutes + high]);
  return {
    pressurize: minuteRange(pressurize),
    fullRelease: minuteRange(fullRelease),
    toOpen: fromStart(fullRelease),
    toVentCheck: fromStart([timedReleaseMinutes, timedReleaseMinutes]),
  };
}

const chicken = `${gramText(plainChickenBatchLimitGrams)} (5 lb) boneless, skinless chicken breasts, thawed`;
const coldWater = (vesselId: VesselId) => {
  const grams = plainChickenWaterGrams(vesselId);
  return `${gramText(grams)} (about ${cupMeasure(grams / cupGrams)}) cold water`;
};

const countWords = ["", "one", "two", "three", "four", "five", "six"];
const sixPounds = plainChickenBatches(6 * gramsPerPound);

const loadStep = (vesselId: VesselId) =>
  `Pour ${mention("the cold water", [coldWater(vesselId)])} into the inner pot. Add ${mention("the fully thawed breasts", [chicken])} directly to the water, with space between pieces. Keep the chicken and water below the PC MAX line. If the breasts only fit tightly packed or reach the line, split them into equal batches and measure fresh water for each batch.`;

const anyAmountNote = (vesselId: VesselId) =>
  `Any amount of chicken: keep the ${gramText(plainChickenWaterGrams(vesselId))} water, ${cookMinutes} minutes on High, and the same release, as long as the breasts are similar thickness. The water is only there to build pressure, and the cook time follows the thickness of each breast, not the total weight.`;

function batchNote(vesselId: VesselId) {
  const { pot } = vessels[vesselId];
  const batch = `${gramText(plainChickenBatchLimitGrams)} (5 lb) of breasts`;
  // In a pot with no recorded cook, 5 lb is still the tested size, so the note says it isn't what that pot holds.
  const limit = plainChickenCookedIn.includes(vesselId)
    ? `One batch holds up to ${batch}, the size this card is cooked at.`
    : `One batch is up to ${batch}, the largest size this card has been cooked at, not the most this pot holds.`;
  const loadMl = plainChickenLoadMl(plainChickenBatchLimitGrams, vesselId);
  const lineMl = plainChickenPcMaxMl(vesselId);
  return `${limit} At about 1 mL per gram, that load plus the water takes an estimated ${(loadMl / 1000).toFixed(1)} L, roughly ${Math.round(loadMl / lineMl * 100)}% of the ${pot}’s PC MAX line (about ${(lineMl / 1000).toFixed(1)} L), which leaves the space between pieces the recipe needs. The loaded pot below PC MAX is the deciding check. Past 5 lb, split the chicken into the fewest equal batches, such as ${countWords[sixPounds.count]} batches of ${gramText(sixPounds.grams)} (${poundNumber(sixPounds.grams / gramsPerPound)} lb) for 6 lb, each with fresh water, the same ${cookMinutes} minutes, and the same release. Keep any chicken that is waiting in the refrigerator, and add each batch’s full cycle (about ${timesIn(vesselId).toOpen} minutes from Start) plus a rinse and reload to the total.`;
}

/** Version 5, built on the previous version's settings and its unchanged directions and timing. */
export const stagedPlainBoiledChicken = (previous: Entry): Entry => {
  // Version 4's notes read: scaling, measuring the water, then the timeline.
  const [, measureWater, timeline] = previous.notes.split("\n\n");
  return {
    ...previous,
    ingredients: [chicken, coldWater(defaultVesselId)],
    steps: [loadStep(defaultVesselId), ...previous.steps.slice(1)],
    notes: [anyAmountNote(defaultVesselId), batchNote(defaultVesselId), measureWater, timeline].join("\n\n"),
    change: "December 20, 2026: Moved the chicken and water out of the directions into highlighted ingredients: tap one to see its amount. The note now gives the one-batch limit of 5 lb and how to split past it. Same chicken, water, 10 minutes on High, and release.",
  };
};

/**
 * Version 6: the whole card in one pot. The card has no controls, so this is what the diary shows
 * for the pot the cook picks. In the 6-quart it reads as Version 5, whose settings and directions it
 * carries over word for word.
 */
export function plainChickenInPot(vesselId: VesselId): Entry {
  const pot = vessels[vesselId];
  const times = timesIn(vesselId);
  return {
    title: "Plain boiled chicken",
    category: "Main dish",
    description: `Unseasoned chicken breasts with the minimum starting water for the ${pot.name}. Plan on about ${times.toOpen} minutes from Start with a full natural release. Check in at ${checkInMinutes} minutes.`,
    yield: "1 batch (5 lb raw chicken)",
    program: "Pressure Cook",
    mode: "Custom",
    pressure: "High",
    minutes: cookMinutes,
    release: `Full natural release preferred, or ${timedReleaseMinutes} min natural then vent if suitable`,
    keepWarm: "Off",
    finish: "Check for 165°F (74°C), then portion",
    equipment: potEquipment("6-quart Instant Pot Pro and food thermometer", vesselId),
    ingredients: [chicken, coldWater(vesselId)],
    steps: [
      loadStep(vesselId),
      `Lock the lid and set the steam-release switch to Seal. Choose Pressure Cook, Custom, High, and ${cookMinutes} minutes. Set Keep Warm and Vent Reminder to Off. Press Start and set a ${checkInMinutes}-minute phone timer as a check-in.`,
      `For a full natural release, leave the switch on Seal when pressure cooking ends and wait for the float valve to drop. Allow about ${times.fullRelease} minutes after the cook cycle, sometimes longer.`,
      `For the timed option, start a separate ${timedReleaseMinutes}-minute timer as soon as pressure cooking ends and leave the switch on Seal. If the float valve drops sooner, open then. After ${timedReleaseMinutes} minutes, vent residual pressure only if suitable for the cooker and the cooking liquid is thin and free of excess fat or foam. If the vent sputters or spits liquid, switch back to Seal and let the rest release naturally. Open only once the float valve is down.`,
      "Use a food thermometer to check the thickest part of each breast for 165°F (74°C). Continue cooking any pieces below that temperature, then check again.",
      "Lift out the chicken and let excess liquid drain back into the pot. Divide the chicken into shallow portions and refrigerate or freeze within 2 hours.",
    ],
    notes: [
      anyAmountNote(vesselId),
      batchNote(vesselId),
      `Measure the water before adding the chicken. ${pot.minimumLiquidMl} mL is the ${pot.short} manual’s minimum, and the chicken releases more juice as it cooks.`,
      `Allow an estimated ${times.pressurize} minutes to pressurize, ${cookMinutes} minutes at High, and about ${times.fullRelease} minutes for full natural release, for roughly ${times.toOpen} minutes from Start. Less chicken gets there sooner. With the timed option, the vent check is about ${times.toVentCheck} minutes from Start, plus any time to finish depressurizing. The ${checkInMinutes}-minute phone timer is a check-in. The float valve tells you when the lid can open.`,
    ].join("\n\n"),
    change: "December 24, 2026: Added the pot choice. The card works out the water and the time estimates for the 6-quart or the 8-quart Instant Pot Pro. The 8-quart needs at least 500 mL of water for any amount of chicken. One batch stays at 5 lb of breasts there, the largest size this card has been cooked at, not the most that pot holds. The 8-quart figures are calculated and stay estimates until a cook in it is recorded. In the 6-quart the card is unchanged.",
    source: "https://www.williams-sonoma.com/netstorage/pdf/Instant-Pot-Pro-Multi-Use-Pressure-Cooker-EN-US-UserManual.pdf#page=30",
    draft: plainChickenDraft,
  };
}

/** Version 6 as saved: the 6-quart card. */
export const potAwarePlainChicken: Entry = plainChickenInPot(defaultVesselId);
