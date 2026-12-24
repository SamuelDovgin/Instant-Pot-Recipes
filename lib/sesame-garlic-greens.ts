import { splitBatches } from "./batch-plan";
import { aboutGrams, cloveCount, gramText, spoonMeasure, waterCups } from "./kitchen-measures";
import { ingredientGroups, ingredientHeading, mention, plainStep } from "./recipe-text";
import type { Entry } from "./recipes";
import { defaultVesselId, potEquipment, vessels, type VesselId } from "./vessels";
import { formatGrams } from "./weight";

export const sesameGarlicGreensId = "korean-sesame-garlic-greens";
export const referenceWeight = 250;

function boilingTime(minutes: number, maxMinutes: number) {
  return { minutes, maxMinutes, boil: `${minutes}–${maxMinutes} min` };
}

// Seasoning weights are in grams per 250 g of raw greens.
export const greensOptions = {
  microgreens: { name: "Mung bean microgreens", ...boilingTime(3, 4), oil: 7.67, garlic: 2.5, salt: 1 },
  sprouts: { name: "Traditional mung bean sprouts", ...boilingTime(2, 3), oil: 7.67, garlic: 2.5, salt: 0.75 },
  soybean: { name: "Soybean sprouts", ...boilingTime(4, 5), oil: 7.67, garlic: 2.5, salt: 0.75 },
  pea: { name: "Pea microgreens", ...boilingTime(2, 3), oil: 9.2, garlic: 3, salt: 1 },
} as const;

export type Greens = keyof typeof greensOptions;
export type GreensRecipeVersion = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const defaultGreens: Greens = "microgreens";

const fractions = ["", "⅛", "¼", "⅜", "½", "⅝", "¾", "⅞"];
function roundedMeasure(amount: number, unit: "tsp" | "tbsp" | "clove", denominator: number) {
  const rounded = Math.round(amount * denominator);
  if (!rounded) return "Small pinch";
  const whole = Math.floor(rounded / denominator);
  const fraction = fractions[(rounded % denominator) * (8 / denominator)];
  const label = unit === "clove" && rounded > denominator ? "cloves" : unit;
  return `${whole || ""}${fraction} ${label}`;
}

/** Minced garlic in cloves to the nearest half, and a small pinch below a quarter clove. */
const garlicMeasure = (cloves: number) => Math.round(cloves * 2) ? cloveCount(cloves) : "a small pinch";

export function scaleGreensSeasoning(greens: Greens, rawGrams: number, version: GreensRecipeVersion = 1) {
  const { oil, garlic, salt } = greensOptions[greens];
  const factor = rawGrams / referenceWeight;
  const withFishSauce = version >= 2;
  const standard = version >= 4;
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
    // Version 6 words every measure with the shared kitchen formatters, so the list and the table agree.
    if (version >= 6) return { name, grams, measure: unit === "clove" ? garlicMeasure(amount) : spoonMeasure(amount) };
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

export const soybeanCleaning = [
  "Wash your hands and use a clean bowl and colander. Discard the whole batch if it smells sour, feels slimy, or shows mold.",
  "Swish the sprouts gently in cool drinking water. Skim off loose skins and pick out damaged or unsprouted beans. Keep the firm yellow heads. You can leave the thin roots on or pinch them off.",
  "Lift the sprouts out, empty the bowl and repeat with fresh water. Rinse under cool running water without soap. Drain well and weigh the raw sprouts. Wash the bowl and colander before using them again.",
];

export const soybeanCooking = "Start a separate timer when the water returns to a rolling boil. Boil uncovered for about 4–5 minutes, longer if needed, until the sprouts are thoroughly cooked and the yellow heads are tender. Rinsing alone cannot make raw sprouts safe.";

export function greensDirections(greens: Greens, version: GreensRecipeVersion = 1) {
  const { name, boil } = greensOptions[greens];
  const dressing = ["Mix the sesame oil, soy sauce, fish sauce, garlic, scallions, gochugaru, salt, and MSG."];
  if (version === 3) dressing.push("Stir in the sugar and unseasoned rice vinegar if using.");
  if (version >= 4) {
    dressing.push(greens === "microgreens" ? "Stir in the sugar." : "Stir in the sugar if using.");
  }
  dressing.push("Toss with the drained greens and finish with toasted sesame seeds. Taste and adjust the salt and MSG.");
  if (version >= 4) dressing.push("If you want a little tang after tasting, toss again with the unseasoned rice vinegar.");
  return [
    ...(greens === "soybean" ? soybeanCleaning : [`Trim, rinse, and weigh the ${name.toLowerCase()} raw. Set a colander in the sink.`]),
    "Pour the water into the inner pot. With the lid off, select Sauté on High and bring the water to a rolling boil.",
    greens === "soybean"
      ? `Add the sprouts. Work in batches if needed to keep them submerged. ${soybeanCooking} Time each batch separately.`
      : `Add the greens and wait for the water to return to a rolling boil. Start a separate 3-minute timer. The suggested range for these greens is ${boil}. Keep cooking as needed until thoroughly cooked and tender. If the pot is crowded, blanch in batches and restart the timer after the water returns to a rolling boil for each batch.`,
    ...(version >= 2 ? [
      "Press Cancel when done. Transfer the greens to the colander and rinse under cool running water for 15–30 seconds to stop the cooking.",
      greens === "soybean"
        ? "Drain for 2–3 minutes. Shake the colander gently without squeezing the sprouts."
        : "Drain for 2–3 minutes and shake the colander gently. For leafy microgreens, lightly press out any remaining water. For traditional sprouts, a gentle shake is enough.",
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
      if (name === "Fine salt" && (version === 2 || version === 3)) return `${formatGrams(grams)} (scant ${measure}) fine salt, then adjust to taste`;
      if (name === "Chopped scallions") return `${formatGrams(grams)} (about ${measure}, or 1 small trimmed stalk) chopped scallions`;
      if (["Gochugaru", "Viet Huong fish sauce", "Unseasoned rice vinegar (optional)"].includes(name)) {
        return `About ${formatGrams(grams)} (${measure}) ${ingredientLabel(name)}`;
      }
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

function scaledIngredients(greens: Greens, rawGrams: number) {
  const ounces = rawGrams / 28.3495;
  const sproutMeasure = greens === "soybean" && ounces >= 1 ? ` (about ${Number(ounces.toFixed(1))} oz)` : "";
  return [
    `${formatGrams(rawGrams)}${sproutMeasure} raw ${greensOptions[greens].name.toLowerCase()}, weighed after rinsing and draining`,
    water,
    ...scaleGreensSeasoning(greens, rawGrams, 5).map(({ name, grams, measure }) => {
      if (name === "Chopped scallions") {
        const stalks = Math.max(1, Math.ceil(rawGrams / referenceWeight));
        return `${formatGrams(grams)} (about ${measure}) chopped scallions, weighed after trimming (buy about ${stalks} small ${stalks === 1 ? "stalk" : "stalks"})`;
      }
      return `${formatGrams(grams)} (about ${measure.toLowerCase()}) ${ingredientLabel(name)}`;
    }),
  ];
}

/** Versions 5–7. Only Version 7 takes the pot, so the earlier ones stay the 6-quart cards they were. */
export function scaleGreensCard(greens: Greens, rawGrams: number, version: 5 | 6 | 7 = 5, vesselId: VesselId = defaultVesselId): Entry {
  if (version === 7) return { ...scaleGreensCardByStage(greens, rawGrams, vesselId), change: potChoiceNote };
  if (version === 6) return scaleGreensCardByStage(greens, rawGrams);
  const { name, minutes, maxMinutes } = greensOptions[greens];
  return {
    ...sesameGarlicGreensStandard,
    description: `Cook ${name.toLowerCase()} with the lid off on Sauté High. Cool, drain and toss with sesame oil, garlic, gochugaru and a little Viet Huong fish sauce.`,
    yield: `${formatGrams(rawGrams)} raw ${name.toLowerCase()}`,
    minutes, maxMinutes,
    equipment: "6-quart Instant Pot Pro, large bowl, colander, kitchen scale and slotted spoon or tongs",
    ingredients: scaledIngredients(greens, rawGrams),
    steps: greensDirections(greens, 5),
    notes: `${heatNotes} Taste the dressed greens before adding the optional rice vinegar.`,
    change: "Added soybean sprouts (kongnamul), cleaning instructions and a 4–5 minute boil. The checklist and directions now follow the calculator.",
    source: greens === "soybean" ? "https://www.koreanbapsang.com/kongnamul-muchim-seasoned-soybean/" : "",
  };
}

export const sesameGarlicGreensWithSoybeanSprouts = scaleGreensCard("soybean", referenceWeight);

// Version 6 (December 20, 2026) groups the list by stage and points to the amounts from the
// directions. The recipe, the seasonings, and the timing are Version 5's. Blanching rounds share one
// prep, so the list stays whole and the directions count the rounds.

/** One round holds the 250 g reference batch in the card's 1,420 g of water. */
export const greensRoundGrams = referenceWeight;
export const blanchingWaterGrams = 1420;
/** How many blanching rounds a weight of greens takes, and the weight of each round. */
export const greensRounds = (rawGrams: number) => splitBatches(rawGrams, greensRoundGrams);

const gramsPerOunce = 28.3495;
/** A weight of greens the way a package states it: ounces, and pounds from 16 oz. */
function packageWeight(grams: number) {
  const ounces = grams / gramsPerOunce;
  return ounces < 16 ? `${Number(ounces.toFixed(1))} oz` : `${Number((ounces / 16).toFixed(1))} lb`;
}
const roundWords = ["", "one", "two", "three", "four", "five", "six", "seven", "eight"];

/** The blanching rounds for the Version 6 calculator, grams first. */
export function greensRoundsSummary(rawGrams: number) {
  const rounds = greensRounds(rawGrams);
  return rounds.count > 1
    ? `${rounds.count} rounds of about ${gramText(rounds.grams)} (${packageWeight(rounds.grams)})`
    : `One round, up to ${gramText(greensRoundGrams)} (${packageWeight(greensRoundGrams)})`;
}

// Version 7 (December 24, 2026) is Version 6 in the pot the cook picks. The lid stays off, so no
// liquid minimum or fill line applies. The water and the 250 g round were never set by the pot's
// size, so they stay as cooked in the 6-quart, and another pot's card differs only where it names
// the pot.

/** The pots whose figures are this card's own: the 6-quart it is written for. Its versions carry no dated cook, so add a pot here only with one. */
export const greensCookedIn: readonly VesselId[] = ["pro-6"];

/** Versions 6 and 7. Version 6 never passes a pot, and in the 6-quart Version 7 reads the same. */
export function scaleGreensCardByStage(greens: Greens, rawGrams: number, vesselId: VesselId = defaultVesselId): Entry {
  const { name, boil } = greensOptions[greens];
  const soybean = greens === "soybean";
  const seasonings = scaleGreensSeasoning(greens, rawGrams, 6);
  const item = (seasoningName: string) => {
    const found = seasonings.find((seasoning) => seasoning.name === seasoningName);
    if (!found) throw new Error(`Missing greens seasoning: ${seasoningName}`);
    return found;
  };
  // The fish sauce, gochugaru, and vinegar weights come from spoons, so they start with "About".
  const line = (seasoningName: string, about = false) => {
    const { grams, measure } = item(seasoningName);
    return `${about ? aboutGrams(grams) : gramText(grams)} (${measure}) ${ingredientLabel(seasoningName)}`;
  };

  const greensLine = `${gramText(rawGrams)}${rawGrams >= gramsPerOunce ? ` (about ${packageWeight(rawGrams)})` : ""} raw ${name.toLowerCase()}, weighed after rinsing and draining`;
  const waterLine = `${gramText(blanchingWaterGrams)} (${waterCups(blanchingWaterGrams)}) water to start, or enough to cover the greens comfortably`;
  const stalks = Math.max(1, Math.ceil(rawGrams / referenceWeight));
  const { grams: scallionGrams, measure: scallionMeasure } = item("Chopped scallions");
  const scallionLine = `${gramText(scallionGrams)} (${scallionMeasure}) chopped scallions, weighed after trimming (buy about ${stalks} small ${stalks === 1 ? "stalk" : "stalks"})`;
  const dressing = [
    line("Toasted sesame oil"), line("Soy sauce"), line("Viet Huong fish sauce", true), line("Minced garlic"),
    scallionLine, line("Gochugaru", true), line("Fine salt"), line("MSG"),
  ];
  const sugar = line(greens === "microgreens" ? "Sugar" : "Sugar (optional)");
  const seeds = line("Toasted sesame seeds");
  const vinegar = line("Unseasoned rice vinegar (optional)", true);

  const rounds = greensRounds(rawGrams);
  const several = rounds.count > 1;
  const count = roundWords[rounds.count] ?? String(rounds.count);
  const food = soybean ? "sprouts" : "greens";
  const limit = packageWeight(greensRoundGrams);
  const divide = `Divide ${mention(`the ${food}`, [greensLine])} into ${count} equal rounds and keep the rounds that are waiting in the refrigerator. Add the first round`;
  const nextRound = "Lift each finished round into the colander. Add the next round and start its own timer when the water returns to a rolling boil.";
  const blanch = soybean
    ? several
      ? `${divide}. ${soybeanCooking} ${nextRound}`
      : `Add ${mention("the sprouts", [greensLine])}, and work in smaller rounds if they don’t stay submerged. ${soybeanCooking} Time each round separately.`
    : several
      ? `${divide} and wait for the water to return to a rolling boil. Start a separate 3-minute timer. The suggested range for these greens is ${boil}. Keep cooking as needed until thoroughly cooked and tender. ${nextRound}`
      : `Add ${mention("the greens", [greensLine])} and wait for the water to return to a rolling boil. Start a separate 3-minute timer. The suggested range for these greens is ${boil}. Keep cooking as needed until thoroughly cooked and tender. If the pot is crowded, blanch in smaller rounds and restart the timer after the water returns to a rolling boil for each round.`;

  // In a pot the card hasn't been cooked in, the notes say the round isn't what that pot holds.
  const developedRound = greensCookedIn.includes(vesselId) ? ""
    : ` The ${gramText(greensRoundGrams)} round is what the card was developed with, not the most the ${vessels[vesselId].pot} holds.`;

  const card = scaleGreensCard(greens, rawGrams);
  return {
    ...card,
    equipment: potEquipment(card.equipment, vesselId),
    ingredients: [
      ingredientHeading("Blanch"), greensLine, waterLine,
      ingredientHeading("Dressing"), ...dressing, sugar,
      ingredientHeading("Finish"), seeds, vinegar,
    ],
    steps: [
      ...soybean ? [
        soybeanCleaning[0],
        soybeanCleaning[1],
        `Lift the sprouts out, empty the bowl and repeat with fresh water. Rinse under cool running water without soap. Drain well and weigh ${mention("the raw sprouts", [greensLine])}. Wash the bowl and colander before using them again.`,
      ] : [`Trim, rinse, and weigh ${mention(`the ${name.toLowerCase()}`, [greensLine])} raw. Set a colander in the sink.`],
      `Pour ${mention("the water", [waterLine])} into the inner pot. With the lid off, select Sauté on High and bring the water to a rolling boil.`,
      blanch,
      several
        ? "Press Cancel after the last round. Rinse each round under cool running water for 15–30 seconds as soon as it comes out of the pot to stop the cooking, and keep the finished rounds together in the colander."
        : "Press Cancel when done. Transfer the greens to the colander and rinse under cool running water for 15–30 seconds to stop the cooking.",
      soybean
        ? "Drain for 2–3 minutes. Shake the colander gently without squeezing the sprouts."
        : "Drain for 2–3 minutes and shake the colander gently. For leafy microgreens, lightly press out any remaining water. For traditional sprouts, a gentle shake is enough.",
      `Mix ${mention("the sesame oil, soy sauce, fish sauce, garlic, scallions, gochugaru, salt, and MSG", dressing)}. ${greens === "microgreens" ? `Stir in ${mention("the sugar", [sugar])}.` : `Stir in ${mention("the sugar", [sugar])} if using.`} Toss with the drained greens and finish with ${mention("toasted sesame seeds", [seeds])}. Taste and adjust the salt and MSG. If you want a little tang after tasting, toss again with ${mention("the unseasoned rice vinegar", [vinegar])}.`,
      "Serve immediately or refrigerate for 30 minutes to let the flavors develop.",
    ],
    notes: [
      `${heatNotes} Taste the dressed greens before adding the optional rice vinegar.`,
      `Scaling: the seasonings follow the raw weight of the greens, weighed after rinsing and draining. The water stays at ${gramText(blanchingWaterGrams)} (${waterCups(blanchingWaterGrams)}) at any weight. One round is up to ${gramText(greensRoundGrams)} (${limit}) of greens, the amount this card was developed with in that water. Past that, blanch in equal rounds of that size or less in the same water, restarting the timer when it returns to a rolling boil.${developedRound}${several ? ` This amount takes ${count} rounds of about ${gramText(rounds.grams)} (${packageWeight(rounds.grams)}) each, so allow the return to a boil and the ${boil} boil for every round.` : ""}`,
    ].join("\n\n"),
    change: "December 20, 2026: Grouped the ingredients by stage (Blanch, Dressing, Finish), gave every line its gram weight with a practical measure, and moved the amounts out of the directions: tap a highlighted ingredient to see that stage’s amounts. Past about 250 g of greens, the directions count the blanching rounds, and the calculator gives each round’s weight. The seasonings, the type choice, and the timing are unchanged.",
  };
}

export const stagedSesameGarlicGreens = scaleGreensCardByStage("soybean", referenceWeight);

const potChoiceNote = `December 24, 2026: Added the pot choice. The card now covers the 6-quart and the 8-quart Instant Pot Pro. The lid stays off, so no liquid minimum or fill line applies, and the 8-quart keeps the same seasonings, boiling times, ${gramText(blanchingWaterGrams)} of water, and ${gramText(greensRoundGrams)} blanching round. Those figures are carried over from the 6-quart and stay estimates until an 8-quart cook is recorded. In the 6-quart the card is unchanged.`;

/** Version 7: the same card in the 6-quart, and for the 8-quart when the cook picks it. */
export const potAwareSesameGarlicGreens = scaleGreensCard("soybean", referenceWeight, 7, defaultVesselId);

/** For the pot tests: each type at the smallest preset, one full round, the first preset past it, and the largest. */
export const greensPotSamples = (vesselId: VesselId) => (Object.keys(greensOptions) as Greens[]).flatMap((greens) =>
  [100, greensRoundGrams, 300, 1000].map((grams) => ({
    label: `${gramText(grams)} of ${greensOptions[greens].name.toLowerCase()}`,
    entry: scaleGreensCard(greens, grams, 7, vesselId),
    help: greensRoundsSummary(grams),
  })));

export function formatScaledGreensRecipe(greens: Greens, rawGrams: number, version: GreensRecipeVersion = 1, vesselId: VesselId = defaultVesselId) {
  if (version >= 6) {
    const card = scaleGreensCardByStage(greens, rawGrams, vesselId);
    return [
      card.title,
      "",
      ...ingredientGroups(card.ingredients).flatMap(({ title, lines }) => [...title ? [title] : [], ...lines, ""]),
      "Liquid weights and kitchen measures are approximate. Weigh salt and MSG for accuracy and adjust to taste after mixing.",
      "",
      ...card.steps.map((step, index) => `${index + 1}. ${plainStep(step)}`),
    ].join("\n");
  }
  return [
    sesameGarlicGreensRecipe.title,
    "",
    ...(version === 5 ? scaledIngredients(greens, rawGrams) : [
      `${formatGrams(rawGrams)} raw ${greensOptions[greens].name.toLowerCase()}`,
      water,
      ...scaleGreensSeasoning(greens, rawGrams, version).map(({ name, grams, measure }) => `${formatGrams(grams)} (${measure.toLowerCase()}) ${ingredientLabel(name)}`),
    ]),
    "",
    version >= 2
      ? "Liquid weights and kitchen measures are approximate. Weigh salt and MSG for accuracy and adjust to taste after mixing."
      : "Use grams for accuracy, especially for salt and MSG. Spoon and clove measures are approximate.",
    "",
    ...greensDirections(greens, version).map((step, index) => `${index + 1}. ${step}`),
  ].join("\n");
}
