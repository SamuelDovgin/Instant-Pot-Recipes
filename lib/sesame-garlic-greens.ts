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
export type GreensRecipeVersion = 1 | 2 | 3 | 4;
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

export function scaleGreensSeasoning(greens: Greens, rawGrams: number, version: GreensRecipeVersion = 1) {
  const { oil, garlic, salt } = greensOptions[greens];
  const factor = rawGrams / referenceWeight;
  const withFishSauce = version >= 2;
  const standard = version === 4;
  const saltWeight = standard ? 1 : withFishSauce ? 0.5 : salt;
  // Approximate ingredient-specific weights for one US teaspoon or garlic clove.
  const seasonings = [
    { name: "Toasted sesame oil", baseGrams: oil, gramsPerUnit: 4.6, unit: "tsp" },
    { name: "Soy sauce", baseGrams: 7.19, gramsPerUnit: 6, unit: "tsp" },
    ...(withFishSauce ? [{ name: "Viet Huong fish sauce", baseGrams: 1.5, gramsPerUnit: 6, unit: "tsp" } as const] : []),
    { name: "Minced garlic", baseGrams: garlic, gramsPerUnit: garlic, unit: "clove" },
    { name: "Chopped scallions", baseGrams: 10, gramsPerUnit: 2, unit: "tsp" },
    { name: "Toasted sesame seeds", baseGrams: 5, gramsPerUnit: 3, unit: "tsp" },
    ...(withFishSauce ? [{ name: "Gochugaru", baseGrams: 1, gramsPerUnit: 2, unit: "tsp" } as const] : []),
    ...(version >= 3 ? [
      { name: standard && greens === "microgreens" ? "Sugar" : "Sugar (optional)", baseGrams: 0.8, gramsPerUnit: 4, unit: "tsp" },
      // The source uses 2.1 mL. Approximate unseasoned rice vinegar as 1 g/mL.
      { name: "Unseasoned rice vinegar (optional)", baseGrams: 2.1, gramsPerUnit: 5, unit: "tsp" },
    ] as const : []),
    { name: "Fine salt", baseGrams: saltWeight, gramsPerUnit: 6, unit: "tsp" },
    { name: "MSG", baseGrams: standard ? 0.9 : 0.4, gramsPerUnit: 4, unit: "tsp" },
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

export function greensDirections(greens: Greens, version: GreensRecipeVersion = 1) {
  const { name, boil } = greensOptions[greens];
  const dressing = ["Mix the sesame oil, soy sauce, fish sauce, garlic, scallions, gochugaru, salt, and MSG."];
  if (version === 3) dressing.push("Stir in the sugar and unseasoned rice vinegar if using.");
  if (version === 4) {
    dressing.push(greens === "microgreens" ? "Stir in the sugar." : "Stir in the sugar if using.");
  }
  dressing.push("Toss with the drained greens and finish with toasted sesame seeds. Taste and adjust the salt and MSG.");
  if (version === 4) dressing.push("If you want a little tang after tasting, toss again with the unseasoned rice vinegar.");
  return [
    `Trim, rinse, and weigh the ${name.toLowerCase()} raw. Set a colander in the sink.`,
    "Pour the water into the inner pot. With the lid off, select Sauté on High and bring the water to a rolling boil.",
    `Add the greens and wait for the water to return to a rolling boil. Start a separate 3-minute timer. The suggested range for these greens is ${boil}. Keep cooking as needed until thoroughly cooked and tender. If the pot is crowded, blanch in batches and restart the timer after the water returns to a rolling boil for each batch.`,
    ...(version >= 2 ? [
      "Press Cancel when done. Transfer the greens to the colander and rinse under cool running water for 15–30 seconds to stop the cooking.",
      "Drain for 2–3 minutes and shake the colander gently. For leafy microgreens, lightly press out any remaining water. For traditional sprouts, a gentle shake is enough.",
      dressing.join(" "),
      "Serve immediately or refrigerate for 30 minutes to let the flavors develop.",
    ] : [
      "Press Cancel when done. Lift the greens into the colander and drain for 2–3 minutes. Shake off excess water gently.",
      "Mix the seasonings and toss with the drained greens. Taste and adjust the salt and MSG.",
    ]),
  ];
}

function ingredientLabel(name: string) {
  return name === "MSG" || name.startsWith("Viet Huong") ? name : name.toLowerCase();
}

function cardIngredients(version: GreensRecipeVersion) {
  return [
    `${referenceWeight} g raw mung bean microgreens`,
    water,
    ...scaleGreensSeasoning(defaultGreens, referenceWeight, version).map(({ name, grams, measure }) => {
      if (version === 4 && (name === "Fine salt" || name === "MSG")) return `${formatGrams(grams)} (about ${measure}) ${ingredientLabel(name)}`;
      if (name === "Fine salt" && version >= 2) return "Scant ⅛ tsp fine salt, then adjust to taste";
      if (["Fine salt", "MSG", "Gochugaru"].includes(name)) return `${measure} ${ingredientLabel(name)}`;
      if (name === "Sugar (optional)" || name === "Sugar") return `About ${measure} ${ingredientLabel(name)}`;
      if (name === "Viet Huong fish sauce" || name === "Unseasoned rice vinegar (optional)") return `About ${formatGrams(grams)} (${measure}) ${ingredientLabel(name)}`;
      return `${formatGrams(grams)} (about ${measure}) ${ingredientLabel(name)}`;
    }),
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
  ingredients: cardIngredients(1),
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

const heatNotes = "Gochugaru per 250 g of raw greens: ¼ tsp for very mild, ½ tsp for mild, 1 tsp for medium, or 2 tsp for spicy.";

export const sesameGarlicGreensWithGochugaru: Entry = {
  ...sesameGarlicGreensRecipe,
  description: "Blanch the greens with the lid off on Sauté High, then cool, drain, and toss with sesame oil, garlic, gochugaru, and a little Viet Huong fish sauce.",
  ingredients: cardIngredients(2),
  steps: greensDirections(defaultGreens, 2),
  notes: `${sesameGarlicGreensRecipe.notes}\n\n${heatNotes} Start with ¼ tsp Viet Huong fish sauce per 250 g and taste before adding more salt.`,
  change: "Added Viet Huong fish sauce and gochugaru, reduced the fine salt, and added a cool rinse and draining step after blanching.",
  draft: `Korean Sesame-Garlic Greens — Updated Recipe

Mung bean microgreens
Traditional mung bean sprouts
Pea microgreens

Raw weight of greens
Washed and trimmed, before blanching
g
100 g150 g200 g250 g300 g500 g1000 g

Raw greens
250 g

Boiling time
2–3 min

Ingredient | Grams | Rounded measure
Toasted sesame oil | 7.7 g | 1¾ tsp
Soy sauce | 7.2 g | 1¼ tsp
Viet Huong fish sauce | 1.5 g | ¼ tsp
Minced garlic | 2.5 g | 1 cloves
Chopped scallions | 10 g | 1¾ tbsp
Toasted sesame seeds | 5 g | 1¾ tsp
Gochugaru | 1 g | ½ tsp
Fine salt | 0.5 g | ⅛ tsp
MSG | 0.4 g | ⅛ tsp

Weights for liquid seasonings and kitchen volume equivalents are approximate. Add salt to taste after mixing. Copy scaled recipe

Preparation

* Wash and weigh your raw greens.
* Boil in plenty of water for the indicated time after the water returns to a boil, until thoroughly cooked and tender.
* Cold rinse for 15–30 seconds to stop cooking and preserve texture.
* Drain for 2–3 minutes. Gently press out excess water if using leafy microgreens.
* Mix the seasonings — sesame oil, soy sauce, fish sauce, garlic, scallions, gochugaru, salt and MSG.
* Toss with the cooked greens and finish with toasted sesame seeds.
* Taste and adjust salt and MSG as desired.
* Serve immediately or refrigerate for 30 minutes to let the flavors develop.

Adjusting the spiciness

Heat level | Gochugaru per 250 g
Very mild | ¼ tsp
Mild and flavorful | ½ tsp
Medium | 1 tsp
Spicy | 2 tsp

I would keep the fish sauce at ¼ tsp per 250 g for now. Between the soy sauce, fish sauce and MSG, you should get a really satisfying savory flavor.`,
};

export const sesameGarlicGreensWithSugarAndVinegar: Entry = {
  ...sesameGarlicGreensWithGochugaru,
  ingredients: cardIngredients(3),
  steps: greensDirections(defaultGreens, 3),
  notes: `${sesameGarlicGreensWithGochugaru.notes}\n\nSugar softens bitterness, and unseasoned rice vinegar adds a light tang. Use either or both to taste.`,
  change: "Restored the optional sugar and rice vinegar from the original 250 g mung bean sprout recipe.",
  draft: `${sesameGarlicGreensWithGochugaru.draft}\n\nOriginal 250 g mung bean sprout recipe, from the photo\nSugar (optional, reduces perceived bitterness) | 0.8 g (about ¼ tsp)\nRice vinegar (optional) | 2.1 mL (just under ½ tsp)`,
};

export const sesameGarlicGreensStandard: Entry = {
  ...sesameGarlicGreensWithSugarAndVinegar,
  ingredients: cardIngredients(4),
  steps: greensDirections(defaultGreens, 4),
  notes: `${sesameGarlicGreensWithGochugaru.notes}\n\nThe standard 250 g batch uses 1 g fine salt and 0.9 g MSG. Use 0.8 g sugar for leafy mung bean microgreens. For other greens, add the sugar if you like. Taste the dressed greens before adding the optional rice vinegar.`,
  change: "Made the preferred savory batch the standard with 1 g fine salt and 0.9 g MSG per 250 g. Included sugar for leafy mung bean shoots and kept rice vinegar as an optional finish after tasting.",
  draft: `${sesameGarlicGreensWithSugarAndVinegar.draft}\n\nTasting notes for the 250 g batch\nAn extra 0.5 g each of fine salt and MSG brought the totals to 1 g fine salt and 0.9 g MSG. For mung bean shoots with true leaves, include 0.8 g sugar. Taste before adding rice vinegar.`,
};

export function formatScaledGreensRecipe(greens: Greens, rawGrams: number, version: GreensRecipeVersion = 1) {
  return [
    sesameGarlicGreensRecipe.title,
    "",
    `${formatGrams(rawGrams)} raw ${greensOptions[greens].name.toLowerCase()}`,
    water,
    ...scaleGreensSeasoning(greens, rawGrams, version).map(({ name, grams, measure }) => `${formatGrams(grams)} (${measure.toLowerCase()}) ${ingredientLabel(name)}`),
    "",
    version >= 2
      ? "Liquid weights and kitchen measures are approximate. Weigh salt and MSG for accuracy and adjust to taste after mixing."
      : "Use grams for accuracy, especially for salt and MSG. Spoon and clove measures are approximate.",
    "",
    ...greensDirections(greens, version).map((step, index) => `${index + 1}. ${step}`),
  ].join("\n");
}
