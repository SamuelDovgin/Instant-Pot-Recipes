import { aboutGrams, cloveCount, cupMeasure, fineSpoonMeasure, gramText, kitchenNumber, poundNumber, spoonMeasure } from "./kitchen-measures";
import type { Entry } from "./recipes";
import { thaiRedCurryBologneseDraft } from "./thai-red-curry-bolognese-draft";
import { gramsPerPound } from "./weight";

export const thaiRedCurryBologneseId = "thai-red-curry-bolognese";
/** The November 3, 2026 batch: 2.35 lb of raw 85/15 ground beef. */
export const bologneseReferenceGrams = 1066;

// The reference batch. Where the pasted recipe gave a count or a spoon, the weight is an estimate.
const macaroniGrams = 680;
const largeOnionGrams = 250; // As on the diary's other cards, so 2 large onions are about 500 g.
const onionGrams = 2 * largeOnionGrams;
const carrotGrams = 170;
const mediumCarrotGrams = 61; // USDA, raw
const garlicCloves = 5; // The saved recipe had no garlic amount, so this is the retrieval's estimate.
const garlicGrams = 3 * garlicCloves;
const curryPasteGrams = 30; // 2 tbsp at about 15 g, from Thai Kitchen's label
const pepperFlakeGrams = 1.5; // ¾ tsp at about 0.5 g per ¼ tsp
const tomatoPasteGrams = 170;
const crushedTomatoGrams = 794;
const tomatoSauceGrams = 454;
const waterGrams = 237; // 1 US cup
const milkGrams = 183; // ¾ US cup of 2% milk at 244 g per cup (USDA)
const butterGrams = 28; // 2 tbsp
const saltGrams = 12; // 2 tsp of iodized table salt at 6 g per tsp
const saltTeaspoons = 2;
const pepperGrams = 3.45; // 1½ tsp of ground black pepper at 2.3 g per tsp (USDA)
const pepperTeaspoons = 1.5;
/** 1½ of the 2 tsp salt and 1⅛ of the 1½ tsp pepper go in with the tomatoes. The rest is for tasting at the end. */
const sauceShare = 0.75;

type Can = { grams: number; size: string; article: "a" | "an" };
const tomatoPasteCan: Can = { grams: 170, size: "6 oz", article: "a" };
const crushedTomatoCan: Can = { grams: 794, size: "28 oz", article: "a" };
const tomatoSauceCan: Can = { grams: 226.8, size: "8 oz", article: "an" };
const countWords = ["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/** Whole cans when the scaled amount is within about 10% of them. Otherwise the weight and the share of a can. */
function canned(grams: number, can: Can, name: string) {
  const cans = grams / can.grams;
  const whole = Math.round(cans);
  if (whole >= 1 && Math.abs(cans - whole) <= 0.1 * whole) {
    return { whole: true, line: `${gramText(can.grams * whole)} (${countWords[whole - 1] ?? whole} ${can.size} can${whole > 1 ? "s" : ""}) ${name}` };
  }
  const eighths = kitchenNumber(cans, 8);
  const share = cans < 1
    ? `${eighths ? `about ${eighths}` : "less than ⅛"} of ${can.article} ${can.size} can`
    : `about ${eighths} cans, ${can.size} each`;
  return { whole: false, line: `${aboutGrams(grams)} (${share}) ${name}` };
}

export type BologneseBatch = "small" | "standard" | "large";

/** Past these, the browning and the simmer run noticeably shorter or longer than the card's times. */
export function bologneseBatch(beefGrams: number): BologneseBatch {
  const factor = beefGrams / bologneseReferenceGrams;
  return factor < 0.7 ? "small" : factor > 1.15 ? "large" : "standard";
}

// Everything follows the raw ground beef. At 1,066 g it reproduces the November 3, 2026 recipe.
export function scaleThaiRedCurryBolognese(beefGrams: number) {
  const factor = beefGrams / bologneseReferenceGrams;
  const batch = bologneseBatch(beefGrams);
  const pounds = (grams: number) => `${gramText(grams)} (${poundNumber(grams / gramsPerPound)} lb)`;
  const count = (amount: number) => kitchenNumber(Math.max(0.5, amount), 2);
  const plural = (amount: number) => Math.round(Math.max(0.5, amount) * 2) > 2 ? "s" : "";
  const inStep = (grams: number) => grams < 0.1 ? "under 0.1 g" : gramText(grams);
  const aboutInStep = (grams: number) => grams < 0.1 ? "under 0.1 g" : `about ${gramText(grams)}`;
  const salt = (share: number) => `${inStep(saltGrams * factor * share)} (${fineSpoonMeasure(saltTeaspoons * factor * share)})`;
  const pepper = (share: number) => `${aboutInStep(pepperGrams * factor * share)} (${fineSpoonMeasure(pepperTeaspoons * factor * share)})`;
  const water = `${gramText(waterGrams * factor)} (${cupMeasure(factor)})`;
  const milk = `${gramText(milkGrams * factor)} (${cupMeasure(0.75 * factor)})`;
  const butter = `${gramText(butterGrams * factor)} (${spoonMeasure(6 * factor)})`;
  const onions = (onionGrams * factor) / largeOnionGrams;
  const carrots = (carrotGrams * factor) / mediumCarrotGrams;
  const cans = [
    canned(tomatoPasteGrams * factor, tomatoPasteCan, "tomato paste"),
    canned(crushedTomatoGrams * factor, crushedTomatoCan, "crushed tomatoes"),
    canned(tomatoSauceGrams * factor, tomatoSauceCan, "tomato sauce"),
  ];
  const fewest = Math.max(1, Math.round(8 * factor));
  const most = Math.max(fewest, Math.round(10 * factor));
  const browning = { small: ", or less for a batch this size", standard: "", large: ", or longer for a batch this size" }[batch];
  const simmering = {
    small: " A batch this size can thicken sooner, so start checking early.",
    standard: "",
    large: " A batch this size can take longer, so go by the thickness.",
  }[batch];

  return {
    yield: `${fewest === most ? most : `${fewest}–${most}`} serving${most > 1 ? "s" : ""}`,
    ingredients: [
      `${pounds(beefGrams)} ground beef, 85/15`,
      `${pounds(macaroniGrams * factor)} dry elbow macaroni`,
      `${aboutGrams(onionGrams * factor)} (${count(onions)} large) onion${plural(onions)}, diced`,
      `${gramText(carrotGrams * factor)} (about ${count(carrots)} medium) carrot${plural(carrots)}, finely diced`,
      `${aboutGrams(garlicGrams * factor)} (${cloveCount(garlicCloves * factor)}) garlic, minced`,
      `${aboutGrams(curryPasteGrams * factor)} (${spoonMeasure(6 * factor)}) Thai red curry paste`,
      `${aboutGrams(pepperFlakeGrams * factor)} (${spoonMeasure(0.75 * factor)}) crushed red pepper flakes`,
      ...cans.map(({ line }) => line),
      `${water} water`,
      `${milk} 2% milk`,
      `${butter} butter`,
      `${gramText(saltGrams * factor)} (${fineSpoonMeasure(saltTeaspoons * factor)}) iodized table salt, divided`,
      `${aboutGrams(pepperGrams * factor)} (${fineSpoonMeasure(pepperTeaspoons * factor)}) ground black pepper, divided`,
    ],
    steps: [
      `Brown the beef. Heat a large heavy pot over medium-high heat. Add all ${pounds(beefGrams)} of ground beef without any oil and break it into small pieces as it cooks. Let the moisture cook off until the beef browns in places, about 10–15 minutes${browning}. Keep all the rendered fat in the pot.`,
      "Cook the vegetables. Add the onions and carrots and cook them in the beef fat for 8–10 minutes, until the onions turn translucent and the carrots soften. Stir in the garlic for the last minute.",
      "Bloom the curry and tomato paste. Turn the heat to medium. Add the curry paste, red pepper flakes, and all of the tomato paste directly to the beef and vegetables. Stir constantly for 2–3 minutes, until fragrant and the tomato paste darkens slightly. This step builds the sauce’s signature flavor.",
      `Build and simmer the sauce. Add the crushed tomatoes, tomato sauce, ${water} water, ${salt(sauceShare)} of the salt, and ${pepper(sauceShare)} of the pepper. Stir well and bring to a gentle simmer. Turn the heat to medium-low and simmer uncovered for 35–50 minutes, stirring now and then, until the sauce is thick and rich.${simmering} Keep the rest of the salt and pepper for the end.`,
      `Cook the macaroni. While the sauce simmers, cook the ${pounds(macaroniGrams * factor)} of elbow macaroni in salted boiling water until al dente. Reserve about ${water} of the pasta water, then drain. Don’t rinse the pasta.`,
      `Finish with milk and butter. Turn the sauce to low and stir in the ${milk} 2% milk and ${butter} butter. Simmer gently for about 5 minutes, and don’t let it boil hard once the milk is in.`,
      `Combine and adjust. Add the drained macaroni to the sauce and mix well. Add the reserved pasta water a little at a time until the sauce is as loose as you like. Taste, then add as much of the remaining ${salt(1 - sauceShare)} salt and ${pepper(1 - sauceShare)} pepper as it needs.`,
    ],
    notes: [
      "Timing: about 15 min of prep and 60–80 min of cooking. Allow 10–15 min to brown the beef, 8–10 min for the vegetables, 2–3 min to bloom the pastes, 35–50 min to simmer, and about 5 min to finish. Boil the pasta while the sauce simmers.",
      "Keep all the beef fat. The recipe uses no oil and no heavy cream, and the beef isn’t drained.",
      `Scaling: enter the raw 85/15 ground beef as bought. Everything follows the 2.35 lb (1,066 g) batch, including the pasta, and the canned tomatoes and paste round to whole cans when the scaled amount is within about 10%. A bigger batch takes longer to brown and thicken, so go by the cues. If it won’t fit in your pot with room to stir, simmer the sauce in two pots and toss each with half the pasta.${cans.every(({ whole }) => whole) ? "" : " Refrigerate or freeze what’s left of an opened can."}`,
      "Estimates: the garlic amount wasn’t in your saved recipe, so 5 cloves is an estimate. The onion weight assumes about 250 g per large onion.",
      "This card follows your November 3, 2026 revision. The August 20, 2026 version had no butter, ¾ cup whole milk, 1 tsp salt, 1 tsp pepper, and a 20–30 minute simmer.",
    ].join("\n\n"),
  };
}

export const thaiRedCurryBolognese: Entry = {
  title: "Thai Red Curry Bolognese",
  category: "Main dish",
  description: "Ground beef (85/15) browned in its own fat, Thai red curry paste and red pepper flakes bloomed with tomato paste, and a long uncovered simmer finished with 2% milk and butter, all tossed with elbow macaroni. Allow about 15 minutes to prep and 60–80 minutes to cook.",
  cookingMethod: "Stovetop",
  program: "Brown, then simmer uncovered",
  temperature: "Medium-high, then medium-low",
  mode: "Custom",
  pressure: "Not applicable",
  minutes: 60,
  maxMinutes: 80,
  release: "Not applicable",
  keepWarm: "Not applicable",
  finish: "Stir in the milk and butter on low for 5 min, then toss with the pasta.",
  equipment: "Large heavy pot for the sauce and pasta, a second large pot for boiling the pasta, and a colander",
  ...scaleThaiRedCurryBolognese(bologneseReferenceGrams),
  change: "Added your November 3, 2026 revision with butter and 2% milk from the pasted recipe. Amounts are grams first, and a raw ground beef weight input in grams or pounds starts at 1,066 g (2.35 lb) and scales every line.",
  source: "",
  draft: thaiRedCurryBologneseDraft,
};
