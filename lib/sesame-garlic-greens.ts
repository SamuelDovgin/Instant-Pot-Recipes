import type { Entry } from "./recipes";

export const sesameGarlicGreensId = "korean-sesame-garlic-greens";
export const referenceWeight = 250;

// Seasoning weights are in grams per 250 g of raw greens.
export const greensOptions = {
  microgreens: { name: "Mung bean microgreens", boil: "3–4 min", oil: 7.67, garlic: 2.5, salt: 1 },
  sprouts: { name: "Traditional mung bean sprouts", boil: "2–3 min", oil: 7.67, garlic: 2.5, salt: 0.75 },
  pea: { name: "Pea microgreens", boil: "2–3 min", oil: 9.2, garlic: 3, salt: 1 },
} as const;

export type Greens = keyof typeof greensOptions;
export const defaultGreens: Greens = "microgreens";

const fractions = ["", "⅛", "¼", "⅜", "½", "⅝", "¾", "⅞"];
const gramsFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

export function formatGrams(grams: number) {
  return grams > 0 && grams < 0.005 ? "<0.01 g" : `${gramsFormat.format(grams)} g`;
}

function roundedMeasure(amount: number, unit: "tsp" | "tbsp" | "clove", denominator: number) {
  const rounded = Math.round(amount * denominator);
  if (!rounded) return "Small pinch";
  const whole = Math.floor(rounded / denominator);
  const fraction = fractions[(rounded % denominator) * (8 / denominator)];
  const label = unit === "clove" && rounded > denominator ? "cloves" : unit;
  return `${whole || ""}${fraction} ${label}`;
}

export function scaleGreensSeasoning(greens: Greens, rawGrams: number) {
  const { oil, garlic, salt } = greensOptions[greens];
  const factor = rawGrams / referenceWeight;
  // Approximate ingredient-specific weights for one US teaspoon or garlic clove.
  const seasonings = [
    { name: "Toasted sesame oil", baseGrams: oil, gramsPerUnit: 4.6, unit: "tsp" },
    { name: "Soy sauce", baseGrams: 7.19, gramsPerUnit: 6, unit: "tsp" },
    { name: "Minced garlic", baseGrams: garlic, gramsPerUnit: garlic, unit: "clove" },
    { name: "Chopped scallions", baseGrams: 10, gramsPerUnit: 2, unit: "tsp" },
    { name: "Toasted sesame seeds", baseGrams: 5, gramsPerUnit: 3, unit: "tsp" },
    { name: "Fine salt", baseGrams: salt, gramsPerUnit: 6, unit: "tsp" },
    { name: "MSG", baseGrams: 0.4, gramsPerUnit: 4, unit: "tsp" },
  ] as const;

  return seasonings.map(({ name, baseGrams, gramsPerUnit, unit }) => {
    const grams = baseGrams * factor;
    const amount = grams / gramsPerUnit;
    if (unit === "clove") {
      return { name, grams, measure: roundedMeasure(amount, unit, 2) };
    }
    const measure = amount >= 3
      ? roundedMeasure(amount / 3, "tbsp", 4)
      : roundedMeasure(amount, unit, amount < 1 ? 8 : 4);
    return { name, grams, measure };
  });
}

const water = "1,420 g (about 6 US cups) water to start, or enough to cover the greens comfortably";

export function greensDirections(greens: Greens) {
  const { name, boil } = greensOptions[greens];
  return [
    `Trim, rinse, and weigh the ${name.toLowerCase()} raw. Set a colander in the sink.`,
    "Pour the water into the inner pot. With the lid off, select Sauté on High and bring the water to a rolling boil.",
    `Add the greens and wait for the water to return to a rolling boil. Start a separate 3-minute timer. The suggested range for these greens is ${boil}. Keep cooking as needed until thoroughly cooked and tender. If the pot is crowded, blanch in batches and restart the timer after the water returns to a rolling boil for each batch.`,
    "Press Cancel when done. Lift the greens into the colander and drain for 2–3 minutes. Shake off excess water gently.",
    "Mix the seasonings and toss with the drained greens. Taste and adjust the salt and MSG.",
  ];
}

export const sesameGarlicGreensRecipe: Entry = {
  title: "Korean sesame-garlic greens",
  category: "Side dish",
  description: "Blanch mung bean microgreens, traditional mung bean sprouts, or pea microgreens with the lid off on Sauté High. Toss with toasted sesame oil, garlic, soy sauce, and scallions.",
  yield: "250 g raw greens",
  program: "Sauté · High",
  mode: "Preset",
  pressure: "Not applicable",
  minutes: 3,
  release: "Not applicable",
  keepWarm: "Not applicable",
  finish: "",
  equipment: "6-quart Instant Pot Pro, colander, and slotted spoon or tongs",
  ingredients: [
    `${referenceWeight} g raw mung bean microgreens`,
    water,
    ...scaleGreensSeasoning(defaultGreens, referenceWeight).map(({ name, grams, measure }) => {
      const ingredient = name === "MSG" ? name : name.toLowerCase();
      return ["Fine salt", "MSG"].includes(name)
        ? `${measure} ${ingredient}`
        : `${formatGrams(grams)} (about ${measure}) ${ingredient}`;
    }),
  ],
  steps: greensDirections(defaultGreens),
  notes: "The card uses the 250 g mung bean microgreens batch. Use the calculator for other greens or batch weights. Use the same blanching method on the stovetop if you prefer.",
  change: "Added the open-pot Sauté High method, a 3-minute blanch, and a calculator for three greens.",
  source: "",
  draft: `Korean Sesame-Garlic Greens Calculator

Mung bean microgreens
Traditional mung bean sprouts
Pea microgreens

Weight of greens
Raw, before blanching
grams
100 g150 g200 g250 g300 g500 g1000 g

Raw greens
250 g

Suggested boiling time
2–3 min

Ingredient | Grams | Rounded measure
Toasted sesame oil | 7.67 g | 1¾ tsp
Soy sauce | 7.19 g | 1¼ tsp
Minced garlic | 2.5 g | 1 cloves
Chopped scallions | 10 g | 1¾ tbsp
Toasted sesame seeds | 5 g | 1¾ tsp
Fine salt | 0.75 g | ⅛ tsp
MSG | 0.4 g | ⅛ tsp

Volume measurements are rounded for convenience. Use grams for maximum accuracy, especially for salt and MSG.

Preparation

* Trim, rinse and weigh the raw greens.
* Bring a generous amount of water to a rolling boil.
* Boil for 2–3 minutes after the water returns to a boil, or until thoroughly cooked and tender.
* Drain for 2–3 minutes. Shake off excess water without squeezing aggressively.
* Mix all seasonings and toss with the cooked greens.
* Taste and adjust salt and MSG.

Copy scaled recipe

Automatic rounding rules

Measurement | Rounding increment
Less than 1 tsp | Nearest ⅛ tsp
1 tsp or greater | Nearest ¼ tsp
Tablespoons | Nearest ¼ tbsp
Garlic cloves | Nearest ½ clove
Very small quantities | Small pinch
Grams | Nearest 0.01 g

This keeps the recipe proportional while making it much easier to prepare without weighing every individual seasoning. The extra salt and MSG remain incorporated into your preferred recipe.`,
};

export function formatScaledGreensRecipe(greens: Greens, rawGrams: number) {
  return [
    sesameGarlicGreensRecipe.title,
    "",
    `${formatGrams(rawGrams)} raw ${greensOptions[greens].name.toLowerCase()}`,
    water,
    ...scaleGreensSeasoning(greens, rawGrams).map(({ name, grams, measure }) => `${formatGrams(grams)} (${measure.toLowerCase()}) ${name === "MSG" ? name : name.toLowerCase()}`),
    "",
    "Use grams for accuracy, especially for salt and MSG. Spoon and clove measures are approximate.",
    "",
    ...greensDirections(greens).map((step, index) => `${index + 1}. ${step}`),
  ].join("\n");
}
