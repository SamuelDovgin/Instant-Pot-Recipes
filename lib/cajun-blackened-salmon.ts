import { cajunBlackenedSalmonDraft } from "./cajun-blackened-salmon-draft";
import type { Entry } from "./recipes";
import { formatGrams } from "./sesame-garlic-greens";

export const cajunBlackenedSalmonId = "cajun-blackened-salmon";
export const salmonReferenceGrams = 1134;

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

export function scaleCajunBlackenedSalmon(salmonGrams: number) {
  const factor = salmonGrams / salmonReferenceGrams;
  const pounds = salmonGrams / 453.59237;
  const salmonWeight = `${formatGrams(salmonGrams)} (${pounds < 0.005 ? "under 0.01" : poundsFormat.format(pounds)} lb)`;
  const scaled = ({ name, grams, teaspoons, useCups }: (typeof crema)[number]) =>
    `${formatGrams(grams * factor)} (${approximateMeasure(spoonMeasure(teaspoons * factor, useCups))}) ${name}`;
  const citrus = Math.max(1, Math.round(factor));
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
      `${citrus} ${citrus === 1 ? "lemon or lime" : "lemons or limes"}, for serving`,
    ],
    optionalIngredients: [
      ...crema.map(scaled),
      citrus === 1 ? "A small pinch of MSG, to taste" : `About ${citrus} small pinches of MSG, to taste`,
    ],
    steps: [
      `Dry-brine. Cut the salmon into serving-size fillets and pat thoroughly dry. Distribute ${formatGrams(fineSalt.grams * factor)} fine salt evenly over both sides. Refrigerate uncovered for 20–30 minutes. Pat off any surface moisture without rinsing.`,
      `Season. Mix the dry spices and MSG without adding more salt. Rub the fillets with ${formatGrams(oilForFish)} (${approximateMeasure(spoonMeasure(oilForFishTeaspoons))}) avocado oil and reserve the rest for the sheet. Coat both sides and the edges evenly with the rub and gently press it into the fish.`,
      "Preheat. Set the oven to 425°F convection or air-fry mode. Preheat a heavy, rimmed metal baking sheet on the upper-middle rack. Use bare metal for better browning.",
      "Roast. Carefully remove the hot sheet and lightly coat it with the remaining avocado oil. Set the fillets directly on the metal with space between each one. Return the sheet to the upper-middle rack and cook without flipping. Use the thickness guide below and check the thickest part with a thermometer.",
      "Finish. If the fillets are almost done and you want a darker crust, broil for 30–60 seconds and watch closely. Cook the thickest part to 145°F (63°C). Rest uncovered for 2–3 minutes, then finish with fresh lemon or lime juice.",
      "Optional Cajun lime crema. Mix the optional ingredients and serve the crema on the side.",
    ],
    notes: `Estimated oven time by fillet thickness\n½–¾ inch · 7–10 min\n1 inch · 10–14 min\n1½ inches · 14–18 min\n\nFor milder salmon, reduce cayenne to ${formatGrams(0.5 * factor)} to ${formatGrams(factor)} (${milderMeasure}). Keep the MSG in the rub for a savory crust.`,
  };
}

export const cajunBlackenedSalmonRecipe: Entry = {
  title: "Cajun Blackened Salmon",
  category: "Main dish",
  description: "Smoky, savory, moderately spicy salmon with a dark Cajun spice crust roasted directly on the fish.",
  cookingMethod: "Oven",
  program: "Convection or air fry",
  temperature: "425°F",
  mode: "Custom",
  pressure: "Not applicable",
  minutes: 10,
  maxMinutes: 14,
  release: "Not applicable",
  keepWarm: "Not applicable",
  finish: "Rest uncovered for 2–3 minutes",
  equipment: "Heavy, rimmed metal baking sheet and food thermometer",
  ...scaleCajunBlackenedSalmon(salmonReferenceGrams),
  change: "Added the oven-roasted 2.5 lb batch with a salmon-weight scaler and optional Cajun lime crema.",
  source: "",
  draft: cajunBlackenedSalmonDraft,
};
