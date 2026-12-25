import { z } from "zod";
import { airFryerBurgers, airFryerBurgersByWeight, airFryerBurgersWithCheese, airFryerBurgersWithMeasuredSeasoning, stagedAirFryerBurgers } from "./air-fryer-burgers";
import { berryKefirSmoothie, berryKefirSmoothieByGlasses, berryKefirSmoothieByServings, berryKefirSmoothieId } from "./berry-kefir-smoothie";
import { canFriendlyButterChicken, classicButterChicken, classicButterChickenByWeight, classicButterChickenWithBatchChoice, potAwareButterChicken, stagedButterChicken, weighedTurmericButterChicken } from "./butter-chicken";
import { cajunBlackenedSalmonId, cajunBlackenedSalmonLongerRoast, cajunBlackenedSalmonRecipe, cajunBlackenedSalmonSheetPan, salmonWithLeastSheetOil, stagedCajunBlackenedSalmon } from "./cajun-blackened-salmon";
import { garlicButterMashedPotatoes, garlicButterMashedPotatoesId } from "./garlic-butter-mashed-potatoes";
import { hamBroccoliQuiche, hamBroccoliQuicheId, hamBroccoliQuicheOneOrTwo, hamBroccoliQuicheWithPrebakedCrust, hamBroccoliQuicheWithThreeBroccoliCrowns, hamBroccoliQuicheWithWeighedGreenOnions, hamBroccoliQuicheWithWholeSpamCan, stagedHamBroccoliQuiche } from "./ham-broccoli-quiche";
import { hardBoiledEggsWithTimeline, potAwareHardBoiledEggs, stagedHardBoiledEggs } from "./hard-boiled-eggs";
import { koreanOxtailSoup, koreanOxtailSoupHalfBatches, koreanOxtailSoupId, koreanOxtailSoupScaled, koreanOxtailSoupServeFirst, koreanOxtailSoupStaged, koreanOxtailSoupWithBatchChoice, koreanOxtailSoupWithDayTotal, koreanOxtailSoupWithPotChoice, koreanOxtailSoupWithRadish, koreanOxtailSoupWithRedRadishes } from "./korean-oxtail-soup";
import { koreanSeafoodPancakes, koreanSeafoodPancakesId } from "./korean-seafood-pancakes";
import { mexicanPintoBeans, mexicanPintoBeansFourCups, mexicanPintoBeansId, mexicanPintoBeansLessBroth, mexicanPintoBeansOriginal, mexicanPintoBeansPotAware, mexicanPintoBeansStaged } from "./mexican-pinto-beans";
import { oysterMushroomRisotto, oysterMushroomRisottoButterMeasures, oysterMushroomRisottoByWeight, oysterMushroomRisottoFinishByBatch, oysterMushroomRisottoHigherLiquid, oysterMushroomRisottoId, oysterMushroomRisottoOriginal, oysterMushroomRisottoRiceChoice, oysterMushroomRisottoSaltedButter, oysterMushroomRisottoSeasoned, oysterMushroomRisottoStockToBuy, oysterMushroomRisottoWineSubstitute, oysterMushroomRisottoYellowOnion, potAwareOysterMushroomRisotto, stagedOysterMushroomRisotto } from "./oyster-mushroom-risotto";
import { potAwarePlainChicken, stagedPlainBoiledChicken } from "./plain-boiled-chicken";
import { plainChickenDraft } from "./plain-chicken-draft";
import { defaultPotRoastGrams, potAwarePotRoast, potRoastBrothVersion, potRoastId, potRoastSeasonings, potRoastSteamerVersion, scalePotRoast, stagedPotRoast } from "./pot-roast";
import { potRoastDraft } from "./pot-roast-draft";
import { type RecipePhoto, recipePhotos } from "./recipe-photos";
import { potAwareRotisserieChickenStock, rotisserieChickenStock, rotisserieChickenStockId, stagedRotisserieChickenStock } from "./rotisserie-chicken-stock";
import { sausageBeefMeatballs, sausageBeefMeatballsId, sausageBeefMeatballsQuarterCup, sausageBeefMeatballsWithPasta, stagedSausageBeefMeatballs } from "./sausage-beef-meatballs";
import { potAwareSesameGarlicGreens, sesameGarlicGreensId, sesameGarlicGreensRecipe, sesameGarlicGreensStandard, sesameGarlicGreensWithGochugaru, sesameGarlicGreensWithSoybeanSprouts, sesameGarlicGreensWithSugarAndVinegar, stagedSesameGarlicGreens } from "./sesame-garlic-greens";
import { sourdoughWhiteBread, sourdoughWhiteBreadId, sourdoughWhiteBreadLessWater } from "./sourdough-white-bread";
import { stagedThaiRedCurryBolognese, thaiRedCurryBolognese, thaiRedCurryBologneseId, thaiRedCurryBologneseWithBatchChoice } from "./thai-red-curry-bolognese";
import { potAwareWholeChicken, stagedWholeChicken, wholeChickenStock, wholeChickenStockByWeight, wholeChickenWithCrispingFat } from "./whole-chicken";
import { wholeWheatBlenderPancakes, wholeWheatBlenderPancakesId } from "./whole-wheat-blender-pancakes";

export const categories = ["Breakfast", "Side dish", "Main dish", "Soup", "Snack", "Dessert", "Other"] as const;
export const pressures = ["High", "Low", "Not applicable"] as const;
export const warmOptions = ["Off", "On", "Not applicable"] as const;
export const modes = ["Custom", "Preset"] as const;
export const cookingMethods = ["Instant Pot", "Oven", "Stovetop", "Other"] as const;

const optionalText = (max: number) => z.string().trim().max(max);
const requiredText = (max: number) => optionalText(max).min(1);

export const entrySchema = z.object({
  title: requiredText(100),
  category: z.enum(categories),
  description: requiredText(500),
  yield: optionalText(80),
  program: requiredText(80),
  cookingMethod: z.enum(cookingMethods).optional(),
  temperature: optionalText(40).optional(),
  mode: z.enum(modes),
  pressure: z.enum(pressures),
  minutes: z.number().int().min(0).max(1440),
  maxMinutes: z.number().int().min(0).max(1440).optional(),
  release: requiredText(180),
  keepWarm: z.enum(warmOptions),
  finish: optionalText(180),
  equipment: optionalText(180),
  ingredients: z.array(requiredText(300)).min(1).max(60),
  optionalIngredients: z.array(requiredText(300)).min(1).max(60).optional(),
  // Step mentions carry their ingredient lines, so a step can run longer than it reads.
  steps: z.array(requiredText(2000)).min(1).max(60),
  notes: optionalText(2000),
  change: optionalText(500),
  source: optionalText(500).refine((url) => {
    if (!url) return true;
    try { return ["https:", "http:"].includes(new URL(url).protocol); }
    catch { return false; }
  }),
  draft: optionalText(20000),
}).refine(({ minutes, maxMinutes }) => maxMinutes === undefined || maxMinutes > minutes, { path: ["maxMinutes"] });

export type Entry = z.infer<typeof entrySchema>;
export type Version = { number: number; entry: Entry; savedAt?: string; publishedOn?: string };
export type Recipe = { id: string; image?: RecipePhoto; illustration: "egg" | "fish" | "rice" | "potato" | "pot" | "glass"; versions: Version[] };
export type SaveResult = { recipe: Recipe; version: number };

export function cookTimeLabel({ minutes, maxMinutes }: Entry) {
  return `${minutes}${maxMinutes === undefined ? "" : `–${maxMinutes}`} min`;
}

export function cookingSettingsTitle({ cookingMethod = "Instant Pot" }: Pick<Entry, "cookingMethod">) {
  return cookingMethod === "Other" ? "Cooking settings" : `${cookingMethod} settings`;
}

const potRoast: Entry = {
  title: "Ultimate Instant Pot pot roast",
  category: "Main dish",
  description: "A 3.84 lb chuck roast with an overnight dry brine, Yukon Gold potatoes, carrots, and concentrated beef gravy. Allow 12–24 hours to brine and about 2½–3 hours on cooking day, plus extra time if the beef needs it.",
  yield: "6–8 servings",
  program: "Pressure Cook",
  mode: "Custom",
  pressure: "High",
  minutes: 60,
  release: "Full natural release for the beef",
  keepWarm: "Off",
  finish: "Vegetables: High for 4 min, then quick release",
  equipment: "6-quart Instant Pot Pro, wire rack, rimmed tray, and food thermometer",
  ingredients: [
    "1,742 g (3.84 lb) boneless chuck roast",
    "12.2 g (about 2 tsp) fine iodized salt for the overnight dry brine",
    "680 g (1½ lb) Yukon Gold potatoes",
    "500 g (about 6–7 medium) carrots",
    "250 g (about 1 large) yellow onion",
    "120 g (about 3 stalks) celery",
    "About 18 g (6 cloves) garlic",
    "28 g (2 tbsp) avocado oil",
    "About 360 g (1½ US cups) low-sodium beef stock, plus water or stock as needed to reach 375 mL",
    "34 g (2 tbsp) Worcestershire sauce",
    "32 g (2 tbsp) tomato paste",
    ...potRoastSeasonings(),
    "28 g (2 tbsp) unsalted butter",
    "16 g (2 tbsp) cornstarch",
    "45 g (3 tbsp) cold water for the slurry",
    "10 g (2 tsp) red wine vinegar",
  ],
  steps: [
    "Day 1 · Divide and trim. Pat the chuck dry without rinsing. Divide it along the natural seams into 2–3 large pieces, ideally 2–2½ inches thick. Trim excess hard exterior fat and leave the internal marbling and connective tissue.",
    "Day 1 · Salt. Rub 12.2 g fine iodized salt (0.7% of the original roast weight) over all exposed surfaces. Save the pepper, MSG, and other seasonings for cooking day.",
    "Day 1 · Refrigerate. Put the beef on a wire rack over a rimmed tray. Refrigerate uncovered on the bottom shelf for 12–24 hours at or below 40°F (4°C). Cook without rinsing or salting it again.",
    "Day 2 · Prep. Cut the potatoes into roughly 2-inch chunks and the carrots into 1½–2-inch pieces. Roughly dice the onion and celery and mince the garlic. Set the potatoes and carrots aside until the beef is done.",
    "Sear. Preheat Sauté on High and add 28 g (2 tbsp) avocado oil. Blot the beef dry if needed. Working in batches, sear for 4–5 minutes per broad side and 1–2 minutes on the edges. Transfer the beef to a dish.",
    "Build the braise. Sauté the onion and celery in the drippings for 4–5 minutes. Add garlic and tomato paste and cook 1 minute. Measure the stock and top up with water or stock to 375 mL of thin liquid, then pour it in and scrape the bottom clean. Stir in the Worcestershire, beef base, pepper, MSG, garlic powder, onion powder, thyme, rosemary, and bay leaves. Return the beef and its juices. The liquid can sit below the top of the meat.",
    "Pressure cook the beef. Cancel Sauté. Lock the lid, set the switch to Seal, and select custom Pressure Cook on High for 60 minutes. Turn Keep Warm and Reminder off. Press Start.",
    "Release pressure naturally. Leave the cooker sealed until the pressure pin drops on its own. Allow roughly 20–40 minutes, or longer if needed.",
    "Check tenderness. The beef should reach at least 145°F (63°C) with a 3-minute rest and should pull apart readily when you twist a fork in the thickest piece. If almost tender, gently braise for 20–40 minutes on Slow Cook High with the lid vented, or on low Sauté with the lid off, aiming for 190–200°F (88–93°C) in the liquid. If still tough, pressure cook on High for another 10 minutes and release naturally. If already tender, stop cooking even if it seems a little dry.",
    "Pressure cook the vegetables. Transfer the beef to a covered dish with a splash of broth. Add the potatoes and carrots to the pot, checking the liquid minimum and pressure-cooking fill line. Cook on High for 4 minutes and quick-release. Lift the vegetables out once tender, or simmer them briefly if needed.",
    "Reduce and thicken the gravy. Remove bay leaves and skim excess fat. Simmer uncovered on Sauté for 10–15 minutes. Mix 16 g (2 tbsp) cornstarch with 45 g (3 tbsp) cold water and stir in enough slurry to thicken. Simmer 1–2 minutes. Stir in the butter and vinegar, then adjust salt and pepper to taste.",
    "Rest and serve. Cancel Sauté. Spoon the hot gravy over the beef and rest it in the pot for 10–15 minutes without boiling. Serve in large chunks with the potatoes and carrots.",
  ],
  notes: "Cooking-day timing: Prep and searing 25–35 min, braising liquid 5–10 min, come to pressure 10–15 min, beef 60 min, natural release 20–40 min, vegetables 10–15 min including pressure build, gravy 10–15 min plus thickening, and rest 10–15 min. Optional extra braising adds 20–40 min. Start checking the beef after the first natural release. The cut thickness and tenderness determine whether it needs more time.",
  change: "",
  source: "",
  draft: potRoastDraft,
};

const balancedPotRoastAmounts = new Map([
  ["250 g (about 1 large) yellow onion", "300 g (about 1¼ large) yellow onion"],
  ["120 g (about 3 stalks) celery", "160 g (about 4 stalks) celery"],
]);

const balancedPotRoast: Entry = {
  ...potRoast,
  ingredients: potRoast.ingredients.map((ingredient) => balancedPotRoastAmounts.get(ingredient) ?? ingredient),
  change: "Increased celery to 4 stalks (about 160 g) and yellow onion to 300 g (about 1¼ large).",
};

const timedReleasePotRoast: Entry = {
  ...balancedPotRoast,
  description: "A 3.84 lb chuck roast with an overnight dry brine, Yukon Gold potatoes, carrots, and concentrated beef gravy. Allow 12–24 hours to brine and about 3 hr 5 min on cooking day, plus extra time if needed.",
  release: "Beef: full natural or 30 min natural, then vent if suitable",
  steps: balancedPotRoast.steps.map((step, index) =>
    index === 7
      ? "Release pressure. Leave the cooker sealed after the cook timer ends. For full natural release, wait for the float valve to drop. For the timed option with thin, non-greasy broth, start a separate 30-minute timer, then switch to Vent if pressure remains and your model allows it. If the float valve drops before 30 minutes, proceed. If liquid sputters, switch back to Seal and let the remaining pressure release naturally. Open only after the float valve drops."
      : step
  ),
  notes: "Cooking-day estimate with a 30-minute release: 3 hr 5 min. Prep and searing 30 min, build the braise 10 min, come to pressure 15 min, beef 60 min, natural release 30 min, vegetables 15 min including pressure build, gravy 15 min, and rest 10 min. Allow extra time for full natural release or if the beef needs more cooking. Use full natural release if the batch is fatty, thick, or foamy. Finish and thicken the gravy after pressure cooking.",
  change: "Added a 30-minute timed release option for the beef and updated the cooking-day estimate. The beef and vegetable cook settings and Version 2 ingredient amounts carry forward.",
};

const potRoastBeefTiming = "Beef timing per batch from Start: roughly 15–20 min to pressurize, 60 min on High, and 20–40 min for full natural release, or about 95–120 min total. Use the 95-minute phone timer to check in. Start the separate 30-minute release timer at the cooker’s cycle end if using the timed option. Wait for the float valve before opening. A fuller or fattier batch can take longer.";

const scalablePotRoast: Entry = {
  ...timedReleasePotRoast,
  ...scalePotRoast(defaultPotRoastGrams, potRoastSteamerVersion),
  finish: "Vegetables: High for 4 min over fresh water, then quick release if suitable",
  equipment: "6-quart Instant Pot Pro, wire rack, rimmed tray, steamer basket, and food thermometer",
  notes: `${potRoastBeefTiming}\n\nFor one batch, plan on another 40–50 min for prep, searing, and building the braise, 15–20 min to steam the vegetables including pressure build and release, and about 25–30 min for the gravy and rest. Add time for extra batches or if the beef needs more cooking. Keep the same beef cook time for pieces about 2–2½ inches thick.`,
  change: "Added a raw chuck roast weight input in pounds and grams, starting at 5 lb. Scaled the brine, produce, seasonings, and gravy. Added fill-line and batch instructions and steamed the vegetables separately over fresh water.",
};

const potRoastWithBrothCookedVegetables: Entry = {
  ...scalablePotRoast,
  ...scalePotRoast(defaultPotRoastGrams, potRoastBrothVersion),
  finish: "Vegetables in broth: High for 4 min. Quick-release if suitable, otherwise full natural release.",
  equipment: "6-quart Instant Pot Pro, wire rack, rimmed tray, slotted spoon, and food thermometer",
  notes: `${potRoastBeefTiming}\n\nVegetable timing per batch from Start: about 8–15 min to pressurize in hot broth, 4 min on High, and about 1–3 min for a quick release when suitable, or roughly 13–22 min total. The 12-minute phone timer is a check-in. Use the cooker’s end-of-cycle signal to time the release. Allow extra time for full natural release and wait for the float valve to drop.\n\nFor one batch, also allow 40–50 min for prep, searing, and building the braise, and about 25–30 min for the gravy and rest. Add time for extra batches or if the beef needs more cooking. Keep the same beef cook time for pieces about 2–2½ inches thick.`,
  change: "Restored the one-pot vegetable step. Scoop out the spent aromatics after the beef cooks, pressure cook the carrots and potatoes directly in the broth, then use the same broth for gravy.",
};

const potRoastVegetableResult: Entry = {
  ...potRoastWithBrothCookedVegetables,
  finish: "Vegetables cook on High for 4 min in broth. Quick-release right away if suitable, or use full natural release.",
  notes: `The potatoes and carrots came out perfect after 4 minutes on High in the broth followed by an immediate quick release.\n\nGravy is “optional”.\n\n${potRoastWithBrothCookedVegetables.notes}`,
  change: "Recorded the result of the December 6 vegetable cook.",
};

const plainChicken: Entry = {
  title: "Plain boiled chicken",
  category: "Main dish",
  description: "Unseasoned chicken breasts for weekly meal prep, with a 45-minute check-in from pressing Start. Plan on about 40–50 minutes.",
  yield: "1 batch (4 lb raw chicken)",
  program: "Pressure Cook",
  mode: "Custom",
  pressure: "High",
  minutes: 10,
  release: "20 min natural, then vent if needed and suitable",
  keepWarm: "Off",
  finish: "Check for 165°F (74°C), then portion",
  equipment: "6-quart Instant Pot Pro and food thermometer",
  ingredients: [
    "1,814 g (4 lb) boneless, skinless chicken breasts, thawed",
    "475 g (about 2 US cups) cold water",
  ],
  steps: [
    "Pour 475 g (about 2 US cups) cold water into the inner pot. Add the thawed breasts directly to the water. Leave space between pieces. Use water only and skip the trivet.",
    "Lock the lid and set the steam-release switch to Seal. Choose Pressure Cook, Custom, High, and 10 minutes. Set Keep Warm and Vent Reminder to Off. Press Start and set a 45-minute phone timer as a check-in.",
    "When the pressure-cook cycle ends, leave the switch on Seal and start a separate 20-minute timer. If the float valve drops sooner, you can open the lid then.",
    "After the 20-minute wait, vent any remaining pressure if the cooker allows it and the broth is thin. If the vent sputters or spits liquid, switch back to Seal and let pressure drop naturally. Open only once the float valve is down.",
    "Check the thickest part of the largest breasts with a food thermometer. Continue cooking any pieces below 165°F (74°C), then check again.",
    "Lift out the chicken and reserve the cooking liquid if you plan to use it for blending. Divide into shallow portions and refrigerate or freeze within 2 hours.",
  ],
  notes: "Estimated from Start: 10–20 min to pressurize, 10 min at High pressure, and 20 min for the timed release, for about 40–50 min total. A full natural release is estimated at 20–30 min after cooking and can take longer. The 45-minute phone timer is a check-in. Use the cooker’s cycle end to start the 20-minute release timer and the float valve to decide when to open.\n\nFor up to 2,268 g (5 lb), keep the same water amount if the thawed breasts fit loosely below the pressure-cooking MAX line. Expect a potentially longer warm-up and pressure release, and verify the internal temperature.",
  change: "",
  source: "",
  draft: plainChickenDraft,
};

const fivePoundPlainChicken: Entry = {
  ...plainChicken,
  description: "Unseasoned chicken breasts for weekly meal prep. Plan on about 50–70 minutes from Start with a full natural release. Check in at 55 minutes.",
  yield: "1 batch (5 lb raw chicken)",
  release: "Full natural release preferred, or 20 min natural then vent if suitable",
  ingredients: [
    "2,268 g (5 lb) boneless, skinless chicken breasts, thawed",
    "475 g (about 2 US cups) cold water",
  ],
  steps: [
    "Pour 475 g (about 2 US cups) cold water into the inner pot. Add the fully thawed breasts directly to the water, with space between pieces. Keep the chicken and water below the PC MAX line. If the breasts only fit tightly packed or reach the line, split into two batches and use the same water amount and settings for each.",
    "Lock the lid and set the steam-release switch to Seal. Choose Pressure Cook, Custom, High, and 10 minutes. Set Keep Warm and Vent Reminder to Off. Press Start and set a 55-minute phone timer as a check-in.",
    "For a full natural release, leave the switch on Seal when pressure cooking ends and wait for the float valve to drop. Allow about 25–35 minutes after the cook cycle, sometimes longer.",
    "For the timed option, start a separate 20-minute timer as soon as pressure cooking ends and leave the switch on Seal. If the float valve drops sooner, open then. After 20 minutes, vent residual pressure only if suitable for the cooker and the cooking liquid is thin and free of excess fat or foam. If the vent sputters or spits liquid, switch back to Seal and let the rest release naturally. Open only once the float valve is down.",
    "Use a food thermometer to check the thickest part of each breast for 165°F (74°C). Continue cooking any pieces below that temperature, then check again.",
    "Lift out the chicken and reserve the cooking liquid if you plan to use it for blending. Divide into shallow portions and refrigerate or freeze within 2 hours.",
  ],
  notes: "For breasts of similar thickness, keep the 10-minute High setting. The extra pound can lengthen pressurization and natural release. Allow an estimated 15–25 minutes to pressurize, 10 minutes at High, and about 25–35 minutes for full natural release, for roughly 50–70 minutes from Start. With the timed option, the vent check is about 45–55 minutes from Start, plus any time to finish depressurizing. The 55-minute phone timer is a check-in. The float valve tells you when the lid can open.",
  change: "Made the usual 5 lb batch the default, kept 10 minutes at High, and updated the timing, release options, and fill guidance for the larger batch.",
  source: "https://instantpot.com/pages/frequently-asked-questions",
};

const minimumWaterPlainChicken: Entry = {
  ...fivePoundPlainChicken,
  description: "Unseasoned chicken breasts with the minimum starting water for the 6-quart Instant Pot Pro. Plan on about 50–70 minutes from Start with a full natural release. Check in at 55 minutes.",
  ingredients: [
    fivePoundPlainChicken.ingredients[0],
    "375 g (about 1½ US cups plus 1 tbsp and 1 tsp) cold water",
  ],
  steps: [
    "Pour 375 g (about 1½ US cups plus 1 tbsp and 1 tsp) cold water into the inner pot. Add the fully thawed breasts directly to the water, with space between pieces. Keep the chicken and water below the PC MAX line. If the breasts only fit tightly packed or reach the line, split into two batches and measure fresh water for each batch.",
    ...fivePoundPlainChicken.steps.slice(1, -1),
    "Lift out the chicken and let excess liquid drain back into the pot. Divide the chicken into shallow portions and refrigerate or freeze within 2 hours.",
  ],
  notes: "Measure 375 g of water before adding the chicken. This follows the 6-quart Pro manual’s 375 mL minimum. The chicken will release additional juices as it cooks.\n\n" + fivePoundPlainChicken.notes,
  change: "Reduced starting water from 475 g to 375 g for the 5 lb batch and removed the step about saving the cooking liquid.",
  source: "https://www.williams-sonoma.com/netstorage/pdf/Instant-Pot-Pro-Multi-Use-Pressure-Cooker-EN-US-UserManual.pdf#page=30",
};

const hardBoiledEggs: Entry = {
  title: "Hard-boiled eggs (4-5-5)",
  category: "Breakfast",
  description: "Fully set whites and golden, slightly creamy yolks. Allow 2 minutes to prep and about 20–25 minutes total.",
  yield: "6–12 eggs",
  program: "Pressure Cook",
  mode: "Custom",
  pressure: "High",
  minutes: 4,
  release: "5 min natural, then quick",
  keepWarm: "Off",
  finish: "5 min in an ice bath",
  equipment: "6-quart Instant Pot Pro and stainless steel trivet",
  ingredients: [
    "About 340–680 g (6–12 large refrigerated eggs, weighed in their shells)",
    "375 g (about 1.6 US cups) cold tap water for the pot",
    "300 g (about 2 cups) ice",
    "1,000 g (about 4¼ US cups) water for the ice bath, or enough to submerge the eggs",
  ],
  steps: [
    "Pour the 375 g of cold tap water into the inner pot without preheating. Insert the trivet and put the eggs straight from the refrigerator onto it with their shells intact.",
    "Lock the lid and set the steam-release switch to Seal. Choose Pressure Cook, set High for 4 minutes, and turn Keep Warm and Reminder off. Press Start.",
    "While the eggs cook, prepare the ice bath. When cooking ends, use a separate timer and wait 5 minutes with the switch still set to Seal.",
    "Vent any remaining pressure. Once the float valve drops, open the lid and move the eggs straight into the ice bath.",
    "Chill in the ice bath for 5 minutes, then peel or refrigerate.",
  ],
  notes: "Use the same water and timing for 6 or 12 eggs. Refrigerate at 40°F (4°C) or below and use within 7 days, peeled or unpeeled.",
  change: "",
  source: "",
  draft: "",
};

const plainChickenAnyAmount: Entry = {
  ...minimumWaterPlainChicken,
  notes: [
    "Any amount of chicken: keep the 375 g water, 10 minutes on High, and the same release, as long as the breasts are similar thickness. The water is only there to build pressure, and the cook time follows the thickness of each breast, not the total weight. Keep everything below PC MAX, and split a bigger haul into batches with fresh water in each.",
    "Measure the water before adding the chicken. 375 mL is the 6-quart Pro manual’s minimum, and the chicken releases more juice as it cooks.",
    "Allow an estimated 15–25 minutes to pressurize, 10 minutes at High, and about 25–35 minutes for full natural release, for roughly 50–70 minutes from Start. Less chicken gets there sooner. With the timed option, the vent check is about 45–55 minutes from Start, plus any time to finish depressurizing. The 55-minute phone timer is a check-in. The float valve tells you when the lid can open.",
  ].join("\n\n"),
  change: "Added a note that the water, 10 minutes on High, and release stay the same for any amount of chicken.",
};

const hardBoiledEggsAnyNumber: Entry = {
  ...hardBoiledEggs,
  notes: "Any number of eggs: keep the 375 g water and 4-5-5 (4 minutes on High, 5 minutes natural release, 5 minutes in ice). The time depends on each egg going in cold, not on how many there are. The card is written for 6–12 large eggs; cook more than that as a second batch with fresh cold water.\n\nRefrigerate at 40°F (4°C) or below and use within 7 days, peeled or unpeeled.",
  change: "Added a note that the water and 4-5-5 timing stay the same for any number of eggs.",
};

const starters: { id: string; illustration: Recipe["illustration"]; entry: Entry; publishedOn: string; initialVersion?: number; revisions?: { entry: Entry; publishedOn: string }[] }[] = [
  {
    id: mexicanPintoBeansId,
    publishedOn: "2026-11-28",
    illustration: "pot",
    entry: mexicanPintoBeansOriginal,
    revisions: [
      { entry: mexicanPintoBeans, publishedOn: "2026-12-05" },
      { entry: mexicanPintoBeansLessBroth, publishedOn: "2026-12-10" },
      { entry: mexicanPintoBeansFourCups, publishedOn: "2026-12-10" },
      { entry: mexicanPintoBeansStaged, publishedOn: "2026-12-20" },
      { entry: mexicanPintoBeansPotAware, publishedOn: "2026-12-24" },
    ],
  },
  {
    id: "hard-boiled-eggs-4-5-5",
    publishedOn: "2026-11-28",
    illustration: "egg",
    entry: hardBoiledEggs,
    revisions: [
      { entry: hardBoiledEggsAnyNumber, publishedOn: "2026-12-17" },
      { entry: stagedHardBoiledEggs(hardBoiledEggsAnyNumber), publishedOn: "2026-12-20" },
      { entry: hardBoiledEggsWithTimeline(stagedHardBoiledEggs(hardBoiledEggsAnyNumber)), publishedOn: "2026-12-20" },
      { entry: potAwareHardBoiledEggs, publishedOn: "2026-12-24" },
    ],
  },
  {
    id: potRoastId,
    publishedOn: "2026-11-29",
    illustration: "pot",
    entry: potRoast,
    revisions: [
      { entry: balancedPotRoast, publishedOn: "2026-11-29" },
      { entry: timedReleasePotRoast, publishedOn: "2026-11-29" },
      { entry: scalablePotRoast, publishedOn: "2026-12-05" },
      { entry: potRoastWithBrothCookedVegetables, publishedOn: "2026-12-06" },
      {
        entry: { ...potRoastWithBrothCookedVegetables, change: "Gravy is “optional”." },
        publishedOn: "2026-12-06",
      },
      { entry: potRoastVegetableResult, publishedOn: "2026-12-06" },
      { entry: stagedPotRoast(potRoastVegetableResult), publishedOn: "2026-12-20" },
      { entry: potAwarePotRoast(stagedPotRoast(potRoastVegetableResult)), publishedOn: "2026-12-24" },
    ],
  },
  {
    id: "plain-boiled-chicken",
    publishedOn: "2026-11-29",
    illustration: "pot",
    entry: plainChicken,
    revisions: [
      { entry: fivePoundPlainChicken, publishedOn: "2026-11-30" },
      { entry: minimumWaterPlainChicken, publishedOn: "2026-11-30" },
      { entry: plainChickenAnyAmount, publishedOn: "2026-12-17" },
      { entry: stagedPlainBoiledChicken(plainChickenAnyAmount), publishedOn: "2026-12-20" },
      { entry: potAwarePlainChicken, publishedOn: "2026-12-24" },
    ],
  },
  {
    id: "garlic-herb-whole-chicken-and-stock",
    publishedOn: "2026-11-29",
    illustration: "pot",
    entry: wholeChickenStock,
    revisions: [
      { entry: wholeChickenStockByWeight, publishedOn: "2026-12-17" },
      { entry: stagedWholeChicken, publishedOn: "2026-12-20" },
      { entry: wholeChickenWithCrispingFat, publishedOn: "2026-12-20" },
      { entry: potAwareWholeChicken, publishedOn: "2026-12-24" },
    ],
  },
  {
    id: "classic-instant-pot-butter-chicken",
    publishedOn: "2026-11-29",
    initialVersion: 3,
    illustration: "pot",
    entry: classicButterChicken,
    revisions: [
      { entry: classicButterChickenByWeight, publishedOn: "2026-12-17" },
      { entry: classicButterChickenWithBatchChoice, publishedOn: "2026-12-18" },
      { entry: weighedTurmericButterChicken, publishedOn: "2026-12-18" },
      { entry: canFriendlyButterChicken, publishedOn: "2026-12-19" },
      { entry: stagedButterChicken, publishedOn: "2026-12-20" },
      { entry: potAwareButterChicken, publishedOn: "2026-12-24" },
    ],
  },
  {
    id: sesameGarlicGreensId,
    publishedOn: "2026-12-01",
    illustration: "pot",
    entry: sesameGarlicGreensRecipe,
    revisions: [
      { entry: sesameGarlicGreensWithGochugaru, publishedOn: "2026-12-01" },
      { entry: sesameGarlicGreensWithSugarAndVinegar, publishedOn: "2026-12-01" },
      { entry: sesameGarlicGreensStandard, publishedOn: "2026-12-01" },
      { entry: sesameGarlicGreensWithSoybeanSprouts, publishedOn: "2026-12-11" },
      { entry: stagedSesameGarlicGreens, publishedOn: "2026-12-20" },
      { entry: potAwareSesameGarlicGreens, publishedOn: "2026-12-24" },
    ],
  },
  {
    id: cajunBlackenedSalmonId,
    publishedOn: "2026-12-02",
    illustration: "fish",
    entry: cajunBlackenedSalmonRecipe,
    revisions: [
      { entry: cajunBlackenedSalmonSheetPan, publishedOn: "2026-12-02" },
      { entry: cajunBlackenedSalmonLongerRoast, publishedOn: "2026-12-16" },
      { entry: stagedCajunBlackenedSalmon, publishedOn: "2026-12-20" },
      { entry: salmonWithLeastSheetOil, publishedOn: "2026-12-20" },
    ],
  },
  {
    id: hamBroccoliQuicheId,
    publishedOn: "2026-12-02",
    illustration: "egg",
    entry: hamBroccoliQuiche,
    revisions: [
      { entry: hamBroccoliQuicheWithPrebakedCrust, publishedOn: "2026-12-03" },
      { entry: hamBroccoliQuicheWithWeighedGreenOnions, publishedOn: "2026-12-03" },
      { entry: hamBroccoliQuicheWithWholeSpamCan, publishedOn: "2026-12-03" },
      { entry: hamBroccoliQuicheWithThreeBroccoliCrowns, publishedOn: "2026-12-11" },
      { entry: hamBroccoliQuicheOneOrTwo, publishedOn: "2026-12-17" },
      { entry: stagedHamBroccoliQuiche, publishedOn: "2026-12-20" },
    ],
  },
  {
    id: berryKefirSmoothieId,
    publishedOn: "2026-12-08",
    illustration: "glass",
    entry: berryKefirSmoothie,
    revisions: [
      { entry: berryKefirSmoothieByServings, publishedOn: "2026-12-17" },
      { entry: berryKefirSmoothieByGlasses, publishedOn: "2026-12-20" },
    ],
  },
  {
    id: "air-fryer-burgers",
    publishedOn: "2026-12-10",
    illustration: "pot",
    entry: airFryerBurgers,
    revisions: [
      { entry: airFryerBurgersWithCheese, publishedOn: "2026-12-10" },
      { entry: airFryerBurgersWithMeasuredSeasoning, publishedOn: "2026-12-10" },
      { entry: airFryerBurgersByWeight, publishedOn: "2026-12-17" },
      { entry: stagedAirFryerBurgers, publishedOn: "2026-12-20" },
    ],
  },
  {
    id: oysterMushroomRisottoId,
    publishedOn: "2026-12-11",
    illustration: "rice",
    entry: oysterMushroomRisottoOriginal,
    revisions: [
      { entry: oysterMushroomRisotto, publishedOn: "2026-12-11" },
      { entry: oysterMushroomRisottoByWeight, publishedOn: "2026-12-17" },
      { entry: oysterMushroomRisottoRiceChoice, publishedOn: "2026-12-17" },
      { entry: oysterMushroomRisottoSeasoned, publishedOn: "2026-12-17" },
      { entry: oysterMushroomRisottoFinishByBatch, publishedOn: "2026-12-18" },
      { entry: oysterMushroomRisottoSaltedButter, publishedOn: "2026-12-18" },
      { entry: oysterMushroomRisottoYellowOnion, publishedOn: "2026-12-18" },
      { entry: oysterMushroomRisottoWineSubstitute, publishedOn: "2026-12-18" },
      { entry: oysterMushroomRisottoButterMeasures, publishedOn: "2026-12-18" },
      { entry: oysterMushroomRisottoHigherLiquid, publishedOn: "2026-12-18" },
      { entry: stagedOysterMushroomRisotto, publishedOn: "2026-12-20" },
      { entry: oysterMushroomRisottoStockToBuy, publishedOn: "2026-12-20" },
      { entry: potAwareOysterMushroomRisotto, publishedOn: "2026-12-24" },
    ],
  },
  {
    id: koreanOxtailSoupId,
    publishedOn: "2026-12-13",
    illustration: "pot",
    entry: koreanOxtailSoupWithRadish,
    revisions: [
      { entry: koreanOxtailSoupHalfBatches, publishedOn: "2026-12-13" },
      { entry: koreanOxtailSoup, publishedOn: "2026-12-13" },
      { entry: koreanOxtailSoupScaled, publishedOn: "2026-12-13" },
      { entry: koreanOxtailSoupWithRedRadishes, publishedOn: "2026-12-13" },
      { entry: koreanOxtailSoupServeFirst, publishedOn: "2026-12-13" },
      { entry: koreanOxtailSoupStaged, publishedOn: "2026-12-20" },
      { entry: koreanOxtailSoupWithDayTotal, publishedOn: "2026-12-20" },
      { entry: koreanOxtailSoupWithBatchChoice, publishedOn: "2026-12-23" },
      { entry: koreanOxtailSoupWithPotChoice, publishedOn: "2026-12-24" },
    ],
  },
  {
    id: thaiRedCurryBologneseId,
    publishedOn: "2026-12-17",
    illustration: "pot",
    entry: thaiRedCurryBolognese,
    revisions: [
      { entry: stagedThaiRedCurryBolognese, publishedOn: "2026-12-20" },
      { entry: thaiRedCurryBologneseWithBatchChoice, publishedOn: "2026-12-23" },
    ],
  },
  {
    id: sausageBeefMeatballsId,
    publishedOn: "2026-12-17",
    illustration: "pot",
    entry: sausageBeefMeatballs,
    revisions: [
      { entry: sausageBeefMeatballsQuarterCup, publishedOn: "2026-12-17" },
      { entry: stagedSausageBeefMeatballs, publishedOn: "2026-12-20" },
      { entry: sausageBeefMeatballsWithPasta, publishedOn: "2026-12-20" },
    ],
  },
  {
    id: rotisserieChickenStockId,
    publishedOn: "2026-12-20",
    illustration: "pot",
    entry: rotisserieChickenStock,
    revisions: [
      { entry: stagedRotisserieChickenStock, publishedOn: "2026-12-20" },
      { entry: potAwareRotisserieChickenStock, publishedOn: "2026-12-24" },
    ],
  },
  {
    id: sourdoughWhiteBreadId,
    publishedOn: "2026-12-20",
    illustration: "pot",
    entry: sourdoughWhiteBread,
    revisions: [{ entry: sourdoughWhiteBreadLessWater, publishedOn: "2026-12-22" }],
  },
  {
    id: wholeWheatBlenderPancakesId,
    publishedOn: "2026-12-21",
    illustration: "pot",
    entry: wholeWheatBlenderPancakes,
  },
  {
    id: koreanSeafoodPancakesId,
    publishedOn: "2026-12-22",
    illustration: "fish",
    entry: koreanSeafoodPancakes,
  },
  {
    id: garlicButterMashedPotatoesId,
    publishedOn: "2026-12-25",
    illustration: "potato",
    entry: garlicButterMashedPotatoes,
  },
];

export const starterRecipes: Recipe[] = starters.map(({ entry, publishedOn, initialVersion = 1, revisions = [], ...recipe }) => ({
  ...recipe,
  ...(Object.hasOwn(recipePhotos, recipe.id) ? { image: recipePhotos[recipe.id] } : {}),
  versions: [{ entry, publishedOn }, ...revisions].map((revision, index) => ({ number: initialVersion + index, ...revision })),
}));

export function withPersonalVersions(starter: Recipe, versions: Version[]): Recipe {
  const personal = versions.filter(({ savedAt }) => savedAt);
  return {
    ...starter,
    versions: [
      ...starter.versions,
      ...personal.map((version, index) => ({ ...version, number: latest(starter).number + index + 1 })),
    ],
  };
}

export const latest = (recipe: Recipe) => recipe.versions[recipe.versions.length - 1];

export function searchRecipes(recipes: Recipe[], query: string) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return recipes.filter((recipe) => words.every((word) => recipe.versions.some(({ entry }) => {
    const { title, category, description, ingredients, optionalIngredients = [], cookingMethod, program, notes } = entry;
    return [title, category, description, ...ingredients, ...optionalIngredients, cookingMethod, program, notes].join(" ").toLowerCase().includes(word);
  })));
}
