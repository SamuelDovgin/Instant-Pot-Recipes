import { gramText, gramsWithSpoons, kitchenNumber, poundNumber, spoonMeasure } from "./kitchen-measures";
import { ingredientHeading, mention } from "./recipe-text";
import type { Entry } from "./recipes";
import { gramsPerPound } from "./weight";

export const airFryerBurgers: Entry = {
  title: "Crispy & Juicy Air Fryer Burgers",
  category: "Main dish",
  description: "Thin beef patties with crisp edges and a juicy center. Allow about 6 minutes per batch on MAX, flipping halfway through.",
  yield: "12 burgers (about 89 g each)",
  cookingMethod: "Other",
  program: "Air fry",
  temperature: "MAX",
  mode: "Custom",
  pressure: "Not applicable",
  minutes: 6,
  release: "Not applicable",
  keepWarm: "Not applicable",
  finish: "Cook to 160°F, then rest for 2 min.",
  equipment: "Air fryer, kitchen scale, small bowl, spatula, and instant-read thermometer",
  ingredients: [
    "1,066 g (2.35 lb) ground beef, 85/15 or 80/20",
    "10.5 g (1¾ tsp) iodized table salt",
    "2.3 g (1 tsp) ground black pepper",
    "2 g (½ tsp) MSG",
  ],
  steps: [
    "Mix the salt, pepper, and MSG in a small bowl.",
    "Divide the beef into 12 portions of about 89 g each. Gently flatten them into thin patties of even thickness without packing the meat tightly.",
    "Preheat the air fryer on MAX for 3–5 minutes.",
    "Just before cooking each batch, season both sides of the patties. Divide the seasoning evenly across all 12 burgers. Arrange the patties in a single layer without overlapping.",
    "Air fry on MAX for 3 minutes. Flip the patties and cook for 3 minutes more.",
    "Insert an instant-read thermometer from the side into the center of each patty. If any are below 160°F (71°C), cook those patties for another 30 seconds at a time, checking after each interval until they reach 160°F.",
    "Rest the burgers for 2 minutes before serving.",
  ],
  notes: "For the juiciest burgers, choose 80/20 ground beef. If you already have 85/15, try the shorter cooking time with it first.",
  change: "Shortened the cook from 4 to 3 minutes per side (8 to 6 minutes per batch). Kept the seasoning the same.",
  source: "",
  draft: `Crispy & Juicy Air Fryer Burgers

Yield: 12 burgers Patty weight: 89 g Temperature: Air fryer MAX Cooking time: Approximately 6 minutes

Ingredients

Ingredient	Weight	Volume
Ground beef (85/15 or 80/20)	1,066 g	2.35 lb
Iodized table salt	10.5 g	1¾ tsp
Ground black pepper	2.3 g	1 tsp
MSG	2 g	½ tsp

Instructions

* Combine the salt, pepper and MSG in a small bowl.
* Divide the ground beef into 12 equal portions of approximately 89 g.
* Gently flatten into thin, uniform patties without excessively compressing the meat.
* Preheat the air fryer on MAX for 3–5 minutes.
* Season both sides of each patty immediately before cooking.
* Arrange patties in a single layer without overlapping.
* Cook for 3 minutes on the first side.
* Flip and cook for 3 minutes on the second side.
* Check that the internal temperature reaches 160°F. Add 30-second increments if necessary.
* Rest for 2 minutes before serving.

Changes from your previous recipe

	Previous	Revised
First side	4 min	3 min
Second side	4 min	3 min
Total cooking time	8 min	6 min
Seasoning	Same	Same

For maximum juiciness: Use 80/20 ground beef. However, if you already have 85/15, try the shorter cooking time first. That alone should make a noticeable difference.`,
};

export const airFryerBurgersWithCheese: Entry = {
  ...airFryerBurgers,
  description: "Thin, crisp-edged beef patties topped with melted American cheese. Allow about 6 minutes per batch on MAX, flipping halfway through.",
  yield: "12 burgers (about 89 g beef each)",
  finish: "At 160°F, top each patty with ⅔ slice of cheese and rest for 2 min.",
  ingredients: [
    ...airFryerBurgers.ingredients,
    "About 168 g (8 slices at 21 g each) American cheese, ⅔ slice per burger",
  ],
  steps: [
    ...airFryerBurgers.steps.slice(0, -1),
    "Transfer the cooked patties to a plate. Top each with ⅔ slice of American cheese and let it melt during the 2-minute rest.",
  ],
  notes: "Cut each of the 8 cheese slices into 3 equal strips. Use 2 strips per burger. Slice weights vary by brand.\n\n" + airFryerBurgers.notes,
  change: "Added ⅔ slice of American cheese per burger (8 slices for 12 burgers). The cheese melts during the rest, so the cooking time stays the same.",
  draft: `${airFryerBurgers.draft}\n\n2/3 slice of American cheese on each too`,
};

export const airFryerBurgersWithMeasuredSeasoning: Entry = {
  ...airFryerBurgersWithCheese,
  steps: [
    "Mix the salt, pepper, and MSG in a small bowl. This makes about 3¼ tsp of seasoning for 12 patties.",
    ...airFryerBurgersWithCheese.steps.slice(1, 3),
    "Use a little over ¼ tsp of the seasoning mix per patty (about 0.27 tsp total). Just before cooking each batch, sprinkle half on each side. Arrange the patties in a single layer without overlapping.",
    ...airFryerBurgersWithCheese.steps.slice(4),
  ],
  change: "Added the total seasoning yield and the amount per patty, split evenly between both sides.",
};

export const burgerReferenceGrams = 1066;
/** The tested patty. The count moves in whole patties of about this weight. */
export const burgerPattyGrams = 89;
const referencePatties = 12;
const cheeseGramsPerPatty = 14;

export const burgerPatties = (beefGrams: number) => Math.max(1, Math.round(beefGrams / burgerPattyGrams));

// Two thirds of a slice per patty, written in thirds: 5 patties take 3⅓ slices.
function cheeseSlices(patties: number) {
  const thirds = patties * 2;
  return `${Math.floor(thirds / 3) || ""}${["", "⅓", "⅔"][thirds % 3]}`;
}

// Version 4 scales by the raw ground beef. At 1,066 g it reproduces Version 3's 12 patties.
export function scaleAirFryerBurgers(beefGrams: number) {
  const patties = burgerPatties(beefGrams);
  const each = beefGrams / patties;
  const portion = Math.round(each);
  const share = patties / referencePatties;
  const wholeSlices = Math.ceil((patties * 2) / 3);
  const slices = `${cheeseSlices(patties)} slice${patties > 1 ? "s" : ""}`;
  const offSize = Math.abs(each - burgerPattyGrams) > 0.1 * burgerPattyGrams;
  const salt = 10.5 * share;
  const pepper = 2.3 * share;
  const msg = 2 * share;

  return {
    yield: `${patties} burger${patties > 1 ? "s" : ""} (about ${portion} g beef each)`,
    ingredients: [
      `${gramText(beefGrams)} (${poundNumber(beefGrams / gramsPerPound)} lb) ground beef, 85/15 or 80/20`,
      `${gramText(salt)} (${spoonMeasure(1.75 * share)}) iodized table salt`,
      `${gramText(pepper)} (${spoonMeasure(share)}) ground black pepper`,
      `${gramText(msg)} (${spoonMeasure(share / 2)}) MSG`,
      `About ${gramText(cheeseGramsPerPatty * patties)} (${slices} at 21 g each) American cheese, ⅔ slice per burger`,
    ],
    steps: [
      `Mix the salt, pepper, and MSG in a small bowl. This makes about ${kitchenNumber(3.25 * share, 4)} tsp of seasoning for ${patties} ${patties > 1 ? "patties" : "patty"}.`,
      patties > 1
        ? `Divide the beef into ${patties} portions of about ${portion} g each. Gently flatten them into thin patties of even thickness without packing the meat tightly.`
        : `Gently flatten the ${portion} g of beef into one thin patty of even thickness without packing the meat tightly.`,
      ...airFryerBurgersWithMeasuredSeasoning.steps.slice(2),
    ],
    notes: [
      "Scaling: enter your raw ground beef. It makes whole patties of about 89 g, and each gets the same seasoning, ⅔ slice of cheese, and 3 minutes per side. A bigger pack just means more basket loads.",
      ...(offSize ? [`At this weight each patty is about ${portion} g instead of 89 g, so check the center of the thickest one.`] : []),
      `Cut ${wholeSlices > 1 ? `each of the ${wholeSlices} cheese slices` : "the cheese slice"} into 3 equal strips. Use 2 strips per burger. Slice weights vary by brand.`,
      airFryerBurgers.notes,
    ].join("\n\n"),
  };
}

export const airFryerBurgersByWeight: Entry = {
  ...airFryerBurgersWithMeasuredSeasoning,
  ...scaleAirFryerBurgers(burgerReferenceGrams),
  change: "Added a raw ground beef weight input in grams or pounds, starting at 1,066 g. It sets the patty count at about 89 g each and scales the seasoning and cheese.",
};

// Version 5 (December 20, 2026) groups the list by stage and moves the amounts out of the
// directions into tappable mentions. At 1,066 g it cooks the same 12 patties as Version 4. The card
// doesn't record a basket size, so a bigger batch cooks in as many single-layer loads as it takes,
// all from one prep, and the scaler has no batch limit.

export function scaleAirFryerBurgersByStage(beefGrams: number) {
  const patties = burgerPatties(beefGrams);
  const each = beefGrams / patties;
  const portion = Math.round(each);
  const share = patties / referencePatties;
  const wholeSlices = Math.ceil((patties * 2) / 3);
  const slices = `${cheeseSlices(patties)} slice${patties > 1 ? "s" : ""}`;
  const offSize = Math.abs(each - burgerPattyGrams) > 0.1 * burgerPattyGrams;

  const beef = `${gramText(beefGrams)} (${poundNumber(beefGrams / gramsPerPound)} lb) ground beef, 85/15 or 80/20, ${patties > 1
    ? `divided into ${patties} patties of about ${portion} g each`
    : "for one patty"}`;
  const seasoning = [
    `${gramsWithSpoons(10.5 * share, 1.75 * share, true)} iodized table salt`,
    `${gramsWithSpoons(2.3 * share, share, true)} ground black pepper`,
    `${gramsWithSpoons(2 * share, share / 2, true)} MSG`,
  ];
  const cheese = `About ${gramText(cheeseGramsPerPatty * patties)} (${slices} at 21 g each) American cheese, ⅔ slice per burger`;

  // The directions that don't name an amount are Version 3's, word for word.
  const [, , preheat, , airFry, checkTemperature] = airFryerBurgersWithMeasuredSeasoning.steps;
  const loadPlan = patties === 1
    ? ""
    : "Cook in loads that fit your basket, and keep the patties that are waiting covered in the refrigerator. ";

  return {
    description: airFryerBurgersWithCheese.description.replace("per batch", "per load"),
    yield: `${patties} burger${patties > 1 ? "s" : ""} (about ${portion} g beef each)`,
    ingredients: [
      ingredientHeading("Patties"), beef,
      ingredientHeading("Seasoning"), ...seasoning,
      ingredientHeading("Topping"), cheese,
    ],
    steps: [
      `Mix ${mention("the salt, pepper, and MSG", seasoning)} in a small bowl. This makes about ${kitchenNumber(3.25 * share, 4)} tsp of seasoning for ${patties} ${patties > 1 ? "patties" : "patty"}.`,
      patties > 1
        ? `Divide ${mention("the beef", [beef])} into ${patties} equal portions. Gently flatten them into thin patties of even thickness without packing the meat tightly.`
        : `Gently flatten ${mention("the beef", [beef])} into one thin patty of even thickness without packing the meat tightly.`,
      preheat,
      `${loadPlan}Use a little over ¼ tsp of the seasoning mix per patty (about 0.27 tsp total). Just before cooking each load, sprinkle half on each side. Arrange the patties in a single layer without overlapping.`,
      patties > 1 ? `${airFry} Cook any remaining loads the same way, ${airFryerBurgers.minutes} minutes each.` : airFry,
      checkTemperature,
      `Transfer the cooked patties to a plate. Top each with ${mention("its share of the American cheese", [cheese])} and let it melt during the 2-minute rest.`,
    ],
    notes: [
      `Scaling: enter your raw ground beef. It makes whole patties of about 89 g, and each gets the same seasoning, ⅔ slice of cheese, and 3 minutes per side. A bigger pack just means more single-layer loads of the same ${airFryerBurgers.minutes} minutes.`,
      ...(offSize ? [`At this weight each patty is about ${portion} g instead of 89 g, so check the center of the thickest one.`] : []),
      `Cut ${wholeSlices > 1 ? `each of the ${wholeSlices} cheese slices` : "the cheese slice"} into 3 equal strips. Use 2 strips per burger. Slice weights vary by brand.`,
      `Timing: preheat for 3–5 minutes, then ${airFryerBurgers.minutes} minutes per load, and a 2-minute rest.`,
      airFryerBurgers.notes,
    ].join("\n\n"),
  };
}

export const stagedAirFryerBurgers: Entry = {
  ...airFryerBurgersByWeight,
  ...scaleAirFryerBurgersByStage(burgerReferenceGrams),
  change: "December 20, 2026: Grouped the ingredients by stage (patties, seasoning, topping), moved the amounts out of the directions (tap a highlighted ingredient to see them), and said how to cook a bigger batch in single-layer loads of 6 minutes each. The beef, seasoning, cheese, and 3 minutes per side are unchanged.",
};
