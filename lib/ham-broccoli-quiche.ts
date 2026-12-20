import { gramText, kitchenNumber } from "./kitchen-measures";
import { ingredientHeading, mention } from "./recipe-text";
import type { Entry } from "./recipes";

const quicheVariations = [
  "Cheese options, ranked for one 200 g block\n1. Gruyère — nutty, savory, and smooth-melting.\n2. Swiss — the closest budget substitute, with a milder flavor.\n3. Sharp cheddar — bolder and tangier.",
  "Two-cheese variation. Use 100 g Gruyère and 100 g sharp cheddar. From each cheese, use 75 g in the filling and 25 g for the topping across both quiches.",
  "Richer custard variation. Replace the half-and-half with about 238 g (1 US cup) heavy cream plus about 244 g (1 US cup) whole milk.",
];

const hamIngredient = "360 g (about 2½ US cups) fully cooked ham, diced";
const roastedBroccoliIngredient = "400 g roasted broccoli, weighed after roasting and chopped small";
const reserveHamTopping = "Reserve the topping. Set aside 90 g ham and 50 g shredded cheese for later.";
const fillCrusts = "Fill the crusts. Spread 200 g roasted broccoli, 135 g ham, 75 g cheese, and 2 sliced green onions evenly in each crust.";
const fillCrustsWithWeighedGreenOnions = "Fill the crusts. Spread 200 g roasted broccoli, 135 g ham, 75 g cheese, and about 30 g sliced green onions evenly in each crust.";
const whiskCustard = "Gently whisk the eggs, about 484 g (2 US cups) half-and-half, about 8 g (2 tsp) chicken bouillon powder, and about 1.2 g (½ tsp) ground black pepper until smooth.";
const bakeAndTop = "Bake and top. Bake for 30 minutes at 350°F (175°C). Remove the quiches and scatter 45 g reserved ham and 25 g reserved cheese over each.";
const quicheBakeSteps = [
  bakeAndTop,
  "Finish baking. Return to the oven for about 20–25 minutes more. Check the center of each quiche with an instant-read thermometer. Take each out when the center reaches 165°F (74°C). A slight jiggle is fine at that temperature.",
  "Rest for 20–30 minutes before slicing so the custard can firm up.",
];

export const hamBroccoliQuiche: Entry = {
  title: "Ham, Broccoli & Cheese Quiche",
  category: "Breakfast",
  description: "Two oven-baked quiches with roasted broccoli, diced ham, and a half-and-half custard. One 200 g block of Gruyère covers both the filling and topping.",
  yield: "2 standard 9-inch quiches",
  cookingMethod: "Oven",
  program: "Bake",
  temperature: "350°F (175°C)",
  mode: "Custom",
  pressure: "Not applicable",
  minutes: 50,
  maxMinutes: 55,
  release: "Not applicable",
  keepWarm: "Not applicable",
  finish: "Add ham and cheese after 30 min. Rest 20–30 min before slicing.",
  equipment: "Rimmed baking sheet, mixing bowl, whisk, and instant-read thermometer",
  ingredients: [
    "About 600 g (12 large eggs, without shells)",
    "About 484 g (2 US cups) half-and-half",
    "200 g (one block) Gruyère, freshly shredded",
    hamIngredient,
    roastedBroccoliIngredient,
    "About 60 g (4 medium) green onions, trimmed and thinly sliced",
    "About 8 g (2 tsp) chicken bouillon powder",
    "About 1.2 g (½ tsp) ground black pepper",
    "About 285–455 g (2 frozen 9-inch pie crusts, depending on brand and depth)",
  ],
  steps: [
    "Roast the broccoli. Heat the oven to 400°F (205°C). Spread the broccoli in a single layer on a rimmed sheet pan and roast until tender, fairly dry, and browned at the edges. Weigh out 400 g after roasting, chop it small, and let it cool slightly. Lower the oven to 350°F (175°C).",
    "Reserve the topping. Set aside 90 g ham and 50 g shredded cheese for later. Put the two frozen crusts on a rimmed baking sheet.",
    fillCrusts,
    `Make the custard. ${whiskCustard} Pour slowly into the two crusts, dividing it evenly and letting it settle around the filling. Stop below the rims and leave any excess custard in the bowl.`,
    ...quicheBakeSteps,
  ],
  notes: [
    ...quicheVariations,
    "The ham, cheese, and bouillon supply the salt. The 50–55 minute bake starts once the filled crusts go into the oven. Allow extra time to roast the broccoli, assemble, and rest.",
  ].join("\n\n"),
  change: "Added the two-quiche oven recipe with half-and-half, a one-block Gruyère default, ranked single-cheese options, and the original blend as a variation.",
  source: "",
  draft: `Absolutely — for your ham, broccoli & cheese quiche, I’d make the ideal cheese blend Gruyère + sharp cheddar. Gruyère gives you that creamy, nutty classic-quiche flavor, while cheddar works especially well with ham and broccoli.

Ham, Broccoli & Gruyère-Cheddar Quiche

Makes 2 standard 9-inch quiches

Ingredients

* 12 large eggs
* 480 mL / 2 cups half-and-half
    * Since that’s what you currently have, use all half-and-half rather than diluting it with milk.
    * If making it again with ideal dairy: use 240 mL / 1 cup heavy cream + 240 mL / 1 cup whole milk.
* 100 g Gruyère, freshly shredded
* 100 g sharp cheddar, freshly shredded
* 360 g ham, diced
* 400 g roasted broccoli, chopped fairly small
* 4 green onions, thinly sliced
* 2 tsp chicken bouillon
* ½ tsp black pepper
* 2 frozen 9-inch pie crusts

You probably do not need additional salt because the ham, Gruyère, cheddar, and bouillon are already quite salty.

1. Roast the broccoli

Heat the oven to 400°F / 205°C.

Cut the broccoli into relatively small pieces and roast until tender with some browned edges. You want it fairly dry so it doesn’t release a lot of water into the custard.

Measure out 400 g after roasting.

Lower the oven to 350°F / 175°C.

2. Reserve your topping

Set aside:

* 90 g ham
* 50 g cheese — ideally about 25 g Gruyère + 25 g cheddar

You’ll add these near the end of baking.

That leaves for the inside of the quiches:

* 270 g ham
* 150 g cheese

3. Fill the crusts

Divide evenly between your two frozen crusts.

Into each crust:

* 200 g roasted broccoli
* 135 g ham
* 75 g Gruyère/cheddar mixture
* 2 green onions

Spread everything evenly instead of leaving large piles of broccoli or ham.

4. Make the custard

Whisk together:

* 12 eggs
* 480 mL / 2 cups half-and-half
* 2 tsp chicken bouillon
* ½ tsp black pepper

Whisk until completely homogeneous, but don’t aggressively whip air into it.

Divide evenly between the two quiches.

Pour slowly and give the filling a little time to settle around the broccoli and ham.

If your crusts are getting extremely full, don’t force every last drop of custard in.

5. First bake

Bake at 350°F for 30 minutes.

Then remove the quiches and top each one with:

* 45 g ham
* 25 g Gruyère/cheddar mixture

6. Finish baking

Return to the oven for approximately 20–25 more minutes.

Because these have a generous amount of broccoli and filling, don’t rely only on the clock.

Check the very center with an instant-read thermometer.

Pull them around 160–165°F.

They’ll continue cooking slightly while resting. I would avoid going much over 170°F, because the custard can become firmer and more rubbery.

The center should look set but can still have a small gentle jiggle.

7. Rest

Let them sit for 20–30 minutes before slicing.

This is important—the custard firms up substantially as it cools.

My ideal version next time

If you’re buying ingredients specifically for it, I’d use:

100 g Gruyère + 100 g sharp cheddar
1 cup heavy cream + 1 cup whole milk

That will give you a slightly richer, silkier, softer custard than the all-half-and-half version, while the Gruyère-cheddar combination gives you more flavor than using either cheese alone.

One-block cheese options from the photo

If you want one 200 g block only, I’d pick Gruyère. For ham + broccoli quiche, it gives the best overall balance: nutty, savory, creamy, melts smoothly, and tastes very “quiche-like” without overpowering the filling.

If Gruyère feels too expensive, my backup order would be:

* Swiss for the closest cheaper substitute
* Sharp cheddar if you want a stronger, more familiar cheesy flavor

For your recipe, just use the full 200 g Gruyère block, shredded. Reserve about 50 g for the topping and use 150 g inside.`,
};

export const hamBroccoliQuicheWithPrebakedCrust: Entry = {
  ...hamBroccoliQuiche,
  description: "Two oven-baked quiches with roasted broccoli, diced ham, and a half-and-half custard. Pre-bake the frozen crusts before filling. One 200 g block of Gruyère covers both the filling and topping.",
  temperature: "425°F crusts · 350°F quiches",
  equipment: "Rimmed baking sheet, parchment, pie weights or dried beans, mixing bowl, whisk, instant-read thermometer, and a ramekin if needed",
  steps: [
    "Roast the broccoli. Heat the oven to 400°F (205°C). Spread the broccoli in a single layer on a rimmed sheet pan and roast until tender, fairly dry, and browned at the edges. Weigh out 400 g after roasting, chop it small, and let it cool slightly.",
    "Pre-bake the crusts. Follow the package’s pre-baking directions if provided. Otherwise, heat the oven to 425°F (220°C). Set the two frozen shells on a rimmed baking sheet. Line each with oven-safe parchment, add pie weights or dried beans, and bake for 10–12 minutes.",
    "Finish pre-baking. If using the fallback method, carefully lift out the parchment and weights, prick each bottom 8–12 times with a fork, and bake for 6–8 more minutes at 425°F, until dry and lightly golden. Let the shells cool slightly and lower the oven to 350°F (175°C).",
    reserveHamTopping,
    fillCrusts,
    `Make the custard. ${whiskCustard} Pour slowly into the crusts and divide it evenly, leaving about ¼ inch below each rim. Bake any extra custard in a greased oven-safe ramekin at 350°F. Check it separately and take it out once its center reaches 165°F (74°C).`,
    ...quicheBakeSteps,
  ],
  notes: [
    ...quicheVariations,
    "The ham, cheese, and bouillon supply the salt. The 50–55 minute quiche bake starts when the filled crusts go in. The fallback crust pre-bake takes about 16–20 minutes of oven time. Allow extra time for roasting the broccoli, assembling, and resting.",
  ].join("\n\n"),
  change: "Added a pre-bake for the frozen pie crusts, a ¼-inch fill line, and a ramekin option for extra custard.",
  draft: `Ham, Roasted Broccoli & Cheese Quiche

Makes: 2 nine-inch quiches Eggs: 12 total Crust: Store-bought frozen, pre-baked Total baking temperature: 425°F for broccoli and crusts; 350°F for quiches

Ingredients

Ingredient checklist

0 of 12

Frozen 9-inch pie crusts

2

Large eggs

12

Heavy cream

240 mL (1 cup)

Whole milk

240 mL (1 cup)

Chicken bouillon / caldo de pollo

2 tsp

Ground black pepper

½ tsp

Diced ham

360 g

Swiss cheese

120 g

Sharp cheddar cheese

80 g

Green onions

4

Raw broccoli

550–650 g

Olive oil

1–2 tbsp

No additional salt: the chicken bouillon, ham and cheese provide the seasoning.

1. Roast the broccoli

* Preheat the oven to 425°F, conventional bake.
* Chop 550–650 g raw broccoli into small, approximately ½-inch pieces.
* Toss with 1–2 tablespoons of olive oil.
* Spread evenly across a baking sheet without overcrowding.
* Roast for 18–22 minutes, tossing halfway through.
* Allow to cool so excess moisture can evaporate.

Weigh out up to 400 g roasted broccoli (200 g per quiche). This is a generous amount; the actual quantity that fits depends on the depth of your crusts.

2. Pre-bake the frozen pie crusts

Follow the package’s pre-baking instructions if provided. Otherwise:

* Keep the pie crusts frozen until ready to prepare.
* Place both crusts on a rimmed baking sheet.
* Line each crust with parchment paper and fill with pie weights or dried beans.
* Bake at 425°F for 10–12 minutes.
* Carefully remove the parchment and weights.
* Prick the bottoms of the crusts 8–12 times with a fork.
* Bake for another 6–8 minutes, until dry and lightly golden.
* Remove and allow to cool slightly.

Reduce the oven temperature to 350°F.

3. Prepare the ham and cheese

Freshly shred the Swiss and sharp cheddar and mix them together.

Ingredient\tInside filling\tReserved topping\tTotal
Ham\t270 g\t90 g\t360 g
Cheese\t150 g\t50 g\t200 g
Roasted broccoli\t400 g\t—\t400 g
Green onions\t4\t—\t4

4. Make the egg custard

In a large mixing bowl, thoroughly whisk together:

* 12 large eggs
* 240 mL heavy cream
* 240 mL whole milk
* 2 tsp chicken bouillon powder
* ½ tsp black pepper

Once evenly combined, stir in the 270 g ham, 150 g shredded cheese, 400 g roasted broccoli and four thinly sliced green onions.

5. Fill the pre-baked crusts

Divide the filling evenly between the two crusts.

Each quiche should receive approximately:

Ingredient\tPer quiche
Eggs\t6
Heavy cream\t120 mL
Whole milk\t120 mL
Chicken bouillon\t1 tsp
Black pepper\t¼ tsp
Ham\t135 g
Cheese\t75 g
Roasted broccoli\t200 g
Green onions\t2

Leave approximately ¼ inch of space below the rim. Standard frozen pie crusts may not accommodate all the filling. Bake any excess separately in a greased ramekin.

6. Bake the quiches

Oven temperature

350°F

Initial bake

Bake without reserved toppings.

30 min

Add toppings to each quiche:

* 45 g diced ham
* 25 g shredded cheese
    Final bake
    Continue at 350°F.
    20–25 min
    Total baking time
    50–55 min

Check for doneness at 50 minutes. Add another 5 minutes if necessary. Cover the crust edges with foil if they’re browning excessively.

7. Check internal temperature

Recommended internal temperature at removal

165–170°F

Measure in the center of the custard.

The quiches should be slightly puffed, with firm edges and a gentle wobble in the center, but no liquid movement.

8. Rest before slicing

Allow the quiches to rest for 25–30 minutes before cutting. This allows the custard to finish setting and gives you cleaner slices.`,
};

export const hamBroccoliQuicheWithWeighedGreenOnions: Entry = {
  ...hamBroccoliQuicheWithPrebakedCrust,
  steps: hamBroccoliQuicheWithPrebakedCrust.steps.map((step) =>
    step === fillCrusts ? fillCrustsWithWeighedGreenOnions : step
  ),
  change: "Added the estimated trimmed weight for the green onions, about 60 g total and 30 g per quiche.",
};

const spamSteps = new Map([
  [reserveHamTopping, "Dice the full can of SPAM. Set aside 90 g diced SPAM and 50 g shredded cheese for the topping."],
  [fillCrustsWithWeighedGreenOnions, "Fill the crusts. Spread 200 g roasted broccoli, 125 g diced SPAM, 75 g cheese, and about 30 g sliced green onions evenly in each crust."],
  [bakeAndTop, "Bake and top. Bake for 30 minutes at 350°F (175°C). Remove the quiches and scatter 45 g reserved SPAM and 25 g reserved cheese over each."],
]);

export const hamBroccoliQuicheWithWholeSpamCan: Entry = {
  ...hamBroccoliQuicheWithWeighedGreenOnions,
  description: "Two oven-baked quiches with roasted broccoli, one 340 g can of SPAM, and a half-and-half custard. Pre-bake the frozen crusts before filling. One 200 g block of Gruyère covers both the filling and topping.",
  finish: "Add SPAM and cheese after 30 min. Rest 20–30 min before slicing.",
  ingredients: hamBroccoliQuicheWithWeighedGreenOnions.ingredients.map((ingredient) =>
    ingredient === hamIngredient ? "340 g (one 12 oz can) SPAM 25% Less Sodium, diced" : ingredient
  ),
  steps: hamBroccoliQuicheWithWeighedGreenOnions.steps.map((step) => spamSteps.get(step) ?? step),
  notes: hamBroccoliQuicheWithWeighedGreenOnions.notes.replace("The ham, cheese, and bouillon supply the salt.", "The SPAM, cheese, and bouillon supply the salt."),
  change: "Used the full 340 g can of SPAM 25% Less Sodium. Each quiche gets 125 g in the filling and 45 g on top.",
  draft: `${hamBroccoliQuicheWithWeighedGreenOnions.draft}\n\nAlso I'm going to use entire tin of ham\n\nLabel in the photo: SPAM 25% Less Sodium, net wt 12 oz (340 g).`,
};

export const hamBroccoliQuicheWithThreeBroccoliCrowns: Entry = {
  ...hamBroccoliQuicheWithWholeSpamCan,
  ingredients: hamBroccoliQuicheWithWholeSpamCan.ingredients.map((ingredient) =>
    ingredient === roastedBroccoliIngredient
      ? "About 750 g (3 medium-large ALDI crowns, 1½ two-packs) raw broccoli, for 400 g weighed after roasting and chopped small"
      : ingredient
  ),
  change: "Listed the broccoli as bought last time: 3 medium-large ALDI broccoli crowns (1½ two-packs), about 750 g raw. The weight is an estimate from ALDI's listing of about 1.1 lb per pack. The 400 g roasted amount and the rest of the recipe are unchanged.",
  draft: `${hamBroccoliQuicheWithWholeSpamCan.draft}\n\nI used 3 medium large heads of broccoli last time. It was 3 from ALDI: 3 heads of a 2 pack, so 1.5 two-packs.\n\nALDI listing: Broccoli Crowns, per lb. About 1.1 lb each.`,
};

export const hamBroccoliQuicheId = "ham-broccoli-quiche";
export type QuicheCount = 1 | 2;
/** The card version with the 1 or 2 quiche choice. It opens on 2. */
export const quicheChoiceVersion = 6;
/** Version 7 keeps the same choice, groups the list by stage, and points to the amounts from the directions. */
export const stagedQuicheVersion = 7;
export const isQuicheChoiceVersion = (version: number) => version === quicheChoiceVersion || version === stagedQuicheVersion;

const countNote = "Choose 1 or 2 quiches at the top of the card. One quiche takes half of every ingredient and bakes for the same time at the same temperatures.";

const oneQuiche = {
  description: "One oven-baked quiche with roasted broccoli, half of a 340 g can of SPAM, and a half-and-half custard. Pre-bake the frozen crust before filling. Half of a 200 g block of Gruyère covers both the filling and topping.",
  yield: "1 standard 9-inch quiche",
  temperature: "425°F crust · 350°F quiche",
  ingredients: [
    "About 300 g (6 large eggs, without shells)",
    "About 242 g (1 US cup) half-and-half",
    "100 g (half a block) Gruyère, freshly shredded",
    "170 g (half of a 12 oz can) SPAM 25% Less Sodium, diced",
    "About 375 g (about 1½ medium-large ALDI crowns) raw broccoli, for 200 g weighed after roasting and chopped small",
    "About 30 g (2 medium) green onions, trimmed and thinly sliced",
    "About 4 g (1 tsp) chicken bouillon powder",
    "About 0.6 g (¼ tsp) ground black pepper",
    "About 143–228 g (1 frozen 9-inch pie crust, depending on brand and depth)",
  ],
  steps: [
    "Roast the broccoli. Heat the oven to 400°F (205°C). Spread the broccoli in a single layer on a rimmed sheet pan and roast until tender, fairly dry, and browned at the edges. Weigh out 200 g after roasting, chop it small, and let it cool slightly.",
    "Pre-bake the crust. Follow the package’s pre-baking directions if provided. Otherwise, heat the oven to 425°F (220°C). Set the frozen shell on a rimmed baking sheet. Line it with oven-safe parchment, add pie weights or dried beans, and bake for 10–12 minutes.",
    "Finish pre-baking. If using the fallback method, carefully lift out the parchment and weights, prick the bottom 8–12 times with a fork, and bake for 6–8 more minutes at 425°F, until dry and lightly golden. Let the shell cool slightly and lower the oven to 350°F (175°C).",
    "Dice half the can of SPAM, about 170 g. Set aside 45 g diced SPAM and 25 g shredded cheese for the topping.",
    "Fill the crust. Spread 200 g roasted broccoli, 125 g diced SPAM, 75 g cheese, and about 30 g sliced green onions evenly in the crust.",
    "Make the custard. Gently whisk the eggs, about 242 g (1 US cup) half-and-half, about 4 g (1 tsp) chicken bouillon powder, and about 0.6 g (¼ tsp) ground black pepper until smooth. Pour slowly into the crust, leaving about ¼ inch below the rim. Bake any extra custard in a greased oven-safe ramekin at 350°F. Check it separately and take it out once its center reaches 165°F (74°C).",
    "Bake and top. Bake for 30 minutes at 350°F (175°C). Remove the quiche and scatter 45 g reserved SPAM and 25 g reserved cheese over it.",
    "Finish baking. Return to the oven for about 20–25 minutes more. Check the center of the quiche with an instant-read thermometer. Take it out when the center reaches 165°F (74°C). A slight jiggle is fine at that temperature.",
    "Rest for 20–30 minutes before slicing so the custard can firm up.",
  ],
  notes: [
    countNote,
    "Cover and refrigerate the other half of the SPAM.",
    "Cheese options, ranked for half of a 200 g block\n1. Gruyère — nutty, savory, and smooth-melting.\n2. Swiss — the closest budget substitute, with a milder flavor.\n3. Sharp cheddar — bolder and tangier.",
    "Two-cheese variation. Use 50 g Gruyère and 50 g sharp cheddar. From each cheese, use 37.5 g in the filling and 12.5 g for the topping.",
    "Richer custard variation. Replace the half-and-half with about 119 g (½ US cup) heavy cream plus about 122 g (½ US cup) whole milk.",
    "The SPAM, cheese, and bouillon supply the salt. The 50–55 minute quiche bake starts when the filled crust goes in. The fallback crust pre-bake takes about 16–20 minutes of oven time. Allow extra time for roasting the broccoli, assembling, and resting.",
  ].join("\n\n"),
};

/** Version 6's card for one or two quiches. Two is Version 5 with a note about the choice. From Version 7 the list is grouped by stage. */
export function scaleQuiche(count: QuicheCount, version = quicheChoiceVersion) {
  if (version >= stagedQuicheVersion) return scaleQuicheByStage(count);
  const two = hamBroccoliQuicheWithThreeBroccoliCrowns;
  if (count === 1) return oneQuiche;
  return {
    description: two.description,
    yield: two.yield,
    temperature: two.temperature,
    ingredients: two.ingredients,
    steps: two.steps,
    notes: `${countNote}\n\n${two.notes}`,
  };
}

export const hamBroccoliQuicheOneOrTwo: Entry = {
  ...hamBroccoliQuicheWithThreeBroccoliCrowns,
  ...scaleQuiche(2),
  change: "Added a 1 or 2 quiche choice that starts on 2. One quiche uses half of every ingredient, including half the can of SPAM.",
};

// Version 7 (December 20, 2026) groups the list by stage and moves the amounts out of the
// directions into tappable mentions. The anchor is whole crusts, and everything else is per crust:
// the list shows the batch, and each filling and topping line also gives its per-crust share. The
// SPAM and Gruyère are split into one line for the filling and one for the topping, as the directions
// always did. The food, the bake, and the 1 or 2 choice are Version 6's.

/** One rimmed baking sheet holds two 9-inch crusts, so the card stops at two quiches. */
export const quichesPerSheet = 2;

const sheetNote = "A rimmed baking sheet holds two 9-inch crusts, so the card stops at two. For more, make the recipe again for each pair and bake the pairs one after the other.";

export const quicheChoiceHelp = (version = quicheChoiceVersion) => version >= stagedQuicheVersion
  ? "Ingredients and directions update. The bake time stays the same. One rimmed baking sheet holds two crusts, so for more quiches make the recipe again for each pair and bake the pairs one after the other. Tap a highlighted ingredient in the directions to see its amounts."
  : "Ingredients and directions update. The bake time stays the same.";

/** Version 7's card for one or two quiches: grouped by stage, with the amounts one tap from the directions. */
export function scaleQuicheByStage(count: QuicheCount) {
  const one = count === 1;
  const base = one ? oneQuiche : hamBroccoliQuicheWithThreeBroccoliCrowns;
  // The eggs, half-and-half, green onions, bouillon, pepper, and crusts are Version 6's lines.
  const [eggs, halfAndHalf, , , , greenOnions, bouillon, pepper, crusts] = base.ingredients;
  const share = (grams: number, unit: "crust" | "quiche") => one ? "" : ` (${gramText(grams)} per ${unit})`;
  const spamShare = (grams: number) => `about ${kitchenNumber(grams / 340, 8)} of a 12 oz can`;
  const blockShare = (grams: number) => `${kitchenNumber(grams / 200, 8)} of a 200 g block`;

  const rawBroccoli = one
    ? "About 375 g (about 1½ medium-large ALDI crowns) raw broccoli"
    : "About 750 g (3 medium-large ALDI crowns, 1½ two-packs) raw broccoli";
  const roastedBroccoli = `${gramText(200 * count)} roasted broccoli, weighed after roasting and chopped small${share(200, "crust")}`;
  const fillingSpam = `${gramText(125 * count)} (${spamShare(125 * count)}) SPAM 25% Less Sodium, diced${share(125, "crust")}`;
  const fillingCheese = `${gramText(75 * count)} (${blockShare(75 * count)}) Gruyère, freshly shredded${share(75, "crust")}`;
  const fillingOnions = `${greenOnions}${share(30, "crust")}`;
  const filling = [roastedBroccoli, fillingSpam, fillingCheese, fillingOnions];
  const custard = [eggs, halfAndHalf, bouillon, pepper];
  const toppingSpam = `${gramText(45 * count)} (${spamShare(45 * count)}) SPAM 25% Less Sodium, diced${share(45, "quiche")}`;
  const toppingCheese = `${gramText(25 * count)} (${blockShare(25 * count)}) Gruyère, freshly shredded${share(25, "quiche")}`;
  const topping = [toppingSpam, toppingCheese];

  const steps = [
    `Roast the broccoli. Heat the oven to 400°F (205°C). Spread ${mention("the broccoli", [rawBroccoli])} in a single layer on a rimmed sheet pan and roast until tender, fairly dry, and browned at the edges. After roasting, weigh out ${mention("the roasted broccoli", [roastedBroccoli])}, chop it small, and let it cool slightly.`,
    one
      ? `Pre-bake the crust. Follow the package’s pre-baking directions if provided. Otherwise, heat the oven to 425°F (220°C). Set ${mention("the frozen shell", [crusts])} on a rimmed baking sheet. Line it with oven-safe parchment, add pie weights or dried beans, and bake for 10–12 minutes.`
      : `Pre-bake the crusts. Follow the package’s pre-baking directions if provided. Otherwise, heat the oven to 425°F (220°C). Set ${mention("the frozen shells", [crusts])} on a rimmed baking sheet. Line each with oven-safe parchment, add pie weights or dried beans, and bake for 10–12 minutes.`,
    base.steps[2],
    `Dice ${mention(one ? "half the can of SPAM" : "the full can of SPAM", [fillingSpam, toppingSpam])}. Set aside ${mention("the diced SPAM and shredded cheese", topping)} for the topping.`,
    `Fill the ${one ? "crust" : "crusts"}. Spread ${mention("the roasted broccoli, SPAM, cheese, and green onions", filling)} evenly in ${one ? "the crust" : "each crust"}.`,
    `Make the custard. Gently whisk ${mention("the eggs, half-and-half, chicken bouillon powder, and ground black pepper", custard)} until smooth. ${one
      ? "Pour slowly into the crust, leaving about ¼ inch below the rim."
      : "Pour slowly into the crusts and divide it evenly, leaving about ¼ inch below each rim."} Bake any extra custard in a greased oven-safe ramekin at 350°F. Check it separately and take it out once its center reaches 165°F (74°C).`,
    `Bake and top. Bake for 30 minutes at 350°F (175°C). Remove the ${one ? "quiche" : "quiches"} and scatter ${mention("the reserved SPAM and cheese", topping)} over ${one ? "it" : "each"}.`,
    base.steps[7],
    base.steps[8],
  ];

  // Version 6's notes, with the choice note extended and the SPAM and cheese split spelled out. One
  // quiche's notes start with the choice note and the reminder to refrigerate the other half of the SPAM.
  const paragraphs = base.notes.split("\n\n");
  const cover = one ? paragraphs[1] : undefined;
  const others = paragraphs.slice(one ? 2 : 0);
  const split = one
    ? "Half of a 340 g can of SPAM (170 g) is 125 g in the filling and 45 g on top, and half of a 200 g block of Gruyère (100 g) is 75 g in the filling and 25 g on top."
    : "One 340 g (12 oz) can of SPAM is 250 g in the filling and 90 g on top, and one 200 g block of Gruyère is 150 g in the filling and 50 g on top.";

  return {
    description: base.description,
    yield: base.yield,
    temperature: base.temperature,
    ingredients: [
      ingredientHeading("Crusts"), crusts,
      ingredientHeading("Broccoli"), rawBroccoli,
      ingredientHeading("Filling"), ...filling,
      ingredientHeading("Custard"), ...custard,
      ingredientHeading("Topping"), ...topping,
    ],
    steps,
    notes: [
      `${countNote} ${sheetNote}`,
      ...cover ? [cover] : [],
      split,
      ...others,
    ].join("\n\n"),
  };
}

export const stagedHamBroccoliQuiche: Entry = {
  ...hamBroccoliQuicheOneOrTwo,
  ...scaleQuiche(2, stagedQuicheVersion),
  change: "December 20, 2026: Grouped the ingredients by stage (Crusts, Broccoli, Filling, Custard, Topping), split the SPAM and Gruyère between the filling and the topping, and moved the amounts out of the directions: tap a highlighted ingredient to see that stage’s amounts. The food, the bake, and the 1 or 2 quiche choice are unchanged. The notes now say a sheet holds two crusts.",
};
