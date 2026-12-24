import { aboutGrams, cloveCount, cupMeasure, gramNumber, gramText, gramsWithSpoons, kitchenNumber, poundNumber, spoonMeasure } from "./kitchen-measures";
import { ingredientHeading, mention } from "./recipe-text";
import type { Entry } from "./recipes";
import { defaultVesselId, minuteRange, potEquipment, potMinutes, scaleFill, vessels, type MinuteRange, type VesselId } from "./vessels";
import { gramsPerPound } from "./weight";
import { wholeChickenStockDraft } from "./whole-chicken-stock-draft";

export const wholeChickenStock: Entry = {
  title: "Garlic-herb whole chicken & homemade stock",
  category: "Main dish",
  description: "Cook a seasoned whole chicken first, then use the carcass and drippings for a second pressure cycle. Budget about 4 hours on cooking day, plus the optional overnight dry brine.",
  yield: "About 1,130–1,590 g meat and 8–10 cups stock",
  program: "Pressure Cook",
  mode: "Custom",
  pressure: "High",
  minutes: 33,
  release: "Chicken: 15 min natural, then vent if suitable",
  keepWarm: "On",
  finish: "Stock: High for 90 min, full natural release, Keep Warm Off",
  equipment: "6-quart Instant Pot Pro, stainless-steel trivet, thermometer, and fine-mesh strainer",
  ingredients: [
    "2,495–2,722 g (5½–6 lb) whole chicken, fully thawed",
    "28 g (2 tbsp) avocado oil, divided",
    "15 g (about 2½ tsp) iodized granulated salt, less if the chicken is already brined",
    "6 g (2 tsp) garlic powder",
    "5 g (2 tsp) onion powder",
    "5 g (2 tsp) sweet paprika",
    "About 2.3 g (1 tsp) ground black pepper",
    "About 1 g (1 tsp) dried thyme",
    "About 0.5 g (½ tsp) dried rosemary",
    "About 2 g (½ tsp) MSG (optional)",
    "150 g (about 1 medium) yellow onion for the chicken",
    "About 18 g (6 cloves) garlic for the chicken",
    "475 g (about 2 US cups) water for the chicken",
    "All bones, cartilage, skin, and trimmings from 1 cooked chicken (weight varies)",
    "About 475–710 g (2–3 US cups) cooking liquid from the chicken, use all remaining liquid",
    "200 g (about 1 large) yellow onion for the stock",
    "200 g (about 2–3 medium) carrots for the stock",
    "160 g (about 4 stalks) celery for the stock",
    "About 12 g (4 cloves) garlic for the stock",
    "About 0.3 g (2) dried bay leaves",
    "About 2 g (1 tsp) whole black peppercorns",
    "15 g (about ½ small bunch) fresh parsley (optional)",
    "Up to about 1,420–1,890 g (6–8 US cups) additional water for stock, as space allows",
  ],
  steps: [
    "Chicken · Dry-brine. Remove the giblets and neck. Reserve the neck, heart, and gizzard for the stock and leave out the liver. Pat the bird dry without rinsing. Spread the salt across the skin, beneath accessible breast skin, and lightly inside the cavity. Refrigerate the chicken uncovered on a wire rack over a rimmed tray on the bottom shelf for 12–24 hours at 40°F (4°C) or below. For same-day cooking, add the salt with the seasonings.",
    "Chicken · Season and sear. Mix the garlic powder, onion powder, paprika, black pepper, thyme, rosemary, and optional MSG. Rub 14 g (1 tbsp) oil and the seasoning over the bird and beneath accessible breast skin. Preheat Sauté on High, add the other 14 g (1 tbsp) oil, and sear breast-side down for 4–5 minutes. Flip carefully and sear the back for 3–4 minutes. Lower the heat if the spices begin to burn. Lift the chicken onto a tray.",
    "Chicken · Deglaze and set the trivet. Roughly chop the first onion and crush the 6 cloves of garlic. Sauté the onion for 2–3 minutes, then the garlic for 30 seconds. Add 475 g of water and scrape up the browned bits. Cancel Sauté, insert the trivet, and set the bird breast-side up. Check that the chicken, trivet, aromatics, and water fit below PC MAX.",
    "Chicken · Cook. Set the switch to Seal and choose Pressure Cook · Custom · High. Set 33 minutes for 5½ lb or 36 minutes for 6 lb. Set Keep Warm On for the elapsed timer and Reminder Off. Press Start and set a 70-minute phone check-in.",
    "Chicken · Release and check. After pressure cooking ends, allow 15 minutes of natural release. Vent any remaining pressure if the broth is thin, the batch is suitable, and your cooker allows it. Switch back to Seal if liquid sputters and let the rest release naturally. Open after the float valve drops. Check for 165°F (74°C) in the thickest breast and innermost thigh and wing without touching bone. If needed, cook a few minutes longer and recheck.",
    "Chicken · Optional crisping. Lift the chicken onto a rimmed, oven-safe tray, brush lightly with oil or melted butter, and broil on High for about 4–8 minutes. Watch it continuously. Rest 5–10 minutes before carving. Skip broiling for shredded meal prep. Keep all the liquid in the pot.",
    "Stock · Strip the chicken. Remove the breast, leg, wing, and back meat you want to eat and refrigerate it promptly. Break the carcass at the joints and return the bones, cartilage, neck, reserved heart and gizzard, and unwanted skin to the cooking liquid. The original aromatics can stay.",
    "Stock · Add fresh aromatics and water. Roughly chop the second onion, carrots, and celery. Add them with the 4 garlic cloves, bay leaves, peppercorns, and optional parsley. Pour in enough water to just cover the compacted bones while staying below PC MAX. Leave the extra salt for when you use the stock.",
    "Stock · Cook and release. With the switch on Seal, choose Pressure Cook · Custom · High for 90 minutes. Set Keep Warm and Reminder Off. Press Start and set a 2-hour-20-minute phone check-in. Leave the cooker sealed for a full natural release and open when the float valve drops.",
    "Stock · Strain and chill. Remove the large solids with tongs and strain through fine mesh. If the stock tastes weak, simmer the strained liquid uncovered on Sauté. Cool promptly in an ice-water bath or shallow containers and refrigerate or freeze within 2 hours. Keep refrigerated at 40°F (4°C) or below for 3–4 days or freeze for 3–4 months for best quality.",
  ],
  notes: "Timing from Start (estimates)\nChicken: 10–20 minutes to pressurize, 33–36 minutes on High for a 5½–6 lb bird, then 15 minutes for the timed natural release. Check in at 70 minutes. Allow roughly 20–35 minutes after cooking for full natural release, potentially longer with Keep Warm on.\nStock: about 15–30 minutes to pressurize, 90 minutes on High, then about 30–60 minutes for full natural release. Check in at 2 hours 20 minutes and wait for the float valve.\n\nChicken sizing: 4 lb (1,814 g) → 24 min, 4½ lb (2,041 g) → 27 min, 5 lb (2,268 g) → 30 min, 5½ lb (2,495 g) → 33 min, 6 lb (2,722 g) → 36 min. These are starting times. Judge doneness with the thermometer.\n\nStock yield is about 1.9–2.4 L (8–10 US cups). Freeze in roughly 240 g and 475 g (1- and 2-cup) portions. You can skim the hardened fat after chilling. For a future batch with more body, try about 450 g (1 lb) of wings, backs, or feet if they fit below PC MAX.",
  change: "",
  source: "",
  draft: wholeChickenStockDraft,
};

/** 5¾ lb, the middle of the 5½–6 lb bird Version 1 was written for. */
export const wholeChickenReferencePounds = 5.75;
export const wholeChickenReferenceGrams = wholeChickenReferencePounds * gramsPerPound;
const minutesPerPound = 6;
/** Above this weight a bird may not fit below PC MAX in the 6-quart pot. */
export const wholeChickenLargePounds = 6;

const poundsOfBird = (grams: number) => Math.round((grams / gramsPerPound) * 100) / 100;

/** About 6 minutes a pound on High: 24 minutes at 4 lb up to 36 at 6 lb. */
export const wholeChickenMinutes = (birdGrams: number) => Math.max(1, Math.round((Math.round(poundsOfBird(birdGrams) * 100) * minutesPerPound) / 100));

const wholeNumber = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

// Version 2 scales by the whole bird. The searing oil, the water under the trivet and the
// stock ingredients are sized to the pot, so Version 1's lines for them carry over unchanged.
export function scaleWholeChicken(birdGrams: number) {
  const factor = birdGrams / wholeChickenReferenceGrams;
  const pounds = poundNumber(birdGrams / gramsPerPound);
  const minutes = wholeChickenMinutes(birdGrams);
  const checkIn = Math.round((minutes + 35) / 5) * 5;
  const rubOil = 14 * factor;
  const oil = 14 + rubOil;
  const tablespoons = (amount: number) => spoonMeasure(amount / (14 / 3));
  const cloves = cloveCount(6 * factor);
  const meat = (amount: number) => wholeNumber.format(Math.max(10, Math.round((amount * factor) / 10) * 10));
  const [seasonSear, deglaze, cook] = [1, 2, 3];
  const steps: Record<number, string> = {
    [seasonSear]: `Chicken · Season and sear. Mix the garlic powder, onion powder, paprika, black pepper, thyme, rosemary, and optional MSG. Rub ${gramText(rubOil)} (${tablespoons(rubOil)}) oil and the seasoning over the bird and beneath accessible breast skin. Preheat Sauté on High, add the other 14 g (1 tbsp) oil, and sear breast-side down for 4–5 minutes. Flip carefully and sear the back for 3–4 minutes. Lower the heat if the spices begin to burn. Lift the chicken onto a tray.`,
    [deglaze]: `Chicken · Deglaze and set the trivet. Roughly chop the first onion and crush the ${cloves} of garlic. Sauté the onion for 2–3 minutes, then the garlic for 30 seconds. Add 475 g of water and scrape up the browned bits. Cancel Sauté, insert the trivet, and set the bird breast-side up. Check that the chicken, trivet, aromatics, and water fit below PC MAX.`,
    [cook]: `Chicken · Cook. Set the switch to Seal and choose Pressure Cook · Custom · High. Set ${minutes} minutes for this ${pounds} lb bird, about 6 minutes per pound. Set Keep Warm On for the elapsed timer and Reminder Off. Press Start and set a ${checkIn}-minute phone check-in.`,
  };

  return {
    yield: `About ${meat(1130)}–${meat(1590)} g meat and 8–10 cups stock`,
    minutes,
    ingredients: [
      `${gramText(birdGrams)} (${pounds} lb) whole chicken, fully thawed`,
      `${gramText(oil)} (${tablespoons(oil)}) avocado oil, divided`,
      `${gramText(15 * factor)} (about ${spoonMeasure(2.5 * factor)}) iodized granulated salt, less if the chicken is already brined`,
      `${gramText(6 * factor)} (${spoonMeasure(2 * factor)}) garlic powder`,
      `${gramText(5 * factor)} (${spoonMeasure(2 * factor)}) onion powder`,
      `${gramText(5 * factor)} (${spoonMeasure(2 * factor)}) sweet paprika`,
      `${aboutGrams(2.3 * factor)} (${spoonMeasure(factor)}) ground black pepper`,
      `${aboutGrams(factor)} (${spoonMeasure(factor)}) dried thyme`,
      `${aboutGrams(0.5 * factor)} (${spoonMeasure(factor / 2)}) dried rosemary`,
      `${aboutGrams(2 * factor)} (${spoonMeasure(factor / 2)}) MSG (optional)`,
      `${gramText(150 * factor)} (about ${kitchenNumber(Math.max(0.25, factor), 4)} medium) yellow onion for the chicken`,
      `${aboutGrams(18 * factor)} (${cloves}) garlic for the chicken`,
      ...wholeChickenStock.ingredients.slice(12),
    ],
    steps: wholeChickenStock.steps.map((step, index) => steps[index] ?? step),
    notes: [
      `Timing from Start (estimates)\nChicken: 10–20 minutes to pressurize, ${minutes} minutes on High for a ${pounds} lb bird, then 15 minutes for the timed natural release. Check in at ${checkIn} minutes. Allow roughly 20–35 minutes after cooking for full natural release, potentially longer with Keep Warm on.\nStock: about 15–30 minutes to pressurize, 90 minutes on High, then about 30–60 minutes for full natural release. Check in at 2 hours 20 minutes and wait for the float valve.`,
      "Scaling: enter the whole bird’s weight. The salt, spices, rubbing oil, and chicken aromatics follow it, and the High time is about 6 minutes per pound. That is a starting time, so judge doneness with the thermometer. The searing oil, the 475 g of water, and the stock ingredients stay the same for any bird. A bird over 6 lb may not fit below PC MAX.",
      "Stock yield is about 1.9–2.4 L (8–10 US cups). Freeze in roughly 240 g and 475 g (1- and 2-cup) portions. You can skim the hardened fat after chilling. For a future batch with more body, try about 450 g (1 lb) of wings, backs, or feet if they fit below PC MAX.",
    ].join("\n\n"),
  };
}

export const wholeChickenStockByWeight: Entry = {
  ...wholeChickenStock,
  ...scaleWholeChicken(wholeChickenReferenceGrams),
  change: "Added a whole-bird weight input in pounds or grams, starting at 5¾ lb, the middle of the original 5½–6 lb. The salt, spices, and High time (about 6 minutes per pound, 35 at the start) follow it.",
};

// Version 3 (December 20, 2026) groups the list by stage and moves the amounts out of the
// directions into tappable mentions. The food, the amounts, and the 6 minutes per pound are
// Version 2's. One bird is one batch, so the card states the largest bird it plans for in the
// 6-quart pot instead of splitting into batches.

/** About 6 lb (2,722 g), the top of the card's chart. A bigger bird may not fit below PC MAX with the trivet, aromatics, and water. */
export const wholeChickenLargeGrams = Math.round(wholeChickenLargePounds * gramsPerPound);

// Version 5 (December 24, 2026) works the card out for the pot it is cooked in, so the staged card
// below takes its water, its waits, and what it says about the largest bird from the pot. Versions 3
// and 4 always ask for the 6-quart. The bird sets the salt, the spices, and the High time, and one
// carcass gets the same vegetables, whatever the pot. The water does three jobs:
// - Under the trivet it only has to build pressure: the card's 475 g, or the pot's minimum when that is more.
// - Once the bird is out, that water and the bird's juices are the cooking liquid the stock starts from.
// - Over the carcass the recipe wants up to 8 US cups, "as space allows". In the 6-quart the fill line
//   decides between 6 and 8, so the amount follows the pot's PC MAX and stops at the recipe's 8,
//   because more water would only thin the stock from the same bones.

/** The pots whose figures are this card's own: the 6-quart it is written for, plus any pot a version records a cook in. */
export const wholeChickenCookedIn: readonly VesselId[] = ["pro-6"];

type GramRange = readonly [low: number, high: number];
const trivetWaterGrams = 475;
const cookingLiquidGrams: GramRange = [475, 710];
const stockWaterGrams: GramRange = [1420, 1890];
const stockYieldGrams: GramRange = [1900, 2400];
const gramsPerUsCup = 236.588;

const eachEnd = ([low, high]: GramRange, change: (grams: number, end: 0 | 1) => number): GramRange => [change(low, 0), change(high, 1)];

/** A range as the card writes it, such as "6–8", or one figure when both ends read the same. */
function rangeText([low, high]: GramRange, write: (grams: number) => string) {
  const [from, to] = [write(low), write(high)];
  return from === to ? from : `${from}–${to}`;
}

/** The water that goes into this pot and the stock that comes out, in grams (1 g is about 1 mL). */
export function wholeChickenLiquid(vesselId: VesselId = defaultVesselId) {
  const water = Math.max(trivetWaterGrams, vessels[vesselId].minimumLiquidMl);
  const extraWater = water - trivetWaterGrams;
  const stockWater = eachEnd(stockWaterGrams, (grams) => Math.min(Math.round(scaleFill(grams, vesselId)), stockWaterGrams[1]));
  return {
    water,
    /** What the pot's minimum adds to the recipe's 475 g. */
    extraWater,
    cookingLiquid: eachEnd(cookingLiquidGrams, (grams) => grams + extraWater),
    stockWater,
    /** The strained stock is the liquid that went in, less what the solids keep, so each end moves with that liquid. */
    stock: eachEnd(stockYieldGrams, (grams, end) => grams + extraWater + stockWater[end] - stockWaterGrams[end]),
  };
}

/** Past the top of the card's time chart. A bird entered as 6 lb is still on it. */
const isPastChart = (birdGrams: number) => birdGrams / gramsPerPound > wholeChickenLargePounds + 0.005;

/** The card's estimated waits, in minutes: from Start to pressure, and a full natural release after the cook. */
const cardWaits: Record<"chickenToPressure" | "chickenRelease" | "stockToPressure" | "stockRelease", MinuteRange> = {
  chickenToPressure: [10, 20],
  chickenRelease: [20, 35],
  stockToPressure: [15, 30],
  stockRelease: [30, 60],
};
const timedReleaseMinutes = 15;

/** The waits in this pot. A bird past the chart is a bigger batch than the card has times for, in both cooks. */
export function wholeChickenWaits(birdGrams: number, vesselId: VesselId = defaultVesselId) {
  const inPot = (range: MinuteRange) => potMinutes(range, vesselId, wholeChickenCookedIn, isPastChart(birdGrams));
  return {
    chickenToPressure: inPot(cardWaits.chickenToPressure),
    chickenRelease: inPot(cardWaits.chickenRelease),
    stockToPressure: inPot(cardWaits.stockToPressure),
    stockRelease: inPot(cardWaits.stockRelease),
  };
}

const largestBird = `${wholeChickenLargePounds} lb (${wholeNumber.format(wholeChickenLargeGrams)} g)`;

/** Versions 3 to 5: the card for this bird, grouped by stage, in this pot. */
function stagedCard(birdGrams: number, vesselId: VesselId) {
  const { minimumLiquidMl, pot, short } = vessels[vesselId];
  const liquid = wholeChickenLiquid(vesselId);
  const waits = wholeChickenWaits(birdGrams, vesselId);
  const factor = birdGrams / wholeChickenReferenceGrams;
  const pounds = poundNumber(birdGrams / gramsPerPound);
  const minutes = wholeChickenMinutes(birdGrams);
  // The check-in comes from the card's own range, so it stays put in a pot whose range is wider.
  const checkIn = Math.round((cardWaits.chickenToPressure[1] + minutes + timedReleaseMinutes) / 5) * 5;
  const meat = (amount: number) => wholeNumber.format(Math.max(10, Math.round((amount * factor) / 10) * 10));
  const cups = (grams: number) => kitchenNumber(grams / gramsPerUsCup, 8);
  const stockCups = rangeText(liquid.stock, (grams) => wholeNumber.format(grams / gramsPerUsCup));

  const bird = `${gramText(birdGrams)} (${pounds} lb) whole chicken, fully thawed`;
  const salt = `${gramsWithSpoons(15 * factor, 2.5 * factor, true)} iodized granulated salt, less if the chicken is already brined`;

  const spices = [
    `${gramsWithSpoons(6 * factor, 2 * factor, true)} garlic powder`,
    `${gramsWithSpoons(5 * factor, 2 * factor, true)} onion powder`,
    `${gramsWithSpoons(5 * factor, 2 * factor, true)} sweet paprika`,
    `${gramsWithSpoons(2.3 * factor, factor)} ground black pepper`,
    `${gramsWithSpoons(factor, factor)} dried thyme`,
    `${gramsWithSpoons(0.5 * factor, factor / 2)} dried rosemary`,
    `${gramsWithSpoons(2 * factor, factor / 2)} MSG (optional)`,
  ];
  // Version 2 listed one divided oil line: the rub follows the bird, and the searing oil is a fixed pan film.
  const rubOil = `${gramsWithSpoons(14 * factor, 3 * factor, true)} avocado oil, for the rub`;
  const searOil = `${gramsWithSpoons(14, 3, true)} avocado oil, for searing`;

  const onion = `${gramText(150 * factor)} (about ${kitchenNumber(Math.max(0.25, factor), 4)} medium) yellow onion, roughly chopped`;
  const garlic = `${aboutGrams(18 * factor)} (${cloveCount(6 * factor)}) garlic, crushed`;
  const water = `${gramText(liquid.water)} (about ${cupMeasure(liquid.water / gramsPerUsCup)}) water`;

  const carcass = "All bones, cartilage, skin, and trimmings from 1 cooked chicken (weight varies; weigh them together to record it)";
  const cookingLiquid = `About ${rangeText(liquid.cookingLiquid, gramNumber)} g (${rangeText(liquid.cookingLiquid, cups)} US cups) cooking liquid from the chicken, use all remaining liquid`;
  const stockOnion = "200 g (about 1 large) yellow onion, roughly chopped";
  const carrots = "200 g (about 2–3 medium) carrots, roughly chopped";
  const celery = "160 g (about 4 stalks) celery, roughly chopped";
  const stockGarlic = "About 12 g (4 cloves) garlic";
  const bayLeaves = "About 0.3 g (2 dried bay leaves)";
  const peppercorns = "About 2 g (1 tsp) whole black peppercorns";
  const parsley = "15 g (about ½ small bunch) fresh parsley (optional)";
  const moreWater = `Up to about ${rangeText(liquid.stockWater, gramNumber)} g (${rangeText(liquid.stockWater, cups)} US cups) additional water, as space allows`;

  const steps = [
    `Chicken · Dry-brine. Remove the giblets and neck. Reserve the neck, heart, and gizzard for the stock and leave out the liver. Pat ${mention("the bird", [bird])} dry without rinsing. Spread ${mention("the salt", [salt])} across the skin, beneath accessible breast skin, and lightly inside the cavity. Refrigerate the chicken uncovered on a wire rack over a rimmed tray on the bottom shelf for 12–24 hours at 40°F (4°C) or below. For same-day cooking, add the salt with the seasonings.`,
    `Chicken · Season and sear. Mix ${mention("the garlic powder, onion powder, paprika, black pepper, thyme, rosemary, and optional MSG", spices)}. Rub ${mention("the oil", [rubOil])} and the seasoning over the bird and beneath accessible breast skin. Preheat Sauté on High, add ${mention("the other oil", [searOil])}, and sear breast-side down for 4–5 minutes. Flip carefully and sear the back for 3–4 minutes. Lower the heat if the spices begin to burn. Lift the chicken onto a tray.`,
    `Chicken · Deglaze and set the trivet. Roughly chop ${mention("the first onion", [onion])} and crush ${mention("the garlic", [garlic])}. Sauté the onion for 2–3 minutes, then the garlic for 30 seconds. Add ${mention("the water", [water])} and scrape up the browned bits. Cancel Sauté, insert the trivet, and set the bird breast-side up. Check that the chicken, trivet, aromatics, and water fit below PC MAX.`,
    `Chicken · Cook. Set the switch to Seal and choose Pressure Cook · Custom · High. Set ${minutes} minutes for ${mention("this bird", [bird])}, about 6 minutes per pound. Set Keep Warm On for the elapsed timer and Reminder Off. Press Start and set a ${checkIn}-minute phone check-in.`,
    wholeChickenStock.steps[4],
    wholeChickenStock.steps[5],
    `Stock · Strip the chicken. Remove the breast, leg, wing, and back meat you want to eat and refrigerate it promptly. Break the carcass at the joints and return ${mention("the bones, cartilage, neck, reserved heart and gizzard, and unwanted skin", [carcass])} to ${mention("the cooking liquid", [cookingLiquid])}. The original aromatics can stay.`,
    `Stock · Add fresh aromatics and water. Roughly chop ${mention("the second onion, carrots, and celery", [stockOnion, carrots, celery])}. Add them with ${mention("the garlic cloves, bay leaves, peppercorns, and optional parsley", [stockGarlic, bayLeaves, peppercorns, parsley])}. Pour in ${mention("enough water", [moreWater])} to just cover the compacted bones while staying below PC MAX. Leave the extra salt for when you use the stock.`,
    wholeChickenStock.steps[8],
    wholeChickenStock.steps[9],
  ];

  // The 6-quart's largest bird is the one that fits. In another pot it is only the size the card is written for: the card records no dated cook at 6 lb.
  const largest = vesselId === defaultVesselId
    ? `the card plans for a bird up to about ${largestBird}, the top of its time chart, in the ${pot}. A bigger bird may not fit below PC MAX with the trivet, aromatics, and water, so choose a smaller one, or cook two birds one after the other, each with its own water and time.`
    : `the card plans for a bird up to about ${largestBird}, the top of its time chart. That is the size the card is written for, not the most the ${pot} holds. A bigger bird may fit, but its time is an estimate past the chart. Check that the loaded pot is below PC MAX and judge doneness with the thermometer, or cook two birds one after the other, each with its own water and time.`;

  return {
    yield: `About ${meat(1130)}–${meat(1590)} g meat and ${stockCups} cups stock`,
    minutes,
    ingredients: [
      ingredientHeading("Dry brine"), bird, salt,
      ingredientHeading("Rub and sear"), ...spices, rubOil, searOil,
      ingredientHeading("Pot"), onion, garlic, water,
      ingredientHeading("Stock"), carcass, cookingLiquid, stockOnion, carrots, celery, stockGarlic, bayLeaves, peppercorns, parsley, moreWater,
    ],
    steps,
    notes: [
      `Timing from Start (estimates)\nChicken: ${minuteRange(waits.chickenToPressure)} minutes to pressurize, ${minutes} minutes on High for a ${pounds} lb bird, then ${timedReleaseMinutes} minutes for the timed natural release. Check in at ${checkIn} minutes. Allow roughly ${minuteRange(waits.chickenRelease)} minutes after cooking for full natural release, potentially longer with Keep Warm on.\nStock: about ${minuteRange(waits.stockToPressure)} minutes to pressurize, 90 minutes on High, then about ${minuteRange(waits.stockRelease)} minutes for full natural release. Check in at 2 hours 20 minutes and wait for the float valve.`,
      `Scaling: enter the whole bird’s weight. The salt, spices, rubbing oil, and chicken aromatics follow it, and the High time is about 6 minutes per pound. That is a starting time, so judge doneness with the thermometer. The searing oil, the ${gramText(liquid.water)} of water, and the stock ingredients stay the same for any bird. ${liquid.extraWater
        ? `The water under the bird is the ${minimumLiquidMl} mL the ${short} needs, about ${gramText(liquid.extraWater)} more than the recipe calls for. It ends up in the stock, so if the stock tastes weak, simmer it uncovered after straining. `
        : ""}One bird is one batch: ${largest}`,
      `Stock yield is about ${rangeText(liquid.stock, (grams) => (grams / 1000).toFixed(1))} L (${stockCups} US cups)${liquid.stockWater[0] === stockWaterGrams[1]
        ? `, because the ${pot} has room below PC MAX for all ${cups(liquid.stockWater[1])} US cups of the added water`
        : ""}. Freeze in roughly 240 g and 475 g (1- and 2-cup) portions. You can skim the hardened fat after chilling. For a future batch with more body, try about 450 g (1 lb) of wings, backs, or feet if they fit below PC MAX.`,
    ].join("\n\n"),
  };
}

/**
 * Version 3, always the 6-quart card. The diary calls a registered scale function with a choice, a
 * plan, and a pot after the weight, so this one and Version 4's take only the weight.
 */
export function scaleWholeChickenByStage(birdGrams: number) {
  return stagedCard(birdGrams, defaultVesselId);
}

export const stagedWholeChicken: Entry = {
  ...wholeChickenStockByWeight,
  ...scaleWholeChickenByStage(wholeChickenReferenceGrams),
  change: "December 20, 2026: Grouped the ingredients by stage (Dry brine, Rub and sear, Pot, Stock), split the oil into the rub and the searing oil, and moved the amounts out of the directions: tap a highlighted ingredient to see its amounts. The food, the 6 minutes per pound, and the timeline are unchanged. The notes and weight input now say the card plans for a bird up to about 6 lb.",
};

// Version 4 (December 20, 2026) lists the fat for the optional crisping step, which Version 3
// asked for without an amount: about 7 g (1½ tsp) of avocado oil or melted butter for the
// 5.75 lb bird, half the rubbing oil, following the bird's weight like the rub. Everything
// else is Version 3's.
function crispingCard(birdGrams: number, vesselId: VesselId) {
  const staged = stagedCard(birdGrams, vesselId);
  const factor = birdGrams / wholeChickenReferenceGrams;
  const crispingFat = `${gramsWithSpoons(7 * factor, 1.5 * factor)} avocado oil or melted butter, for brushing (optional)`;
  const brush = "brush lightly with oil or melted butter";
  const crispingStep = staged.steps.findIndex((step) => step.startsWith("Chicken · Optional crisping.") && step.includes(brush));
  const stock = staged.ingredients.indexOf(ingredientHeading("Stock"));
  if (crispingStep < 0 || stock < 0) throw new Error("Version 3's whole chicken no longer has its crisping step or Stock heading.");
  return {
    ...staged,
    ingredients: [
      ...staged.ingredients.slice(0, stock),
      ingredientHeading("Crisp"), crispingFat,
      ...staged.ingredients.slice(stock),
    ],
    steps: staged.steps.map((step, index) => index === crispingStep
      ? step.replace(brush, `brush lightly with ${mention("the avocado oil or melted butter", [crispingFat])}`)
      : step),
  };
}

export function scaleWholeChickenWithCrispingFat(birdGrams: number) {
  return crispingCard(birdGrams, defaultVesselId);
}

export const wholeChickenWithCrispingFat: Entry = {
  ...stagedWholeChicken,
  ...scaleWholeChickenWithCrispingFat(wholeChickenReferenceGrams),
  change: "December 20, 2026: Listed the fat for the optional crisping step under a new Crisp heading: about 7 g (1½ tsp) avocado oil or melted butter for this bird, following its weight. Tap it in the crisping step to see the amount. The food, the 6 minutes per pound, and the timeline are unchanged.",
};

/** The description's "about 4 hours", and the waits it counts. The bird gets the timed release, so its full release isn't one. */
const cookingDayMinutes = 240;
const cookingDayWaits = ["chickenToPressure", "stockToPressure", "stockRelease"] as const;

/**
 * Version 5: Version 4's card worked out for the pot the cook chose. In the 6-quart, and without a
 * pot, it reads the same as Version 4.
 */
export function scaleWholeChickenInPot(birdGrams: number, chosenVessel?: VesselId) {
  const vesselId = chosenVessel ?? defaultVesselId;
  const waits = wholeChickenWaits(birdGrams, vesselId);
  // The day grows by what this pot adds to the top of each wait in it.
  const cookingDay = cookingDayWaits.reduce((total, wait) => total + waits[wait][1] - cardWaits[wait][1], cookingDayMinutes);
  return {
    ...chosenVessel ? { equipment: potEquipment(wholeChickenStock.equipment, chosenVessel) } : {},
    description: `Cook a seasoned whole chicken first, then use the carcass and drippings for a second pressure cycle. Budget about ${kitchenNumber(cookingDay / 60, 4)} hours on cooking day, plus the optional overnight dry brine.`,
    ...crispingCard(birdGrams, vesselId),
  };
}

/** What Version 5's weight input says about a bird this size in this pot. */
export function wholeChickenSizeHelp(birdGrams: number, vesselId: VesselId = defaultVesselId) {
  const { pot } = vessels[vesselId];
  const plansFor = `The card plans for a bird up to about ${largestBird}`;
  const small = birdGrams / gramsPerPound < 3.995 ? " This is below the card’s 4 lb chart, so check the temperature early." : "";
  if (vesselId === defaultVesselId) {
    return `${plansFor} in the ${pot}.${isPastChart(birdGrams) ? " A bird this large may not fit below PC MAX, so check the loaded pot or choose a smaller bird." : small}`;
  }
  return `${plansFor}, the top of its time chart. That is the size the card is written for, not the most the ${pot} holds.${isPastChart(birdGrams)
    ? " This bird is past the chart, so its time is an estimate. Check that the loaded pot is below PC MAX and judge doneness with the thermometer."
    : small}`;
}

export const potAwareWholeChicken: Entry = {
  ...wholeChickenWithCrispingFat,
  ...scaleWholeChickenInPot(wholeChickenReferenceGrams, defaultVesselId),
  change: "December 24, 2026: Added the pot choice. The card works out the water under the bird, the water and yield of the stock, and the time estimates for the 6-quart or the 8-quart Instant Pot Pro. The 8-quart needs at least 500 mL of water under the bird and has room for all 8 US cups of water added to the stock. The largest bird stays at 6 lb, the top of the card’s time chart. The 8-quart figures are calculated and stay estimates until a cook in it is recorded. In the 6-quart the card is unchanged.",
};
