import { batchPlanLabel, planBatches, type BatchLimit, type BatchPlanId } from "./batch-plan";
import { aboutGrams, butterMeasure, cloveCount, cupMeasure, fineSpoonMeasure, gramText, kitchenNumber, poundNumber, spoonMeasure } from "./kitchen-measures";
import { ingredientHeading, mention } from "./recipe-text";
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

/**
 * Whole cans when the scaled amount is within about 10% of them. Otherwise the weight and the share
 * of a can. Version 2 passes a spoon measure for the paste, which adds "or about 10¾ tbsp".
 */
function canned(grams: number, can: Can, name: string, spoons?: (grams: number) => string) {
  const cans = grams / can.grams;
  const whole = Math.round(cans);
  if (whole >= 1 && Math.abs(cans - whole) <= 0.1 * whole) {
    const total = can.grams * whole;
    return { whole: true, line: `${gramText(total)} (${countWords[whole - 1] ?? whole} ${can.size} can${whole > 1 ? "s" : ""}${spoons ? ` or about ${spoons(total)}` : ""}) ${name}` };
  }
  const eighths = kitchenNumber(cans, 8);
  const share = cans < 1
    ? `${eighths ? `about ${eighths}` : "less than ⅛"} of ${can.article} ${can.size} can`
    : `about ${eighths} cans, ${can.size} each`;
  return { whole: false, line: `${aboutGrams(grams)} (${share}${spoons ? `${cans < 1 ? "" : ","} or about ${spoons(grams)}` : ""}) ${name}` };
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

const dish = "Ground beef (85/15) browned in its own fat, Thai red curry paste and red pepper flakes bloomed with tomato paste, and a long uncovered simmer finished with 2% milk and butter, all tossed with elbow macaroni.";

export const thaiRedCurryBolognese: Entry = {
  title: "Thai Red Curry Bolognese",
  category: "Main dish",
  description: `${dish} Allow about 15 minutes to prep and 60–80 minutes to cook.`,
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

// Version 2 (December 20, 2026) groups the ingredients by stage, splits the divided salt and pepper
// into one line per stage, lists the reserved pasta water as its own line, and moves every amount
// out of the directions into tappable mentions. It also states how much one pot holds. Past that,
// each equal batch is made in its own pot with its own amounts, as the notes already said to do.
// The recipe, its times, and its amounts at 1,066 g are unchanged.

// One pot is an 8-quart pot, the size the oxtail card asks for, filled to about three-quarters so the
// sauce can be stirred. The load is the tested batch's whole list at about 1 mL per gram, as the
// scaling skill estimates it, with the macaroni counted by its dry weight. The pasta swells when it
// cooks and the sauce loses about a fifth to the uncovered simmer, so the two roughly offset. It is an
// estimate, so the directions keep a check of the loaded pot.
const potMl = 8 * 946.353;
const workingFill = 0.75;
const referenceLoadMl = bologneseReferenceGrams + macaroniGrams + onionGrams + carrotGrams + garlicGrams +
  curryPasteGrams + pepperFlakeGrams + tomatoPasteGrams + crushedTomatoGrams + tomatoSauceGrams +
  waterGrams + milkGrams + butterGrams;

/** About 3 lb (1.4 kg) of beef, with the pasta stirred in, fills an 8-quart pot to three-quarters. */
export const bologneseBatchLimit: BatchLimit = {
  maxGrams: Math.floor(bologneseReferenceGrams * potMl * workingFill / referenceLoadMl),
  reason: "Past about 3 lb (1.4 kg) of beef, the sauce with the pasta stirred in fills an 8-quart pot past three-quarters, too full to stir. This is an estimate, so go by your own pot.",
};

// Version 3 (December 23, 2026) adds one fuller pot past 3 lb. Version 2 only split, but its limit
// counts two things that don't have to be in the sauce pot: the pasta, which already boils in a pot of
// its own, and a cup of plain water that simmers off. An 8-quart pot is three-quarters full at 5,678 mL.
//   As written:            4,328 mL per 1,066 g of beef, so 1,398 g of beef.
//   One pot of sauce:      3,200 mL per 1,066 g of beef, so 1,891 g of beef.
// The pot is fullest when the simmer starts. The milk and butter go in after the sauce has cooked down.
const onePotLoadMl = referenceLoadMl - macaroniGrams - waterGrams - milkGrams - butterGrams;

/** Version 2's limit as written, and one fuller pot of sauce for up to about 4.1 lb (1.9 kg) of beef. */
export const bologneseBatchChoice: BatchLimit = {
  ...bologneseBatchLimit,
  adjusted: {
    maxGrams: Math.floor(bologneseReferenceGrams * potMl * workingFill / onePotLoadMl),
    summary: "One 8-quart pot holds the sauce for up to about 4.1 lb (1.9 kg) of beef when you leave out the water, which would only simmer off, and toss the macaroni in two pots at the end. Keep the pot no more than three-quarters full. The beef and the macaroni each cook in two rounds. This is an estimate until it has been cooked.",
  },
};

// One fuller pot, estimated from the tested batch. A pot loses water at about the same rate however
// full it is, so the tested batch's cup of water would stretch a 4 lb simmer to about 60–85 minutes.
// Without it, 3–4.1 lb thickens in about 30–60. Each round of beef is smaller than the tested 1,066 g,
// so it keeps the tested 10–15 minutes. An 8-quart pot boils about 2 lb of pasta at most.
const onePotTimes = { prep: 20, minutes: 75, maxMinutes: 115, vegetables: "10–15", simmer: "35–60" };

/** What one round of beef and of macaroni weighs in a fuller pot, for the help, since the steps carry no amounts. */
export function bologneseRounds(totalGrams: number, plan?: BatchPlanId) {
  const batch = planBatches(totalGrams, bologneseBatchChoice, plan);
  if (batch.plan !== "adjusted") return undefined;
  const half = (grams: number) => `${gramText(grams / 2)} (${poundNumber(grams / 2 / gramsPerPound)} lb)`;
  return { beef: half(batch.grams), macaroni: half(macaroniGrams * batch.grams / bologneseReferenceGrams) };
}

/** The size class of one batch when the total beef is split as written. */
export const bologneseBatchSize = (totalGrams: number) => bologneseBatch(planBatches(totalGrams, bologneseBatchLimit).grams);

const batchWords = ["", "one", "two", "three", "four", "five", "six"];
const lowerFirst = (text: string) => text.replace(/^[AU]/, (letter) => letter.toLowerCase());

/** Version 2, or Version 3 when `limit` is its batch choice. Only that limit offers one fuller pot. */
export function scaleThaiRedCurryBologneseByStage(beefGrams: number, plan: BatchPlanId = "tested", limit: BatchLimit = bologneseBatchLimit) {
  const batches = planBatches(beefGrams, limit, plan);
  const { count, grams } = batches;
  const fuller = batches.plan === "adjusted";
  const several = count > 1;
  const factor = grams / bologneseReferenceGrams;
  const size = bologneseBatch(grams);
  const word = batchWords[count] ?? String(count);
  const countOrHalf = (amount: number) => kitchenNumber(Math.max(0.5, amount), 2);
  const plural = (amount: number) => Math.round(Math.max(0.5, amount) * 2) > 2 ? "s" : "";
  // The paste is 16 g per tablespoon.
  const pasteSpoons = (pasteGrams: number) => spoonMeasure(pasteGrams / (16 / 3));
  const upTo = (amount: number) => amount < 0.1 ? gramText(amount) : `Up to about ${gramText(amount)}`;
  const saltLine = (share: number, limit = false) => {
    const amount = saltGrams * factor * share;
    return `${limit ? upTo(amount) : gramText(amount)} (${fineSpoonMeasure(saltTeaspoons * factor * share)}) iodized table salt`;
  };
  const pepperLine = (share: number, limit = false) => {
    const amount = pepperGrams * factor * share;
    return `${limit ? upTo(amount) : aboutGrams(amount)} (${fineSpoonMeasure(pepperTeaspoons * factor * share)}) ground black pepper`;
  };

  const onions = (onionGrams * factor) / largeOnionGrams;
  const carrots = (carrotGrams * factor) / mediumCarrotGrams;
  const beef = `${gramText(grams)} (${poundNumber(grams / gramsPerPound)} lb) ground beef, 85/15`;
  const onion = `${aboutGrams(onionGrams * factor)} (${countOrHalf(onions)} large) onion${plural(onions)}, diced`;
  const carrot = `${gramText(carrotGrams * factor)} (about ${countOrHalf(carrots)} medium) carrot${plural(carrots)}, finely diced`;
  const garlic = `${aboutGrams(garlicGrams * factor)} (${cloveCount(garlicCloves * factor)}) garlic, minced`;
  const curry = `${aboutGrams(curryPasteGrams * factor)} (${spoonMeasure(6 * factor)}) Thai red curry paste`;
  const flakes = `${aboutGrams(pepperFlakeGrams * factor)} (${spoonMeasure(0.75 * factor)}) crushed red pepper flakes`;
  const cans = [
    canned(tomatoPasteGrams * factor, tomatoPasteCan, "tomato paste", pasteSpoons),
    canned(crushedTomatoGrams * factor, crushedTomatoCan, "crushed tomatoes"),
    canned(tomatoSauceGrams * factor, tomatoSauceCan, "tomato sauce"),
  ];
  const [paste, crushed, tomatoSauce] = cans.map(({ line }) => line);
  const water = `${gramText(waterGrams * factor)} (${cupMeasure(factor)}) water`;
  const sauceSalt = saltLine(sauceShare);
  const sauceBlackPepper = pepperLine(sauceShare);
  const sauce = [beef, onion, carrot, garlic, curry, flakes, paste, crushed, tomatoSauce, ...fuller ? [] : [water], sauceSalt, sauceBlackPepper];

  const macaroni = `${gramText(macaroniGrams * factor)} (${poundNumber(macaroniGrams * factor / gramsPerPound)} lb) dry elbow macaroni`;
  const pastaWater = `${aboutGrams(waterGrams * factor)} (${cupMeasure(factor)}) pasta cooking water, reserved before draining`;

  const milk = `${gramText(milkGrams * factor)} (${cupMeasure(0.75 * factor)}) 2% milk`;
  const butter = `${gramText(butterGrams * factor)} (${butterMeasure(butterGrams * factor)}) butter`;
  const finishSalt = saltLine(1 - sauceShare, true);
  const finishPepper = pepperLine(1 - sauceShare, true);

  const fewest = Math.max(1, Math.round(8 * factor));
  const most = Math.max(fewest, Math.round(10 * factor));
  const servings = `${fewest === most ? most : `${fewest}–${most}`} serving${most > 1 ? "s" : ""}`;
  const browning = { small: ", or less for a batch this size", standard: "", large: ", or longer for a batch this size" }[size];
  const simmering = {
    small: " A batch this size can thicken sooner, so start checking early.",
    standard: "",
    large: " A batch this size can take longer, so go by the thickness.",
  }[size];
  const otherPlan = batches.adjusted && !fuller
    ? ` To cook ${batchWords[batches.adjusted.count] ?? batches.adjusted.count} fuller ${batches.adjusted.count === 1 ? "pot" : "pots"} instead, choose “${batchPlanLabel("adjusted", batches.adjusted)}” under Batch plan.`
    : "";
  const everyPot = limit.adjusted && several
    ? " That’s for each pot. Side by side they finish together, and one after another each extra pot adds another 60–80 min."
    : "";
  const onePotNote = limit.adjusted
    ? " The batch plan also offers one fuller pot of up to about 4.1 lb (1.9 kg), which leaves out the water and tosses the macaroni in two pots."
    : "";

  return {
    ...fuller ? {
      description: `${dish} Allow about ${onePotTimes.prep} minutes to prep and ${onePotTimes.minutes}–${onePotTimes.maxMinutes} minutes to cook.`,
      minutes: onePotTimes.minutes,
      maxMinutes: onePotTimes.maxMinutes,
      finish: "Stir in the milk and butter on low for 5 min, then toss with the pasta in two pots.",
    } : {},
    yield: several ? `${servings} per batch · ${count} batches` : servings,
    ingredients: [
      ingredientHeading("Sauce"), ...sauce,
      ingredientHeading("Pasta"), macaroni, pastaWater,
      ingredientHeading("Finish"), milk, butter, finishSalt, finishPepper,
    ],
    steps: [
      ...several ? [`Plan ${word} batches. Every amount on this card is for ${mention("one batch of ground beef", [beef])}, so brown, simmer, and finish the sauce in ${word} pots, each with its own amounts. Cook the pots side by side, or one after another with the waiting beef refrigerated and covered, and toss each pot with its own macaroni.${otherPlan}`] : [],
      fuller
        ? `Brown the beef. Heat a heavy pot of about 8 quarts over medium-high heat. Brown ${mention("all the ground beef", [beef])} in two rounds, half at a time, so it browns instead of steaming. Don’t add any oil, and break the meat into small pieces as it cooks. Let the moisture cook off until the beef browns in places, about 10–15 minutes a round. Lift the first half into a bowl with a slotted spoon, leave its fat in the pot for the second half, then return it to the pot. Keep all the rendered fat.`
        : `Brown the beef. Heat a large heavy pot over medium-high heat. Add ${mention("all the ground beef", [beef])} without any oil and break it into small pieces as it cooks. Let the moisture cook off until the beef browns in places, about 10–15 minutes${browning}. Keep all the rendered fat in the pot.`,
      `Cook the vegetables. Add ${mention("the onions and carrots", [onion, carrot])} and cook them in the beef fat for ${fuller ? onePotTimes.vegetables : "8–10"} minutes, until the onions turn translucent and the carrots soften. Stir in ${mention("the garlic", [garlic])} for the last minute.`,
      `Bloom the curry and tomato paste. Turn the heat to medium. Add ${mention("the curry paste, red pepper flakes, and all of the tomato paste", [curry, flakes, paste])} directly to the beef and vegetables. Stir constantly for 2–3 minutes, until fragrant and the tomato paste darkens slightly. This step builds the sauce’s signature flavor.`,
      fuller
        ? `Build and simmer the sauce. Add ${mention("the crushed tomatoes, tomato sauce, and three-quarters of the salt and pepper", [crushed, tomatoSauce, sauceSalt, sauceBlackPepper])}. Don’t add the water a smaller batch gets, since it would only simmer off. Stir well and bring to a gentle simmer. Keep the pot no more than three-quarters full: if the sauce comes higher, move some of it to a second pot. Turn the heat to medium-low and simmer uncovered for ${onePotTimes.simmer} minutes, stirring often and down to the bottom, until the sauce is thick and rich. If it starts to stick early, lower the heat and stir in a splash of water. Keep the rest of the salt and pepper for the end.`
        : `Build and simmer the sauce. Add ${mention("the crushed tomatoes, tomato sauce, water, and three-quarters of the salt and pepper", [crushed, tomatoSauce, water, sauceSalt, sauceBlackPepper])}. Stir well and bring to a gentle simmer. If the pot is more than three-quarters full, divide the sauce between two pots and toss each with half the pasta at the end. Turn the heat to medium-low and simmer uncovered for 35–50 minutes, stirring now and then, until the sauce is thick and rich.${simmering} Keep the rest of the salt and pepper for the end.`,
      fuller
        ? `Cook the macaroni. While the sauce simmers, cook ${mention("the elbow macaroni", [macaroni])} in salted boiling water until al dente. Do this in two rounds, half at a time, unless your pot is bigger than 8 quarts. Lift the first half into the colander with a strainer so the second half can use the same water. Reserve ${mention("some of the pasta water", [pastaWater])}, then drain. Don’t rinse the pasta, and keep the empty pot for the last step.`
        : `Cook the macaroni. While the sauce simmers, cook ${mention("the elbow macaroni", [macaroni])} in salted boiling water until al dente. Reserve ${mention("some of the pasta water", [pastaWater])}, then drain. Don’t rinse the pasta.`,
      `Finish with milk and butter. Turn the sauce to low and stir in ${mention("the 2% milk and butter", [milk, butter])}. Simmer gently for about 5 minutes, and don’t let it boil hard once the milk is in.`,
      `Combine and adjust. ${fuller
        ? "Ladle half the sauce into the empty pasta pot, then stir half the drained macaroni into each pot."
        : "Add the drained macaroni to the sauce and mix well."} Add ${mention("the reserved pasta water", [pastaWater])} a little at a time until the sauce is as loose as you like. Taste, then add as much of ${mention("the remaining salt and pepper", [finishSalt, finishPepper])} as it needs.`,
    ],
    notes: [
      fuller
        ? `Timing: about ${onePotTimes.prep} min of prep and ${onePotTimes.minutes}–${onePotTimes.maxMinutes} min of cooking${several ? " for each pot" : ""}, an estimate for this much sauce. Allow 20–30 min to brown the beef in two rounds, ${onePotTimes.vegetables} min for the vegetables, 2–3 min to bloom the pastes, ${onePotTimes.simmer} min to simmer, and about 5 min to finish. Boil the pasta while the sauce simmers.`
        : `Timing: about 15 min of prep and 60–80 min of cooking. Allow 10–15 min to brown the beef, 8–10 min for the vegetables, 2–3 min to bloom the pastes, 35–50 min to simmer, and about 5 min to finish. Boil the pasta while the sauce simmers.${everyPot}`,
      "Keep all the beef fat. The recipe uses no oil and no heavy cream, and the beef isn’t drained.",
      `Scaling: enter the raw 85/15 ground beef as bought. ${fuller ? "Everything but the sauce’s water" : "Everything"} follows the 2.35 lb (1,066 g) batch, including the pasta, and the canned tomatoes and paste round to whole cans when the scaled amount is within about 10%. ${fuller
        ? "As written, an 8-quart pot filled to three-quarters holds about 3 lb (1.4 kg) of beef with the pasta stirred in. Without the water and the pasta, it holds the sauce for about 4.1 lb (1.9 kg). The sauce still cooks down to the same thickness. This plan is an estimate that hasn’t been cooked yet."
        : `A bigger batch takes longer to brown and thicken, so go by the cues. One pot holds about 3 lb (1.4 kg) of beef with the pasta stirred in, an estimate for an 8-quart pot filled to three-quarters. Past that, the card splits the beef into equal batches as written, each with its own amounts.${onePotNote}`}${several ? ` Every amount on this card is for one batch, so shop for ${count} batches.` : ""}${cans.every(({ whole }) => whole) ? "" : " Refrigerate or freeze what’s left of an opened can."}`,
      `Salt and pepper in all${several ? ", per batch" : ""}: ${saltLine(1)} and ${lowerFirst(pepperLine(1))}, split between the sauce and the end.`,
      "Estimates: the garlic amount wasn’t in your saved recipe, so 5 cloves is an estimate. The onion weight assumes about 250 g per large onion.",
      "This card follows your November 3, 2026 revision. The August 20, 2026 version had no butter, ¾ cup whole milk, 1 tsp salt, 1 tsp pepper, and a 20–30 minute simmer.",
    ].join("\n\n"),
  };
}

export const stagedThaiRedCurryBolognese: Entry = {
  ...thaiRedCurryBolognese,
  ...scaleThaiRedCurryBologneseByStage(bologneseReferenceGrams),
  change: "December 20, 2026: Grouped the ingredients by stage (Sauce, Pasta, Finish) and moved the amounts out of the directions: tap a highlighted ingredient to see that stage’s amounts. The divided salt and pepper are one line per stage, the tomato paste has a spoon measure, and the reserved pasta water is its own line. Past about 3 lb (1.4 kg) of beef the card splits into equal batches. The recipe and its amounts are unchanged.",
};

export const thaiRedCurryBologneseWithBatchChoice: Entry = {
  ...stagedThaiRedCurryBolognese,
  ...scaleThaiRedCurryBologneseByStage(bologneseReferenceGrams, "tested", bologneseBatchChoice),
  change: "December 23, 2026: Added a one-pot option past about 3 lb (1.4 kg) of beef. One 8-quart pot holds the sauce for up to about 4.1 lb (1.9 kg) when the water stays out and the macaroni is tossed in two pots at the end. Two batches are still the default, and the card opens on them. At 4 lb, one pot takes about 75–115 minutes to cook, against 60–80 for each of two pots. Up to 3 lb, the food, amounts, and times are unchanged.",
};
