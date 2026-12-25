// The weight inputs added on December 17, 2026. The older scalers (salmon, pot roast, oxtail)
// keep their own wiring in app/diary.tsx.

import { airFryerBurgers, burgerPatties, burgerReferenceGrams, scaleAirFryerBurgers, scaleAirFryerBurgersByStage } from "./air-fryer-burgers";
import type { BatchLimit, BatchPlanId } from "./batch-plan";
import { butterChickenAdjustedCookedIn, butterChickenBatchLimit, butterChickenCanPlan, butterChickenCookedGrams, butterChickenPlan, butterChickenBatches, butterChickenPotLimit, butterChickenReferenceGrams, scaleButterChicken, scaleButterChickenByStage } from "./butter-chicken";
import { garlicButterMashedPotatoesId, mashedPotatoHelp, mashedPotatoReferenceGrams, onePotPotatoGrams, scaleGarlicButterMashedPotatoes } from "./garlic-butter-mashed-potatoes";
import { koreanOxtailSoupId, oxtailBatchChoice, oxtailBatchLimit, oxtailPotLimit, oxtailReferenceGrams, scaleKoreanOxtailSoupByStage, scaleKoreanOxtailSoupWithBatchChoice, scaleKoreanOxtailSoupWithDayTotal } from "./korean-oxtail-soup";
import { koreanSeafoodPancakesId, scaleKoreanSeafoodPancakes, seafoodBagGrams, seafoodPancakeHelp, seafoodPancakeLimit } from "./korean-seafood-pancakes";
import { higherLiquidArborioOnePotGrams, higherLiquidJasmineOnePotGrams, jasmineOnePotGrams, oysterMushroomRisottoId, risottoBatches, risottoBatchLimit, risottoMinBatchGrams, risottoOnePotGrams, risottoPotLimit, risottoReferenceMushroomGrams, risottoRiceHelp, risottoRiceOptions, risottoSmallBatchHelp, scaleOysterMushroomRisotto, scaleOysterMushroomRisottoByStage } from "./oyster-mushroom-risotto";
import { defaultPotRoastGrams, defaultPotRoastPounds, potRoastBatchLimit, potRoastId, potRoastPotLimit, potRoastReferenceGrams, potRoastScalingHelp, scalePotRoastByStage } from "./pot-roast";
import type { Entry } from "./recipes";
import { crispiLoads, meatballCount, meatballReferenceGrams, meatballServings, quarterCupMeatballCount, sausageBeefMeatballsId, scaleQuarterCupMeatballs, scaleSausageBeefMeatballs, scaleSausageBeefMeatballsByStage, scaleSausageBeefMeatballsWithPasta } from "./sausage-beef-meatballs";
import { bologneseBatch, bologneseBatchChoice, bologneseBatchLimit, bologneseBatchSize, bologneseReferenceGrams, bologneseRounds, scaleThaiRedCurryBolognese, scaleThaiRedCurryBologneseByStage, thaiRedCurryBologneseId } from "./thai-red-curry-bolognese";
import { defaultVesselId, type VesselId } from "./vessels";
import { gramsPerPound, type WeightUnit } from "./weight";
import { scaleWholeChicken, scaleWholeChickenByStage, scaleWholeChickenInPot, scaleWholeChickenWithCrispingFat, wholeChickenLargeGrams, wholeChickenLargePounds, wholeChickenMinutes, wholeChickenReferenceGrams, wholeChickenSizeHelp } from "./whole-chicken";
import { pancakeBlenderLimit, pancakeReferenceGrams, pancakeWeightHelp, scaleWholeWheatBlenderPancakes, wholeWheatBlenderPancakesId } from "./whole-wheat-blender-pancakes";

export type ScaledCard = Pick<Entry, "yield" | "ingredients" | "steps" | "notes"> &
  Partial<Pick<Entry, "description" | "optionalIngredients" | "minutes" | "maxMinutes" | "finish" | "release" | "equipment">>;

/** A choice shown above the weight input that changes the recipe along with it, such as the rice. */
export type ScalerChoice = {
  title: string;
  options: { id: string; label: string }[];
  defaultId: string;
  help: (id: string) => string;
};

export type CardScaler = {
  /** The word used in "Scale by … weight". */
  ingredient: string;
  label: string;
  defaultGrams: number;
  defaultUnit: WeightUnit;
  /** Names the batch shown while the input is empty or invalid. */
  fallback: string;
  presets: Record<WeightUnit, number[]>;
  choice?: ScalerChoice;
  /**
   * The single-batch limit for the chosen option. Past it the diary shows the batch plan: the
   * split as written, and an adjusted plan when one saves a batch. Built with lib/batch-plan.ts.
   * A pot-aware card (lib/card-pots.ts) answers for the pot it is given, and the 6-quart without one.
   */
  batch?: (choice?: string, vessel?: VesselId) => BatchLimit;
  /**
   * The plan the card opens on past the limit. The split as written unless the card records an
   * adjusted cook. A pot-aware card gives a function, because a cook is recorded in one pot.
   */
  defaultPlan?: BatchPlanId | ((vessel: VesselId) => BatchPlanId);
  scale: (grams: number, choice?: string, plan?: BatchPlanId, vessel?: VesselId) => ScaledCard;
  help: (grams: number, choice?: string, plan?: BatchPlanId, vessel?: VesselId) => string;
};

/** The plan a card opens on in this pot. */
export const openingPlan = (scaler: Pick<CardScaler, "defaultPlan"> | undefined, vessel: VesselId = defaultVesselId): BatchPlanId =>
  typeof scaler?.defaultPlan === "function" ? scaler.defaultPlan(vessel) : scaler?.defaultPlan ?? "tested";

const whole = (amount: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
const measures = "Spoon and cup measures are approximate.";
const perBatch = (count: number, grams: number) =>
  `this cooks in ${count} batches of about ${whole(grams)} g, and the amounts below are per batch.`;

const risotto: CardScaler = {
  ingredient: "mushroom",
  label: "Trimmed oyster mushroom weight",
  defaultGrams: risottoReferenceMushroomGrams,
  defaultUnit: "g",
  fallback: "500 g (1.1 lb)",
  presets: { g: [300, 400, risottoReferenceMushroomGrams, 700], lb: [0.5, 1, 1.5, 2] },
  scale: (grams) => scaleOysterMushroomRisotto(grams),
  help: (grams) => risottoHelp(grams, risottoOnePotGrams, "1 kg (2.2 lb)"),
};

function risottoHelp(grams: number, onePotGrams: number, onePot: string) {
  const batch = risottoBatches(grams, onePotGrams);
  return `Ingredients, servings, and directions update as you type. ${measures}${grams < risottoMinBatchGrams
    ? " Under 250 g, the rice and stock stay at 2 servings, so the risotto is milder."
    : ""}${batch.count > 1 ? ` More than ${onePot} passes the Half Fill line, so ${perBatch(batch.count, batch.grams)}` : ""}`;
}

// Version 4 keeps the mushroom weight input and adds a rice choice: the original Arborio and
// shallots, or jasmine rice and yellow onion.
const risottoWithRiceChoice: CardScaler = {
  ...risotto,
  choice: {
    title: "Which rice",
    options: risottoRiceOptions,
    defaultId: "arborio",
    help: risottoRiceHelp,
  },
  scale: (grams, rice) => scaleOysterMushroomRisotto(grams, rice === "jasmine" ? "jasmine" : "arborio"),
  help: (grams, rice) => rice === "jasmine"
    ? risottoHelp(grams, jasmineOnePotGrams, "800 g (1.8 lb) with jasmine’s extra stock")
    : risotto.help(grams),
};

const risottoWithYellowOnion: CardScaler = {
  ...risottoWithRiceChoice,
  choice: {
    title: "Which rice",
    options: [
      { id: "arborio", label: "Arborio rice" },
      { id: "jasmine", label: "Jasmine rice" },
    ],
    defaultId: "arborio",
    help: (rice) => rice === "jasmine"
      ? "Jasmine rice uses more stock and cooks for 10 minutes on High."
      : "Arborio rice cooks for 5 minutes on High.",
  },
};

const butterChicken: CardScaler = {
  ingredient: "thigh",
  label: "Raw boneless thigh weight",
  defaultGrams: butterChickenReferenceGrams,
  defaultUnit: "g",
  fallback: "1,361 g (3 lb)",
  presets: { g: [680, 907, butterChickenReferenceGrams, 1815], lb: [1.5, 2, 3, 4] },
  scale: (grams) => scaleButterChicken(grams),
  help: (grams) => {
    const batch = butterChickenBatches(grams);
    return `Ingredients, servings, and directions update as you type. ${measures}${batch.grams < 0.95 * butterChickenReferenceGrams
      ? " The stock stays at the 375 mL minimum, so simmer the sauce longer."
      : ""}${batch.count > 1 ? ` More than 4 lb (1.8 kg) doesn’t fit in one pot, so ${perBatch(batch.count, batch.grams)}` : ""}`;
  },
};

const butterChickenWithChoice: CardScaler = {
  ...butterChicken,
  choice: {
    title: "Sauce and batch size",
    defaultId: "fit",
    options: [{ id: "fit", label: "Fit in one batch" }, { id: "match", label: "True match" }],
    help: (mode) => mode === "match"
      ? "Keep the original sauce proportions, with at least 375 mL stock per pressure batch."
      : "Use less stock when needed and finish any reserved tomatoes after pressure cooking.",
  },
  scale: (grams, mode = "fit") => scaleButterChicken(grams, mode),
  help: (grams, mode) => {
    const batch = butterChickenPlan(grams, mode);
    return batch.count > 1
      ? `For this weight and sauce choice, ${perBatch(batch.count, batch.grams)}`
      : "One pressure batch planned. Check that the loaded pot is below PC MAX before sealing.";
  },
};

const wholeChicken: CardScaler = {
  ingredient: "chicken",
  label: "Whole chicken weight",
  defaultGrams: wholeChickenReferenceGrams,
  defaultUnit: "lb",
  fallback: "5¾ lb",
  presets: { g: [1814, 2268, 2495, 2722], lb: [4, 5, 5.5, 6] },
  scale: scaleWholeChicken,
  help: (grams) => {
    const pounds = grams / gramsPerPound;
    return `Set ${wholeChickenMinutes(grams)} minutes on High. Salt, spices, and directions update as you type, and the stock ingredients stay the same.${pounds > wholeChickenLargePounds + 0.005
      ? " A bird this large may not fit below PC MAX."
      : pounds < 3.995 ? " This is below the card’s 4 lb chart, so check the temperature early." : ""}`;
  },
};

const burgers: CardScaler = {
  ingredient: "beef",
  label: "Raw ground beef weight",
  defaultGrams: burgerReferenceGrams,
  defaultUnit: "g",
  fallback: "1,066 g (2.35 lb)",
  presets: { g: [454, 907, burgerReferenceGrams, 1361], lb: [1, 2, 2.35, 3] },
  scale: scaleAirFryerBurgers,
  help: (grams) => {
    const patties = burgerPatties(grams);
    return `${patties} ${patties > 1 ? "patties" : "patty"} of about ${whole(grams / patties)} g. The ${airFryerBurgers.minutes} minutes per batch stays the same.`;
  },
};

const bolognese: CardScaler = {
  ingredient: "beef",
  label: "Raw ground beef weight",
  defaultGrams: bologneseReferenceGrams,
  defaultUnit: "g",
  fallback: "1,066 g (2.35 lb)",
  presets: { g: [454, 907, bologneseReferenceGrams, 1361], lb: [1, 2, 2.35, 3] },
  scale: scaleThaiRedCurryBolognese,
  help: (grams) => {
    const batch = bologneseBatch(grams);
    return `Ingredients, servings, and directions update as you type. ${measures}${batch === "large"
      ? " A bigger batch takes longer to brown and to thicken."
      : batch === "small" ? " A smaller batch browns and thickens sooner." : ""}`;
  },
};

// Version 2: the same weight input and presets, with the stage groups, the tappable amounts, and
// equal batches past about 3 lb.
const stagedBolognese: CardScaler = {
  ...bolognese,
  presets: { g: [454, 907, bologneseReferenceGrams, 1361, 1814], lb: [1, 2, 2.35, 3, 4] },
  batch: () => bologneseBatchLimit,
  scale: (grams, _choice, plan) => scaleThaiRedCurryBologneseByStage(grams, plan),
  help: (grams) => {
    const size = bologneseBatchSize(grams);
    return `Ingredients, servings, and directions update as you type. Tap a highlighted ingredient in the directions to see its amounts. ${measures}${size === "large"
      ? " A bigger batch takes longer to brown and to thicken."
      : size === "small" ? " A smaller batch browns and thickens sooner." : ""}`;
  },
};

const meatballs: CardScaler = {
  ingredient: "meat",
  label: "Raw meat weight, sausage plus beef",
  defaultGrams: meatballReferenceGrams,
  defaultUnit: "lb",
  fallback: "3.25 lb",
  // 1,475 g is the card's 454 g of sausage plus 1,021 g of beef.
  presets: { g: [907, 1361, 1475, 1814], lb: [2, 3, 3.25, 4] },
  scale: scaleSausageBeefMeatballs,
  help: (grams) => `About ${meatballCount(grams)} at 2 tbsp each. Every Crispi load takes the same 16–18 minutes, so more meat means more loads. ${measures}`,
};

// Version 2 has the same input and amounts, with 55–70 g (about ¼ cup) meatballs and the loads counted.
/** "8–10 servings" of about 4 meatballs each, for Version 4's help. */
const servingsText = (grams: number) => {
  const [fewest, most] = meatballServings(grams);
  return `${fewest === most ? most : `${fewest}–${most}`} ${most === 1 ? "serving" : "servings"}`;
};

const quarterCupMeatballs: CardScaler = {
  ...meatballs,
  scale: scaleQuarterCupMeatballs,
  help: (grams) => `About ${quarterCupMeatballCount(grams)} at 55–70 g (about ¼ cup) each. A Crispi load holds 16–20, so plan on ${crispiLoads(grams)} of 16–18 minutes. ${measures}`,
};

// Version 7 of the oxtail card has the same weight input as Versions 4–6 (wired in app/diary.tsx),
// now with a batch plan. The broth is already concentrated as written, so past about 2 kg it splits.
const oxtail: CardScaler = {
  ingredient: "oxtail",
  label: "Frozen oxtail weight",
  defaultGrams: oxtailReferenceGrams,
  defaultUnit: "g",
  fallback: "original 1,955 g (4.31 lb)",
  presets: { g: [454, 907, 1361, oxtailReferenceGrams], lb: [1, 2, 3, 4.31] },
  batch: () => oxtailBatchLimit,
  scale: (grams) => scaleKoreanOxtailSoupByStage(grams),
  help: () => `Ingredients, servings, directions, and timing update as you type. Tap a highlighted ingredient in the directions to see its amounts. ${measures}`,
};

// Each input belongs to the version it was built with, so earlier and personal versions keep
// their saved text.
const scalers: Record<string, CardScaler | undefined> = {
  [`${oysterMushroomRisottoId}:3`]: risotto,
  [`${oysterMushroomRisottoId}:4`]: risottoWithRiceChoice,
  [`${oysterMushroomRisottoId}:5`]: {
    ...risottoWithRiceChoice,
    scale: (grams, rice) => scaleOysterMushroomRisotto(grams, rice === "jasmine" ? "jasmine" : "arborio", 5),
  },
  [`${oysterMushroomRisottoId}:6`]: {
    ...risottoWithRiceChoice,
    scale: (grams, rice) => scaleOysterMushroomRisotto(grams, rice === "jasmine" ? "jasmine" : "arborio", 6),
  },
  [`${oysterMushroomRisottoId}:7`]: {
    ...risottoWithRiceChoice,
    scale: (grams, rice) => scaleOysterMushroomRisotto(grams, rice === "jasmine" ? "jasmine" : "arborio", 7),
  },
  [`${oysterMushroomRisottoId}:8`]: {
    ...risottoWithYellowOnion,
    scale: (grams, rice) => scaleOysterMushroomRisotto(grams, rice === "jasmine" ? "jasmine" : "arborio", 8),
  },
  [`${oysterMushroomRisottoId}:9`]: {
    ...risottoWithYellowOnion,
    scale: (grams, rice) => scaleOysterMushroomRisotto(grams, rice === "jasmine" ? "jasmine" : "arborio", 9),
  },
  [`${oysterMushroomRisottoId}:10`]: {
    ...risottoWithYellowOnion,
    scale: (grams, rice) => scaleOysterMushroomRisotto(grams, rice === "jasmine" ? "jasmine" : "arborio", 10),
  },
  [`${oysterMushroomRisottoId}:11`]: {
    ...risottoWithYellowOnion,
    scale: (grams, rice) => scaleOysterMushroomRisotto(grams, rice === "jasmine" ? "jasmine" : "arborio", 11),
    help: (grams, rice) => rice === "jasmine"
      ? risottoHelp(grams, higherLiquidJasmineOnePotGrams, `${higherLiquidJasmineOnePotGrams} g with jasmine’s extra liquid`)
      : risottoHelp(grams, higherLiquidArborioOnePotGrams, `${higherLiquidArborioOnePotGrams} g with the extra liquid`),
  },
  // Version 12: the same rice choice and weights, with the batch plan past the Half Fill limit.
  // Rice has no adjusted plan, so the plan only splits into batches as written.
  [`${oysterMushroomRisottoId}:12`]: {
    ...risottoWithYellowOnion,
    batch: (rice) => risottoBatchLimit(rice === "jasmine" ? "jasmine" : "arborio"),
    scale: (grams, rice) => scaleOysterMushroomRisottoByStage(grams, rice === "jasmine" ? "jasmine" : "arborio"),
    help: (grams) => `Ingredients, servings, and directions update as you type. Tap a highlighted ingredient in the directions to see its amounts. ${measures}${grams < risottoMinBatchGrams
      ? " Under 250 g, the rice and stock stay at 2 servings, so the risotto is milder."
      : ""}`,
  },
  [`${oysterMushroomRisottoId}:13`]: {
    ...risottoWithYellowOnion,
    batch: (rice) => risottoBatchLimit(rice === "jasmine" ? "jasmine" : "arborio"),
    scale: (grams, rice) => scaleOysterMushroomRisottoByStage(grams, rice === "jasmine" ? "jasmine" : "arborio", 13),
    help: (grams) => `Ingredients, servings, and directions update as you type. Tap a highlighted ingredient in the directions to see its amounts. ${measures}${grams < risottoMinBatchGrams
      ? " Under 250 g, the rice and stock stay at 2 servings, so the risotto is milder."
      : ""}`,
  },
  // Version 14: Version 13's card worked out for the pot it is given (lib/card-pots.ts). Rice has no
  // adjusted plan in any pot, so past the pot's Half Fill line the card still only splits.
  [`${oysterMushroomRisottoId}:14`]: {
    ...risottoWithYellowOnion,
    batch: (rice, vessel) => risottoPotLimit(vessel, rice === "jasmine" ? "jasmine" : "arborio"),
    scale: (grams, rice, _plan, vessel) => scaleOysterMushroomRisottoByStage(grams, rice === "jasmine" ? "jasmine" : "arborio", 13, vessel),
    help: (grams, rice, _plan, vessel) => `Ingredients, servings, and directions update as you type. Tap a highlighted ingredient in the directions to see its amounts. ${measures}${risottoSmallBatchHelp(grams, rice === "jasmine" ? "jasmine" : "arborio", vessel)}`,
  },
  "classic-instant-pot-butter-chicken:4": butterChicken,
  "classic-instant-pot-butter-chicken:5": butterChickenWithChoice,
  "classic-instant-pot-butter-chicken:6": {
    ...butterChickenWithChoice,
    scale: (grams, mode = "fit") => scaleButterChicken(grams, mode, true),
  },
  "classic-instant-pot-butter-chicken:7": {
    ...butterChickenWithChoice,
    defaultGrams: butterChickenCookedGrams,
    defaultUnit: "lb",
    fallback: "2,404 g (5.3 lb)",
    presets: { g: [1361, 1815, butterChickenCookedGrams], lb: [3, 4, 5.3] },
    choice: {
      ...butterChickenWithChoice.choice!,
      help: (mode) => mode === "match"
        ? "Keep scaled stock and all tomatoes in the pressure stage; split into batches as needed. Tomatoes round to whole 28 oz cans within 15%."
        : "Use about 612 g stock per pressure batch. Try one full 28 oz tomato can before cooking and reserve the rest for reduction, as observed at 5.3 lb. Check PC MAX.",
    },
    scale: (grams, mode = "fit") => scaleButterChicken(grams, mode, false, true),
    help: (grams, mode) => {
      const batch = butterChickenCanPlan(grams, mode);
      return batch.count > 1
        ? `For this weight and sauce choice, ${perBatch(batch.count, batch.grams)} Check each loaded pot below PC MAX.`
        : "Check the loaded pot below PC MAX; hold back more tomato or split the chicken if needed. The 5.3 lb fit is a cooking observation. Stock and can measures are approximate.";
    },
  },
  // Version 8: the batch plan replaces the always-visible sauce choice and appears past about 3.75 lb.
  "classic-instant-pot-butter-chicken:8": {
    ingredient: "thigh",
    label: "Raw boneless thigh weight",
    defaultGrams: butterChickenCookedGrams,
    defaultUnit: "lb",
    fallback: "2,404 g (5.3 lb)",
    presets: { g: [butterChickenReferenceGrams, 1815, butterChickenCookedGrams], lb: [3, 4, 5.3] },
    batch: () => butterChickenBatchLimit,
    defaultPlan: "adjusted",
    scale: (grams, _choice, plan) => scaleButterChickenByStage(grams, plan),
    help: () => `Ingredients, servings, and directions update as you type. Tap a highlighted ingredient in the directions to see its amounts. ${measures}`,
  },
  // Version 9: the same card worked out for the pot it is given (lib/card-pots.ts). It opens on the
  // adjusted batch only in a pot with a recorded adjusted cook, which is the 6-quart.
  "classic-instant-pot-butter-chicken:9": {
    ingredient: "thigh",
    label: "Raw boneless thigh weight",
    defaultGrams: butterChickenCookedGrams,
    defaultUnit: "lb",
    fallback: "2,404 g (5.3 lb)",
    presets: { g: [butterChickenReferenceGrams, 1815, butterChickenCookedGrams], lb: [3, 4, 5.3] },
    batch: (_choice, vessel) => butterChickenPotLimit(vessel),
    defaultPlan: (vessel) => butterChickenAdjustedCookedIn.includes(vessel) ? "adjusted" : "tested",
    scale: (grams, _choice, plan, vessel) => scaleButterChickenByStage(grams, plan, vessel),
    help: () => `Ingredients, servings, and directions update as you type. Tap a highlighted ingredient in the directions to see its amounts. ${measures}`,
  },
  // Pot roast Versions 4-7 keep their own input in app/diary.tsx. Version 8 uses this one, with the batch plan.
  [`${potRoastId}:8`]: {
    ingredient: "chuck roast",
    label: "Raw boneless chuck roast weight, before trimming",
    defaultGrams: defaultPotRoastGrams,
    defaultUnit: "lb",
    fallback: "5 lb",
    presets: { g: [potRoastReferenceGrams, Math.round(defaultPotRoastGrams)], lb: [3.84, defaultPotRoastPounds] },
    batch: () => potRoastBatchLimit,
    scale: (grams, _choice, plan) => scalePotRoastByStage(grams, plan),
    help: (grams, _choice, plan) => `Ingredients, servings, and directions update as you type. Tap a highlighted ingredient in the directions to see its amounts. ${measures}${potRoastScalingHelp(grams, plan)}`,
  },
  // Version 9: the same card worked out for the pot it is given (lib/card-pots.ts). No adjusted cook
  // has been recorded in any pot, so it opens on the split as written in each of them.
  [`${potRoastId}:9`]: {
    ingredient: "chuck roast",
    label: "Raw boneless chuck roast weight, before trimming",
    defaultGrams: defaultPotRoastGrams,
    defaultUnit: "lb",
    fallback: "5 lb",
    presets: { g: [potRoastReferenceGrams, Math.round(defaultPotRoastGrams)], lb: [3.84, defaultPotRoastPounds] },
    batch: (_choice, vessel) => potRoastPotLimit(vessel),
    scale: (grams, _choice, plan, vessel) => scalePotRoastByStage(grams, plan, vessel),
    help: (grams, _choice, plan, vessel) => `Ingredients, servings, and directions update as you type. Tap a highlighted ingredient in the directions to see its amounts. ${measures}${potRoastScalingHelp(grams, plan, vessel)}`,
  },
  [`${koreanOxtailSoupId}:7`]: oxtail,
  [`${koreanOxtailSoupId}:8`]: { ...oxtail, scale: (grams) => scaleKoreanOxtailSoupWithDayTotal(grams) },
  // Version 9: past about 2 kg the cook can choose one adjusted batch, up to about 5 lb per pot. The
  // card opens on the recommended split, because no adjusted cook has been recorded.
  [`${koreanOxtailSoupId}:9`]: {
    ...oxtail,
    batch: () => oxtailBatchChoice,
    scale: (grams, _choice, plan) => scaleKoreanOxtailSoupWithBatchChoice(grams, plan),
  },
  // Version 10: the same card worked out for the pot it is given (lib/card-pots.ts). It opens on the
  // split in every pot, because no adjusted cook has been recorded in any.
  [`${koreanOxtailSoupId}:10`]: {
    ...oxtail,
    batch: (_choice, vessel) => oxtailPotLimit(vessel),
    scale: (grams, _choice, plan, vessel) => scaleKoreanOxtailSoupWithBatchChoice(grams, plan, vessel),
  },
  "garlic-herb-whole-chicken-and-stock:2": wholeChicken,
  // Version 3: the same weight input with the stage groups and tappable amounts. One bird is one batch,
  // so the help states the largest bird instead of a batch plan.
  "garlic-herb-whole-chicken-and-stock:3": {
    ...wholeChicken,
    scale: scaleWholeChickenByStage,
    help: (grams) => {
      const pounds = grams / gramsPerPound;
      return `Set ${wholeChickenMinutes(grams)} minutes on High. Salt, spices, and directions update as you type, and the stock ingredients stay the same. Tap a highlighted ingredient in the directions to see its amounts. The card plans for a bird up to about ${wholeChickenLargePounds} lb (${whole(wholeChickenLargeGrams)} g) in the 6-quart pot.${pounds > wholeChickenLargePounds + 0.005
        ? " A bird this large may not fit below PC MAX, so check the loaded pot or choose a smaller bird."
        : pounds < 3.995 ? " This is below the card’s 4 lb chart, so check the temperature early." : ""} ${measures}`;
    },
  },
  "garlic-herb-whole-chicken-and-stock:4": {
    ...wholeChicken,
    scale: scaleWholeChickenWithCrispingFat,
    help: (grams) => {
      const pounds = grams / gramsPerPound;
      return `Set ${wholeChickenMinutes(grams)} minutes on High. Salt, spices, and directions update as you type, and the stock ingredients stay the same. Tap a highlighted ingredient in the directions to see its amounts. The card plans for a bird up to about ${wholeChickenLargePounds} lb (${whole(wholeChickenLargeGrams)} g) in the 6-quart pot.${pounds > wholeChickenLargePounds + 0.005
        ? " A bird this large may not fit below PC MAX, so check the loaded pot or choose a smaller bird."
        : pounds < 3.995 ? " This is below the card’s 4 lb chart, so check the temperature early." : ""} ${measures}`;
    },
  },
  // Version 5: the same card worked out for the pot it is given (lib/card-pots.ts). One bird is one
  // batch in every pot, so there is still no batch limit. The help says what the 6 lb size means there.
  "garlic-herb-whole-chicken-and-stock:5": {
    ...wholeChicken,
    scale: (grams, _choice, _plan, vessel) => scaleWholeChickenInPot(grams, vessel),
    help: (grams, _choice, _plan, vessel) => `Set ${wholeChickenMinutes(grams)} minutes on High. Salt, spices, and directions update as you type, and the stock ingredients stay the same. Tap a highlighted ingredient in the directions to see its amounts. ${wholeChickenSizeHelp(grams, vessel)} ${measures}`,
  },
  "air-fryer-burgers:4": burgers,
  // Version 5: the same input with the list grouped by stage. Loads share one prep, so there is no batch limit.
  "air-fryer-burgers:5": {
    ...burgers,
    scale: scaleAirFryerBurgersByStage,
    help: (grams) => {
      const patties = burgerPatties(grams);
      return `${patties} ${patties > 1 ? "patties" : "patty"} of about ${whole(grams / patties)} g, cooked in single-layer loads of ${airFryerBurgers.minutes} minutes each. More patties just add loads. Tap a highlighted ingredient in the directions to see its amounts. ${measures}`;
    },
  },
  [`${thaiRedCurryBologneseId}:1`]: bolognese,
  [`${thaiRedCurryBologneseId}:2`]: stagedBolognese,
  // Version 3 adds one fuller pot past about 3 lb, without the water and with the pasta kept out of
  // the sauce pot. The card opens on the split, because no one-pot cook has been recorded.
  [`${thaiRedCurryBologneseId}:3`]: {
    ...stagedBolognese,
    batch: () => bologneseBatchChoice,
    scale: (grams, _choice, plan) => scaleThaiRedCurryBologneseByStage(grams, plan, bologneseBatchChoice),
    help: (grams, choice, plan) => {
      const rounds = bologneseRounds(grams, plan);
      return rounds
        ? `Ingredients, servings, directions, and times update as you type. Tap a highlighted ingredient in the directions to see its amounts. ${measures} Brown the beef in two rounds of about ${rounds.beef}, and boil the macaroni in two rounds of about ${rounds.macaroni}.`
        : stagedBolognese.help(grams, choice, plan);
    },
  },
  [`${sausageBeefMeatballsId}:1`]: meatballs,
  [`${sausageBeefMeatballsId}:2`]: quarterCupMeatballs,
  // Version 3: the same input and amounts with the list grouped by stage. Loads share one mix, so there is no batch limit.
  [`${sausageBeefMeatballsId}:3`]: {
    ...quarterCupMeatballs,
    scale: scaleSausageBeefMeatballsByStage,
    help: (grams) => `About ${quarterCupMeatballCount(grams)} at 55–70 g (about ¼ cup) each. A Crispi load holds 16–20, so plan on ${crispiLoads(grams)} of 16–18 minutes from the one mix. More meat just adds loads. Tap a highlighted ingredient in the directions to see its amounts. ${measures}`,
  },
  [`${sausageBeefMeatballsId}:4`]: {
    ...quarterCupMeatballs,
    scale: scaleSausageBeefMeatballsWithPasta,
    help: (grams) => `About ${quarterCupMeatballCount(grams)} at 55–70 g (about ¼ cup) each, or ${servingsText(grams)} of 4. A Crispi load holds 16–20, so plan on ${crispiLoads(grams)} of 16–18 minutes from the one mix. More meat just adds loads. Tap a highlighted ingredient in the directions to see its amounts. ${measures}`,
  },
  // The pancakes scale from the dry wheat berries. One blend is at most what Vitamix's flour recipe
  // grinds at once, and past it the batter splits into equal blends as written. A blender has no
  // adjusted plan.
  [`${wholeWheatBlenderPancakesId}:1`]: {
    ingredient: "wheat berry",
    label: "Dry whole wheat berry weight",
    defaultGrams: pancakeReferenceGrams,
    defaultUnit: "g",
    fallback: "saved 227 g (½ lb)",
    presets: { g: [113, pancakeReferenceGrams, 340, 454], lb: [0.25, 0.5, 0.75, 1] },
    batch: () => pancakeBlenderLimit,
    scale: (grams, _choice, plan) => scaleWholeWheatBlenderPancakes(grams, plan),
    help: (grams) => pancakeWeightHelp(grams),
  },
  // The seafood pancakes scale from the frozen seafood weight, and the card opens on a whole 12 oz bag.
  // One bowl makes up to 4 pancakes. Past that the batch splits as written, because salted batter turns
  // watery while it waits.
  [`${koreanSeafoodPancakesId}:1`]: {
    ingredient: "seafood",
    label: "Frozen seafood mix weight",
    defaultGrams: seafoodBagGrams,
    defaultUnit: "g",
    fallback: "340 g (one 12 oz bag)",
    presets: { g: [227, seafoodBagGrams, 454, 680], lb: [0.5, 0.75, 1, 1.5] },
    batch: () => seafoodPancakeLimit,
    scale: (grams, _choice, plan) => scaleKoreanSeafoodPancakes(grams, plan),
    help: (grams) => seafoodPancakeHelp(grams),
  },
  // The mashed potatoes scale from the peeled potato weight. Only the boiling is limited by the pot, and
  // the rest is one prep, so there is no batch limit: past one pot the card says how many to boil in.
  [`${garlicButterMashedPotatoesId}:1`]: {
    ingredient: "potato",
    label: "Peeled potato weight",
    defaultGrams: mashedPotatoReferenceGrams,
    defaultUnit: "g",
    fallback: "saved 1,866 g (4.11 lb)",
    // The lb figure is the saved 1,866 g to four places, so the button is marked when lb is chosen.
    presets: { g: [933, 1361, mashedPotatoReferenceGrams, onePotPotatoGrams], lb: [2, 3, 4.1138, 6] },
    scale: scaleGarlicButterMashedPotatoes,
    help: mashedPotatoHelp,
  },
};

export const cardScaler = (recipeId: string, version: number): CardScaler | undefined =>
  scalers[`${recipeId}:${version}`];
