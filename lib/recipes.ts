import { z } from "zod";
import { airFryerBurgers, airFryerBurgersWithCheese, airFryerBurgersWithMeasuredSeasoning } from "./air-fryer-burgers";
import { berryKefirSmoothie, berryKefirSmoothieId } from "./berry-kefir-smoothie";
import { cajunBlackenedSalmonId, cajunBlackenedSalmonLongerRoast, cajunBlackenedSalmonRecipe, cajunBlackenedSalmonSheetPan } from "./cajun-blackened-salmon";
import { classicButterChickenDraft } from "./classic-butter-chicken-draft";
import { hamBroccoliQuiche, hamBroccoliQuicheWithPrebakedCrust, hamBroccoliQuicheWithThreeBroccoliCrowns, hamBroccoliQuicheWithWeighedGreenOnions, hamBroccoliQuicheWithWholeSpamCan } from "./ham-broccoli-quiche";
import { koreanOxtailSoup, koreanOxtailSoupHalfBatches, koreanOxtailSoupId, koreanOxtailSoupScaled, koreanOxtailSoupServeFirst, koreanOxtailSoupWithRadish, koreanOxtailSoupWithRedRadishes } from "./korean-oxtail-soup";
import { mexicanPintoBeans, mexicanPintoBeansFourCups, mexicanPintoBeansId, mexicanPintoBeansLessBroth, mexicanPintoBeansOriginal } from "./mexican-pinto-beans";
import { oysterMushroomRisotto, oysterMushroomRisottoId, oysterMushroomRisottoOriginal } from "./oyster-mushroom-risotto";
import { plainChickenDraft } from "./plain-chicken-draft";
import { potRoastDraft } from "./pot-roast-draft";
import { defaultPotRoastGrams, potRoastBrothVersion, potRoastId, potRoastSeasonings, potRoastSteamerVersion, scalePotRoast } from "./pot-roast";
import { sesameGarlicGreensId, sesameGarlicGreensRecipe, sesameGarlicGreensStandard, sesameGarlicGreensWithSoybeanSprouts, sesameGarlicGreensWithGochugaru, sesameGarlicGreensWithSugarAndVinegar } from "./sesame-garlic-greens";
import { wholeChickenStockDraft } from "./whole-chicken-stock-draft";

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
  steps: z.array(requiredText(1000)).min(1).max(60),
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
export type Recipe = { id: string; image?: string; illustration: "egg" | "fish" | "rice" | "potato" | "pot" | "glass"; versions: Version[] };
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

const starters: { id: string; image?: string; illustration: Recipe["illustration"]; entry: Entry; publishedOn: string; initialVersion?: number; revisions?: { entry: Entry; publishedOn: string }[] }[] = [
  {
    id: mexicanPintoBeansId,
    publishedOn: "2026-11-28",
    illustration: "pot",
    entry: mexicanPintoBeansOriginal,
    revisions: [
      { entry: mexicanPintoBeans, publishedOn: "2026-12-05" },
      { entry: mexicanPintoBeansLessBroth, publishedOn: "2026-12-10" },
      { entry: mexicanPintoBeansFourCups, publishedOn: "2026-12-10" },
    ],
  },
  {
    id: "hard-boiled-eggs-4-5-5",
    publishedOn: "2026-11-28",
    image: "./images/hard-boiled-eggs.webp",
    illustration: "egg",
    entry: {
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
    },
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
      {
        entry: {
          ...potRoastWithBrothCookedVegetables,
          finish: "Vegetables cook on High for 4 min in broth. Quick-release right away if suitable, or use full natural release.",
          notes: `The potatoes and carrots came out perfect after 4 minutes on High in the broth followed by an immediate quick release.\n\nGravy is “optional”.\n\n${potRoastWithBrothCookedVegetables.notes}`,
          change: "Recorded the result of the December 6 vegetable cook.",
        },
        publishedOn: "2026-12-06",
      },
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
    ],
  },
  {
    id: "garlic-herb-whole-chicken-and-stock",
    publishedOn: "2026-11-29",
    illustration: "pot",
    entry: {
      title: "Garlic-herb whole chicken & homemade stock",
      category: "Main dish",
      description: "Cook a seasoned whole chicken first, then use the carcass and drippings for a second pressure cycle. Budget about 4 hours on cooking day, plus the optional overnight dry brine.",
      yield: "About 1,130–1,590 g meat and 8–10 cups stock",
      program: "Pressure Cook",
      mode: "Custom",
      pressure: "High",
      minutes: 33,
      release: "Chicken: 15 min natural, then vent if suitable",
      keepWarm: "On",
      finish: "Stock: High for 90 min, full natural release, Keep Warm Off",
      equipment: "6-quart Instant Pot Pro, stainless-steel trivet, thermometer, and fine-mesh strainer",
      ingredients: [
        "2,495–2,722 g (5½–6 lb) whole chicken, fully thawed",
        "28 g (2 tbsp) avocado oil, divided",
        "15 g (about 2½ tsp) iodized granulated salt, less if the chicken is already brined",
        "6 g (2 tsp) garlic powder",
        "5 g (2 tsp) onion powder",
        "5 g (2 tsp) sweet paprika",
        "About 2.3 g (1 tsp) ground black pepper",
        "About 1 g (1 tsp) dried thyme",
        "About 0.5 g (½ tsp) dried rosemary",
        "About 2 g (½ tsp) MSG (optional)",
        "150 g (about 1 medium) yellow onion for the chicken",
        "About 18 g (6 cloves) garlic for the chicken",
        "475 g (about 2 US cups) water for the chicken",
        "All bones, cartilage, skin, and trimmings from 1 cooked chicken (weight varies)",
        "About 475–710 g (2–3 US cups) cooking liquid from the chicken, use all remaining liquid",
        "200 g (about 1 large) yellow onion for the stock",
        "200 g (about 2–3 medium) carrots for the stock",
        "160 g (about 4 stalks) celery for the stock",
        "About 12 g (4 cloves) garlic for the stock",
        "About 0.3 g (2) dried bay leaves",
        "About 2 g (1 tsp) whole black peppercorns",
        "15 g (about ½ small bunch) fresh parsley (optional)",
        "Up to about 1,420–1,890 g (6–8 US cups) additional water for stock, as space allows",
      ],
      steps: [
        "Chicken · Dry-brine. Remove the giblets and neck. Reserve the neck, heart, and gizzard for the stock and leave out the liver. Pat the bird dry without rinsing. Spread the salt across the skin, beneath accessible breast skin, and lightly inside the cavity. Refrigerate the chicken uncovered on a wire rack over a rimmed tray on the bottom shelf for 12–24 hours at 40°F (4°C) or below. For same-day cooking, add the salt with the seasonings.",
        "Chicken · Season and sear. Mix the garlic powder, onion powder, paprika, black pepper, thyme, rosemary, and optional MSG. Rub 14 g (1 tbsp) oil and the seasoning over the bird and beneath accessible breast skin. Preheat Sauté on High, add the other 14 g (1 tbsp) oil, and sear breast-side down for 4–5 minutes. Flip carefully and sear the back for 3–4 minutes. Lower the heat if the spices begin to burn. Lift the chicken onto a tray.",
        "Chicken · Deglaze and set the trivet. Roughly chop the first onion and crush the 6 cloves of garlic. Sauté the onion for 2–3 minutes, then the garlic for 30 seconds. Add 475 g of water and scrape up the browned bits. Cancel Sauté, insert the trivet, and set the bird breast-side up. Check that the chicken, trivet, aromatics, and water fit below PC MAX.",
        "Chicken · Cook. Set the switch to Seal and choose Pressure Cook · Custom · High. Set 33 minutes for 5½ lb or 36 minutes for 6 lb. Set Keep Warm On for the elapsed timer and Reminder Off. Press Start and set a 70-minute phone check-in.",
        "Chicken · Release and check. After pressure cooking ends, allow 15 minutes of natural release. Vent any remaining pressure if the broth is thin, the batch is suitable, and your cooker allows it. Switch back to Seal if liquid sputters and let the rest release naturally. Open after the float valve drops. Check for 165°F (74°C) in the thickest breast and innermost thigh and wing without touching bone. If needed, cook a few minutes longer and recheck.",
        "Chicken · Optional crisping. Lift the chicken onto a rimmed, oven-safe tray, brush lightly with oil or melted butter, and broil on High for about 4–8 minutes. Watch it continuously. Rest 5–10 minutes before carving. Skip broiling for shredded meal prep. Keep all the liquid in the pot.",
        "Stock · Strip the chicken. Remove the breast, leg, wing, and back meat you want to eat and refrigerate it promptly. Break the carcass at the joints and return the bones, cartilage, neck, reserved heart and gizzard, and unwanted skin to the cooking liquid. The original aromatics can stay.",
        "Stock · Add fresh aromatics and water. Roughly chop the second onion, carrots, and celery. Add them with the 4 garlic cloves, bay leaves, peppercorns, and optional parsley. Pour in enough water to just cover the compacted bones while staying below PC MAX. Leave the extra salt for when you use the stock.",
        "Stock · Cook and release. With the switch on Seal, choose Pressure Cook · Custom · High for 90 minutes. Set Keep Warm and Reminder Off. Press Start and set a 2-hour-20-minute phone check-in. Leave the cooker sealed for a full natural release and open when the float valve drops.",
        "Stock · Strain and chill. Remove the large solids with tongs and strain through fine mesh. If the stock tastes weak, simmer the strained liquid uncovered on Sauté. Cool promptly in an ice-water bath or shallow containers and refrigerate or freeze within 2 hours. Keep refrigerated at 40°F (4°C) or below for 3–4 days or freeze for 3–4 months for best quality.",
      ],
      notes: "Timing from Start (estimates)\nChicken: 10–20 minutes to pressurize, 33–36 minutes on High for a 5½–6 lb bird, then 15 minutes for the timed natural release. Check in at 70 minutes. Allow roughly 20–35 minutes after cooking for full natural release, potentially longer with Keep Warm on.\nStock: about 15–30 minutes to pressurize, 90 minutes on High, then about 30–60 minutes for full natural release. Check in at 2 hours 20 minutes and wait for the float valve.\n\nChicken sizing: 4 lb (1,814 g) → 24 min, 4½ lb (2,041 g) → 27 min, 5 lb (2,268 g) → 30 min, 5½ lb (2,495 g) → 33 min, 6 lb (2,722 g) → 36 min. These are starting times. Judge doneness with the thermometer.\n\nStock yield is about 1.9–2.4 L (8–10 US cups). Freeze in roughly 240 g and 475 g (1- and 2-cup) portions. You can skim the hardened fat after chilling. For a future batch with more body, try about 450 g (1 lb) of wings, backs, or feet if they fit below PC MAX.",
      change: "",
      source: "",
      draft: wholeChickenStockDraft,
    },
  },
  {
    id: "classic-instant-pot-butter-chicken",
    publishedOn: "2026-11-29",
    initialVersion: 3,
    illustration: "pot",
    entry: {
      title: "Classic Instant Pot Pro butter chicken",
      category: "Main dish",
      description: "Yogurt-marinated thighs seared in the pot, with garam masala, tomato paste, real butter, and cream. Marinate for at least 30 minutes or overnight. Allow about 50–70 minutes to cook, plus extra time if the sauce needs it.",
      yield: "8–10 servings",
      program: "Pressure Cook",
      mode: "Custom",
      pressure: "High",
      minutes: 5,
      release: "10 min natural, then vent if suitable",
      keepWarm: "Off",
      finish: "Reduce sauce, then finish with butter and cream",
      equipment: "6-quart Instant Pot Pro and food thermometer. Immersion blender optional.",
      ingredients: [
        "1,361 g (3 lb) boneless, skinless chicken thighs",
        "120 g (½ US cup) plain full-fat Greek yogurt, for the marinade",
        "30 g (2 tbsp) lemon juice, for the marinade",
        "About 9 g (3 cloves) garlic, minced, for the marinade",
        "About 6 g (1 tbsp) fresh ginger, grated, for the marinade",
        "About 5 g (2 tsp) garam masala, for the marinade",
        "About 5 g (2 tsp) sweet paprika, for the marinade",
        "About 2 g (1 tsp) ground cumin, for the marinade",
        "About 1.5 g (½ tsp) ground turmeric, for the marinade",
        "9 g (1½ tsp) iodized table salt, for the marinade",
        "28 g (2 tbsp) neutral oil",
        "113 g (1 stick or 8 tbsp) unsalted butter, divided",
        "150 g (about 1 medium) yellow or white onion, finely diced",
        "About 18 g (6 cloves) garlic, minced, for the sauce",
        "About 6 g (1 tbsp) fresh ginger, grated, for the sauce",
        "794 g (one 28 oz can) crushed tomatoes",
        "48 g (3 tbsp) tomato paste",
        "About 375 g (375 mL or about 1.6 US cups) unsalted chicken stock",
        "240 g (1 US cup) heavy whipping cream",
        "About 7–8 g (1 tbsp) garam masala, for the sauce",
        "About 7 g (1 tbsp) sweet paprika, for the sauce",
        "About 2 g (1 tsp) ground cumin, for the sauce",
        "About 4 g (2 tsp) ground coriander, for the sauce",
        "About 1.5 g (½ tsp) ground turmeric, for the sauce",
        "About 6 g (1 tsp) iodized table salt, for the sauce",
        "About 2.5 g (1 tsp) garam masala, for finishing",
        "About 2 g (½ tsp) MSG (optional)",
        "About 0.5 g (¼ tsp) cayenne (optional)",
        "About 4–8 g (1–2 tsp) sugar, only if needed",
        "About 1.5 g (2 tsp) crushed kasuri methi (optional)",
        "10 g (¼ US cup) fresh cilantro (optional)",
        "About 555 g (3 US cups) dry basmati rice, for serving",
        "About 500–750 g (4–6 full-size pieces) garlic naan (optional, check package weight)",
      ],
      steps: [
        "Marinate. Trim excess fat and leave the thighs whole. Mix the yogurt, lemon juice, marinade garlic and ginger, garam masala, paprika, cumin, turmeric, and 9 g salt. Coat the thighs, cover, and refrigerate at least 30 minutes. Allow 2–4 hours if you have time or 8–12 hours overnight.",
        "Sear. Preheat Sauté · Custom at level 5 with the lid off. Shake excess marinade off the thighs and discard the leftover raw marinade. Use the 28 g (2 tbsp) oil across 2–3 batches. Sear for 2–3 minutes per side until golden in spots, then transfer to a plate. Remove any blackened residue before building the sauce.",
        "Sauté the aromatics. Set Sauté · Custom to level 3. Melt 28 g (2 tbsp) of the butter and cook the diced onion for 4–6 minutes. Add the sauce garlic and ginger and cook 30–60 seconds. Stir in the sauce garam masala, paprika, cumin, coriander, turmeric, and optional cayenne for 20–30 seconds. Press Cancel.",
        "Deglaze and layer. Add the 375 mL unsalted stock and scrape the bottom clean. Return the chicken and juices and add the sauce salt, reducing it if the stock is salted. Pour the crushed tomatoes over the chicken and spoon the tomato paste on top. Leave the tomato layer undisturbed and keep everything below PC MAX.",
        "Pressure cook. Set the switch to Seal. Select Pressure Cook · Custom · High for 5 minutes, Keep Warm Off, and Vent Reminder 10 minutes. Press Start and set a 30-minute phone check-in.",
        "Release and check. When the cook cycle ends, wait 10 minutes with the switch on Seal. If pressure remains, vent only if suitable for your cooker and the sauce. Use full natural release if the contents are thick or foamy or if liquid sputters. Open only once the float valve drops. Check the thickest thighs for 165°F (74°C) and continue cooking if needed.",
        "Reduce the sauce. Lift the chicken out with tongs and stir in the tomato paste. Blend if you want a smooth sauce. Simmer uncovered on Sauté at level 3 or 4 for 10–20 minutes, stirring regularly, until the sauce coats a spoon and is slightly thicker than you want it after adding cream.",
        "Finish. Lower Sauté to level 1. Stir in the remaining 85 g (6 tbsp) butter, then slowly add the cream. Add the finishing garam masala, optional MSG, and crushed kasuri methi. Cut the thighs into bite-sized pieces and return them and their juices to the sauce. Simmer gently for 3–5 minutes, taste, and press Cancel.",
        "Adjust and serve. Taste before adding sugar. A little salt can lift a bland sauce, cream can soften a tomato-forward sauce, and a little lemon juice can cut richness. Serve with basmati rice and optional naan and cilantro. Refrigerate leftovers within 2 hours and use within 3–4 days, or freeze for up to 3 months for best quality.",
      ],
      notes: "Timing from Start: allow about 10–20 min to pressurize, 5 min on High, and 10 min of natural release, for roughly 25–35 min to the release check. Set a 30-minute phone check-in from Start. Full natural release may take about 20–35 min after cooking, or longer with a larger or thicker batch. Add prep, browning, and reduction to the pressure-stage time. The 50–70 min cooking estimate excludes marination.\n\nThis 3 lb adaptation is inspired by Amy + Jacky’s tested recipe. The larger batch and revised ingredients have their own timing and consistency variables. The original draft has the detailed seasoning adjustments and grocery list.",
      change: "Classic everyday adaptation with a yogurt marinade, seared thighs, and a butter-and-cream finish.",
      source: "https://www.pressurecookrecipes.com/instant-pot-butter-chicken/",
      draft: classicButterChickenDraft,
    },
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
    ],
  },
  {
    id: "ham-broccoli-quiche",
    publishedOn: "2026-12-02",
    illustration: "egg",
    entry: hamBroccoliQuiche,
    revisions: [
      { entry: hamBroccoliQuicheWithPrebakedCrust, publishedOn: "2026-12-03" },
      { entry: hamBroccoliQuicheWithWeighedGreenOnions, publishedOn: "2026-12-03" },
      { entry: hamBroccoliQuicheWithWholeSpamCan, publishedOn: "2026-12-03" },
      { entry: hamBroccoliQuicheWithThreeBroccoliCrowns, publishedOn: "2026-12-11" },
    ],
  },
  {
    id: berryKefirSmoothieId,
    publishedOn: "2026-12-08",
    illustration: "glass",
    entry: berryKefirSmoothie,
  },
  {
    id: "air-fryer-burgers",
    publishedOn: "2026-12-10",
    illustration: "pot",
    entry: airFryerBurgers,
    revisions: [
      { entry: airFryerBurgersWithCheese, publishedOn: "2026-12-10" },
      { entry: airFryerBurgersWithMeasuredSeasoning, publishedOn: "2026-12-10" },
    ],
  },
  {
    id: oysterMushroomRisottoId,
    publishedOn: "2026-12-11",
    illustration: "rice",
    entry: oysterMushroomRisottoOriginal,
    revisions: [{ entry: oysterMushroomRisotto, publishedOn: "2026-12-11" }],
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
    ],
  },
];

export const starterRecipes: Recipe[] = starters.map(({ entry, publishedOn, initialVersion = 1, revisions = [], ...recipe }) => ({
  ...recipe,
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
