// Korean seafood pancakes with Chinese chives (haemul buchujeon), added December 22, 2026 for one
// 12 oz (340 g) bag of frozen seafood mix and part of a 0.8 lb bunch of Chinese chives. The recipe is
// put together from published ones and hadn't been cooked when it was added:
//
// - Korean Bapsang's haemul pajeon (https://www.koreanbapsang.com/haemul-pajeon/): a frozen mix works,
//   drained well because wet seafood makes it soggy; ½ tsp salt and ¾ cup icy water per cup of flour
//   mix, with starch in the mix for crispness; 3–4 minutes a side, with more oil at the flip.
// - A chive pancake made with frozen seafood mix (https://www.10000recipe.com/recipe/7032200): 300 g
//   thawed mix to 160 g chives, 1 egg in the batter, everything folded together and spread thin.
// - Maangchi's and My Korean Kitchen's seafood and chive pancakes: raw seafood in the pan, 100–140 g
//   per large pancake, 2–4 tbsp oil each, medium-high heat turned down to medium.
// - Kimchimari's chive pancake: 200 g of cut chives is about 5 US cups, and 1 egg goes in the batter.
//
// Thawing follows USDA's cold-water method and NC State Extension's advice to open vacuum-packed fish
// before it thaws in the refrigerator (https://brunswick.ces.ncsu.edu/news/thawing-vacuum-packed-fish/).
// Frozen shrimp are 12–25% lighter once thawed (America's Test Kitchen), hence the drained estimate.
//
// The anchor is the frozen seafood weight on the bag, and the batter, chives, and sauce follow it.
// Pancakes are whole and stay about ¼ inch thick, so their width follows each one's share of the
// seafood and the time never changes. The frying oil belongs to the skillet, so it's per pancake. The
// pancakes are loads from one bowl. A bowl holds at most 4, about half an hour of frying, because the
// salt draws water out of the seafood and chives while they wait. Past that, each batch is mixed fresh.

import { planBatches, type BatchLimit, type BatchPlanId } from "./batch-plan";
import { aboutGrams, cupMeasure, eggCount, gramText, kitchenNumber, poundNumber, spoonMeasure } from "./kitchen-measures";
import { ingredientHeading, mention } from "./recipe-text";
import type { Entry } from "./recipes";
import { gramsPerPound } from "./weight";

export const koreanSeafoodPancakesId = "korean-seafood-pancakes";

/** One 12 oz bag, by the net weight printed on it. The card opens on the whole bag. */
export const seafoodBagGrams = 340;

/** The recipe for one 340 g bag, which makes 3 pancakes. */
export const seafoodPancakeBatch = {
  pancakes: 3,
  chives: 170,
  flour: 150,
  cornstarch: 32,
  bakingPowder: 2,
  salt: 4.5,
  garlicPowder: 3,
  onionPowder: 2.4,
  msg: 2,
  /** The egg and the ice water together, so a whole egg never changes the batter's thickness. */
  liquid: 290,
  soySauce: 54,
  riceVinegar: 30,
  sauceWater: 30,
  sugar: 4.2,
  gochugaru: 1,
  sesameSeeds: 2.9,
} as const;

/** Frying oil for one pancake: in the pan first, then around the edge after the flip. */
export const oilPerPancake = { pan: 28, flip: 14 } as const;

export const eggGrams = 50;
/** About 113 g of frozen seafood per pancake, the card's portion at 10 inches wide. */
export const seafoodPerPancake = seafoodBagGrams / seafoodPancakeBatch.pancakes;
/** The most one pancake holds, which at the same thickness is about 10½ inches wide. */
export const maxSeafoodPerPancake = 125;
export const pancakesPerBowl = 4;

/** Whole pancakes from one batch's frozen seafood. */
export const seafoodPancakeCount = (seafoodGrams: number) => Math.max(1, Math.ceil(seafoodGrams / maxSeafoodPerPancake - 1e-9));

/** How wide each pancake spreads at the card's thickness, to the nearest ½ inch. */
export const seafoodPancakeInches = (seafoodGrams: number) =>
  kitchenNumber(Math.max(1, 10 * Math.sqrt(seafoodGrams / seafoodPancakeCount(seafoodGrams) / seafoodPerPancake)), 2);

const bowlGrams = pancakesPerBowl * maxSeafoodPerPancake;
export const seafoodPancakeLimit: BatchLimit = {
  maxGrams: bowlGrams,
  reason: `Past ${gramText(bowlGrams)} (${poundNumber(bowlGrams / gramsPerPound)} lb) of seafood, one bowl makes more than ${pancakesPerBowl} pancakes, and the last ones would wait over half an hour in salted batter, which turns watery.`,
};

// US measures, all approximate, from the cards: King Arthur's 120 g per cup of all-purpose flour, 8 g
// per tbsp of cornstarch, and the usual weights per teaspoon for the seasonings, sauces, and oil.
const flourGramsPerCup = 120;
const waterGramsPerCup = 236.588;
const chiveGramsPerCup = 40;
const gramsPerTeaspoon = {
  cornstarch: 8 / 3,
  bakingPowder: 4,
  salt: 6,
  garlicPowder: 3,
  onionPowder: 2.4,
  msg: 4,
  soySauce: 6,
  riceVinegar: 5,
  sauceWater: waterGramsPerCup / 48,
  sugar: 4.2,
  gochugaru: 2,
  sesameSeeds: 2.9,
} as const;
const oilGramsPerTeaspoon = 14 / 3;
/** A 0.8 lb (363 g) bunch of chives, less an estimated 6% for the root ends and wilted tips. */
const trimmedBunchGrams = 0.94 * 0.8 * gramsPerPound;

/** Everything dry in the batter, which is also how much Korean pancake mix replaces it. */
const dryGrams = seafoodPancakeBatch.flour + seafoodPancakeBatch.cornstarch + seafoodPancakeBatch.bakingPowder + seafoodPancakeBatch.salt +
  seafoodPancakeBatch.garlicPowder + seafoodPancakeBatch.onionPowder + seafoodPancakeBatch.msg;

/** Minutes for one pancake: the first side, then the second. */
const fryMinutes = { first: [4, 5], second: [3, 4] } as const;
const shortest = fryMinutes.first[0] + fryMinutes.second[0];
const longest = fryMinutes.first[1] + fryMinutes.second[1];

const countWords = ["", "one", "two", "three", "four", "five", "six"];
/** One pancake's share of a bowl that makes this many. */
const shareWords = ["", "all", "half", "a third", "a quarter"];

/**
 * Every bowl takes one whole egg, down to about a third of a bag, and part of a beaten one below that.
 * The ice water makes up the rest of the liquid.
 */
const eggsFor = (factor: number) => factor >= 0.3 ? 1 : factor;

/** The help under the weight input. The diary adds the batch plan itself. */
export function seafoodPancakeHelp(seafoodGrams: number) {
  const { count, grams } = planBatches(seafoodGrams, seafoodPancakeLimit);
  const each = seafoodPancakeCount(grams);
  const pancakes = `${each} ${each === 1 ? "pancake" : "pancakes"}${count > 1 ? ` per batch, ${each * count} in all,` : ""}`;
  return `${pancakes} about ${seafoodPancakeInches(grams)} inches wide, with about ${gramText(grams / each)} of frozen seafood${each * count > 1 ? " each" : ""}. More seafood makes more pancakes, and each one still takes ${shortest}–${longest} minutes. Ingredients, yield, and directions update as you type. Tap a highlighted ingredient in the directions to see its amounts. Spoon and cup measures are approximate.`;
}

/** The card for this weight of frozen seafood, split into equal batches past one bowl. */
export function scaleKoreanSeafoodPancakes(seafoodGrams: number, plan: BatchPlanId = "tested") {
  const { count: batches, grams } = planBatches(seafoodGrams, seafoodPancakeLimit, plan);
  const several = batches > 1;
  const batchWord = countWords[batches] ?? String(batches);
  const factor = grams / seafoodBagGrams;
  const pancakes = seafoodPancakeCount(grams);
  const inches = seafoodPancakeInches(grams);
  const one = pancakes === 1;
  const recipe = seafoodPancakeBatch;
  const seasoning = (key: keyof typeof gramsPerTeaspoon, name: string) =>
    `${gramText(recipe[key] * factor)} (${spoonMeasure(recipe[key] * factor / gramsPerTeaspoon[key])}) ${name}`;
  const oil = (perPancake: number, purpose: string) => {
    const total = perPancake * pancakes;
    const each = one ? "" : `, ${gramText(perPancake)} (${spoonMeasure(perPancake / oilGramsPerTeaspoon)}) per pancake`;
    return `${gramText(total)} (${spoonMeasure(total / oilGramsPerTeaspoon)}) neutral oil for ${purpose}${each}`;
  };

  const wholeBag = Math.abs(grams - seafoodBagGrams) <= 2;
  const seafood = `${gramText(grams)} (${wholeBag ? "one 12 oz bag" : `${poundNumber(grams / gramsPerPound)} lb`}) frozen seafood mix, such as Tong Tong Bay, weighed frozen`;
  const chiveGrams = recipe.chives * factor;
  const bunch = chiveGrams / trimmedBunchGrams;
  const chives = `${gramText(chiveGrams)} (about ${cupMeasure(chiveGrams / chiveGramsPerCup)}${bunch >= 1 / 16 ? `, or ${kitchenNumber(bunch, 8)} of a 0.8 lb bunch` : ""}) trimmed Chinese chives (buchu), cut into 2-inch pieces`;
  const sauce = [
    seasoning("soySauce", "soy sauce"),
    seasoning("riceVinegar", "unseasoned rice vinegar"),
    seasoning("sauceWater", "water"),
    seasoning("sugar", "granulated sugar"),
    seasoning("gochugaru", "gochugaru"),
    seasoning("sesameSeeds", "toasted sesame seeds"),
  ];
  const flourGrams = recipe.flour * factor;
  const dry = [
    `${gramText(flourGrams)} (${cupMeasure(flourGrams / flourGramsPerCup)}) all-purpose flour`,
    seasoning("cornstarch", "cornstarch"),
    seasoning("bakingPowder", "baking powder"),
    seasoning("salt", "fine salt"),
    seasoning("garlicPowder", "garlic powder"),
    seasoning("onionPowder", "onion powder"),
    seasoning("msg", "MSG"),
  ];
  const eggs = eggsFor(factor);
  const egg = `${aboutGrams(eggs * eggGrams)} (${eggCount(eggs)})`;
  const iceWaterGrams = recipe.liquid * factor - eggs * eggGrams;
  const iceWater = `${gramText(iceWaterGrams)} (${cupMeasure(iceWaterGrams / waterGramsPerCup)}) ice water, measured without the ice`;
  const panOil = oil(oilPerPancake.pan, "the first side");
  const flipOil = oil(oilPerPancake.flip, "the second side");

  const steps = [
    ...several ? [`Plan ${batchWord} batches. This is more seafood than one bowl should hold while the pancakes fry, so every amount on this card is for ${mention("one batch of seafood", [seafood])}, and you make ${batchWord} equal batches. Thaw all of the seafood, and keep what’s waiting in the refrigerator.`] : [],
    `Thaw the seafood. Leave ${mention("the seafood mix", [seafood])} in its bag in the refrigerator overnight, in a bowl to catch drips. If the bag is vacuum-packed tight, cut it open first. To cook today instead, submerge the sealed bag in cold water for 30–60 minutes, changing the water after 30 minutes, then open it and cook the seafood right away.`,
    "Drain and dry it. Tip the thawed seafood into a colander for 10 minutes, then press it between paper towels until they stop coming away wet. Cut any pieces bigger than about ¾ inch in half. Extra water is what turns these pancakes soggy.",
    `Make the dipping sauce. While the seafood drains, stir ${mention("the soy sauce, rice vinegar, water, sugar, gochugaru, and sesame seeds", sauce)} together until the sugar dissolves.`,
    `Cut the chives. Rinse ${mention("the chives", [chives])} and dry them well. Trim off the root ends and any wilted tips, and cut the rest into 2-inch pieces.`,
    `Mix the batter. In a large bowl, whisk ${mention("the flour, cornstarch, baking powder, salt, garlic powder, onion powder, and MSG", dry)}. Beat ${mention("the egg with the ice water", [egg, iceWater])}, pour it in, and stir just until no dry flour shows. A few lumps are fine. The batter should be thinner than breakfast pancake batter.`,
    `Fold in ${mention("the seafood and chives", [seafood, chives])} just before you fry, because the salt draws water out of them. The batter should only just coat them.`,
    `Fry the first side. Heat a 12-inch nonstick or cast-iron skillet over medium-high heat. Add ${mention(one ? "the oil" : "the oil for one pancake", [panOil])} and wait until it shimmers. Spread ${shareWords[pancakes]} of the mixture in an even layer about ${inches} inches wide and ¼ inch thick, and poke a few small holes in the middle so oil reaches the center. Turn the heat down to medium and cook for ${fryMinutes.first.join("–")} minutes without moving it, until the edges are crisp and the bottom is deep golden.`,
    `Flip. Turn the pancake over in one motion with a wide spatula. Or slide it onto a plate, cover it with a second plate, turn both over, and slide it back in. Pour ${mention("a little more oil", [flipOil])} around the edge, press the pancake flat, and cook for ${fryMinutes.second.join("–")} minutes more, until the second side is crisp and golden, the seafood is firm and opaque, and the middle reaches 160°F (71°C).`,
    ...one ? [] : [`Fry the rest. Move the pancake to a wire rack so it stays crisp. Stir the bowl, then cook the other ${pancakes === 2 ? "one" : countWords[pancakes - 1]} the same way, with fresh oil ${pancakes === 2 ? "in the pan" : "for each"}.`],
    ...several ? [`Make the ${batches === 2 ? "second batch" : "other batches"}. Mix a fresh bowl of batter and more sauce, fold in the next batch of seafood and chives, and fry it the same way.${batches > 2 ? " Repeat for each batch." : ""}`] : [],
    "Serve. Cut into squares with kitchen scissors or a knife and eat hot with the dipping sauce.",
  ];

  const pancakeMixGrams = dryGrams * factor;
  const notes = [
    `Scaling: everything follows the frozen seafood weight, from one ${gramText(seafoodBagGrams)} (12 oz) bag. A pancake takes about ${gramText(seafoodPerPancake)} of it and stays about ¼ inch thick, so the time per pancake never changes. Each bowl takes one whole egg, and the ice water makes up the rest of the liquid. One bowl holds up to ${gramText(bowlGrams)} (${poundNumber(bowlGrams / gramsPerPound)} lb) of seafood, or ${pancakesPerBowl} pancakes, and more than that splits into equal batches.${several ? ` Every amount is for one batch, so shop for ${batchWord}.` : ""} For fresh seafood, enter 1¼ times its weight, because it has no ice to lose.`,
    "Frozen mix: a 340 g bag drains to roughly 255–300 g, estimated from frozen shrimp. Check the back of the bag for whether the mix is raw or partly cooked. This card cooks it as raw, with no blanching first.",
    "Crispness: dry seafood, ice water, a thin layer, and enough hot oil. If the mixture looks soupy, stir in 8–15 g (1–2 tbsp) more flour. If the bottom browns before the middle sets, lower the heat.",
    `Swaps: green onions in place of the chives make haemul pajeon. Korean pancake mix (buchimgaru) can replace everything dry in the batter: use ${gramText(pancakeMixGrams)} (about ${cupMeasure(pancakeMixGrams / flourGramsPerCup)}) with the same egg and ice water.`,
    `Timeline: after thawing, about 20 minutes to drain, chop, and mix, then ${shortest}–${longest} minutes per pancake${one ? "" : `, or ${shortest * pancakes}–${longest * pancakes} minutes for ${countWords[pancakes]} in one skillet`}.${several ? " Each further batch adds about 10 minutes to mix, plus its own frying." : ""} In a 10-inch skillet, make them about 8 inches wide, which gives about 5 from a bag.`,
    "Salt: seafood mixes vary, so fry a spoonful and taste it before the first pancake. The spoon measure is for fine salt, about 6 g per tsp.",
    "Leftovers: refrigerate within 2 hours and eat within 3–4 days. Reheat in a dry skillet until crisp and 165°F (74°C) inside.",
    "Not cooked yet: the amounts come from comparing published recipes, so note what you’d change after the first bag.",
  ].join("\n\n");

  const servings = Math.max(1, Math.round(grams / seafoodPerPancake));
  return {
    yield: several
      ? `${pancakes} pancakes per batch, about ${inches} inches each · ${batches} batches`
      : `${pancakes} ${one ? "pancake" : "pancakes"}, about ${inches} inches ${one ? "wide" : "each"} · serves ${servings}`,
    ingredients: [
      ingredientHeading("Filling"), seafood, chives,
      ingredientHeading("Dipping sauce"), ...sauce,
      ingredientHeading("Batter"), ...dry, egg, iceWater,
      ingredientHeading("Frying"), panOil, flipOil,
    ],
    steps,
    notes,
  };
}

export const koreanSeafoodPancakes: Entry = {
  title: "Korean seafood pancakes (haemul buchujeon)",
  category: "Main dish",
  description: "Thin, crisp Korean pancakes packed with frozen seafood mix and Chinese chives (buchu), with a soy and vinegar dipping sauce. The card opens on one whole 12 oz bag, which makes 3 and takes about 45 minutes once it’s thawed. The batter is flour, cornstarch, egg, and ice water, so it needs no pancake mix. Made with green onions, it’s haemul pajeon.",
  cookingMethod: "Stovetop",
  program: "Nonstick or cast-iron skillet",
  temperature: "Medium-high, then medium",
  mode: "Custom",
  pressure: "Not applicable",
  minutes: shortest,
  maxMinutes: longest,
  release: "Not applicable",
  keepWarm: "Not applicable",
  finish: `Per pancake: ${fryMinutes.first.join("–")} min on the first side, then ${fryMinutes.second.join("–")} min after the flip`,
  equipment: "12-inch nonstick or cast-iron skillet, wide spatula, colander, paper towels, large bowl, kitchen scale, wire rack, and instant-read thermometer",
  ...scaleKoreanSeafoodPancakes(seafoodBagGrams),
  change: "December 22, 2026: New card for one whole 12 oz (340 g) bag of frozen seafood mix and about half of a 0.8 lb bunch of Chinese chives. Everything follows the frozen seafood weight, at about 113 g per pancake, and past 500 g it splits into fresh bowls. Put together from published Korean recipes and not cooked yet.",
  source: "https://www.koreanbapsang.com/haemul-pajeon/",
  draft: "",
};
