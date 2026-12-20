import { aboutGrams, gramRange, gramText, kitchenNumber, spoonMeasure } from "./kitchen-measures";
import { mention } from "./recipe-text";
import type { Entry } from "./recipes";

export const berryKefirSmoothieId = "berry-kefir-smoothie";
export const seedPremixReferenceGrams = 686;

const seedNames = ["Chia seeds", "Hemp hearts", "Ground flaxseed"] as const;
const seedParts = {
  proposed: [40, 35, 25],
  original: [325, 271, 90],
} as const;

export type SeedPremixRatio = keyof typeof seedParts;

export function scaleSeedPremix(totalGrams: number, ratio: SeedPremixRatio) {
  if (!Number.isSafeInteger(totalGrams) || totalGrams <= 0) return;

  const parts = seedParts[ratio];
  const totalParts = parts[0] + parts[1] + parts[2];
  const chiaGrams = Math.round(totalGrams * (parts[0] / totalParts));
  const hempGrams = Math.round(totalGrams * (parts[1] / totalParts));
  // Assign the remainder to flax so the three whole-gram weights add up to the batch weight.
  const amounts = [chiaGrams, hempGrams, totalGrams - chiaGrams - hempGrams];

  return seedNames.map((name, index) => ({
    name,
    grams: amounts[index],
    percent: Math.round(1000 * parts[index] / totalParts) / 10,
  }));
}

export const berryKefirSmoothie: Entry = {
  title: "Berry kefir smoothie",
  category: "Breakfast",
  description: "A banana and mixed-berry smoothie for three with a flax-rich chia and hemp seed premix.",
  yield: "3 servings",
  cookingMethod: "Other",
  program: "Blend",
  mode: "Custom",
  pressure: "Not applicable",
  minutes: 0,
  release: "Not applicable",
  keepWarm: "Not applicable",
  finish: "",
  equipment: "Blender",
  ingredients: [
    "About 648 g (2⅔ US cups or 631 mL) plain unsweetened kefir",
    "100 g (about 1 small) banana, peeled",
    "300 g (about 2⅛ cups) frozen unsweetened mixed berries",
    "About 28 g (3 level tbsp) seed premix",
  ],
  optionalIngredients: [
    "15 g (1 tbsp) cold water at a time, as needed to thin",
    "30–50 g (about 1–1⅔ cups) baby spinach",
    "150 g (about ½ cup plus 2 tbsp) plain Greek yogurt",
  ],
  steps: [
    "Add the kefir to the blender, then add the peeled banana, frozen berries, 3 level tablespoons of seed premix, and any spinach or yogurt you’re using.",
    "Blend until smooth. If the smoothie is too thick or the blades stall, add cold water 1 tablespoon at a time and blend again.",
    "Divide evenly among three glasses. Each serving gets 1 tablespoon of seed premix.",
  ],
  notes: "For the proposed blend, 3 level tablespoons weigh about 28 g. Scoop by volume or weigh your own level scoops for a closer conversion. For a more tart, higher-fiber blend, swap some of the mixed berries for raspberries or blackberries.\n\nWith plain low-fat kefir, unsweetened berries, and the proposed blend, the recipe’s rough estimate per serving is 225 calories, 12 g protein, 6 g fiber, and 1.5 g omega-3 (ALA). Brands, berry blend, and scoop weight affect the estimate.",
  change: "Added the three-serving smoothie with 300 g berries and 3 tablespoons of seed premix, plus a batch calculator for the proposed 40/35/25 blend and the July 13, 2026 blend.",
  source: "",
  draft: `I found your original smoothie seed recipe from July 13, 2026.

1. Your original seed ratio

You originally used:

* 1 tbsp chia seeds
* 1 tbsp hemp hearts
* 1 tsp ground flaxseed

That’s a 3:3:1 ratio by volume (chia : hemp : flax).

We previously scaled it into a 686 g premixed batch:

686 g seed mix

Chia seeds

325 g

47.4%

Hemp hearts

271 g

39.5%

Ground flaxseed

90 g

13.1%

At the time, we designed this mixture around a 2 tbsp serving, which is considerably more than your current serving of ½ tbsp per person.

2. Would I change your seed ratio?

Yes. I would increase the proportion of ground flaxseed.

Nutritional benefit	Chia	Hemp hearts	Ground flax
Fiber	Excellent	Low	High
Omega-3 (ALA)	Excellent	Moderate	Excellent
Protein	Moderate	Excellent	Moderate
Lignans	Some	Low	Excellent
Thickening	High	Low	Moderate

Flaxseed is particularly valuable for its lignans, omega-3s and fiber. Ground flaxseed is also more easily digested than whole flaxseed. Mayo Clinic +2

My recommended new ratio (by weight)

Ingredient	Old mix	New mix	686 g batch
Chia	47.4%	40%	274 g
Hemp	39.5%	35%	240 g
Flax	13.1%	25%	172 g

Approximately equal parts by volume. This is a practical nutritional balance, not a scientifically established optimal ratio.

3. Improving your smoothie recipe

Assuming all the quantities you mentioned are shared among three people:

Ingredient	Current batch	Recommended batch
Banana	100 g	100 g
Frozen mixed berries	250 g	300 g
Plain kefir	631 mL	631 mL
Seed mixture	1.5 tbsp	3 tbsp
Water	—	As needed

The biggest improvement I would make is doubling the seed mixture so everyone receives 1 tablespoon per day instead of half a tablespoon.

I would keep the banana and kefir quantities essentially unchanged. Your berry-to-banana ratio is already good.

4. Estimated nutrition per person

Assuming unsweetened low-fat kefir and unsweetened mixed berries:

Current smoothie

~190 kcal

Improved smoothie

~225 kcal

Protein

11 g

12 g

Fiber

4 g

6 g

Omega-3 (ALA)

0.7 g

1.5 g

CurrentImproved

Actual nutrition will vary with your kefir brand, berry mixture and seed measurements.

5. Other optional improvements

* Baby spinach (30–50 g per batch): Adds folate, vitamin K and additional micronutrients without significantly affecting flavor.
* Greek yogurt (150 g per batch): Worth adding if you want more protein and satiety, particularly if this is breakfast.
* More raspberries and blackberries: Generally higher in fiber than blueberries or strawberries.
* Refrigerate your premixed seeds in an airtight container: Particularly because of the ground flaxseed and its unsaturated oils.

Overall, I think your existing smoothie is already a very good daily nutritional supplement for your family. I wouldn’t complicate it unnecessarily. Increasing the flaxseed proportion and doubling the total seed serving would be my two main changes.`,
};

export const berryKefirSmoothieByServings: Entry = {
  ...berryKefirSmoothie,
  notes: `Scale by glasses: each one takes about 216 g (about ⅞ US cup) kefir, ⅓ small banana (33 g), 100 g frozen berries, and 1 level tbsp seed premix. Multiply by the number of people, and blend in two rounds if it won’t fit the blender.\n\n${berryKefirSmoothie.notes}`,
  change: "Added a note with the per-glass amounts for making more or fewer servings.",
};

// Version 3 (December 20, 2026) adds a glasses count. Every line is the tested 3-glass blend divided
// by 3, so it follows the glasses, and the seed premix stays at 1 level tablespoon per glass. The
// tested 3-glass blend is the known fit for the blender. Past it the card blends in equal rounds,
// each with its own amounts, which is an estimate until it has been blended.

export type SmoothieGlasses = 1 | 2 | 3 | 4 | 5 | 6;
export const smoothieGlassOptions: readonly SmoothieGlasses[] = [1, 2, 3, 4, 5, 6];
export const defaultSmoothieGlasses: SmoothieGlasses = 3;
/** The card version with the glasses choice. It opens on 3. */
export const smoothieGlassesVersion = 3;
/** The tested blend, which is the largest amount known to fit the blender. */
export const smoothieBlenderGlasses = 3;
export const isSmoothieGlasses = (value: unknown): value is SmoothieGlasses =>
  smoothieGlassOptions.some((option) => option === value);

const glassWords = ["", "one", "two", "three", "four", "five", "six"];
const roundWords = ["", "one", "two"];

// Per glass, from the 3-glass blend. The cup weights are the card's own: 243 g of kefir, 300 g of
// berries to 2⅛ cups, 30 g of spinach, and 240 g of Greek yogurt.
const kefirGramsPerGlass = 648 / 3;
const kefirMlPerGlass = 631 / 3;
const bananaGramsPerGlass = 100 / 3;
const berryGramsPerGlass = 300 / 3;
const premixGramsPerTablespoon = 28 / 3;
const spinachGramsPerGlass: [low: number, high: number] = [30 / 3, 50 / 3];
const yogurtGramsPerGlass = 150 / 3;
const kefirGramsPerCup = 243;
const berryGramsPerCup = 300 / 2.125;
const spinachGramsPerCup = 30;
const yogurtGramsPerCup = 240;

const mixedSteps: [position: number, glyph: string][] = [
  [0, ""], [1 / 8, "⅛"], [1 / 4, "¼"], [1 / 3, "⅓"], [3 / 8, "⅜"], [1 / 2, "½"],
  [5 / 8, "⅝"], [2 / 3, "⅔"], [3 / 4, "¾"], [7 / 8, "⅞"], [1, ""],
];

/**
 * A kitchen amount to the nearest ⅛ or ⅓, such as 2⅔ or 1⅛. The per-glass amounts come from thirds
 * of the tested blend, so a third is closer than an eighth when it is the exact figure.
 */
function mixedFraction(amount: number) {
  const whole = Math.floor(amount);
  const rest = amount - whole;
  const [position, glyph] = mixedSteps.reduce((best, step) => Math.abs(step[0] - rest) < Math.abs(best[0] - rest) - 1e-9 ? step : best);
  return `${whole + (position === 1 ? 1 : 0) || ""}${glyph}`;
}

const cupsUnit = (cups: number) => cups > 1.0625 ? "cups" : "cup";

/** US cups from ¼ cup, and spoons below that, as the other cards write them. */
const cups = (amount: number) => amount < 0.245 ? spoonMeasure(amount * 48) : `${mixedFraction(amount)} US ${cupsUnit(amount)}`;

const cupRange = (low: number, high: number) => {
  const first = mixedFraction(low);
  const last = mixedFraction(high);
  return `${first === last ? last : `${first}–${last}`} US ${cupsUnit(high)}`;
};

/**
 * Small bananas as a shopping measure. Every glass takes a third, so a round is a third, two
 * thirds, or one whole banana, and a round of 2½ glasses takes a scant whole one.
 */
function bananaMeasure(bananas: number) {
  const sixths = Math.round(bananas * 6);
  if (sixths % 6 === 5) return `a scant ${Math.ceil(sixths / 6)} small`;
  return `about ${Math.floor(sixths / 6) || ""}${["", "⅙", "⅓", "½", "⅔"][sixths % 6]} small`;
}

/** The glasses split into the fewest equal rounds that the tested blend allows. */
export function smoothieRounds(glasses: number) {
  const count = Math.max(1, Math.ceil(glasses / smoothieBlenderGlasses - 1e-9));
  return { count, glasses: glasses / count };
}

export function smoothieGlassesHelp(glasses: SmoothieGlasses) {
  const rounds = smoothieRounds(glasses);
  if (rounds.count > 1) {
    return `Past 3 glasses, the card blends ${glasses} glasses in ${roundWords[rounds.count]} equal rounds of ${mixedFraction(rounds.glasses)} glasses, and every amount is for one round. Three glasses is the tested blend, so this limit is an estimate: go by your blender’s max line.`;
  }
  const dose = "Every amount follows the glasses, with 1 level tbsp of seed premix in each.";
  return glasses === smoothieBlenderGlasses
    ? `Three glasses is the tested blend and fits the blender. ${dose}`
    : `${glasses === 1 ? "One glass" : "Two glasses"} in one blend. ${dose} Three glasses is the tested blend.`;
}

/** The card for 1 to 6 glasses. */
export function scaleBerryKefirSmoothie(glasses: SmoothieGlasses) {
  const rounds = smoothieRounds(glasses);
  const several = rounds.count > 1;
  // One round's glasses, which is all of them up to 3.
  const share = rounds.glasses;

  const kefirGrams = kefirGramsPerGlass * share;
  const kefir = `${aboutGrams(kefirGrams)} (${cups(kefirGrams / kefirGramsPerCup)} or ${Math.round(kefirMlPerGlass * share)} mL) plain unsweetened kefir`;
  const banana = `${gramText(bananaGramsPerGlass * share)} (${bananaMeasure(share / 3)}) banana, peeled`;
  const berries = `${gramText(berryGramsPerGlass * share)} (about ${cups(berryGramsPerGlass * share / berryGramsPerCup)}) frozen unsweetened mixed berries`;
  const premix = `${aboutGrams(premixGramsPerTablespoon * share)} (${kitchenNumber(share, 2)} level tbsp) seed premix, 1 level tbsp per glass`;
  const water = "15 g (1 tbsp) cold water at a time, as needed to thin";
  const [spinachLow, spinachHigh] = spinachGramsPerGlass.map((grams) => grams * share);
  const spinach = `${gramRange(spinachLow, spinachHigh)} (about ${cupRange(spinachLow / spinachGramsPerCup, spinachHigh / spinachGramsPerCup)}) baby spinach`;
  const yogurt = `${gramText(yogurtGramsPerGlass * share)} (about ${cups(yogurtGramsPerGlass * share / yogurtGramsPerCup)}) plain Greek yogurt`;

  const perRound = mixedFraction(share);
  const pitcher = `Pour the first round into a large pitcher. Blend the second round the same way, pour it in, stir, and divide evenly among ${glassWords[glasses]} glasses.`;
  const serve = several ? pitcher
    : glasses === 1 ? "Pour the smoothie into your glass."
    : `Divide evenly ${glasses === 2 ? "between" : "among"} ${glassWords[glasses]} glasses.`;

  const totals = `${gramText(kefirGramsPerGlass * glasses)} kefir, ${gramText(bananaGramsPerGlass * glasses)} banana, ${gramText(berryGramsPerGlass * glasses)} frozen berries, and ${glasses} level tbsp (${aboutGrams(premixGramsPerTablespoon * glasses).toLowerCase()}) seed premix`;
  const [premixNote, nutritionNote] = berryKefirSmoothie.notes.split("\n\n");

  return {
    description: `A banana and mixed-berry smoothie for ${glassWords[glasses]} with a flax-rich chia and hemp seed premix.`,
    yield: several ? `${glasses} servings · ${roundWords[rounds.count]} rounds of ${perRound} glasses` : `${glasses} serving${glasses === 1 ? "" : "s"}`,
    ingredients: [kefir, banana, berries, premix],
    optionalIngredients: [water, spinach, yogurt],
    steps: [
      ...several ? [`Plan ${roundWords[rounds.count]} rounds. The tested blend is 3 glasses, so this blends ${glassWords[glasses]} glasses in ${roundWords[rounds.count]} equal rounds of ${perRound} glasses, an estimate that depends on your blender’s max line. Every amount on this card is for one round. Keep the second round’s kefir in the refrigerator and its berries in the freezer until you blend it.`] : [],
      `Add ${mention("the kefir", [kefir])} to the blender, then add ${mention("the peeled banana, frozen berries, and seed premix", [banana, berries, premix])}, plus any ${mention("spinach or yogurt", [spinach, yogurt])} you’re using.`,
      `Blend until smooth. If the smoothie is too thick or the blades stall, add ${mention("cold water", [water])} a little at a time and blend again.`,
      serve,
    ],
    notes: [
      `Glasses: choose 1 to 6 at the top of the card. Each glass takes about 216 g (about ⅞ US cup) kefir, ⅓ small banana (33 g), 100 g frozen berries, and 1 level tbsp seed premix (about 9.3 g), so every line follows the number of glasses. Three glasses is the tested blend and fits the blender. Past that, the card blends in equal rounds, which is an estimate: if the blender reaches its max line, blend smaller rounds.${several ? ` Every amount on this card is for one round. In all, ${glasses} glasses take ${totals}.` : ""}`,
      premixNote,
      nutritionNote,
    ].join("\n\n"),
  };
}

export const berryKefirSmoothieByGlasses: Entry = {
  ...berryKefirSmoothieByServings,
  ...scaleBerryKefirSmoothie(defaultSmoothieGlasses),
  change: "December 20, 2026: Added a glasses count, 1 to 6, opening on 3. Every ingredient follows it, and the seed premix stays at 1 level tbsp per glass. Three glasses is the tested blend. Past it, the card blends in equal rounds, which is an estimate. The amounts moved out of the directions: tap a highlighted ingredient to see them. The 3-glass blend and its amounts are unchanged.",
};
