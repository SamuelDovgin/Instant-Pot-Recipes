import { classicButterChickenDraft } from "./classic-butter-chicken-draft";
import { planBatches, type BatchLimit, type BatchPlanId } from "./batch-plan";
import { aboutGrams, butterMeasure, cloveCount, cupMeasure, gramNumber, gramsWithSpoons, gramText, kitchenNumber, poundNumber, spoonMeasure, spoonRange } from "./kitchen-measures";
import { ingredientHeading, mention } from "./recipe-text";
import type { Entry } from "./recipes";
import { cookedInNote, defaultVesselId, largestBatch, minuteRange, potEquipment, potMinutes, scaleFill, vessels, type MinuteRange, type VesselId } from "./vessels";
import { gramsPerPound } from "./weight";

export const classicButterChicken: Entry = {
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
};

export const butterChickenReferenceGrams = 1361;
/** About 4 lb, which still fits below PC MAX with the sauce. */
export const butterChickenOnePotGrams = 1815;
const minimumStockGrams = 375;
const canGrams = 794;

export function butterChickenBatches(thighGrams: number) {
  const count = Math.max(1, Math.ceil(thighGrams / butterChickenOnePotGrams - 1e-9));
  return { count, grams: thighGrams / count };
}

// Planning volumes and comparison recipes are documented in docs/butter-chicken-capacity.md.
const workingFillMl = 3750;
const chickenAndAromaticsMl = butterChickenReferenceGrams + 350;

export function butterChickenPlan(totalGrams: number, mode = "fit") {
  const fit = mode !== "match";
  const maximumGrams = butterChickenReferenceGrams * (fit
    ? (workingFillMl - minimumStockGrams) / chickenAndAromaticsMl
    : workingFillMl / (chickenAndAromaticsMl + canGrams + minimumStockGrams));
  const count = Math.max(1, Math.ceil(totalGrams / maximumGrams));
  const grams = totalGrams / count;
  const factor = grams / butterChickenReferenceGrams;
  const tomatoGrams = Math.round(canGrams * factor);
  const room = Math.floor(workingFillMl - chickenAndAromaticsMl * factor);
  const scaledStock = Math.max(minimumStockGrams, Math.round(minimumStockGrams * factor));
  const stock = fit ? Math.max(minimumStockGrams, Math.min(scaledStock, room - tomatoGrams)) : scaledStock;
  const reserve = fit ? Math.min(tomatoGrams, Math.max(0, tomatoGrams + stock - room)) : 0;
  return { count, grams, stock, tomatoGrams, reserve };
}

// A whole can is used when the scaled amount is within 10% of it.
function tomatoes(factor: number) {
  const scaled = canGrams * factor;
  const cans = Math.round(factor);
  if (cans >= 1 && Math.abs(scaled - canGrams * cans) <= 0.1 * canGrams * cans) {
    return `${gramText(canGrams * cans)} (${cans === 1 ? "one 28 oz can" : `${cans} 28 oz cans`}) crushed tomatoes`;
  }
  return `${aboutGrams(scaled)} (about ${kitchenNumber(factor, 4) || "¼"} of a 28 oz can) crushed tomatoes`;
}

// Version 7 rounds within 15% of a whole 28 oz can, including 5.3 lb → two cans.
export function butterChickenCanTomatoes(thighGrams: number) {
  const scaled = canGrams * thighGrams / butterChickenReferenceGrams;
  const cans = Math.round(scaled / canGrams);
  return cans >= 1 && Math.abs(scaled - cans * canGrams) <= 0.15 * cans * canGrams
    ? cans * canGrams
    : Math.round(scaled);
}

export const butterChickenCookedGrams = Math.round(5.3 * gramsPerPound);
const extraStockGrams = 237; // About one US cup added during the December 19 cook.

export function butterChickenCanPlan(totalGrams: number, mode = "fit") {
  const fit = mode !== "match";
  const maxGrams = butterChickenReferenceGrams * (fit
    ? (workingFillMl - minimumStockGrams - extraStockGrams) / chickenAndAromaticsMl
    : workingFillMl / (chickenAndAromaticsMl + canGrams * 1.15 + minimumStockGrams));
  const count = Math.max(1, Math.ceil(totalGrams / maxGrams));
  const grams = totalGrams / count;
  const tomatoGrams = butterChickenCanTomatoes(grams);
  const stock = fit ? minimumStockGrams + extraStockGrams : Math.max(minimumStockGrams, Math.round(minimumStockGrams * grams / butterChickenReferenceGrams));
  return { count, grams, stock, tomatoGrams, reserve: fit ? Math.max(0, tomatoGrams - canGrams) : 0 };
}

function canTomatoMeasure(grams: number) {
  const cans = grams / canGrams;
  return Number.isInteger(cans)
    ? `${gramText(grams)} (${cans === 1 ? "one 28 oz can" : `${cans} 28 oz cans`})`
    : `${gramText(grams)} (about ${kitchenNumber(cans, 8) || "⅛"} of a 28 oz can)`;
}

// Version 4 scales by the raw boneless thighs. At 1,361 g it reproduces Version 3's amounts.
export function scaleButterChicken(thighGrams: number, mode?: string, showTurmericGrams = false, canFriendly = false) {
  const plan = mode ? (canFriendly ? butterChickenCanPlan(thighGrams, mode) : butterChickenPlan(thighGrams, mode)) : undefined;
  const { count, grams } = plan ?? butterChickenBatches(thighGrams);
  const factor = grams / butterChickenReferenceGrams;
  const load = factor < 0.7 ? "small" : factor > 1.15 ? "large" : "standard";
  // The card's 375 mL of stock is already the 6-quart Pro's minimum.
  const stock = plan?.stock ?? Math.max(minimumStockGrams, 375 * factor);
  const startsThin = factor < 0.95;

  function seasoning(baseGrams: number, baseTsp: number) {
    const spoons = spoonMeasure(baseTsp * factor);
    return canFriendly || (plan && baseTsp * factor <= 1) ? spoons : `${aboutGrams(baseGrams * factor)} (${spoons})`;
  }
  const turmeric = showTurmericGrams && !canFriendly
    ? `${aboutGrams(1.5 * factor)} (${spoonMeasure(0.5 * factor)})`
    : seasoning(1.5, 0.5);
  const thighs = `${gramText(grams)} (${poundNumber(grams / gramsPerPound)} lb)`;
  const marinadeSalt = 9 * factor;
  const searOil = Math.max(14, 28 * factor);
  const butter = 113 * factor;
  const sauteButter = 28 * factor;
  const finishingButter = 85 * factor;
  const sticks = kitchenNumber(factor, 4);
  const spoonsOfButter = (amount: number) => spoonMeasure(amount / (113 / 24));
  const searFewest = Math.max(1, Math.round(2 * factor));
  const searMost = Math.max(searFewest, Math.round(3 * factor));
  const searBatches = searFewest === searMost ? `${searMost} batch${searMost === 1 ? "" : "es"}` : `${searFewest}–${searMost} batches`;
  const pieces = (amount: number) => Math.max(1, Math.round(amount * factor));
  const range = (low: number, high: number) => `About ${gramNumber(low * factor)}–${gramText(high * factor)}`;
  const span = (low: number, high: number) => low === high ? `${low}` : `${low}–${high}`;
  const servings = `${span(pieces(8), pieces(10))} servings`;
  const pressurize = { small: "8–15", standard: "10–20", large: "12–22" }[load];
  const toRelease = { small: "23–30", standard: "25–35", large: "27–37" }[load];
  const checkIn = { small: 25, standard: 30, large: 35 }[load];
  const fullRelease = load === "large" ? "25–40" : "20–35";
  const reduction = load === "large" || startsThin ? "15–30" : "10–20";

  const layer = canFriendly && plan
    ? `Layer ${canTomatoMeasure(plan.tomatoGrams - plan.reserve)} crushed tomatoes over the chicken. ${plan.reserve ? `Reserve ${canTomatoMeasure(plan.reserve)} crushed tomatoes for reduction. ` : ""}Spoon all the tomato paste on top before pressure cooking; do not stir the tomato layer into the stock.`
    : plan?.reserve
    ? `Set aside ${gramText(plan.reserve)} crushed tomatoes for the uncovered simmer. ${plan.reserve < plan.tomatoGrams ? "Layer the rest over the thighs. " : ""}Spoon the paste on top without stirring.`
    : "Pour the crushed tomatoes over the chicken and spoon the tomato paste on top. Leave the tomato layer undisturbed and keep everything below PC MAX.";

  return {
    yield: count === 1 ? servings : `${servings} per batch · ${count} batches`,
    ingredients: [
      `${thighs} boneless, skinless chicken thighs`,
      `${gramText(120 * factor)} (${cupMeasure(factor / 2)}) plain full-fat Greek yogurt, for the marinade`,
      `${gramText(30 * factor)} (${spoonMeasure(6 * factor)}) lemon juice, for the marinade`,
      `${aboutGrams(9 * factor)} (${cloveCount(3 * factor)}) garlic, minced, for the marinade`,
      `${aboutGrams(6 * factor)} (${spoonMeasure(3 * factor)}) fresh ginger, grated, for the marinade`,
      `${seasoning(5, 2)} garam masala, for the marinade`,
      `${seasoning(5, 2)} sweet paprika, for the marinade`,
      `${seasoning(2, 1)} ground cumin, for the marinade`,
      `${turmeric} ground turmeric, for the marinade`,
      `${gramText(marinadeSalt)} (${spoonMeasure(1.5 * factor)}) iodized table salt, for the marinade`,
      `${gramText(searOil)} (${spoonMeasure(searOil / (14 / 3))}) neutral oil`,
      `${gramText(butter)} (${sticks ? `${sticks} stick${factor > 1.12 ? "s" : ""} or ` : ""}${spoonsOfButter(butter)}) unsalted butter, divided`,
      `${gramText(150 * factor)} (about ${kitchenNumber(Math.max(0.25, factor), 4)} medium) yellow or white onion, finely diced`,
      `${aboutGrams(18 * factor)} (${cloveCount(6 * factor)}) garlic, minced, for the sauce`,
      `${aboutGrams(6 * factor)} (${spoonMeasure(3 * factor)}) fresh ginger, grated, for the sauce`,
      canFriendly && plan ? `${canTomatoMeasure(plan.tomatoGrams)} crushed tomatoes` : plan ? `${gramText(plan.tomatoGrams)} (about ${cupMeasure(plan.tomatoGrams / 242)}) crushed tomatoes` : tomatoes(factor),
      `${gramText(48 * factor)} (${spoonMeasure(9 * factor)}) tomato paste`,
      `${aboutGrams(stock)} (${canFriendly ? `about ${cupMeasure(stock / 236.588)}` : `${gramNumber(stock)} mL or about ${(stock / 236.588).toFixed(1)} US cups`}) unsalted chicken stock`,
      `${gramText(240 * factor)} (${cupMeasure(factor)}) heavy whipping cream`,
      `${canFriendly ? spoonMeasure(3 * factor) : `${range(7, 8)} (${spoonMeasure(3 * factor)})`} garam masala, for the sauce`,
      `${seasoning(7, 3)} sweet paprika, for the sauce`,
      `${seasoning(2, 1)} ground cumin, for the sauce`,
      `${seasoning(4, 2)} ground coriander, for the sauce`,
      `${turmeric} ground turmeric, for the sauce`,
      `${seasoning(6, 1)} iodized table salt, for the sauce`,
      `${seasoning(2.5, 1)} garam masala, for finishing`,
      `${seasoning(2, 0.5)} MSG (optional)`,
      `${seasoning(0.5, 0.25)} cayenne (optional)`,
      `${canFriendly ? spoonRange(factor, 2 * factor) : `${range(4, 8)} (${spoonRange(factor, 2 * factor)})`} sugar, only if needed`,
      `${seasoning(1.5, 2)} crushed kasuri methi (optional)`,
      `${gramText(10 * factor)} (${cupMeasure(factor / 4)}) fresh cilantro (optional)`,
      `${aboutGrams(555 * factor)} (${cupMeasure(3 * factor)}) dry basmati rice, for serving`,
      `${range(500, 750)} (${span(pieces(4), pieces(6))} full-size piece${pieces(6) === 1 ? "" : "s"}) garlic naan (optional, check package weight)`,
    ],
    steps: [
      `Marinate. Trim excess fat and leave the thighs whole. Mix the yogurt, lemon juice, marinade garlic and ginger, garam masala, paprika, cumin, turmeric, and ${gramText(marinadeSalt)} salt. Coat the thighs, cover, and refrigerate at least 30 minutes. Allow 2–4 hours if you have time or 8–12 hours overnight.`,
      `Sear. Preheat Sauté · Custom at level 5 with the lid off. Shake excess marinade off the thighs and discard the leftover raw marinade. Use the ${gramText(searOil)} (${spoonMeasure(searOil / (14 / 3))}) oil across ${searBatches}. Sear for 2–3 minutes per side until golden in spots, then transfer to a plate. Remove any blackened residue before building the sauce.`,
      `Sauté the aromatics. Set Sauté · Custom to level 3. Melt ${gramText(sauteButter)} (${spoonsOfButter(sauteButter)}) of the butter and cook the diced onion for 4–6 minutes. Add the sauce garlic and ginger and cook 30–60 seconds. Stir in the sauce garam masala, paprika, cumin, coriander, turmeric, and optional cayenne for 20–30 seconds. Press Cancel.`,
      `Deglaze and layer. Add ${canFriendly ? `${aboutGrams(stock).toLowerCase()} (about ${cupMeasure(stock / 236.588)})` : `the ${gramNumber(stock)} mL`} unsalted stock and scrape the bottom clean. Return the chicken and juices and add the sauce salt, reducing it if the stock is salted. ${layer}${plan ? " Check the loaded pot before sealing. If it reaches PC MAX, hold back more crushed tomatoes for the simmer. If still at the line, divide into batches with at least 375 mL stock each." : ""}`,
      `Pressure cook. Set the switch to Seal. Select Pressure Cook · Custom · High for 5 minutes, Keep Warm Off, and Vent Reminder ${plan ? "Off" : "10 minutes"}. Press Start and set a ${checkIn}-minute phone check-in.`,
      plan ? "Release and check. Leave on Seal for a full natural release. Open once the float valve drops. Check several of the thickest thighs for 165°F (74°C) and simmer until they reach temperature if needed." : "Release and check. When the cook cycle ends, wait 10 minutes with the switch on Seal. If pressure remains, vent only if suitable for your cooker and the sauce. Use full natural release if the contents are thick or foamy or if liquid sputters. Open only once the float valve drops. Check the thickest thighs for 165°F (74°C) and continue cooking if needed.",
      `Reduce the sauce. Lift the chicken out with tongs and stir in the tomato paste.${canFriendly && plan?.reserve ? ` Add the reserved ${canTomatoMeasure(plan.reserve)} crushed tomatoes now and bring to a simmer.` : plan ? " Add any reserved tomatoes and bring to a simmer." : ""} Blend if you want a smooth sauce. Simmer uncovered on Sauté at level 3 or 4 for ${reduction} minutes, stirring regularly, until the sauce coats a spoon and is slightly thicker than you want it after adding cream.`,
      `Finish. Lower Sauté to level 1. Stir in the remaining ${gramText(finishingButter)} (${spoonsOfButter(finishingButter)}) butter, then slowly add the cream. Add the finishing garam masala, optional MSG, and crushed kasuri methi. Cut the thighs into bite-sized pieces and return them and their juices to the sauce. Simmer gently for 3–5 minutes, taste, and press Cancel.`,
      "Adjust and serve. Taste before adding sugar. A little salt can lift a bland sauce, cream can soften a tomato-forward sauce, and a little lemon juice can cut richness. Serve with basmati rice and optional naan and cilantro. Refrigerate leftovers within 2 hours and use within 3–4 days, or freeze for up to 3 months for best quality.",
    ],
    notes: [
      plan ? `From Start, allow about ${pressurize} minutes or longer to pressurize, 5 minutes on High and about ${fullRelease} minutes for full natural release. Plan on roughly ${load === "small" ? "33–55" : load === "large" ? "42–67" : "35–60"} minutes to opening, sometimes longer. Check the display ${checkIn} minutes after Start and wait for the float valve to drop. Allow extra time for searing and reduction.` : `Timing from Start: allow about ${pressurize} min to pressurize, 5 min on High, and 10 min of natural release, for roughly ${toRelease} min to the release check. Set a ${checkIn}-minute phone check-in from Start. Full natural release may take about ${fullRelease} min after cooking, or longer with a larger or thicker batch. Add prep, browning, and reduction to the pressure-stage time. The 50–70 min cooking estimate excludes marination.`,
      canFriendly ? "December 19, 2026 cooking note: at about 2,404 g (5.3 lb) thighs, the cook reported fitting one full 794 g (28 oz) can and all the tomato paste before pressure cooking, with the second can planned for reduction. Fit mode records about 237 g (1 US cup) extra stock beyond the previous 375 g, for about 612 g total. This is an observed fit, not a guaranteed capacity; hold back more tomato or split the load if needed. Tomatoes round to whole 28 oz cans within 15%; other ingredients still scale with chicken weight. Amounts are per pressure batch. Cook rice separately." : plan ? "Amounts are per pressure batch. Cook the rice separately. Sear the thighs in single layers before pressure cooking." : "Scaling: enter the raw thigh weight before trimming. Everything follows the 3 lb batch. The stock never drops below the 375 mL the 6-quart Pro needs, so smaller batches start thinner and need a longer simmer. More than 4 lb (1.8 kg) cooks as two or more batches. The 5 minutes on High follows the size of the thighs, not the total weight.",
      "This 3 lb adaptation is inspired by Amy + Jacky’s tested recipe. The larger batch and revised ingredients have their own timing and consistency variables. The original draft has the detailed seasoning adjustments and grocery list.",
    ].join("\n\n"),
  };
}

export const classicButterChickenByWeight: Entry = {
  ...classicButterChicken,
  ...scaleButterChicken(butterChickenReferenceGrams),
  change: "Added a raw boneless thigh weight input in grams or pounds, starting at 3 lb (1,361 g). The sauce, spices, butter, cream, and sides follow it, with the 375 mL stock minimum and two or more batches above 4 lb.",
};

export const classicButterChickenWithBatchChoice: Entry = {
  ...classicButterChicken,
  ...scaleButterChicken(butterChickenReferenceGrams, "fit"),
  description: "Yogurt-marinated thighs with tomato, garam masala, butter, and cream. Marinate at least 30 minutes or overnight.",
  release: "Full natural release",
  change: "Added true-match and one-batch sauce options, a loaded-pot fill check, and full natural release.",
};

export const weighedTurmericButterChicken: Entry = {
  ...classicButterChickenWithBatchChoice,
  ...scaleButterChicken(butterChickenReferenceGrams, "fit", true),
  change: "Added estimated gram weights alongside teaspoons for ground turmeric in the marinade and sauce.",
};

export const canFriendlyButterChicken: Entry = {
  ...weighedTurmericButterChicken,
  ...scaleButterChicken(butterChickenCookedGrams, "fit", false, true),
  change: "December 19, 2026: recorded a 5.3 lb cook with about 1 extra US cup stock, one full 28 oz tomato can and all the paste before pressure cooking, and the second can for reduction. Round nearby tomato amounts to whole 28 oz cans.",
};

// Version 8 (December 20, 2026) groups the ingredients by stage, gives every spice its grams, and
// moves the amounts out of the directions into tappable mentions. Past about 3.75 lb the cook
// chooses between batches as written and one adjusted batch, which the card opens on because the
// December 19 cook fit 5.3 lb that way.

/** As written, the load passes PC MAX above about 3.75 lb. Adjusted as on December 19, one pot holds about 5.5 lb. */
export const butterChickenBatchLimit: BatchLimit = {
  maxGrams: Math.floor(butterChickenReferenceGrams * workingFillMl / (chickenAndAromaticsMl + canGrams * 1.15 + minimumStockGrams)),
  reason: "Past about 3.75 lb (1.7 kg) of thighs, the chicken, stock, and tomatoes as written fill the 6-quart pot past PC MAX.",
  adjusted: {
    maxGrams: Math.floor(butterChickenReferenceGrams * (workingFillMl - minimumStockGrams - extraStockGrams) / chickenAndAromaticsMl),
    summary: "Each pot gets about 612 g (2⅝ US cups) stock, one 28 oz can of crushed tomatoes, and all the paste before pressure cooking. The rest of the tomatoes simmer in afterward with the lid off. One pot held 5.3 lb this way on December 19. Check that the loaded pot is below PC MAX before sealing.",
  },
};

// Version 9 (December 24, 2026) works the same card out for the pot it is cooked in. The recipe's
// stock is 375 g for 3 lb of thighs, which is also the 6-quart pot's minimum, so the two roles of
// that number are separate here: the stock follows the thighs and never drops below the pot's own
// minimum. The one-pot limits come from Version 8's load model with the pot's fill budget.

/** The pots whose figures are this card's own: the 6-quart it is written for, plus any pot a version records a cook in. */
export const butterChickenCookedIn: readonly VesselId[] = ["pro-6"];
/** The pots with a recorded cook of the adjusted batch: 5.3 lb in the 6-quart on December 19, 2026. */
export const butterChickenAdjustedCookedIn: readonly VesselId[] = ["pro-6"];

/** The stock for one batch: the adjusted batch takes the pot's minimum plus the cup added on December 19. */
const potStockGrams = (grams: number, adjusted: boolean, vesselId: VesselId) => adjusted
  ? vessels[vesselId].minimumLiquidMl + extraStockGrams
  : Math.max(vessels[vesselId].minimumLiquidMl, Math.round(minimumStockGrams * grams / butterChickenReferenceGrams));

/**
 * The estimated mL in the pot before sealing (docs/butter-chicken-capacity.md): thighs and
 * aromatics at 1 mL per gram plus the stock, and as written the tomatoes at up to 15% over a can
 * for 3 lb. The adjusted model leaves out its one can, because it is fitted to the 5.3 lb cook.
 */
export function butterChickenLoadMl(grams: number, adjusted: boolean, vesselId: VesselId = defaultVesselId) {
  const factor = grams / butterChickenReferenceGrams;
  return factor * chickenAndAromaticsMl + (adjusted ? 0 : factor * canGrams * 1.15) + potStockGrams(grams, adjusted, vesselId);
}

/** What one pot holds, as written and adjusted, with this pot's fill budget and minimum liquid. */
export function butterChickenPotLimit(vesselId: VesselId = defaultVesselId): BatchLimit {
  const pot = vessels[vesselId];
  const budgetMl = scaleFill(workingFillMl, vesselId);
  const maxGrams = largestBatch((grams) => butterChickenLoadMl(grams, false, vesselId), budgetMl);
  const adjustedGrams = largestBatch((grams) => butterChickenLoadMl(grams, true, vesselId), budgetMl);
  const stockGrams = potStockGrams(adjustedGrams, true, vesselId);
  const adjustedPounds = poundNumber(adjustedGrams / gramsPerPound);
  return {
    maxGrams,
    reason: `Past about ${poundNumber(maxGrams / gramsPerPound)} lb (${(maxGrams / 1000).toFixed(1)} kg) of thighs, the chicken, stock, and tomatoes as written fill the ${pot.pot} past PC MAX.`,
    adjusted: {
      maxGrams: adjustedGrams,
      summary: `Each pot gets about ${gramText(stockGrams)} (${cupMeasure(stockGrams / 236.588)}) stock, one 28 oz can of crushed tomatoes, and all the paste before pressure cooking. The rest of the tomatoes simmer in afterward with the lid off. ${butterChickenAdjustedCookedIn.includes(vesselId)
        ? "One pot held 5.3 lb this way on December 19."
        : `This is an estimate for the ${pot.short}, up to about ${adjustedPounds} lb a pot, and it hasn’t been cooked there. ${cookedInNote(butterChickenAdjustedCookedIn[0], "December 19, 2026", "one pot held 5.3 lb this way.")}`} Check that the loaded pot is below PC MAX before sealing.`,
    },
  };
}

const batchWords = ["", "one", "two", "three", "four", "five", "six"];
const stagedTimes: Record<"small" | "standard" | "large", { pressurize: MinuteRange; release: MinuteRange; checkIn: number }> = {
  small: { pressurize: [8, 15], release: [20, 35], checkIn: 25 },
  standard: { pressurize: [10, 20], release: [20, 35], checkIn: 30 },
  large: { pressurize: [12, 22], release: [25, 40], checkIn: 35 },
};

/**
 * Versions 8 and 9. Version 8 never passes a pot, so it stays the 6-quart card it was, without an
 * equipment line of its own. Version 9 passes the pot the cook chose, and in the 6-quart it reads
 * the same as Version 8.
 */
export function scaleButterChickenByStage(thighGrams: number, plan: BatchPlanId = "tested", chosenVessel?: VesselId) {
  const vesselId = chosenVessel ?? defaultVesselId;
  const pot = vessels[vesselId];
  const batches = planBatches(thighGrams, butterChickenPotLimit(vesselId), plan);
  const adjusted = batches.plan === "adjusted";
  const { count, grams } = batches;
  const factor = grams / butterChickenReferenceGrams;
  const load = factor < 0.7 ? "small" : factor > 1.15 ? "large" : "standard";
  const tomatoGrams = butterChickenCanTomatoes(grams);
  const potTomatoGrams = adjusted ? Math.min(tomatoGrams, canGrams) : tomatoGrams;
  const reserveGrams = tomatoGrams - potTomatoGrams;
  const stockGrams = potStockGrams(grams, adjusted, vesselId);
  // The sauce starts thin when the pot's minimum is more stock than the thighs call for.
  const startsThin = !adjusted && factor < 0.95 * (pot.minimumLiquidMl / minimumStockGrams);
  // Past the 6-quart, the card says how much extra stock that is. The 6-quart card reads as Version 8 did.
  const extraStockForPot = startsThin && vesselId !== defaultVesselId ? stockGrams - Math.round(minimumStockGrams * factor) : 0;
  const spice = (baseGrams: number, baseTeaspoons: number, name: string) => `${gramsWithSpoons(baseGrams * factor, baseTeaspoons * factor)} ${name}`;
  const pieces = (amount: number) => Math.max(1, Math.round(amount * factor));
  const span = (low: number, high: number) => low === high ? `${low}` : `${low}–${high}`;
  const servings = `${span(pieces(8), pieces(10))} servings`;
  const searOil = Math.max(14, 28 * factor);
  const searFewest = Math.max(1, Math.round(2 * factor));
  const searMost = Math.max(searFewest, Math.round(3 * factor));
  const searBatches = searFewest === searMost ? `${searMost} batch${searMost === 1 ? "" : "es"}` : `${searFewest}–${searMost} batches`;
  // A batch bigger than the 6-quart pot has ever held has no times of its own yet.
  const biggerLoad = grams > butterChickenBatchLimit.adjusted!.maxGrams;
  const { checkIn } = stagedTimes[load];
  const toPressure = potMinutes(stagedTimes[load].pressurize, vesselId, butterChickenCookedIn, biggerLoad);
  const toRelease = potMinutes(stagedTimes[load].release, vesselId, butterChickenCookedIn, biggerLoad);
  const pressurize = minuteRange(toPressure);
  const fullRelease = minuteRange(toRelease);
  const toOpen = minuteRange([toPressure[0] + 5 + toRelease[0], toPressure[1] + 5 + toRelease[1]]);
  const reduction = load === "large" || startsThin ? "15–30" : "10–20";

  const thighs = `${gramText(grams)} (${poundNumber(grams / gramsPerPound)} lb) boneless, skinless chicken thighs`;
  const yogurt = `${gramText(120 * factor)} (${cupMeasure(factor / 2)}) plain full-fat Greek yogurt`;
  const lemon = `${gramText(30 * factor)} (${cupMeasure(factor / 8)}) lemon juice`;
  const marinadeGarlic = `${aboutGrams(9 * factor)} (${cloveCount(3 * factor)}) garlic, minced`;
  const marinadeGinger = `${aboutGrams(6 * factor)} (${spoonMeasure(3 * factor)}) fresh ginger, grated`;
  const marinadeSpices = [spice(5, 2, "garam masala"), spice(5, 2, "sweet paprika"), spice(2, 1, "ground cumin"), spice(1.5, 0.5, "ground turmeric")];
  const marinadeSalt = `${gramsWithSpoons(9 * factor, 1.5 * factor, true)} iodized table salt`;
  const marinade = [yogurt, lemon, marinadeGarlic, marinadeGinger, ...marinadeSpices, marinadeSalt];

  const oil = `${gramText(searOil)} (${spoonMeasure(searOil / (14 / 3))}) neutral oil, for searing`;
  const sauceButter = `${gramText(28 * factor)} (${butterMeasure(28 * factor)}) unsalted butter`;
  const onion = `${gramText(150 * factor)} (about ${kitchenNumber(Math.max(0.25, factor), 4)} medium) yellow or white onion, finely diced`;
  const aromatics = [
    `${aboutGrams(18 * factor)} (${cloveCount(6 * factor)}) garlic, minced`,
    `${aboutGrams(6 * factor)} (${spoonMeasure(3 * factor)}) fresh ginger, grated`,
  ];
  const sauceSpices = [
    spice(7.5, 3, "garam masala"),
    spice(7, 3, "sweet paprika"),
    spice(2, 1, "ground cumin"),
    spice(4, 2, "ground coriander"),
    spice(1.5, 0.5, "ground turmeric"),
    `${spice(0.5, 0.25, "cayenne")} (optional)`,
  ];
  const stock = `${aboutGrams(stockGrams)} (${cupMeasure(stockGrams / 236.588)}) unsalted chicken stock`;
  const sauceSalt = `${gramsWithSpoons(6 * factor, factor)} iodized table salt`;
  const potTomatoes = `${canTomatoMeasure(potTomatoGrams)} crushed tomatoes${reserveGrams ? ", before pressure cooking" : ""}`;
  const reservedTomatoes = reserveGrams ? `${canTomatoMeasure(reserveGrams)} crushed tomatoes, after pressure cooking` : undefined;
  const paste = `${gramText(48 * factor)} (${spoonMeasure(9 * factor)}) tomato paste`;
  const sauce = [oil, sauceButter, onion, ...aromatics, ...sauceSpices, stock, sauceSalt, potTomatoes, ...reservedTomatoes ? [reservedTomatoes] : [], paste];

  const finishButter = `${gramText(85 * factor)} (${butterMeasure(85 * factor)}) unsalted butter`;
  const cream = `${gramText(240 * factor)} (${cupMeasure(factor)}) heavy whipping cream`;
  const finishSeasonings = [spice(2.5, 1, "garam masala"), `${spice(2, 0.5, "MSG")} (optional)`, `${spice(1.5, 2, "crushed kasuri methi")} (optional)`];
  const sugar = `About ${gramNumber(4 * factor)}–${gramText(8 * factor)} (${spoonRange(factor, 2 * factor)}) sugar, only if needed`;
  const finish = [finishButter, cream, ...finishSeasonings, sugar];

  const cilantro = `${gramText(10 * factor)} (${cupMeasure(factor / 4)}) fresh cilantro (optional)`;
  const rice = `${aboutGrams(555 * factor)} (${cupMeasure(3 * factor)}) dry basmati rice`;
  const naan = `About ${gramNumber(500 * factor)}–${gramText(750 * factor)} (${span(pieces(4), pieces(6))} full-size piece${pieces(6) === 1 ? "" : "s"}) garlic naan (optional, check package weight)`;

  const several = count > 1;
  const steps = [
    ...several ? [`Plan ${batchWords[count] ?? count} batches. Every amount on this card is for ${mention("one batch of thighs", [thighs])}, so make the marinade and the sauce once per batch. Cook each batch from searing through finishing, and wash the inner pot before the next.`] : [],
    `Marinate. Trim excess fat and leave the thighs whole. Mix ${mention("the yogurt, lemon juice, garlic, ginger, garam masala, paprika, cumin, turmeric, and salt", marinade)}. Coat ${mention("the thighs", [thighs])}, cover, and refrigerate at least 30 minutes. Allow 2–4 hours if you have time or 8–12 hours overnight.`,
    `Sear. Preheat Sauté · Custom at level 5 with the lid off. Shake excess marinade off the thighs and discard the leftover raw marinade. Sear the thighs in ${searBatches} with ${mention("the oil", [oil])}, 2–3 minutes per side until golden in spots, and move them to a plate. Remove any blackened residue before building the sauce.`,
    `Sauté the aromatics. Set Sauté · Custom to level 3. Melt ${mention("the butter", [sauceButter])} and cook ${mention("the onion", [onion])} for 4–6 minutes. Add ${mention("the garlic and ginger", aromatics)} and cook 30–60 seconds. Stir in ${mention("the garam masala, paprika, cumin, coriander, turmeric, and optional cayenne", sauceSpices)} for 20–30 seconds. Press Cancel.`,
    `Deglaze and layer. Pour in ${mention("the stock", [stock])} and scrape the bottom clean. Return the chicken and its juices and add ${mention("the salt", [sauceSalt])}, using less if the stock is salted. Layer ${mention(reservedTomatoes ? "one can of crushed tomatoes" : "the crushed tomatoes", [potTomatoes])} over the chicken without stirring and spoon ${mention("the tomato paste", [paste])} on top.${reservedTomatoes ? ` Set ${mention("the rest of the tomatoes", [reservedTomatoes])} aside for the simmer.` : ""} Check the loaded pot before sealing. If it reaches PC MAX, hold back more crushed tomatoes for the simmer, or split the chicken into two batches with at least ${pot.minimumLiquidMl} mL stock each.`,
    `Pressure cook. Set the switch to Seal. Select Pressure Cook · Custom · High for 5 minutes, Keep Warm Off, and Vent Reminder Off. Press Start and set a ${checkIn}-minute phone check-in.`,
    "Release and check. Leave on Seal for a full natural release. Open once the float valve drops. Check several of the thickest thighs for 165°F (74°C) and simmer until they reach temperature if needed.",
    `Reduce the sauce. Lift the chicken out with tongs and stir the tomato paste into the sauce.${reservedTomatoes ? ` Add ${mention("the reserved tomatoes", [reservedTomatoes])} and bring to a simmer.` : ""} Blend if you want a smooth sauce. Simmer uncovered on Sauté at level 3 or 4 for ${reduction} minutes, stirring regularly, until the sauce coats a spoon and is slightly thicker than you want it after adding cream.`,
    `Finish. Lower Sauté to level 1. Stir in ${mention("the butter", [finishButter])}, then slowly add ${mention("the cream", [cream])}. Add ${mention("the garam masala, optional MSG, and kasuri methi", finishSeasonings)}. Cut the thighs into bite-sized pieces and return them and their juices to the sauce. Simmer gently for 3–5 minutes, taste, and press Cancel.`,
    `Adjust and serve. Taste before adding ${mention("sugar", [sugar])}. A little salt can lift a bland sauce, cream can soften a tomato-forward sauce, and a little lemon juice can cut richness. Serve with ${mention("basmati rice", [rice])} and ${mention("optional naan and cilantro", [naan, cilantro])}. Refrigerate leftovers within 2 hours and use within 3–4 days, or freeze for up to 3 months for best quality.`,
  ];

  const cookNote = "about 2,404 g (5.3 lb) of thighs fit in one pot with about 612 g (2⅝ US cups) stock, one full 794 g (28 oz) can of crushed tomatoes, and all the tomato paste before pressure cooking. The second can went in for the reduction.";
  return {
    ...chosenVessel ? { equipment: potEquipment(canFriendlyButterChicken.equipment!, chosenVessel) } : {},
    yield: several ? `${servings} per batch · ${count} batches` : servings,
    ingredients: [
      ingredientHeading("Marinade"), thighs, ...marinade,
      ingredientHeading("Sauce"), ...sauce,
      ingredientHeading("Finish"), ...finish,
      ingredientHeading("To serve"), cilantro, rice, naan,
    ],
    steps,
    notes: [
      `From Start, allow about ${pressurize} minutes or longer to pressurize, 5 minutes on High, and about ${fullRelease} minutes for full natural release. Plan on roughly ${toOpen} minutes to opening, sometimes longer. Check the display ${checkIn} minutes after Start and wait for the float valve to drop. Allow extra time for searing and reduction.`,
      `${several ? `Every amount on this card is for one batch, so shop for ${count} batches. Each batch uses` : "Butter in all:"} ${gramText(113 * factor)} (${butterMeasure(113 * factor)})${several ? " of butter" : ""}, split between the sauce and the finish. Cook the rice separately.`,
      !adjusted
        ? `Tomatoes round to whole 28 oz cans within 15%. Everything else follows the raw thigh weight, weighed before trimming, and the stock never drops below the ${pot.minimumLiquidMl} mL the ${pot.short} needs.${extraStockForPot
          ? ` ${several ? "In each batch" : "At this weight"} that minimum is about ${gramText(extraStockForPot)} more stock than the thighs call for, so the sauce starts thinner and takes longer to reduce.`
          : ""}`
        : butterChickenAdjustedCookedIn.includes(vesselId)
        ? `December 19, 2026 cooking note: ${cookNote} This is an observed fit, not a guaranteed capacity, so check the loaded pot and hold back more tomato or split the chicken if needed.`
        : `${cookedInNote(butterChickenAdjustedCookedIn[0], "December 19, 2026", cookNote)} In the ${pot.short} the same adjusted batch is an estimate that hasn’t been cooked: about ${gramText(stockGrams)} of stock and one can before pressure cooking. Check the loaded pot and hold back more tomato or split the chicken if needed.`,
      "This 3 lb adaptation is inspired by Amy + Jacky’s tested recipe. The larger batch and revised ingredients have their own timing and consistency variables. The original draft has the detailed seasoning adjustments and grocery list.",
    ].join("\n\n"),
  };
}

export const stagedButterChicken: Entry = {
  ...canFriendlyButterChicken,
  ...scaleButterChickenByStage(butterChickenCookedGrams, "adjusted"),
  change: "December 20, 2026: Grouped the ingredients by stage, gave every spice its gram weight with spoons, and moved the amounts out of the directions: tap a highlighted ingredient to see that stage’s amounts. Past about 3.75 lb, choose batches as written or one adjusted batch, as cooked at 5.3 lb on December 19.",
};

/** Version 9: the same card in the 6-quart, and worked out for the 8-quart when the cook picks it. */
export const potAwareButterChicken: Entry = {
  ...stagedButterChicken,
  ...scaleButterChickenByStage(butterChickenCookedGrams, "adjusted", defaultVesselId),
  change: "December 24, 2026: Added the pot choice. The card works out the stock minimum, the one-pot limits, the batches, and the time estimates for the 6-quart or the 8-quart Instant Pot Pro. The 8-quart needs at least 500 mL of stock and holds about 5 lb of thighs as written. Its figures are calculated and stay estimates until a cook in it is recorded. In the 6-quart the card is unchanged.",
};
