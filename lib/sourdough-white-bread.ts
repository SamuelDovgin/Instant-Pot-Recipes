// Sourdough white bread, added December 20, 2026 from the user's saved recipe: one loaf of 400 g
// all-purpose flour, 200 g active starter, 250 g water, and 10 g salt. The anchor is whole loaves.
// Every line, including the night-before starter feed of 100 g flour and 100 g water, is per loaf
// and multiplies by the count. The card opens on 2 loaves, the user's usual feed of 200 g flour and
// 200 g water. One Dutch oven bakes one loaf at a time, so more loaves share one dough and bake one
// after another: they are loads from one prep, not batches with their own amounts. Version 2
// (December 22, 2026) takes 5% off the dough water, after two loaves came out a little moist.

import { cupMeasure, gramText, spoonMeasure } from "./kitchen-measures";
import { ingredientHeading, mention } from "./recipe-text";
import type { Entry } from "./recipes";

export const sourdoughWhiteBreadId = "sourdough-white-bread";

export type LoafCount = 1 | 2 | 3;
export const loafOptions: readonly LoafCount[] = [1, 2, 3];
/** The recipe as written makes one loaf. */
export const referenceLoaves: LoafCount = 1;
/** The card opens on 2 loaves, the user's usual night-before feed of 200 g flour and 200 g water. */
export const defaultLoaves: LoafCount = 2;
/** The first card version with the loaf choice. */
export const loafChoiceVersion = 1;
/** Version 2 keeps the same choice and takes 5% off the dough water. */
export const lessWaterVersion = 2;
export const isLoafCount = (value: unknown): value is LoafCount => loafOptions.some((option) => option === value);
export const isLoafChoiceVersion = (version: number) => version === loafChoiceVersion || version === lessWaterVersion;

/** One loaf as written. The starter is equal parts flour and water, so the dough is 70% hydration. */
export const perLoaf = {
  flour: 400,
  starter: 200,
  water: 250,
  salt: 10,
  feedFlour: 100,
  feedWater: 100,
  /** The flour and the water for each loaf's feed when the starter jar is running low. */
  lowFeed: 105,
} as const;
/** The water mixed into each loaf's dough, besides what its starter holds: as written, or 5% less from Version 2. */
export const waterPerLoaf = (version: number) => version >= lessWaterVersion ? 237.5 : perLoaf.water;
export const doughGramsPerLoaf = (version: number) => perLoaf.flour + perLoaf.starter + waterPerLoaf(version) + perLoaf.salt;
/** All the water as a share of all the flour, counting the starter as equal parts of each. */
export const hydration = (version: number) => (waterPerLoaf(version) + perLoaf.starter / 2) / (perLoaf.flour + perLoaf.starter / 2);
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });

// US measures, all approximate: King Arthur's 120 g per cup of all-purpose flour and 227–241 g per
// cup of sourdough starter (the midpoint, 234 g, is used), the cards' 236.6 g per cup of water, and
// their 6 g per tsp of fine salt.
const flourGramsPerCup = 120;
const starterGramsPerCup = 234;
const waterGramsPerCup = 236.588;
const fineSaltGramsPerTeaspoon = 6;

/**
 * Each extra loaf waits in the fridge about this long while the one before it bakes (32–44 minutes)
 * and the empty Dutch oven reheats (15–20 minutes, from King Arthur's and The Perfect Loaf's
 * loaf-by-loaf directions).
 */
const hoursPerExtraLoaf = 1;
const coldProofHours = { shortest: 8, longest: 14 };

const countWords = ["", "one", "two", "three"] as const;
const capitalWords = ["", "One", "Two", "Three"] as const;
const tapHint = "Tap a highlighted ingredient in the directions to see its amounts.";

/** The help under the loaf choice. */
export function loafChoiceHelp(loaves: LoafCount, version: number = loafChoiceVersion) {
  const dough = gramText(doughGramsPerLoaf(version));
  const feed = `${gramText(perLoaf.feedFlour * loaves)} flour and ${gramText(perLoaf.feedWater * loaves)} water`;
  return loaves === 1
    ? `One loaf${version >= lessWaterVersion ? "" : " is the recipe as written"}: feed the starter ${feed} the night before, for about ${dough} of dough. Ingredients and directions update. ${tapHint}`
    : `${capitalWords[loaves]} loaves from one dough: feed the starter ${feed} the night before, for about ${dough} of dough per loaf. One Dutch oven bakes one loaf at a time, so the ${loaves === 2 ? "second waits" : "others wait"} in the fridge. Ingredients and directions update. ${tapHint}`;
}

/** The card for 1, 2, or 3 loaves. Version 2 changes only the dough water and the figures that follow from it. */
export function scaleSourdoughWhiteBread(loaves: LoafCount, version: number = loafChoiceVersion) {
  const lessWater = version >= lessWaterVersion;
  const loafWater = waterPerLoaf(version);
  const loafDough = gramText(doughGramsPerLoaf(version));
  const about = lessWater ? "about " : "";
  const one = loaves === 1;
  const word = countWords[loaves];
  const times = (grams: number) => grams * loaves;
  const cups = (grams: number, gramsPerCup: number) => `about ${cupMeasure(grams / gramsPerCup)}`;
  const runningLow = `or ${gramText(times(perLoaf.lowFeed))} if your starter is running low`;

  const feedFlour = `${gramText(times(perLoaf.feedFlour))} (${cups(times(perLoaf.feedFlour), flourGramsPerCup)}) all-purpose flour, ${runningLow}`;
  const feedWater = `${gramText(times(perLoaf.feedWater))} (${cups(times(perLoaf.feedWater), waterGramsPerCup)}) water, ${runningLow}`;
  const flour = `${gramText(times(perLoaf.flour))} (${cups(times(perLoaf.flour), flourGramsPerCup)}) all-purpose flour`;
  const starter = `${gramText(times(perLoaf.starter))} (${cups(times(perLoaf.starter), starterGramsPerCup)}) active sourdough starter, from the feed`;
  const water = `${gramText(times(loafWater))} (${cups(times(loafWater), waterGramsPerCup)}) water`;
  const salt = `${gramText(times(perLoaf.salt))} (about ${spoonMeasure(times(perLoaf.salt) / fineSaltGramsPerTeaspoon)}) fine salt`;

  const loaf = one ? "the loaf" : "the loaves";
  // Each later loaf goes in about an hour after the one before, so the first starts early enough
  // for the last to bake within the cold proof.
  const startBy = coldProofHours.longest - hoursPerExtraLoaf * (loaves - 1);

  const steps = [
    `The night before, feed the starter. Take the starter jar out of the fridge and stir ${mention("the flour and water", [feedFlour, feedWater])} into it. Use a jar or bowl with room for it to double. Cover loosely and leave it at room temperature overnight until it’s bubbly and domed and has about doubled, usually 8–12 hours and longer in a cool kitchen.`,
    `Mix the dough. In the morning, weigh ${mention("the flour, active starter, and water", [flour, starter, water])} into ${one
      ? "a large bowl and mix"
      : `one large bowl or container that holds at least ${2 * loaves} quarts, which gives the dough room to grow by half. Mix`} until no dry flour remains. Put the starter left in the jar back in the fridge for next time.`,
    "Rest. Cover the bowl and let the dough rest for 15–20 minutes.",
    `Add ${mention("the salt", [salt])} and work it in, squeezing and folding the dough until it’s evenly incorporated.`,
    "Fold. Give the dough 3–4 sets of stretch-and-folds about 30 minutes apart, covering the bowl between sets. For each set, with wet hands, lift one side of the dough, stretch it up, and fold it over the top, then turn the bowl and repeat until you’ve gone all the way around.",
    "Bulk ferment. Leave the dough covered at room temperature until it has risen about 40–60% from when you mixed it, with a domed top and bubbles on the top and sides.",
    one
      ? "Shape. Turn the dough out onto the counter and shape it into a tight round. Set it seam side up in a floured banneton or a bowl lined with a well-floured towel."
      : `Divide and shape. Turn the dough out onto the counter and divide it by weight into ${word} equal pieces. Shape each into a tight round and set it seam side up in its own floured banneton or a bowl lined with a well-floured towel.`,
    `Refrigerate. Cover ${loaf} and refrigerate for ${coldProofHours.shortest}–${coldProofHours.longest} hours.${one ? "" : ` Start baking by about ${startBy} hours after they go in, so the last loaf goes in the oven within ${coldProofHours.longest} hours.`}`,
    `Preheat. Put the Dutch oven and its lid in the oven and heat it to 475°F (245°C) for 45–60 minutes. Keep ${loaf} in the fridge until the oven is hot.`,
    `Bake covered. Turn ${one ? "the loaf" : "the first loaf"} out onto a piece of parchment straight from the fridge and score the top with a razor or sharp knife. Lower it on the parchment into the hot Dutch oven, cover, and bake at 475°F (245°C) for 20–24 minutes.`,
    "Bake uncovered. Remove the lid, switch the oven to convection at 450°F (230°C), and bake for 12–20 minutes more, until the crust is deep brown and the center reads about 205–210°F (96–99°C). Lift the loaf onto a wire rack.",
    ...one ? [] : [`Bake the ${loaves === 2 ? "second loaf" : "other loaves"}. Put the empty Dutch oven and lid back in the oven, set it to 475°F (245°C) without convection, and reheat for 15–20 minutes. Then bake the next loaf straight from the fridge the same way: score it, bake it covered for 20–24 minutes, and finish it uncovered at 450°F (230°C) convection for 12–20 minutes.${loaves === 3 ? " Repeat for the third loaf." : ""}`],
    `Cool. Let ${one ? "the loaf" : "each loaf"} cool on the rack for at least 1 hour before slicing.`,
  ];

  const lowExtra = perLoaf.lowFeed - perLoaf.feedFlour;
  const notes = [
    `Loaves: choose 1, 2, or 3 at the top of the card, and every line follows. Each loaf takes ${gramText(perLoaf.flour)} all-purpose flour, ${gramText(perLoaf.starter)} active starter, ${about}${gramText(loafWater)} water, and ${gramText(perLoaf.salt)} salt, about ${loafDough} of dough, plus a night-before feed of ${gramText(perLoaf.feedFlour)} flour and ${gramText(perLoaf.feedWater)} water. The card opens on ${defaultLoaves} loaves, a feed of ${gramText(perLoaf.feedFlour * defaultLoaves)} of each.`,
    `Starter: the feed makes the starter the ${one ? "loaf uses" : "loaves use"}, and what was already in the jar goes back to the fridge. When the jar is running low, feed ${gramText(perLoaf.lowFeed)} flour and ${gramText(perLoaf.lowFeed)} water per loaf instead, which leaves about ${gramText(2 * lowExtra)} more per loaf for next time.`,
    ...one ? [] : [`${capitalWords[loaves]} loaves: mix one dough and divide it before shaping. One Dutch oven bakes one loaf at a time, so the ${loaves === 2 ? "second waits" : "others wait"} in the fridge, and each extra loaf adds about an hour: 15–20 minutes to reheat the Dutch oven and 32–44 minutes to bake. If two Dutch ovens fit side by side in your oven, two loaves can bake at once, though that is untested with this recipe.`],
    `Hydration: ${percent.format(hydration(version))} counting the starter. ${lessWater ? `Version 1 was ${percent.format(hydration(loafChoiceVersion))} and came out a little moist, so this version takes 5% off the dough water. ` : ""}Each loaf has ${gramText(perLoaf.flour + perLoaf.starter / 2)} flour and ${about}${gramText(loafWater + perLoaf.starter / 2)} water in all, with the starter at equal parts flour and water, and the salt is 2% of the flour.`,
    `Salt: the spoon measures are for fine salt, about 6 g per tsp. With Diamond Crystal kosher salt, ${gramText(perLoaf.salt)} is about 3½ tsp, and with Morton kosher salt about 2 tsp, so weigh it if you can.`,
    `Timeline: feed the starter the night before. The next morning, mix, rest 15–20 minutes, add the salt, fold 3–4 times, and bulk ferment until risen 40–60%, then shape and refrigerate ${coldProofHours.shortest}–${coldProofHours.longest} hours. Then preheat 45–60 minutes, bake 32–44 minutes per loaf, and cool at least 1 hour.`,
    `Cup measures are rough: about ${flourGramsPerCup} g per US cup of all-purpose flour and 227–241 g per cup of active starter, from King Arthur’s chart. Weigh everything for the best loaf.`,
  ].join("\n\n");

  return {
    description: `A white sourdough bread with all-purpose flour at ${percent.format(hydration(version))} hydration, a generous share of starter, an overnight cold proof, and a Dutch oven bake. Feed the starter the night before, mix the dough the next morning, and bake after an 8–14 hour rest in the fridge.${one ? "" : ` ${capitalWords[loaves]} loaves from one dough, baked one after another.`}`,
    yield: one ? `1 loaf, about ${loafDough} of dough` : `${loaves} loaves, about ${loafDough} of dough each`,
    ingredients: [
      ingredientHeading("Starter feed"), feedFlour, feedWater,
      ingredientHeading("Dough"), flour, starter, water, salt,
    ],
    steps,
    notes,
  };
}

export const sourdoughWhiteBreadDraft = `I found your most-used bread recipe from our previous conversations, but there’s one distinction: the recipe I have recorded is your sourdough white bread, not a conventional yeast sandwich loaf.

Your sourdough white bread
Your recorded recipe
1 loaf · approximately 860 g

Ingredients
Ingredient	Amount
All-purpose flour	400 g
Active sourdough starter	200 g
Water	250 g
Salt	10 g
Total	860 g

* Hydration: 70% (counting the starter).
* Your usual starter feeding: 100 g flour + 100 g water.
* When starter is running low, you use 105 g each to leave extra.

Method
1. Mix flour, starter, and water.
2. Rest for 15–20 minutes.
3. Add salt and incorporate.
4. Perform 3–4 sets of folds.
5. Bulk ferment until approximately 40–60% risen.
6. Refrigerate for 8–14 hours.
7. Bake in a Dutch oven:
* 475°F covered for 20–24 minutes.
* 450°F convection uncovered for 12–20 minutes.
8. Cool for at least 1 hour before slicing.`;

export const sourdoughWhiteBread: Entry = {
  title: "Sourdough white bread",
  category: "Other",
  cookingMethod: "Oven",
  program: "Bake covered, then Convection Bake uncovered",
  temperature: "475°F (245°C) · 450°F (230°C)",
  mode: "Custom",
  pressure: "Not applicable",
  minutes: 32,
  maxMinutes: 44,
  release: "Not applicable",
  keepWarm: "Not applicable",
  finish: "Cool at least 1 hour before slicing",
  equipment: "Kitchen scale, large bowl, banneton or towel-lined bowl, parchment, Dutch oven with a lid, razor or sharp knife, instant-read thermometer, and wire rack",
  ...scaleSourdoughWhiteBread(defaultLoaves),
  change: "December 20, 2026: New card from the saved one-loaf recipe, with a 1, 2, or 3 loaf choice that opens on 2. Every amount follows the loaves, including the night-before starter feed of 100 g flour and 100 g water per loaf: 200 g of each for 2 loaves. Added the shaping, Dutch oven preheat, and loaf-by-loaf bake that the recipe left implied.",
  source: "",
  draft: sourdoughWhiteBreadDraft,
};

// Version 2 (December 22, 2026) takes 5% off the dough water at every loaf count, after two loaves
// baked in loaf pans came out a little moist. The starter feed, flour, salt, method, and bake are Version 1's.
export const sourdoughWhiteBreadLessWater: Entry = {
  ...sourdoughWhiteBread,
  ...scaleSourdoughWhiteBread(defaultLoaves, lessWaterVersion),
  change: "December 22, 2026: 5% less water in the dough, 475 g instead of 500 g for 2 loaves, after two loaves baked in loaf pans came out a little moist. Hydration drops from 70% to 67.5%, counting the starter. The starter feed, flour, salt, method, and bake times are unchanged.",
};
