import { cajunBlackenedSalmonDraft } from "./cajun-blackened-salmon-draft";
import type { Entry } from "./recipes";
import { formatGrams, gramsPerPound } from "./weight";

export const cajunBlackenedSalmonId = "cajun-blackened-salmon";
export const salmonReferenceGrams = 1134;
export type SalmonRecipeVersion = 1 | 2 | 3;
/** Batches of the optional Cajun lime crema, on top of the salmon-weight scaling. */
export type CremaBatches = 1 | 2;
/** The built-in version with the 1×/2× crema badge. It opens on a double batch. */
export const salmonCremaVersion = 3;
export const defaultCremaBatches: CremaBatches = 2;
export const salmonScalerVersion = (versionNumber: number): SalmonRecipeVersion | undefined =>
  versionNumber === 1 || versionNumber === 2 || versionNumber === 3 ? versionNumber : undefined;

const sheetPanRoastMinutes = 17;
const longerRoastMinutes = 25;
const highBroilMinutes = "1½ minutes";
const ovenTemperature = (version: SalmonRecipeVersion) => version === 3 ? "430°F" : "425°F";
const v1Timing = "Estimated oven time by fillet thickness\n½–¾ inch · 7–10 min\n1 inch · 10–14 min\n1½ inches · 14–18 min";
const v2Timing = `Sheet-pan test\nAbout ${sheetPanRoastMinutes} minutes at 425°F, followed by ${highBroilMinutes} on High Broil. Check thinner fillets earlier. The thermometer and crust color will tell you when to switch to broil or pull the pan.`;
const v3Timing = `Sheet-pan test\nThe salmon needed ${longerRoastMinutes} minutes or more at 430°F. Start checking the thickest part at ${longerRoastMinutes} minutes. Take it out at 145°F (63°C), or switch to High Broil at 135–140°F for up to ${highBroilMinutes}. Check thinner fillets earlier.`;
const v1Finish = [
  "Roast. Carefully remove the hot sheet and lightly coat it with the remaining avocado oil. Set the fillets directly on the metal with space between each one. Return the sheet to the upper-middle rack and cook without flipping. Use the thickness guide below and check the thickest part with a thermometer.",
  "Finish. If the fillets are almost done and you want a darker crust, broil for 30–60 seconds and watch closely. Cook the thickest part to 145°F (63°C). Rest uncovered for 2–3 minutes, then finish with fresh lemon or lime juice.",
];
const sheetPanFinish = (temperature: string, roastTiming: string) => [
  `Roast. Carefully remove the hot sheet and lightly coat it with the remaining avocado oil. Space the fillets directly on the metal and roast without flipping on the upper-middle rack. ${roastTiming}`,
  `Broil. If you want a darker crust and the salmon is around 135–140°F, switch to High Broil. Keep the pan on the upper-middle rack, about 6–8 inches from the element if your oven allows it. Broil for up to ${highBroilMinutes}, checking every 15–20 seconds for a deep reddish-brown crust with scattered dark patches. Skip the broil if the fish has reached 145°F (63°C). If the crust finishes first, switch back to ${temperature} convection or air fry and cook until the thickest part reaches 145°F.`,
  "Transfer and rest. Lift the salmon off the sheet pan as soon as it reaches 145°F using a thin metal spatula. If the crust is sticking and the fish is still just below 145°F when the pan comes out, give it 1–2 minutes to release, then recheck. Return it to the oven if it still needs to reach 145°F. Rest uncovered on a wire rack for 2–3 minutes and finish with lemon or lime juice.",
];
const v2Finish = sheetPanFinish(ovenTemperature(2), `Your batch took about ${sheetPanRoastMinutes} minutes at 425°F. Check the thickest part early so you can catch it around 135–140°F if you plan to broil.`);
const v3Finish = sheetPanFinish(ovenTemperature(3), `Your batch needed ${longerRoastMinutes} minutes or more at 430°F. Start checking the thickest part at ${longerRoastMinutes} minutes, then every 2–3 minutes, so you can catch it around 135–140°F if you plan to broil.`);

const fineSalt = { name: "fine salt", grams: 8.8, teaspoons: 1.5 };
const avocadoOil = { name: "avocado oil", grams: 34, teaspoons: 7.5 };
const seasonings = [
  { name: "smoked paprika", grams: 11.7, teaspoons: 5 },
  { name: "regular paprika", grams: 3.8, teaspoons: 1.75 },
  { name: "garlic powder", grams: 5, teaspoons: 1.75 },
  { name: "onion powder", grams: 4.2, teaspoons: 1.75 },
  { name: "dried oregano", grams: 0.8, teaspoons: 0.75 },
  { name: "dried thyme", grams: 0.8, teaspoons: 0.75 },
  { name: "ground black pepper", grams: 1.9, teaspoons: 0.75 },
  { name: "cayenne pepper", grams: 1.5, teaspoons: 0.75 },
  { name: "MSG", grams: 1.7, teaspoons: 0.375 },
];
const crema = [
  { name: "sour cream or Greek yogurt", grams: 60, teaspoons: 12, useCups: true },
  { name: "mayonnaise", grams: 28, teaspoons: 6 },
  { name: "lime juice", grams: 15, teaspoons: 3 },
  { name: "garlic powder", grams: 0.8, teaspoons: 0.25 },
  { name: "smoked paprika", grams: 0.6, teaspoons: 0.25 },
  { name: "fine salt", grams: 1, teaspoons: fineSalt.teaspoons / fineSalt.grams },
];

const fractions = ["", "⅛", "¼", "⅜", "½", "⅝", "¾", "⅞"];
const poundsFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

function spoonMeasure(teaspoons: number, useCups = false) {
  const eighths = Math.round(teaspoons * 8);
  if (!eighths) return "small pinch";
  if ((useCups && eighths >= 96 && eighths % 48 === 0) || eighths >= 384) {
    const cupEighths = Math.round(eighths / 48);
    const whole = Math.floor(cupEighths / 8);
    return `${whole || ""}${fractions[cupEighths % 8]} ${cupEighths > 8 ? "cups" : "cup"}`;
  }
  const tablespoons = Math.floor(eighths / 24);
  const remaining = eighths % 24;
  if (tablespoons && remaining % 3 === 0) {
    return `${tablespoons}${fractions[remaining / 3]} tbsp`;
  }
  return `${tablespoons ? `${tablespoons} tbsp + ` : ""}${Math.floor(remaining / 8) || ""}${fractions[remaining % 8]} tsp`;
}

function approximateMeasure(measure: string) {
  return measure === "small pinch" ? "a small pinch" : `about ${measure}`;
}

type Measured = { name: string; grams: number; teaspoons: number; useCups?: boolean };

export function scaleCajunBlackenedSalmon(salmonGrams: number, version: SalmonRecipeVersion = 1, cremaBatches: CremaBatches = 1) {
  const factor = salmonGrams / salmonReferenceGrams;
  // The crema follows the salmon weight, and a double batch doubles every crema line.
  const cremaFactor = factor * cremaBatches;
  const pounds = salmonGrams / gramsPerPound;
  const salmonWeight = `${formatGrams(salmonGrams)} (${pounds < 0.005 ? "under 0.01" : poundsFormat.format(pounds)} lb)`;
  const scaleBy = (multiplier: number) => ({ name, grams, teaspoons, useCups }: Measured) =>
    `${formatGrams(grams * multiplier)} (${approximateMeasure(spoonMeasure(teaspoons * multiplier, useCups))}) ${name}`;
  const scaled = scaleBy(factor);
  const citrus = Math.max(1, Math.round(factor));
  const cremaPinches = Math.max(1, Math.round(cremaFactor));
  const oilForFishTeaspoons = 6 * factor;
  const oilForFish = avocadoOil.grams * factor * 0.8;
  const milderLow = spoonMeasure(0.25 * factor);
  const milderHigh = spoonMeasure(0.5 * factor);
  const milderMeasure = approximateMeasure(milderLow === milderHigh ? milderLow : `${milderLow} to ${milderHigh}`);

  return {
    yield: `${salmonWeight} salmon`,
    ingredients: [
      `${salmonWeight} skinless salmon`,
      scaled(fineSalt),
      ...seasonings.map(scaled),
      scaled(avocadoOil),
      `About ${58 * citrus}–${67 * citrus} g edible portion (${citrus} medium ${citrus === 1 ? "lemon or lime" : "lemons or limes"}), for serving`,
    ],
    optionalIngredients: [
      ...crema.map(scaleBy(cremaFactor)),
      `About ${formatGrams(0.25 * cremaPinches)} (${cremaPinches === 1 ? "a small pinch" : `${cremaPinches} small pinches`}) MSG, to taste`,
    ],
    steps: [
      `Dry-brine. Cut the salmon into serving-size fillets and pat thoroughly dry. Distribute ${formatGrams(fineSalt.grams * factor)} fine salt evenly over both sides. Refrigerate uncovered for 20–30 minutes. Pat off any surface moisture without rinsing.`,
      `Season. Mix the dry spices and MSG without adding more salt. Rub the fillets with ${formatGrams(oilForFish)} (${approximateMeasure(spoonMeasure(oilForFishTeaspoons))}) avocado oil and reserve the rest for the sheet. Coat both sides and the edges evenly with the rub and gently press it into the fish.`,
      `Preheat. Set the oven to ${ovenTemperature(version)} convection or air-fry mode. Preheat a heavy, rimmed metal baking sheet on the upper-middle rack. Use bare metal for better browning.`,
      ...(version === 3 ? v3Finish : version === 2 ? v2Finish : v1Finish),
      `Optional Cajun lime crema${cremaBatches === 2 ? " (double batch)" : ""}. Mix the optional ingredients and serve the crema on the side.`,
    ],
    notes: `${version === 3 ? v3Timing : version === 2 ? v2Timing : v1Timing}\n\nFor milder salmon, reduce cayenne to ${formatGrams(0.5 * factor)} to ${formatGrams(factor)} (${milderMeasure}). Keep the MSG in the rub for a savory crust.`,
  };
}

const salmonSettings = {
  title: "Cajun Blackened Salmon",
  category: "Main dish",
  description: "Smoky, savory, moderately spicy salmon with a dark Cajun spice crust roasted directly on the fish.",
  cookingMethod: "Oven",
  program: "Convection or air fry",
  temperature: "425°F",
  mode: "Custom",
  pressure: "Not applicable",
  release: "Not applicable",
  keepWarm: "Not applicable",
  equipment: "Heavy, rimmed metal baking sheet and food thermometer",
  source: "",
  draft: cajunBlackenedSalmonDraft,
} as const;

export const cajunBlackenedSalmonRecipe: Entry = {
  ...salmonSettings,
  minutes: 10,
  maxMinutes: 14,
  finish: "Rest uncovered for 2–3 minutes",
  ...scaleCajunBlackenedSalmon(salmonReferenceGrams),
  change: "Added the oven-roasted 2.5 lb batch with a salmon-weight scaler and optional Cajun lime crema.",
};

export const cajunBlackenedSalmonSheetPan: Entry = {
  ...salmonSettings,
  minutes: sheetPanRoastMinutes,
  finish: "Optional High Broil up to 1½ min, then rest 2–3 min",
  equipment: "Heavy, broiler-safe rimmed metal baking sheet, food thermometer, thin metal spatula, and wire rack",
  ...scaleCajunBlackenedSalmon(salmonReferenceGrams, 2),
  change: `Recorded the sheet-pan test of about ${sheetPanRoastMinutes} minutes at 425°F and ${highBroilMinutes} on High Broil. Added thermometer checks and directions for transferring and resting the fillets.`,
};

export const cajunBlackenedSalmonLongerRoast: Entry = {
  ...cajunBlackenedSalmonSheetPan,
  temperature: ovenTemperature(3),
  minutes: longerRoastMinutes,
  ...scaleCajunBlackenedSalmon(salmonReferenceGrams, 3, defaultCremaBatches),
  change: `Roast at 430°F for ${longerRoastMinutes} minutes or more, up from about ${sheetPanRoastMinutes} minutes at 425°F. Doubled the optional Cajun lime crema and added a 1×/2× crema badge that starts on 2×.`,
};
