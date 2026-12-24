import { planBatches, type BatchLimit } from "./batch-plan";
import { aboutGrams, cloveCount, cupMeasure, gramsWithSpoons, gramText, kitchenNumber, poundNumber, spoonMeasure } from "./kitchen-measures";
import { ingredientHeading, mention } from "./recipe-text";
import type { Entry } from "./recipes";
import { defaultVesselId, largestBatch, minuteRange, potEquipment, potMinutes, scaleFill, vessels, type MinuteRange, type VesselId } from "./vessels";
import { formatGrams } from "./weight";

const seasonings = [
  { name: "chicken bouillon powder", grams: 4, teaspoons: 1 },
  { name: "salt", grams: 4.5, teaspoons: 0.75 },
  { name: "ground cumin", grams: 2, teaspoons: 1 },
  { name: "Mexican oregano", grams: 0.5, teaspoons: 0.5 },
  { name: "chili powder", grams: 1.4, teaspoons: 0.5 },
  { name: "MSG (optional)", grams: 1, teaspoons: 0.25 },
];

// Sixteenths keep the small bowl's spoon equivalents useful.
const fractions = ["", "¹⁄₁₆", "⅛", "³⁄₁₆", "¼", "⁵⁄₁₆", "⅜", "⁷⁄₁₆", "½", "⁹⁄₁₆", "⅝", "¹¹⁄₁₆", "¾", "¹³⁄₁₆", "⅞", "¹⁵⁄₁₆"] as const;

export const mexicanPintoBeansId = "mexican-pinto-beans";
export const mexicanPintoBeansOriginal: Entry = {
  title: "Mexican pinto beans",
  category: "Side dish",
  description: "No-soak pinto beans with a mild cumin and oregano seasoning, chicken bouillon, and enough broth to serve with the beans.",
  yield: "",
  program: "Pressure Cook · Beans",
  mode: "Preset",
  pressure: "High",
  minutes: 45,
  release: "Full natural release",
  keepWarm: "Off",
  finish: "Remove the bay leaf, stir, and keep the broth",
  equipment: "Instant Pot Pro",
  ingredients: [
    "454 g (1 lb) dry pinto beans",
    "1,185 g (about 5 US cups) water",
    "About 150 g (1 medium) white onion, diced",
    "About 10 g (3 cloves) garlic, minced",
    "14 g (1 tbsp) olive oil",
    ...seasoningIngredients(1),
    "About 0.15 g (1 dried bay leaf)",
  ],
  steps: [
    "Sort and rinse the dry pinto beans. Dice the onion and mince the garlic.",
    "Add all the ingredients to the inner pot. Keep the contents at or below the pressure-cooking half-full mark.",
    "Lock the lid and set the steam-release switch to Seal. Select Pressure Cook and the Beans preset. Set High pressure and 45 minutes, with Reminder, Keep Warm, and Delay Start off. Press Start.",
    "Let pressure release fully on its own. This takes about 15–30 minutes. Wait for the float valve to drop before opening.",
    "Remove the bay leaf, check that the beans are tender, and stir. Keep the cooking liquid and adjust the salt to taste.",
  ],
  notes: "If your model has no Beans preset, use custom Pressure Cook on High for the same 45 minutes.",
  change: "",
  source: "",
  draft: "",
};

export const beanBowlDefaultMl = 800;
export const beanBowlMinMl = 400;
export const beanBowlMaxMl = 2500;
export const instantPotProManual = "https://www.williams-sonoma.com/netstorage/pdf/Instant-Pot-Pro-Multi-Use-Pressure-Cooker-EN-US-UserManual.pdf";
export const pyrexCare = "https://pyrexhome.com/pages/product-warranties-safety-and-usage";
export const leftoverCare = "https://ask.fsis.usda.gov/article/How-do-I-handle-leftovers-safely/";

export const defaultBeanGrams = 454;
const cupMl = 236.588;

/** The smallest direct batch, where the recipe's water just reaches the pot's minimum, and the storage bowl it suits. */
function smallestBatch(waterPerPound: number, vesselId: VesselId) {
  const minBeanGrams = Math.ceil(vessels[vesselId].minimumLiquidMl * defaultBeanGrams / waterPerPound);
  // Bowl sizing rounds down to 5 g and allows 10 mL of brim capacity per gram.
  const minStorageBowlMl = Math.ceil(minBeanGrams / 5) * 50;
  return { minBeanGrams, minStorageBowlMl };
}

function waterPlan(cupsPerPound: number, label: string) {
  const gramsPerPound = cupsPerPound * cupMl;
  return { gramsPerPound, label, ...smallestBatch(gramsPerPound, defaultVesselId) };
}

/** Each version's water per pound of dry beans, with the smallest batch it gives in the 6-quart. */
export const beanWaterPlans = {
  3: waterPlan(3.75, "3¾"),
  4: waterPlan(4, "4"),
  // Versions 5 and 6 keep Version 4's 4 US cups per pound and 180 g minimum.
  5: waterPlan(4, "4"),
  6: waterPlan(4, "4"),
};
type WeightVersion = keyof typeof beanWaterPlans;

/** A version's water plan in this pot: the same water per pound, with the smallest batch its minimum allows. */
export function beanPotPlan(version: WeightVersion, vesselId: VesselId = defaultVesselId) {
  const { gramsPerPound, label } = beanWaterPlans[version];
  return { gramsPerPound, label, ...smallestBatch(gramsPerPound, vesselId) };
}

/** The storage bowl the controls open at: 2,300 mL, or the smallest bowl that takes a direct batch in this pot when that is bigger. */
export const beanStorageBowlMl = (version: WeightVersion, vesselId: VesselId = defaultVesselId) =>
  Math.max(2300, beanPotPlan(version, vesselId).minStorageBowlMl);

export const creamyBeanMinutes = 50;
// The same 5 mL/g starting budget as the bowl calculator, up to half of 6 US quarts.
export const maxBeanGrams = 567;
const originalWaterGrams = 1185;
const prep = mexicanPintoBeansOriginal.steps[0];
const coolLeftovers = "Cover and refrigerate leftovers in a shallow container at 40°F (4°C) or below within 2 hours of cooking (1 hour above 90°F/32°C). Use within 3–4 days.";
const finish = "Remove the bay leaf, stir, and check that the beans are tender throughout. Keep the broth and adjust the salt to taste.";

/** The water under the pot-in-pot trivet, which only makes the steam: the card's 375 g, or the pot's minimum when that is more. */
const trivetWaterGrams = (vesselId: VesselId) => Math.max(375, vessels[vesselId].minimumLiquidMl);

/** The pots whose figures are this card's own: the 6-quart it is written for, plus any pot a version records a cook in. */
export const mexicanPintoBeansCookedIn: readonly VesselId[] = ["pro-6"];
const pressurizeMinutes: MinuteRange = [10, 20];
const naturalReleaseMinutes: MinuteRange = [15, 30];
const releaseStep = (range: MinuteRange) =>
  `Leave the switch at Seal for a full natural release. Allow roughly ${minuteRange(range)} minutes after cooking. Open only once the float valve drops.`;

/**
 * One batch's timeline in this pot. In a pot the beans haven't been cooked in the estimates widen at
 * the top, and again for a batch bigger than the 6-quart holds, which has no times of its own yet.
 * The check-in comes from the card's own ranges, so it stays put.
 */
function beanTimes(minutes: number, beansGrams: number, vesselId: VesselId) {
  const biggerLoad = beansGrams > maxBeanGrams;
  const pressurize = potMinutes(pressurizeMinutes, vesselId, mexicanPintoBeansCookedIn, biggerLoad);
  const release = potMinutes(naturalReleaseMinutes, vesselId, mexicanPintoBeansCookedIn, biggerLoad);
  const total: MinuteRange = [pressurize[0] + minutes + release[0], pressurize[1] + minutes + release[1]];
  return { pressurize, release, total, checkIn: pressurizeMinutes[0] + minutes + naturalReleaseMinutes[0] };
}

export const mexicanPintoBeans: Entry = {
  ...mexicanPintoBeansOriginal,
  equipment: "6-quart Instant Pot Pro with its stainless steel inner pot",
  steps: [
    prep,
    "Add all ingredients to the stainless steel inner pot. Check that the beans are submerged and the contents are at or below the Half Fill line.",
    mexicanPintoBeansOriginal.steps[2],
    releaseStep(naturalReleaseMinutes),
    finish,
    coolLeftovers,
  ],
  notes: "From Start, plan on roughly 10–20 minutes to pressurize, 45 minutes at High pressure, and 15–30 minutes for full natural release (about 70–95 minutes total). Set a phone check-in for 70 minutes after pressing Start. If your model has no Beans preset, use custom Pressure Cook on High for 45 minutes.",
  change: "Added bowl-volume scaling, a stainless steel pot-in-pot method, and timing and leftover storage guidance.",
  source: instantPotProManual,
};

export function beanBowlCapacity(input: string) {
  const ml = Number(input);
  return Number.isInteger(ml) && ml >= beanBowlMinMl && ml <= beanBowlMaxMl ? ml : undefined;
}

function fraction(value: number, denominator: 8 | 16) {
  const units = Math.round(value * denominator);
  const whole = Math.floor(units / denominator);
  const remainder = fractions[(units % denominator) * (16 / denominator)];
  return [whole || "", remainder].filter(Boolean).join(" ");
}

function seasoningIngredients(ratio: number) {
  return seasonings.map(({ name, grams, teaspoons }) => {
    const spoon = fraction(teaspoons * ratio, 16);
    return `About ${formatGrams(grams * ratio)} (${spoon ? `${spoon} tsp` : "a small pinch"}) ${name}`;
  });
}

function water(grams: number) {
  const cups = Number((grams / cupMl).toFixed(2));
  return `${grams} g (about ${cups} US ${cups === 1 ? "cup" : "cups"}) water`;
}

function versionThreeWater(grams: number) {
  if (grams === Math.round(beanWaterPlans[3].gramsPerPound)) return `${grams} g (about 3¾ US cups) water`;
  if (grams === Math.round(beanWaterPlans[3].gramsPerPound / 2)) return `${grams} g (about 1⅞ US cups) water`;
  return water(grams);
}

function cups(value: number) {
  const amount = fraction(value, 8);
  return `${amount} US ${value >= 1.0625 ? "cups" : "cup"}`;
}

/**
 * The batch for a bowl. The bowl sets how many beans go in, so a pot-in-pot bowl takes the same
 * beans in every pot. A storage bowl's batch cooks in the pot itself and needs the pot's minimum
 * water, so a bowl too small for that gives undefined, as a weight does below.
 */
export function scaleMexicanPintoBeans(capacityMl: number, method: "storage" | "pot-in-pot", version: 2 | WeightVersion = 2, vesselId: VesselId = defaultVesselId) {
  if (beanBowlCapacity(String(capacityMl)) === undefined) return undefined;
  if (version !== 2 && method === "storage" && capacityMl < beanPotPlan(version, vesselId).minStorageBowlMl) return undefined;
  const halfFillMl = Math.floor(capacityMl / 2);
  // Budget 5 mL per gram of dry beans for the combined starting ingredients.
  // Round down to 5 g and verify the real fill against the bowl in the kitchen.
  const beansGrams = Math.floor(halfFillMl / 25) * 5;
  return { ...beanBatch(beansGrams, method, version, halfFillMl, vesselId), halfFillMl };
}

/**
 * Versions 3 and 4 stop at the Half Fill limit. From Version 5 more than that splits into equal
 * batches. Below the pot's smallest direct batch it gives undefined, and the controls say why.
 * Only Version 6 is given a pot. The earlier versions are 6-quart cards.
 */
export function scaleBeansByWeight(input: string, version: WeightVersion = 4, vesselId: VesselId = defaultVesselId) {
  const grams = Number(input);
  if (!Number.isInteger(grams) || grams < beanPotPlan(version, vesselId).minBeanGrams) return undefined;
  if (version >= 5 ? !Number.isSafeInteger(grams) : grams > maxBeanGrams) return undefined;
  return beanBatch(grams, "direct", version, undefined, vesselId);
}

export type BeanBatch = { entry: Entry; beansGrams: number; extraBroth: boolean; cookingWater: number; count: number };

function beanBatch(beansGrams: number, method: "direct" | "storage" | "pot-in-pot", version: 2 | WeightVersion, halfFillMl?: number, vesselId: VesselId = defaultVesselId): BeanBatch {
  if (version === 5 || version === 6) return stagedBeanBatch(beansGrams, method, version, halfFillMl, vesselId);
  const { minimumLiquidMl: minimumPotWater, short: potName } = vessels[vesselId];
  const potInPot = method === "pot-in-pot";
  const minutes = version === 2 ? mexicanPintoBeans.minutes : creamyBeanMinutes;
  const times = beanTimes(minutes, beansGrams, vesselId);
  const ratio = beansGrams / defaultBeanGrams;
  const recipeWater = Math.round((version === 2 ? originalWaterGrams : beanWaterPlans[version].gramsPerPound) * ratio);
  const cookingWater = potInPot ? recipeWater : Math.max(recipeWater, minimumPotWater);
  const potWater = water(trivetWaterGrams(vesselId));
  const extraBroth = !potInPot && recipeWater < minimumPotWater;
  // Half a pound takes enough water for the 6-quart. A pot that needs more gets its smallest batch instead.
  const smallest = version === 2 || potInPot ? 0 : beanPotPlan(version, vesselId).minBeanGrams;
  const smallerBatch = defaultBeanGrams / 2 >= smallest
    ? "Use the same pressure time for a half batch."
    : `Use the same pressure time for a smaller batch, down to ${smallest} g of dry beans. Below that the water falls short of the ${minimumPotWater} mL the ${potName} needs.`;
  const pounds = beansGrams === defaultBeanGrams ? "1 lb" : beansGrams === defaultBeanGrams / 2 ? "½ lb" : "";
  const beanMeasure = version !== 2 && pounds ? pounds : `about ${cups(ratio * 2)}`;
  const ingredients = [
    `${beansGrams} g (${beanMeasure}) dry pinto beans`,
    `${version === 3 ? versionThreeWater(cookingWater) : water(cookingWater)} ${potInPot ? "for the beans in the bowl" : "for the beans"}`,
    version !== 2
      ? `About ${Math.round(150 * ratio)} g (about ${fraction(ratio, 8)} medium) white onion, diced`
      : `About ${Math.round(150 * ratio)} g (about ${cups(ratio * 1.5)}) white onion, diced`,
    `About ${Math.round(10 * ratio)} g (about ${fraction(ratio * 3, 8)} clove${ratio * 3 > 1 ? "s" : ""}) garlic, minced`,
    ratio === 1 ? "14 g (1 tbsp) olive oil" : `${Math.max(1, Math.round(14 * ratio))} g (about ${fraction(ratio * 3, 8)} tsp) olive oil`,
    ...seasoningIngredients(ratio),
    version !== 2 && ratio >= 0.75 ? "About 0.15 g (1 dried bay leaf)"
      : version !== 2 && ratio >= 0.375 ? "About 0.08 g (½ dried bay leaf)"
      : "Under 0.1 g (1 small piece of dried bay leaf, optional)",
  ];
  if (potInPot) ingredients.push(`${potWater} for the stainless steel pot beneath the trivet`);

  const entry: Entry = {
    ...mexicanPintoBeans,
    minutes,
    ...(version !== 2 && {
      description: "No-soak pintos with cumin, Mexican oregano and just enough broth to coat the beans.",
      finish: "Remove the bay leaf and ladle off excess broth",
      change: version === 4
        ? `Some beans on top were slightly firm. Increased water from 3¾ to 4 US cups per pound and kept ${minutes} minutes on High. The new minimum for direct cooking is ${beanWaterPlans[4].minBeanGrams} g of dry beans.`
        : `The last batch had too much broth. Trying 3¾ US cups per pound instead of 5, with ${minutes} minutes on High for creamier beans. Added dry-weight scaling, a ½ lb shortcut and a ${beanWaterPlans[3].minBeanGrams} g minimum for direct cooking.`,
    }),
    yield: version !== 2 ? `${beansGrams} g${pounds ? ` (${pounds})` : ""} dry beans` : `Small batch from ${beansGrams} g dry beans`,
    equipment: potEquipment(potInPot
      ? "6-quart Instant Pot Pro, its stainless steel inner pot, trivet with handles, and a compatible stainless steel pressure-cooking insert"
      : mexicanPintoBeans.equipment, vesselId),
    program: potInPot ? "Pressure Cook" : mexicanPintoBeans.program,
    mode: potInPot ? "Custom" : mexicanPintoBeans.mode,
    ingredients,
    steps: [
      prep,
      ...(potInPot ? [
        `Put the beans, their cooking water, and the seasonings in the steel bowl. Submerge the beans and keep the combined starting ingredients at or below ${halfFillMl} mL (half your bowl's brim capacity) or the insert's lower fill limit. Check the level before cooking. Scale down if needed.`,
        `Pour the separate ${potWater} into the main steel pot. Set the bowl uncovered on a stable trivet above the water, with clearance around it and below the lid and valves. Follow the insert's fit and use instructions.`,
        `Lock the cooker lid, set the switch to Seal, and select custom Pressure Cook on High for ${minutes} minutes. Turn Reminder, Keep Warm, and Delay Start off, then press Start.`,
      ] : version !== 2 ? [
        "Add all ingredients to the stainless steel inner pot. Stir and level the beans. If any are exposed, add just enough water to cover them. Stay at or below the Half Fill line.",
        `Lock the lid and set the switch to Seal. Select Pressure Cook, then Beans. Set High pressure for ${minutes} minutes. Turn Reminder, Keep Warm and Delay Start off, then press Start.`,
      ] : mexicanPintoBeans.steps.slice(1, 3)),
      releaseStep(times.release),
      ...(potInPot ? ["Lift the bowl out with the trivet handles and dry oven mitts. Set it on a heat-safe surface."] : []),
      ...(version !== 2 ? [
        version === 4
          ? "Remove the bay leaf. Press several beans from the top and middle with a fork. They should mash easily with soft centers. If any are firm or chalky, stir, add hot water to cover as needed and simmer in a saucepan until tender."
          : "Remove the bay leaf and check several beans. If the centers are firm, simmer in a saucepan until tender, adding hot water as needed.",
        "Ladle off excess broth into a cup. Mash a spoonful of beans and stir them back in to thicken the remaining liquid. Add back a splash of broth if needed, then taste for salt.",
      ] : [finish + " If any beans are firm, simmer them in a saucepan until tender, adding water as needed."]),
      potInPot
        ? `Serve a portion and use the same bowl for the leftovers if it is shallow and rated for fridge storage. Divide into shallow containers if needed. ${coolLeftovers}`
        : method === "direct" ? coolLeftovers
        : `Ladle into a shallow storage bowl, leaving room for the lid. Split the batch if needed. For Pyrex, use a room-temperature dish and follow its cooling directions before refrigerating. ${coolLeftovers}`,
    ],
    notes: [
      `From Start, plan on roughly ${minuteRange(times.pressurize)} minutes to pressurize, ${minutes} minutes at High pressure, and ${minuteRange(times.release)} minutes for full natural release (about ${minuteRange(times.total)} minutes total). Set a phone check-in for ${times.checkIn} minutes after pressing Start.`,
      version === 3 ? "This lower-water ratio is a trial." : "",
      version !== 2 ? `${smallerBatch} Smaller batches may come to pressure and release sooner. Never quick-release beans.` : "",
      potInPot ? "Pot-in-pot timing is a starting estimate based on the direct recipe. The beans’ tenderness is the test." : `Use custom Pressure Cook on High for ${minutes} minutes if your model has no Beans preset.`,
      extraBroth ? `This small batch uses the ${potName}’s ${minimumPotWater} mL minimum, so it makes extra broth.` : "",
    ].filter(Boolean).join(" "),
  };
  return { entry, beansGrams, extraBroth, cookingWater, count: 1 };
}

export const mexicanPintoBeansLessBroth = beanBatch(defaultBeanGrams, "direct", 3).entry;
export const mexicanPintoBeansFourCups = beanBatch(defaultBeanGrams, "direct", 4).entry;

// Version 5 (December 20, 2026) cooks what Version 4 cooks. It leads every line with grams,
// groups the pot-in-pot list by vessel, moves the amounts out of the directions into tappable
// mentions, and splits more than the Half Fill limit of dry beans into equal batches.

// Version 6 (December 24, 2026) works the same card out for the pot it is cooked in. The water, the
// seasonings, and the 50 minutes follow the beans as before. The pot sets the least water, and with
// it the smallest direct batch, and its Half Fill line sets the most dry beans in one batch.

/**
 * A weight limit as a card line, such as "567 g (1¼ lb)". A limit between quarter pounds reads as a
 * decimal, because rounding it to the nearest quarter could name more beans than the pot holds.
 */
function limitText(grams: number) {
  const pounds = grams / defaultBeanGrams;
  const onQuarter = Math.abs(pounds * 4 - Math.round(pounds * 4)) < 0.02;
  return `${gramText(grams)} (${onQuarter ? kitchenNumber(pounds, 4) : poundNumber(pounds)} lb)`;
}

/** The most dry beans the 6-quart holds, as a card line: "567 g (1¼ lb)". */
export const beanOnePot = limitText(maxBeanGrams);

/** The card's Half Fill budget in the 6-quart, half of 6 US quarts in mL. It gives maxBeanGrams, and other pots scale it. */
const halfFillBudgetMl = 2839;

/**
 * The estimated mL in the pot before sealing: 5 mL per gram of dry beans, which covers the beans,
 * their water, and the seasonings, plus any water the pot's minimum adds to the recipe's.
 */
export function beanLoadMl(beansGrams: number, vesselId: VesselId = defaultVesselId) {
  const recipeWater = beanWaterPlans[6].gramsPerPound * beansGrams / defaultBeanGrams;
  return beansGrams * 5 + Math.max(0, vessels[vesselId].minimumLiquidMl - recipeWater);
}

/**
 * What one pot holds. Beans expand as they cook, so Half Fill is a hard limit. Past it the card
 * splits the beans into equal batches as written. Beans have no adjusted plan.
 */
export function beanPotLimit(vesselId: VesselId = defaultVesselId): BatchLimit {
  const maxGrams = largestBatch((grams) => beanLoadMl(grams, vesselId), scaleFill(halfFillBudgetMl, vesselId, "halfFill"));
  return {
    maxGrams,
    reason: `Past ${limitText(maxGrams)} of dry beans, the beans, water, and seasonings pass the Half Fill line of the ${vessels[vesselId].pot}, and beans can’t go past it because they expand as they cook.`,
  };
}

/** The 6-quart's limit, which Version 5 splits by. */
export const beanBatchLimit = beanPotLimit(defaultVesselId);

/** Version 6's note. Its 8-quart figures come from the functions that work out the 8-quart card. */
const potChoiceChange = `December 24, 2026: Added the pot choice. The card works out the water, the smallest and largest batch, and the time estimates for the 6-quart or the 8-quart Instant Pot Pro. The 8-quart needs at least ${vessels["pro-8"].minimumLiquidMl} mL of water, so beans cooked directly in it start at ${beanPotPlan(6, "pro-8").minBeanGrams} g, and one batch holds up to ${limitText(beanPotLimit("pro-8").maxGrams)}. A pot-in-pot bowl takes the same beans in either pot. The 8-quart figures are calculated and stay estimates until a cook in it is recorded. In the 6-quart the card is unchanged.`;

/** The help under the bean weight: the pot's minimum, the smallest direct batch, and what one pot holds. */
export function beanWeightHelp(version: WeightVersion, vesselId: VesselId = defaultVesselId) {
  const { short, minimumLiquidMl } = vessels[vesselId];
  const split = version >= 5 ? ` One pot holds up to ${limitText(beanPotLimit(vesselId).maxGrams)} of dry beans. More is split into equal batches.` : "";
  return `The ${short} needs at least ${minimumLiquidMl} mL of water. That takes ${beanPotPlan(version, vesselId).minBeanGrams} g of beans at this ratio. For smaller batches, use pot-in-pot with separate water under the trivet.${split}`;
}

/** What the weight input asks for when the weight doesn't make a direct batch in this pot. */
export function beanWeightError(version: WeightVersion, vesselId: VesselId = defaultVesselId) {
  const { minBeanGrams } = beanPotPlan(version, vesselId);
  return version >= 5 ? `Enter a whole number of ${minBeanGrams} g or more.` : `Enter a whole number from ${minBeanGrams} to ${maxBeanGrams} g.`;
}

/** The Batch plan under the bean weight, for beans past what one pot holds. */
export const beanBatchPlanHelp = ({ count, grams }: { count: number; grams: number }, vesselId: VesselId = defaultVesselId) =>
  `${beanPotLimit(vesselId).reason} This weight makes ${count} batches of ${gramText(grams)}. Each batch follows the recipe as written, and the amounts below are per batch.`;

/**
 * The help under a bowl's capacity. The bowl sizes stop where the card's own bowls stop in every
 * pot, so away from the pot it was written in the card says the limit isn't the pot's.
 */
export const beanBowlHelp = (vesselId: VesselId = defaultVesselId) =>
  `Measure how much water the empty bowl holds to the brim.${vesselId === defaultVesselId ? ""
    : ` Bowls stop at ${beanBowlMaxMl.toLocaleString("en-US")} mL because that is the largest this card was written for, not because of what the ${vessels[vesselId].short} holds.`}`;

const batchWords = ["", "one", "two", "three", "four", "five", "six"];

function stagedBeanBatch(totalGrams: number, method: "direct" | "storage" | "pot-in-pot", version: 5 | 6, halfFillMl?: number, vesselId: VesselId = defaultVesselId): BeanBatch {
  const potInPot = method === "pot-in-pot";
  const potLimit = beanPotLimit(vesselId);
  const { count } = planBatches(totalGrams, potLimit);
  // Every amount is per batch, in whole grams of dry beans.
  const beansGrams = Math.round(totalGrams / count);
  // Version 4 supplies the settings, timing, and the directions from the pressure cook onward.
  const { entry: previous, extraBroth, cookingWater } = beanBatch(beansGrams, method, 4, halfFillMl, vesselId);
  const ratio = beansGrams / defaultBeanGrams;
  const pounds = beansGrams === defaultBeanGrams ? "1 lb" : beansGrams === defaultBeanGrams / 2 ? "½ lb" : "";

  const beans = `${gramText(beansGrams)} (${pounds || `about ${cupMeasure(ratio * 2)}`}) dry pinto beans`;
  const water = `${gramText(cookingWater)} (about ${cupMeasure(cookingWater / cupMl)}) water`;
  const onion = `${aboutGrams(150 * ratio)} (${ratio === 1 ? "1" : `about ${kitchenNumber(ratio, 8) || "⅛"}`} medium) white onion, diced`;
  const garlic = `${aboutGrams(10 * ratio)} (${cloveCount(3 * ratio)}) garlic, minced`;
  const oil = `${gramText(14 * ratio)} (${spoonMeasure(3 * ratio)}) olive oil`;
  const spices = seasonings.map(({ name, grams, teaspoons }) => `${gramsWithSpoons(grams * ratio, teaspoons * ratio)} ${name}`);
  const bayLeaf = ratio >= 0.75 ? "About 0.15 g (1 dried bay leaf)"
    : ratio >= 0.375 ? "About 0.08 g (½ dried bay leaf)"
    : "Under 0.1 g (1 small piece of dried bay leaf, optional)";
  const trivetGrams = trivetWaterGrams(vesselId);
  const potWater = `${gramText(trivetGrams)} (about ${cupMeasure(trivetGrams / cupMl)}) water, beneath the trivet`;
  const withBeans = [water, oil, ...spices, bayLeaf];
  const bowl = [beans, water, onion, garlic, oil, ...spices, bayLeaf];

  const batches = batchWords[count] ?? String(count);
  const together = mention("the water, olive oil, bouillon, salt, cumin, oregano, chili powder, optional MSG, and bay leaf", withBeans);
  const steps = [
    ...count > 1 ? [`Plan ${batches} batches. Every amount on this card is for ${mention("one batch of beans", [beans])}, so cook ${batches} equal batches one after another, each with its own water, ${previous.minutes} minutes on High, and a full natural release. Wash the inner pot between batches. Keep the dry beans for the later batches in their bag, and refrigerate the diced onion and garlic if you cut them ahead.`] : [],
    `Sort and rinse ${mention("the dry pinto beans", [beans])}. Dice ${mention("the onion", [onion])} and mince ${mention("the garlic", [garlic])}.`,
    ...potInPot ? [
      `Put the beans, onion, and garlic in the steel bowl with ${together}. Submerge the beans and keep the combined starting ingredients at or below ${halfFillMl} mL (half your bowl's brim capacity) or the insert's lower fill limit. Check the level before cooking. Scale down if needed.`,
      `Pour ${mention("the separate water", [potWater])} into the main steel pot. Set the bowl uncovered on a stable trivet above the water, with clearance around it and below the lid and valves. Follow the insert's fit and use instructions.`,
    ] : [
      `Add the beans, onion, and garlic to the stainless steel inner pot with ${together}. Stir and level the beans. If any are exposed, add just enough water to cover them. Stay at or below the Half Fill line.`,
    ],
    // From locking the lid to storing the leftovers, Version 4's directions have no amounts.
    ...previous.steps.slice(potInPot ? 3 : 2),
  ];

  const { total } = beanTimes(previous.minutes, beansGrams, vesselId);
  const notes = [
    previous.notes,
    method === "direct"
      ? `One pot holds up to ${limitText(potLimit.maxGrams)} of dry beans, the Half Fill line. The water follows the beans at 4 US cups per pound, and the ${previous.minutes} minutes stays the same at any size. Past that, the beans split into equal batches, each with its own water. Beans expand, so Half Fill is a hard limit and there is no one-pot adjusted plan.`
      : "",
    count > 1
      ? `Every amount on this card is for one batch, so set out ${batches} batches’ worth of each ingredient. Each batch takes about ${minuteRange(total)} minutes from Start, so ${batches} batches take about ${minuteRange([count * total[0], count * total[1]])} minutes in all, plus time to wash and reload the pot.`
      : "",
  ].filter(Boolean).join(" ");

  const entry: Entry = {
    ...previous,
    yield: `${gramText(beansGrams)}${pounds ? ` (${pounds})` : ""} dry beans${count > 1 ? ` per batch · ${count} batches` : ""}`,
    ingredients: potInPot ? [ingredientHeading("Bowl"), ...bowl, ingredientHeading("Pot"), potWater] : bowl,
    steps,
    notes,
    change: version === 5
      ? `December 20, 2026: Moved the amounts out of the directions: tap a highlighted ingredient to see its amounts. Reformatted the ingredient lines with US cups and spoons rounded the same way as the other cards, and grouped the pot-in-pot list as Bowl and Pot. Past ${beanOnePot} of dry beans, the card now splits the beans into equal batches instead of refusing them. Same beans, water, seasonings, ${previous.minutes} minutes, and release.`
      : potChoiceChange,
  };
  return { entry, beansGrams, extraBroth, cookingWater, count };
}

export const mexicanPintoBeansStaged = stagedBeanBatch(defaultBeanGrams, "direct", 5).entry;

/** Version 6: the same card in the 6-quart, and worked out for the 8-quart when the cook picks it. */
export const mexicanPintoBeansPotAware = stagedBeanBatch(defaultBeanGrams, "direct", 6).entry;

/**
 * Version 6 in one pot at a spread of the sizes and methods its controls offer, each with the help
 * they show there, for the tests: the smallest batch, the default, the most one pot holds, one gram
 * past it, and the bowls.
 */
export function mexicanPintoBeansPotSamples(vesselId: VesselId) {
  const { minBeanGrams, minStorageBowlMl } = beanPotPlan(6, vesselId);
  const { maxGrams } = beanPotLimit(vesselId);
  const weights = [minBeanGrams, 340, defaultBeanGrams, maxBeanGrams, maxGrams, maxGrams + 1, 907, 1361, 2268];
  const bowls = [
    ...[...new Set([minStorageBowlMl, beanStorageBowlMl(6, vesselId), beanBowlMaxMl])].map((ml) => ({ ml, method: "storage" as const })),
    ...[beanBowlMinMl, beanBowlDefaultMl, beanBowlMaxMl].map((ml) => ({ ml, method: "pot-in-pot" as const })),
  ];
  return [
    ...[...new Set(weights)].map((weight) => {
      const { entry, count, beansGrams: grams } = scaleBeansByWeight(String(weight), 6, vesselId)!;
      return {
        label: `${weight} g of dry beans`,
        entry,
        help: `${beanWeightHelp(6, vesselId)}${count > 1 ? ` ${beanBatchPlanHelp({ count, grams }, vesselId)}` : ""}`,
      };
    }),
    ...bowls.map(({ ml, method }) => ({
      label: `a ${ml} mL ${method} bowl`,
      entry: scaleMexicanPintoBeans(ml, method, 6, vesselId)!.entry,
      help: beanBowlHelp(vesselId),
    })),
  ];
}

/**
 * The lines that are the pressure cook's thin liquid: the water under the trivet, and the water of a
 * batch cooked in the pot itself. A pot-in-pot bowl's own water is written the same way and has no
 * minimum, so the pattern takes a plain water line only from the 6-quart's 375 g. A direct batch
 * below that matches nothing, which fails the same check.
 */
export const beanThinLiquid = /^(?:37[5-9]|3[89]\d|[4-9]\d\d|\d+,\d{3}) g .* water$|water, beneath the trivet$/;
