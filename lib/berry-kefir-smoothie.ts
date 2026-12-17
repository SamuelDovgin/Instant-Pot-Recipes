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
