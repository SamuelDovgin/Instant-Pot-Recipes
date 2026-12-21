// Whole-wheat Vitamix blender pancakes, added December 21, 2026 from the user's saved recipe. The
// wheat berries are ground into flour in the Vitamix, the rest of the batter is blended in on top of
// the flour, and the batter rests in the container for 10 minutes before it goes on the griddle. The
// saved version cut the milk from the first version's 490 g to 375 g, because that batter was too
// runny, and keeps 1 tsp vanilla.
//
// The anchor is the dry wheat berry weight. Every line follows it, and the eggs round to the nearest
// half egg. The griddle cooks the pancakes in rounds from one batter, so the rounds are loads, not
// batches. One blend is at most 375 g of wheat berries, the most Vitamix's own flour recipe grinds at
// once. Past that, the batter is made in equal blends, each with its own amounts.

import { planBatches, type BatchLimit, type BatchPlanId } from "./batch-plan";
import { aboutGrams, cupMeasure, eggCount, gramRange, gramText, poundNumber, spoonMeasure, spoonRange } from "./kitchen-measures";
import { ingredientHeading, mention } from "./recipe-text";
import type { Entry } from "./recipes";
import { gramsPerPound } from "./weight";

export const wholeWheatBlenderPancakesId = "whole-wheat-blender-pancakes";

/** The saved recipe's 227 g (½ lb) of dry whole wheat berries. */
export const pancakeReferenceGrams = 227;

/** The saved recipe, for 227 g of wheat berries. */
export const savedPancakeRecipe = {
  milk: 375,
  vinegar: 15,
  eggs: 150,
  eggCount: 3,
  sugar: 25,
  bakingPowder: 8,
  bakingSoda: 1.2,
  salt: 6,
  oil: 82,
  vanilla: 5,
  /** More milk, only if the rested batter is genuinely too thick. */
  extraMilk: [15, 30],
  /** The first version's milk, which made the batter too runny. */
  originalMilk: 490,
} as const;

/** The saved batch's batter, about 894 g, without the optional extra milk. */
export const referenceBatterGrams = pancakeReferenceGrams + savedPancakeRecipe.milk + savedPancakeRecipe.vinegar +
  savedPancakeRecipe.eggs + savedPancakeRecipe.sugar + savedPancakeRecipe.bakingPowder + savedPancakeRecipe.bakingSoda +
  savedPancakeRecipe.salt + savedPancakeRecipe.oil + savedPancakeRecipe.vanilla;

/** The saved recipe's portion, about 60 g of batter per pancake, which is about ¼ cup. */
export const batterGramsPerPancake = 60;

/** Whole pancakes of about 60 g from the batter for this weight of wheat berries. */
export const pancakeCount = (berryGrams: number) =>
  Math.max(1, Math.floor(referenceBatterGrams * berryGrams / pancakeReferenceGrams / batterGramsPerPancake + 1e-9));

// US measures, all approximate. The saved recipe's own pairs come first, so the card reads as saved
// at 227 g: 375 g milk is 1½ cups, 15 g vinegar 1 tbsp, 25 g sugar 2 tbsp, 8 g baking powder 2 tsp,
// 1.2 g baking soda ¼ tsp, 6 g salt 1 tsp, 82 g oil 6 tbsp, and 5 g vanilla 1 tsp.
const milkGramsPerCup = 375 / 1.5;
const milkGramsPerTeaspoon = milkGramsPerCup / 48;
const gramsPerTeaspoon = {
  vinegar: 15 / 3,
  sugar: 25 / 6,
  bakingPowder: 8 / 2,
  bakingSoda: 1.2 / 0.25,
  salt: 6,
  oil: 82 / 18,
  vanilla: 5,
} as const;
// The Ziyad bag's label gives ¼-cup servings, about 11 to the 16 oz (454 g) bag, so about 165 g per
// US cup. It doesn't say whether the wheat is hard or soft. USDA lists hard wheat berries at 192 g per
// cup and soft at 168 g, and King Arthur lists red wheat berries at 184 g.
export const berryGramsPerCup = 165;

// One blend is at most what Vitamix's own whole wheat flour recipe grinds at once in its standard
// 48 and 64 oz containers: 375 g (2 cups) of wheat kernels. The batter is also sized against the
// container. Without air it is about 0.9 mL per gram, and blending and the leaveners add more during
// the rest, so the card estimates 1.25 mL per gram. At 375 g of wheat berries that is about 1.85 L,
// which fits a 64 oz (1.9 L) container. A 48 oz (1.4 L) container fills at about 290 g.
const vitamixGrindGrams = 375;
const restedBatterMlPerGram = 1.25;
const fluidOunceMl = 29.5735;
const batterFits = (containerOunces: number) =>
  Math.floor(pancakeReferenceGrams * containerOunces * fluidOunceMl / (referenceBatterGrams * restedBatterMlPerGram));
/** About 290 g of wheat berries fills a 48 oz container with rested batter, by the same estimate. */
export const smallContainerGrams = Math.round(batterFits(48) / 10) * 10;

/**
 * One blend is at most 375 g of wheat berries, the batch Vitamix's flour recipe grinds at once. Its
 * rested batter still fits a 64 oz container, so the grind sets the limit.
 */
const blendGrams = Math.min(vitamixGrindGrams, batterFits(64));
export const pancakeBlenderLimit: BatchLimit = {
  maxGrams: blendGrams,
  reason: `Past ${gramText(blendGrams)} (${poundNumber(blendGrams / gramsPerPound)} lb) of wheat berries, one blend grinds more than Vitamix’s own flour recipe does at once in a standard container, and the rested batter would crowd the top of a 64 oz container.`,
};

const countWords = ["", "one", "two", "three", "four", "five", "six"];

/** The help under the weight input. The diary adds the batch plan itself. */
export function pancakeWeightHelp(berryGrams: number) {
  const { count, grams } = planBatches(berryGrams, pancakeBlenderLimit);
  const each = pancakeCount(grams);
  const pancakes = count > 1 ? `About ${each} pancakes per blend, ${each * count} in all,` : `About ${each} ${each === 1 ? "pancake" : "pancakes"}`;
  return `${pancakes} of about ${batterGramsPerPancake} g batter. Ingredients, yield, and directions update as you type, and the eggs round to the nearest half egg. Tap a highlighted ingredient in the directions to see its amounts. Spoon and cup measures are approximate.`;
}

/** The card for this weight of dry wheat berries, split into equal blends past one container. */
export function scaleWholeWheatBlenderPancakes(berryGrams: number, plan: BatchPlanId = "tested") {
  const { count, grams } = planBatches(berryGrams, pancakeBlenderLimit, plan);
  const several = count > 1;
  const word = countWords[count] ?? String(count);
  const factor = grams / pancakeReferenceGrams;
  const scaled = (amount: number) => amount * factor;
  const spoons = (amount: number, perTeaspoon: number) => spoonMeasure(scaled(amount) / perTeaspoon);
  const recipe = savedPancakeRecipe;

  const berries = `${gramText(grams)} (about ${cupMeasure(grams / berryGramsPerCup)}) whole wheat berries, such as Ziyad`;
  const milk = `${gramText(scaled(recipe.milk))} (about ${cupMeasure(scaled(recipe.milk) / milkGramsPerCup)}) milk`;
  const vinegar = `${gramText(scaled(recipe.vinegar))} (${spoons(recipe.vinegar, gramsPerTeaspoon.vinegar)}) white vinegar`;
  const eggs = `${aboutGrams(scaled(recipe.eggs))} (${eggCount(scaled(recipe.eggCount))})`;
  const sugar = `${gramText(scaled(recipe.sugar))} (${spoons(recipe.sugar, gramsPerTeaspoon.sugar)}) granulated sugar`;
  const bakingPowder = `${gramText(scaled(recipe.bakingPowder))} (${spoons(recipe.bakingPowder, gramsPerTeaspoon.bakingPowder)}) baking powder`;
  const bakingSoda = `${gramText(scaled(recipe.bakingSoda))} (${spoons(recipe.bakingSoda, gramsPerTeaspoon.bakingSoda)}) baking soda`;
  const salt = `${gramText(scaled(recipe.salt))} (${spoons(recipe.salt, gramsPerTeaspoon.salt)}) fine salt`;
  const oil = `${gramText(scaled(recipe.oil))} (${spoons(recipe.oil, gramsPerTeaspoon.oil)}) neutral oil`;
  const vanilla = `${gramText(scaled(recipe.vanilla))} (${spoons(recipe.vanilla, gramsPerTeaspoon.vanilla)}) vanilla extract`;
  const [thinLow, thinHigh] = recipe.extraMilk.map(scaled);
  const extraMilk = `${gramRange(thinLow, thinHigh)} (${spoonRange(thinLow / milkGramsPerTeaspoon, thinHigh / milkGramsPerTeaspoon)}) more milk, only if the rested batter is too thick (optional)`;
  const batter = [milk, vinegar, eggs, sugar, bakingPowder, bakingSoda, salt, oil, vanilla];
  const batterLabel = "the milk, vinegar, eggs, sugar, baking powder, baking soda, salt, oil, and vanilla";

  const pancakes = pancakeCount(grams);
  // A 12-inch skillet fits about 3 pancakes at a time, an example for the timeline.
  const rounds = Math.ceil(pancakes / 3);

  const grind = "pulse 10–15 times, then blend on High for 20–30 seconds";
  const steps = [
    ...several ? [`Plan ${word} blends. This is more wheat than one Vitamix container grinds at once, so every amount on this card is for ${mention("one blend of wheat berries", [berries])}, and you make ${word} equal blends, each with its own amounts. Weigh out ${word} sets of everything.`] : [],
    several
      ? `Grind the wheat. Put ${mention("one blend of wheat berries", [berries])} in the clean, completely dry Vitamix container, secure the lid, and ${grind}. Grind every blend now, while the container is dry: tip ${count === 2 ? "the first blend’s flour into a bowl, then grind the second the same way and leave it" : "each blend’s flour into its own bowl as you go, and leave the last one"} in the container.`
      : `Grind the wheat. Put ${mention("the wheat berries", [berries])} in the clean, completely dry Vitamix container, secure the lid, and ${grind}. Let the flour dust settle for a few seconds before you open the lid.`,
    `Blend the batter. Add ${mention(batterLabel, batter)} to the flour in the container. Blend on Low for 5–10 seconds, just until combined, and don’t blend longer once the wet ingredients are in. If dry flour is stuck in the corners, scrape it down with a spatula and pulse once or twice on Low.`,
    "Rest. Leave the batter in the container for 10 minutes so the whole wheat hydrates and the batter thickens. Meanwhile, heat a nonstick griddle or large nonstick skillet over medium heat, or an electric griddle to 350°F (175°C).",
    `Check the batter. It should be thick but still pour from the container. Only if it’s genuinely too thick, add ${mention("a little more milk", [extraMilk])} and stir it in with a spatula or pulse once on Low.`,
    "Cook. Pour about ¼ cup of batter for each pancake onto the hot griddle, leaving room between them. Cook for 2–3 minutes, until the edges look set, bubbles on top are just starting to break, and the bottom is golden. Flip and cook for 1–2 minutes more, until the second side is golden brown.",
    `Repeat until the batter is used up, about ${pancakes} ${pancakes === 1 ? "pancake" : "pancakes"}${several ? " from each blend" : " in all"}. If the pancakes brown before bubbles show on top, turn the heat down a little.`,
    ...several ? [`Make the ${count === 2 ? "second blend" : "next blends"}. When the batter is used up, scrape the container clean, tip in the next blend’s flour, and add ${mention(`that blend’s ${batterLabel.slice(4)}`, batter)}. Blend, rest, check, and cook it the same way${count > 2 ? ", and repeat for each blend" : ""}.`] : [],
  ];

  const limitGrams = pancakeBlenderLimit.maxGrams;
  const notes = [
    `Scaling: every line follows the dry wheat berry weight, from the saved ${gramText(pancakeReferenceGrams)} batch of about ${pancakeCount(pancakeReferenceGrams)} pancakes, and the eggs round to the nearest half egg. One blend is at most ${gramText(limitGrams)} (${poundNumber(limitGrams / gramsPerPound)} lb) of wheat berries, the most Vitamix’s own flour recipe grinds at once, and its rested batter comes close to the top of a 64 oz container. Past that, the card splits the batter into equal blends as written.${several ? ` Every amount is for one blend, so shop for ${word} blends.` : ""}`,
    `Container: the blend limit assumes a 64 oz container. A 48 oz container holds the rested batter from about ${gramText(smallContainerGrams)} of wheat berries, an estimate. Past that, split them into equal blends of up to ${gramText(smallContainerGrams)}, enter one blend’s weight, and make the card once per blend.`,
    `Milk: the saved recipe cut the milk from ${gramText(recipe.originalMilk)} to ${gramText(recipe.milk)} per ${gramText(pancakeReferenceGrams)} of wheat berries, because the first batter was too runny. Add the extra milk only if the rested batter is genuinely too thick.`,
    "Grinding: the saved grind is shorter than the 60 seconds on High in Vitamix’s own flour recipe. If the pancakes taste gritty, grind a little longer next time, especially for a bigger blend.",
    "Blending: everything goes into the Vitamix, so there’s no mixing bowl. Avoid overblending once the wet ingredients are in; 5–10 seconds on Low is enough.",
    `Timeline: about 5 minutes to grind and blend and 10 to rest while the griddle heats, then 3–5 minutes for each round of pancakes. A 12-inch skillet fits about 3, so ${pancakes} ${pancakes === 1 ? "pancake takes" : "pancakes take"} about ${rounds} ${rounds === 1 ? "round" : "rounds"}, or ${3 * rounds}–${5 * rounds} minutes.${several ? " Each further blend adds about 15 minutes to blend and rest, plus its own rounds." : ""}`,
    "Salt: the spoon measure is for fine salt, about 6 g per tsp. Kosher salt measures differently, so weigh it.",
    `Cup and spoon measures are approximate. The wheat berries are about ${gramText(berryGramsPerCup)} per US cup, from the Ziyad label’s ¼-cup servings, about 11 to the 1 lb (454 g) bag, and hard wheat can run closer to 190 g, so weigh them.`,
  ].join("\n\n");

  return {
    description: "Whole-wheat pancakes made start to finish in a Vitamix: grind whole wheat berries into fresh flour, blend in everything else for a few seconds, rest the batter 10 minutes, and cook about ¼ cup at a time. This is the saved lower-milk version, which makes a thicker batter than the first one.",
    yield: several
      ? `About ${pancakes} pancakes per blend · ${count} blends`
      : `About ${pancakes} ${pancakes === 1 ? "pancake" : "pancakes"}, about ${batterGramsPerPancake} g of batter each`,
    ingredients: [
      ingredientHeading("Flour"), berries,
      ingredientHeading("Batter"), ...batter,
      ingredientHeading("To thin"), extraMilk,
    ],
    steps,
    notes,
  };
}

export const wholeWheatBlenderPancakesDraft = `Here’s your latest Vitamix whole-wheat blender pancake recipe, using Ziyad whole-wheat wheat berries.

This is your revised version with the milk reduced from 490 g to 375 g because the original batter was too runny. It also includes your preferred 1 tsp vanilla.

Whole-Wheat Vitamix Blender Pancakes
Your latest version · All-in-one Vitamix method

Ingredients
Ingredient	Amount
Ziyad whole-wheat wheat berries	227 g
Milk	375 g (1½ cups)
White vinegar	15 g (1 tbsp)
Eggs	150 g (3 large)
Sugar	25 g (2 tbsp)
Baking powder	8 g (2 tsp)
Baking soda	1.2 g (¼ tsp)
Salt	6 g (1 tsp)
Oil	82 g (6 tbsp)
Vanilla extract	5 g (1 tsp)

Instructions
1. Grind wheat berries
Add 227 g wheat berries to your Vitamix. Pulse 10–15 times, then blend on High for 20–30 seconds.
2. Add remaining ingredients
Add everything else directly into the Vitamix. Blend on Low for 5–10 seconds, just until combined.
3. Rest batter
Let rest for 10 minutes to hydrate the wheat and allow the batter to thicken.
4. Cook
Use approximately 60 g batter per pancake.
* First side: 2–3 minutes
* Second side: 1–2 minutes

Important notes from your last adjustments
* Milk: Keep at 375 g, not the original 490 g.
* Extra milk: Only add 15–30 g if the batter is genuinely too thick.
* Vanilla: Keep the 5 g (1 tsp).
* Blending: Avoid overblending after adding the wet ingredients.
* Method: Everything goes into the Vitamix; no separate mixing bowl needed.

My recommendation: Keep this as your baseline recipe. It’s your latest adjusted formula rather than reverting to the original runnier version.`;

export const wholeWheatBlenderPancakes: Entry = {
  title: "Whole-wheat Vitamix blender pancakes",
  category: "Breakfast",
  cookingMethod: "Stovetop",
  program: "Nonstick griddle or skillet",
  temperature: "Medium heat, or 350°F (175°C)",
  mode: "Custom",
  pressure: "Not applicable",
  minutes: 3,
  maxMinutes: 5,
  release: "Not applicable",
  keepWarm: "Not applicable",
  finish: "2–3 min on the first side, then 1–2 min after flipping",
  equipment: "Vitamix blender with a 64 oz or 48 oz container, kitchen scale, rubber spatula, ¼-cup measure, nonstick griddle or large nonstick skillet, and a thin spatula",
  ...scaleWholeWheatBlenderPancakes(pancakeReferenceGrams),
  change: "December 21, 2026: New card from the saved Vitamix recipe, the version with 375 g milk instead of the first version’s 490 g, and 1 tsp vanilla. Every amount follows the dry wheat berry weight, with the eggs to the nearest half, and past 375 g of wheat berries the batter is made in equal blends. Added what the recipe left implied: medium heat or a 350°F griddle, preheating during the rest, and when to flip.",
  source: "",
  draft: wholeWheatBlenderPancakesDraft,
};
