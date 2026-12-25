// Garlic butter mashed potatoes, added December 25, 2026 from the saved October 19, 2026 recipe, which is
// typed out in lib/garlic-butter-mashed-potatoes-draft.ts. The amounts, times, and method are as saved.
//
// The anchor is the potatoes weighed raw, after peeling, the way the saved recipe weighed them, and every
// line follows them. The boiling time belongs to the chunk size, so it never changes with the batch.
// Only the boiling is limited by the pot. Everything else is one prep, so past one pot the card keeps a
// single ingredient list and says how many pots to boil in, with no batch plan.

import { aboutGrams, butterMeasure, cupMeasure, gramText, gramsWithSpoons, kitchenNumber, poundNumber } from "./kitchen-measures";
import { garlicButterMashedPotatoesDraft } from "./garlic-butter-mashed-potatoes-draft";
import { ingredientHeading, mention } from "./recipe-text";
import type { Entry } from "./recipes";
import { gramsPerPound } from "./weight";

export const garlicButterMashedPotatoesId = "garlic-butter-mashed-potatoes";

/** The saved batch: 1,866 g (4.114 lb) of potatoes, weighed after peeling. */
export const mashedPotatoReferenceGrams = 1866;

/** What goes with 1,866 g of peeled potatoes. The saved recipe weighed only the butter. */
export const mashedPotatoBatch = {
  butter: { grams: 142 }, // 10 tbsp
  milk: { grams: 183, cups: 0.75 }, // 244 g per US cup
  garlic: { grams: 45, teaspoons: 9 }, // 3 tbsp at 5 g per tsp, the serving on the Great Value, Spice World, and Simple Truth jars
  salt: { grams: 9, teaspoons: 1.5 }, // iodized table salt at 6 g per tsp, as on the other cards
  pepper: { grams: 1.15, teaspoons: 0.5 }, // 2.3 g per tsp
} as const;

// How much one pot boils, worked out in US cups. An 8-quart pot, the size the bolognese card uses, holds
// 24 cups at three-quarters full. An inch of water over the potatoes takes about 5 of them in a pot 9½
// inches across. Diced raw potato fills about a cup per 150 g (USDA lists ½ cup as 75 g), with water in
// the gaps between. It agrees with the usual advice of a 6- to 8-quart pot for a 5 lb bag.
const workingPotCups = 0.75 * 8 * 4;
const coverWaterCups = 5;
const choppedPotatoGramsPerCup = 150;

/** About 6¼ lb (2.85 kg) of peeled potatoes fills an 8-quart pot to three-quarters with the water over them. */
export const onePotPotatoGrams = (workingPotCups - coverWaterCups) * choppedPotatoGramsPerCup;

/** Pots to boil in, side by side. */
export const potatoPots = (potatoGrams: number) => Math.max(1, Math.ceil(potatoGrams / onePotPotatoGrams - 1e-9));

/** The share of a raw potato's weight left after peeling: 0.81 lb per lb bought (USDA Food Buying Guide, white or russet). */
export const peeledShare = 0.81;
/** A medium potato after peeling, the size the pot roast card counts by. */
const mediumPotatoGrams = 170;
/** Mashed potatoes made with milk and butter weigh about 210 g per US cup (USDA). */
const mashGramsPerCup = 210;

const referenceMashGrams = mashedPotatoReferenceGrams + mashedPotatoBatch.butter.grams + mashedPotatoBatch.milk.grams +
  mashedPotatoBatch.garlic.grams + mashedPotatoBatch.salt.grams + mashedPotatoBatch.pepper.grams;

const countWords = ["", "one", "two", "three", "four", "five", "six"];
const shareWords = ["", "all", "half", "a third", "a quarter"];
const weightWithPounds = (grams: number) => `${gramText(grams)} (${poundNumber(grams / gramsPerPound)} lb)`;

/** Whole, unpeeled potatoes to buy, rounded the way an estimate should be: "about 2,300 g (5.1 lb)". */
export function potatoesToBuy(peeledGrams: number) {
  const grams = peeledGrams / peeledShare;
  return `about ${gramText(Math.max(10, Math.round(grams / 10) * 10))} (${Number((grams / gramsPerPound).toFixed(1)) || "under 0.1"} lb)`;
}

/** The help under the weight input. */
export function mashedPotatoHelp(potatoGrams: number) {
  const pots = potatoPots(potatoGrams);
  return `Weigh the potatoes after peeling. For this much, buy ${potatoesToBuy(potatoGrams)} of whole potatoes. Ingredients, servings, and directions update as you type. Tap a highlighted ingredient in the directions to see its amounts. Spoon and cup measures are approximate.${pots > 1
    ? ` Boil them in ${pots} pots of about ${weightWithPounds(potatoGrams / pots)} each, side by side.`
    : ""}`;
}

/** The card for this weight of peeled potatoes. */
export function scaleGarlicButterMashedPotatoes(potatoGrams: number) {
  const factor = potatoGrams / mashedPotatoReferenceGrams;
  const { butter, milk, garlic, salt, pepper } = mashedPotatoBatch;
  const pots = potatoPots(potatoGrams);
  const several = pots > 1;
  const potWord = countWords[pots] ?? String(pots);

  const count = potatoGrams / mediumPotatoGrams;
  const countText = count < 2.75 ? kitchenNumber(Math.max(0.5, count), 2) : String(Math.round(count));
  const potatoes = `${gramText(potatoGrams)} (${poundNumber(potatoGrams / gramsPerPound)} lb, about ${countText} medium) potatoes, weighed after peeling, cut into even chunks`;
  const garlicLine = `${gramsWithSpoons(garlic.grams * factor, garlic.teaspoons * factor)} jarred minced garlic`;
  const butterLine = `${gramText(butter.grams * factor)} (${butterMeasure(butter.grams * factor)}) salted butter`;
  const milkLine = `${aboutGrams(milk.grams * factor)} (${cupMeasure(milk.cups * factor)}) milk, warmed`;
  const seasonings = [
    `${gramsWithSpoons(salt.grams * factor, salt.teaspoons * factor)} iodized table salt`,
    `${gramsWithSpoons(pepper.grams * factor, pepper.teaspoons * factor)} ground black pepper`,
  ];

  // A serving is ¾–1 US cup. Published recipes that say how many they serve come to about ¾ US cup each.
  const mashCups = referenceMashGrams * factor / mashGramsPerCup;
  const fewest = Math.max(1, Math.floor(mashCups));
  const most = Math.max(fewest, Math.floor(mashCups / 0.75));
  const cups = Math.max(0.5, Math.round(mashCups * 2) / 2);

  return {
    yield: `${fewest === most ? most : `${fewest}–${most}`} ${most === 1 ? "serving" : "servings"} · about ${cupMeasure(cups)}`,
    ingredients: [
      ingredientHeading("Boil"), potatoes, garlicLine,
      ingredientHeading("Mash"), butterLine, milkLine,
      ingredientHeading("Season"), ...seasonings,
    ],
    steps: [
      ...several ? [`Plan ${potWord} pots. This is more than one 8-quart pot boils without spilling over, so put ${shareWords[pots] ?? "an equal share"} of ${mention("the potatoes and garlic", [potatoes, garlicLine])} in each of ${potWord} pots and boil them side by side. After draining, mash it all together in your biggest pot if there’s room to stir. If there isn’t, give each pot an equal share of ${mention("the butter, milk, salt, and pepper", [butterLine, milkLine, ...seasonings])}.`] : [],
      `Peel and cut the potatoes. Peel ${mention("the potatoes", [potatoes])} and cut them into evenly sized chunks, about 1½ inches across, so they cook at the same rate.`,
      `Boil the potatoes. Put the chunks in ${several ? "the pots" : "a large pot"} and cover them with cold water by about 1 inch, keeping ${several ? "each pot" : "the pot"} no more than three-quarters full. Bring to a boil over high heat, then lower the heat to a gentle boil and cook for 10 minutes.`,
      `Add the garlic. Stir in ${mention("the jarred minced garlic", [garlicLine])} and boil for 5–10 minutes more, 15–20 minutes in all, until a fork slides easily into the biggest chunk.`,
      `Drain and steam-dry. Drain through a fine-mesh strainer, in two goes if it’s small, so you keep the garlic. Return the potatoes and garlic to the hot ${several ? "pots" : "pot"}, off the heat, and leave the lid off for 3–5 minutes so the steam can escape. Meanwhile, warm ${mention("the milk", [milkLine])} in a small saucepan or the microwave until it steams, without boiling it.`,
      `Mash with the butter. Add ${mention("the salted butter", [butterLine])} and mash until it has melted in and the lumps are gone.`,
      `Add the milk. Pour in ${mention("the warm milk", [milkLine])} a little at a time, mixing each addition in before the next.`,
      `Season and serve. Mix in ${mention("the salt and black pepper", seasonings)}, taste, and serve hot.`,
    ],
    notes: [
      "This is your October 19, 2026 recipe, the butter-heavy version with no heavy cream or sour cream. Your older, creamier version from June isn’t on this card.",
      "Timing: about an hour in all. Allow 15–20 min to peel and cut, 15–20 min for the pot to come to a boil, 15–20 min of boiling, and about 10 min to drain, steam-dry, and mash. The boiling time goes by the size of the chunks, so it doesn’t change with the batch, but a fuller pot takes longer to heat up.",
      "Scaling: everything follows the weight of the peeled potatoes, from your 1,866 g (4.114 lb) batch, which just fits a 6-quart pot. An 8-quart pot boils about 2,850 g (6¼ lb) at three-quarters full. Past that, the card has you boil in more than one pot, side by side, then mash it all together. One bigger pot works too if it stays under three-quarters full.",
      "Shopping: peeling takes off about a fifth of the weight. A 5 lb bag peels down to about 1,840 g, just short of your batch, so weigh the potatoes after peeling and enter that weight.",
      "Filled in: your saved recipe didn’t say how big to cut the chunks, how much water to use, how to keep the garlic when you drain, or how many it serves. The 1½-inch chunks and the inch of cold water come from published recipes that boil for the same 15–20 minutes. Servings are ¾–1 US cup each.",
      "Estimates: the gram weights for the garlic, milk, salt, and pepper, how much each pot holds, and the times for everything but the boiling and steam-drying. The card assumes iodized table salt, about 6 g per tsp. All of it goes in at the end, because your recipe doesn’t salt the boiling water.",
      "Leftovers: refrigerate within 2 hours and eat within 3–4 days. Stir in a splash of milk and reheat to 165°F (74°C) in the middle.",
    ].join("\n\n"),
  };
}

export const garlicButterMashedPotatoes: Entry = {
  title: "Garlic Butter Mashed Potatoes",
  category: "Side dish",
  description: "Butter-heavy stovetop mashed potatoes with warm milk and jarred minced garlic, which boils with the potatoes for the last 5–10 minutes. No heavy cream or sour cream. Allow about an hour, with 15–20 minutes of that at a boil.",
  cookingMethod: "Stovetop",
  program: "Boil, then mash",
  temperature: "High, then medium",
  mode: "Custom",
  pressure: "Not applicable",
  minutes: 15,
  maxMinutes: 20,
  release: "Not applicable",
  keepWarm: "Not applicable",
  finish: "Garlic in for the last 5–10 min. Drain, then steam-dry for 3–5 min before mashing.",
  equipment: "6- to 8-quart pot, fine-mesh strainer, potato masher, small saucepan or microwave for the milk, and kitchen scale",
  ...scaleGarlicButterMashedPotatoes(mashedPotatoReferenceGrams),
  change: "December 25, 2026: New card from your October 19, 2026 recipe, with its amounts, times, and order unchanged. It adds gram weights, follows the weight of your peeled potatoes, and has you boil in more than one pot past about 2,850 g (6¼ lb). The chunk size, water level, strainer, and servings weren’t in the saved recipe, so they’re filled in.",
  source: "",
  draft: garlicButterMashedPotatoesDraft,
};
