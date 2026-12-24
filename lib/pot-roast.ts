import { planBatches, type BatchLimit, type BatchPlanId } from "./batch-plan";
import { aboutGrams, butterMeasure, cloveCount, cupMeasure, gramsWithSpoons, gramText, kitchenNumber, poundNumber, spoonMeasure } from "./kitchen-measures";
import { ingredientHeading, mention } from "./recipe-text";
import type { Entry } from "./recipes";
import { cookedInNote, defaultVesselId, largestBatch, minuteRange, potEquipment, potMinutes, scaleFill, vessels, type MinuteRange, type VesselId } from "./vessels";
import { formatGrams, gramsPerPound } from "./weight";

export const potRoastId = "ultimate-instant-pot-pot-roast";
export const potRoastSteamerVersion = 4;
export const potRoastBrothVersion = 5;
export const latestPotRoastBrothVersion = 7;
export const potRoastReferenceGrams = 1742;
export const defaultPotRoastPounds = 5;
export const defaultPotRoastGrams = defaultPotRoastPounds * gramsPerPound;

const minimumLiquidMl = 375;
const mlPerUsCup = 236.588;
const gramFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const poundFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const fractions = ["", "⅛", "¼", "⅜", "½", "⅝", "¾", "⅞"];

function kitchenFraction(amount: number, denominator: 4 | 8) {
  const eighths = Math.round(amount * denominator) * (8 / denominator);
  if (!eighths) return "";
  return `${Math.floor(eighths / 8) || ""}${fractions[eighths % 8]}`;
}

function weight(amount: number) {
  return amount < 0.1 ? "<0.1 g" : `${gramFormat.format(amount)} g`;
}

export function potRoastSeasonings(factor = 1) {
  const spice = (grams: number, teaspoons: number, name: string) => {
    const spoon = kitchenFraction(teaspoons * factor, 8);
    const amount = grams * factor;
    const mass = amount < 0.1 ? "Under 0.1 g" : `About ${weight(amount)}`;
    return `${mass} (${spoon ? `${spoon} tsp` : "a small pinch"}) ${name}`;
  };
  const bayLeaves = Math.max(1, Math.round(2 * factor));
  return [
    spice(6, 1, "Better Than Bouillon beef base"),
    spice(3.5, 1.5, "black pepper"),
    spice(2, 0.5, "MSG"),
    spice(3, 1, "garlic powder"),
    spice(2.4, 1, "onion powder"),
    spice(1, 1, "dried thyme"),
    spice(0.6, 0.5, "dried rosemary"),
    `About ${formatGrams(bayLeaves * 0.15)} (${bayLeaves} dried bay ${bayLeaves === 1 ? "leaf" : "leaves"})`,
  ];
}

export function scalePotRoast(
  grams: number,
  version: typeof potRoastSteamerVersion | typeof potRoastBrothVersion,
): Pick<Entry, "description" | "yield" | "ingredients" | "steps"> {
  const steamVegetables = version === potRoastSteamerVersion;
  const factor = grams / potRoastReferenceGrams;
  const pounds = grams / gramsPerPound;
  const poundsLabel = pounds < 0.01 ? "under 0.01 lb" : `${poundFormat.format(pounds)} lb`;
  const scaledWeight = (amount: number) => weight(factor * amount >= 10 ? Math.round(factor * amount) : factor * amount);
  const salt = weight(12.2 * factor);
  const saltSpoons = kitchenFraction(2 * factor, 8);
  const cups = (volume: number) => `${(volume / mlPerUsCup).toFixed(1)} US cups`;
  const stockMl = Math.max(minimumLiquidMl, Math.round(minimumLiquidMl * factor / 5) * 5);
  const stock = `${weight(stockMl)} (${stockMl} mL, about ${cups(stockMl)})`;
  const steamingWater = `${weight(minimumLiquidMl)} (${minimumLiquidMl} mL, about ${cups(minimumLiquidMl)})`;
  const tbspIngredient = (amount: number, tablespoons: number) => {
    const spoon = kitchenFraction(tablespoons * factor, 4);
    return `${scaledWeight(amount)}${spoon ? ` (about ${spoon} tbsp)` : ""}`;
  };
  const portions = (amount: number) => Math.max(1, Math.round(amount * factor));
  const potatoMeasure = steamVegetables
    ? `${poundFormat.format(680 * factor / gramsPerPound)} lb`
    : `${portions(4)} medium`;
  const onion = kitchenFraction(1.25 * factor, 4);
  const carrotLow = portions(6);
  const carrotHigh = portions(7);
  const carrots = carrotLow === carrotHigh ? `${carrotLow} medium` : `${carrotLow}–${carrotHigh} medium`;
  const celery = portions(4);
  const cloves = portions(6);
  const oil = tbspIngredient(28, 2);
  const starch = tbspIngredient(16, 2);
  const slurryWater = tbspIngredient(45, 3);
  const vinegarSpoons = kitchenFraction(2 * factor, 8);
  const servingsLow = portions(6);
  const servingsHigh = portions(8);

  return {
    description: `A ${poundsLabel} chuck roast with an overnight dry brine, Yukon Gold potatoes, carrots, and beef gravy. Allow 12–24 hours to brine and about 3–3¾ hours on cooking day for one batch.`,
    yield: servingsLow === servingsHigh ? `${servingsLow} ${servingsLow === 1 ? "serving" : "servings"}` : `${servingsLow}–${servingsHigh} servings`,
    ingredients: [
      `${weight(Math.round(grams) || grams)} (${poundsLabel}) boneless chuck roast`,
      `${salt}${saltSpoons ? ` (about ${saltSpoons} tsp)` : ""} fine iodized salt for the overnight dry brine`,
      `${scaledWeight(680)} (about ${potatoMeasure}) Yukon Gold potatoes`,
      `${scaledWeight(500)} (about ${carrots}) carrots`,
      `${scaledWeight(300)}${onion ? ` (about ${onion} large)` : ""} yellow onion`,
      `${scaledWeight(160)} (about ${celery} ${celery === 1 ? "stalk" : "stalks"}) celery`,
      `${scaledWeight(18)} (about ${cloves} ${cloves === 1 ? "clove" : "cloves"}) garlic`,
      `${oil} avocado oil`,
      `About ${stock} low-sodium beef stock`,
      `${tbspIngredient(34, 2)} Worcestershire sauce`,
      `${tbspIngredient(32, 2)} tomato paste`,
      ...potRoastSeasonings(factor),
      `${tbspIngredient(28, 2)} unsalted butter`,
      `${starch} cornstarch`,
      `${slurryWater} cold water for the slurry`,
      `${scaledWeight(10)}${vinegarSpoons ? ` (about ${vinegarSpoons} tsp)` : ""} red wine vinegar`,
      ...(steamVegetables ? [`${steamingWater} water per vegetable batch`] : []),
    ],
    steps: [
      "Day 1 · Divide and trim. Pat the chuck dry. Divide it along the natural seams into large pieces about 2–2½ inches thick. Trim excess hard exterior fat and leave the internal marbling and connective tissue.",
      `Day 1 · Salt. Rub ${salt} fine iodized salt (about 0.7% of the original roast weight) over all exposed surfaces. Save the pepper, MSG, and other seasonings for cooking day.`,
      "Day 1 · Refrigerate. Put the beef on a wire rack over a rimmed tray. Refrigerate uncovered on the bottom shelf for 12–24 hours at or below 40°F (4°C). Cook without rinsing or salting it again.",
      "Day 2 · Prep. Cut potatoes into 2-inch chunks and carrots into 1½–2-inch pieces. Dice the onion and celery and mince the garlic. Set the potatoes and carrots aside. Plan separate beef batches if the meat and braising liquid would exceed the PC MAX line. Divide the braise ingredients between batches and top up with stock or water so each batch starts with at least 375 mL of thin liquid.",
      `Sear. Preheat Sauté on High with the lid off. Use ${oil} avocado oil across the beef. Sear in batches for 4–5 minutes per broad side and 1–2 minutes on the edges. Transfer the beef to a dish and spoon off any pooled excess fat.`,
      `Build the braise. Sauté onion and celery in the drippings for 4–5 minutes. Add garlic and tomato paste and cook 1 minute. Add the measured stock (about ${stock} total before any top-up needed for separate batches) and scrape the bottom clean. Stir in Worcestershire, beef base, pepper, MSG, garlic powder, onion powder, thyme, rosemary, and bay leaves. Return the beef and juices for the current batch and confirm the contents are at or below PC MAX.`,
      "Pressure cook the beef. Cancel Sauté. Lock the lid and set the switch to Seal. Select custom Pressure Cook on High for 60 minutes per batch. Set Keep Warm and Vent Reminder to Off. Press Start and set a 95-minute phone check-in.",
      "Release pressure. Leave the switch on Seal until the float valve drops. Allow roughly 20–40 minutes after the cook cycle, sometimes longer. For thin, non-greasy broth, you can start a separate 30-minute timer when pressure cooking ends and vent residual pressure if suitable. If the float drops sooner, proceed. Use full natural release for fatty, thick, or foamy broth. If the vent sputters, switch back to Seal and let the pressure drop naturally. Open only after the float valve drops.",
      `Check tenderness. Check the thickest piece for at least 145°F (63°C), followed by a 3-minute rest. The beef should pull apart when you twist a fork. If still tough, pressure cook on High for another 10 minutes and release naturally. Transfer cooked beef to a covered dish with a splash of broth and keep hot while you finish the remaining batches. ${steamVegetables ? "Reserve all the braising liquid for gravy." : "Save the broth from any earlier batches. After the last batch, keep the broth in the liner. Add any reserved broth as space allows, saving the rest for gravy. Scoop out the cooked onion, celery, and bay leaves, and skim excess fat."}`,
      steamVegetables
        ? `Steam the vegetables separately. Empty the liner and add ${steamingWater} fresh water. Put potatoes and carrots in a steamer basket above the water. Check the fill line and split into batches if needed. Set the switch to Seal and cook on High for 4 minutes with Keep Warm and Vent Reminder Off. Quick-release after each cycle to limit carryover cooking. If the vent sputters or foams, switch back to Seal and let pressure drop naturally. Lift out the vegetables once the float valve drops.`
        : "Pressure cook the vegetables in the broth. Add the potatoes and carrots directly to the liner. Make sure you have at least 375 mL (about 1.6 US cups) of thin broth. Top up with stock if needed and split the vegetables into batches if they would exceed PC MAX. Lock the lid and set to Seal. Select custom Pressure Cook on High for 4 minutes with Keep Warm and Vent Reminder Off. Press Start and set a 12-minute phone check-in. At cycle end, quick-release only if the broth is thin, non-greasy, and free of foam, so the vegetables stay firm. Use full natural release if the broth is fatty, thick, or foamy. If the vent spits liquid, switch back to Seal and let pressure drop naturally. When the float valve drops, lift out the vegetables with a slotted spoon.",
      `Reduce and thicken the gravy. ${steamVegetables ? "Discard the steaming water and return the reserved braising liquid to the liner. Remove the bay leaves and skim excess fat." : "Use the broth already in the liner and add any remaining reserved broth."} Simmer uncovered on Sauté until the flavor is as concentrated as you like, starting with 10–15 minutes. Mix ${starch} cornstarch with ${slurryWater} cold water. Stir in enough slurry to thicken and simmer for 1–2 minutes. Stir in the butter and vinegar, then adjust salt and pepper to taste.`,
      "Rest and serve. Cancel Sauté. Spoon the hot gravy over the beef and rest it for 10–15 minutes without boiling. Serve in chunks with the potatoes and carrots.",
    ],
  };
}

// Version 8 (December 20, 2026) groups the ingredients by stage, leads every line with grams,
// and moves the amounts out of the directions into tappable mentions. The roast weight also gets
// a batch plan: one pot holds about 5.3 lb as written, and about 5.6 lb with the stock trimmed to
// the 6-quart Pro's minimum. Versions 4-7 keep scalePotRoast above, so their output never changes.
//
// Version 9 (December 24, 2026) works the same card out for the pot it is cooked in. The recipe's
// stock is 375 mL for 1,742 g of roast, which is also the 6-quart pot's minimum, so the two roles
// of that number are separate below: the stock follows the roast and never drops below the pot's
// own minimum. The one-pot limits come from Version 8's load model with the pot's fill budget.
// Without a pot, everything below answers for the 6-quart as it did for Version 8.

/** The pots whose figures are this card's own: the 6-quart it is written for, plus any pot a version records a cook in. No adjusted batch has been cooked in any pot yet. */
export const potRoastCookedIn: readonly VesselId[] = ["pro-6"];
/** The 6-quart card's equipment, as Versions 5 to 8 list it in lib/recipes.ts. */
const equipmentLine = "6-quart Instant Pot Pro, wire rack, rimmed tray, slotted spoon, and food thermometer";

/**
 * Planning budget for the 6-quart Pro: the PC MAX mark, about 2/3 of the inner pot. The butter
 * chicken card uses the same estimate (docs/butter-chicken-capacity.md).
 */
const workingFillMl = 3750;

// Per 1,742 g of roast, the tested batch. The ingredient lines and the load estimate share them.
const base = {
  salt: 12.2, potatoes: 680, carrots: 500, onion: 300, celery: 160, garlic: 18, oil: 28,
  worcestershire: 34, paste: 32, butter: 28, cornstarch: 16, slurryWater: 45, vinegar: 10,
};
const seasonings = [
  { grams: 6, teaspoons: 1, name: "Better Than Bouillon beef base" },
  { grams: 3.5, teaspoons: 1.5, name: "ground black pepper" },
  { grams: 2, teaspoons: 0.5, name: "MSG" },
  { grams: 3, teaspoons: 1, name: "garlic powder" },
  { grams: 2.4, teaspoons: 1, name: "onion powder" },
  { grams: 1, teaspoons: 1, name: "dried thyme" },
  { grams: 0.6, teaspoons: 0.5, name: "dried rosemary" },
];

/**
 * What cooks with the beef, at about 1 mL per gram: the onion, celery, garlic, searing oil,
 * Worcestershire, tomato paste, and seasonings. The potatoes and carrots cook afterward in the
 * broth in their own short cycle, so they aren't part of the beef load. At the largest one-pot
 * roast they weigh about 1.7 kg, under half of PC MAX before their broth.
 */
const braiseMl = base.onion + base.celery + base.garlic + base.oil + base.worcestershire + base.paste +
  seasonings.reduce((total, { grams }) => total + grams, 0);

/** The tested batch's braising stock, for 1,742 g of roast. The 6-quart's minimum is the same figure and a separate rule. */
const referenceStockMl = 375;

/** The stock the roast calls for, to the nearest 5 mL, before the pot's minimum. */
const scaledStockMl = (grams: number) => Math.round(referenceStockMl * (grams / potRoastReferenceGrams) / 5) * 5;

/** The roast whose scaled stock just reaches the pot's minimum. Below it the broth starts thinner than tested. */
const smallestRoastGrams = (vesselId: VesselId) => potRoastReferenceGrams * vessels[vesselId].minimumLiquidMl / referenceStockMl;

/** The braising stock follows the roast, with the pot's minimum as its floor. */
const braisingStockMl = (grams: number, trimmed: boolean, vesselId: VesselId) => trimmed
  ? vessels[vesselId].minimumLiquidMl
  : Math.max(vessels[vesselId].minimumLiquidMl, scaledStockMl(grams));

/**
 * Estimated volume of one beef pressure batch in mL: the roast, what cooks with it, and the
 * stock. It is an estimate, so the loaded pot stays the deciding check. `trimmed` is the
 * adjusted plan, which holds the stock at the pot's minimum.
 */
export const potRoastBeefLoadMl = (grams: number, trimmed = false, vesselId: VesselId = defaultVesselId) =>
  grams + braiseMl * grams / potRoastReferenceGrams + braisingStockMl(grams, trimmed, vesselId);

/** The largest whole-gram roast whose estimated beef load stays at or below the working fill. */
function largestRoastThatFits(trimmed: boolean) {
  let grams = potRoastReferenceGrams;
  while (potRoastBeefLoadMl(grams + 1, trimmed) <= workingFillMl) grams += 1;
  return grams;
}

const poundsAndKilos = (grams: number) => `${(grams / gramsPerPound).toFixed(1)} lb (${(grams / 1000).toFixed(1)} kg)`;
const asWrittenMaxGrams = largestRoastThatFits(false);
const trimmedMaxGrams = largestRoastThatFits(true);

/** Version 8's limits, in the 6-quart. As written, a pot holds about 5.3 lb of chuck. Trimming the stock to the minimum stretches it to about 5.6 lb. */
export const potRoastBatchLimit: BatchLimit = {
  maxGrams: asWrittenMaxGrams,
  reason: `Past about ${poundsAndKilos(asWrittenMaxGrams)} of chuck roast, the beef, aromatics, and stock as written fill the 6-quart pot past PC MAX.`,
  adjusted: {
    maxGrams: trimmedMaxGrams,
    summary: `The stock is trimmed to the ${minimumLiquidMl} mL (${cupMeasure(minimumLiquidMl / mlPerUsCup)}) minimum instead of the scaled amount, which fits about ${poundsAndKilos(trimmedMaxGrams)} of roast in one pot. The roast, aromatics, and seasonings keep their full scaled amounts, the vegetables still cook afterward in their own cycle, and the beef needs a full natural release. Check that the loaded pot is at or below PC MAX before sealing. This plan is an estimate until it has been cooked.`,
  },
};

/** The as-written limit in words. It rounds down to a tenth, so a roast of the weight it names fits one batch. */
function onePotText(grams: number) {
  const tenths = (amount: number) => gramFormat.format(Math.floor(amount * 10) / 10);
  return `${tenths(grams / gramsPerPound)} lb (${tenths(grams / 1000)} kg)`;
}

/** What one pot holds, as written and with the stock trimmed, with this pot's fill budget and minimum liquid. */
export function potRoastPotLimit(vesselId: VesselId = defaultVesselId): BatchLimit {
  const pot = vessels[vesselId];
  const budgetMl = scaleFill(workingFillMl, vesselId);
  const maxGrams = largestBatch((grams) => potRoastBeefLoadMl(grams, false, vesselId), budgetMl);
  const trimmedGrams = largestBatch((grams) => potRoastBeefLoadMl(grams, true, vesselId), budgetMl);
  return {
    maxGrams,
    reason: `Past about ${onePotText(maxGrams)} of chuck roast, the beef, aromatics, and stock as written fill the ${pot.pot} past PC MAX.`,
    adjusted: {
      maxGrams: trimmedGrams,
      summary: `The stock is trimmed to the ${pot.minimumLiquidMl} mL (${cupMeasure(pot.minimumLiquidMl / mlPerUsCup)}) minimum instead of the scaled amount, which fits about ${poundsAndKilos(trimmedGrams)} of roast in one pot. The roast, aromatics, and seasonings keep their full scaled amounts, the vegetables still cook afterward in their own cycle, and the beef needs a full natural release. Check that the loaded pot is at or below PC MAX before sealing. This plan is an estimate until it has been cooked.`,
    },
  };
}

// Beef stage, in minutes from pressing Start. "reference" is the card's own estimate for the
// tested 1,742 g roast, "standard" the estimate it has given since the 5 lb card, and "full" an
// estimate for one nearly full adjusted pot.
const beefTimelines = {
  reference: { pressurize: [10, 15], release: [20, 40] },
  standard: { pressurize: [15, 20], release: [20, 40] },
  full: { pressurize: [15, 25], release: [25, 45] },
} as const;
const prepMinutes = [40, 50] as const;
// The vegetables' own cycle: the time to pressurize in hot broth, on High, and to quick-release.
const vegetableTimeline = { pressurize: [8, 15], cook: 4, release: [1, 3] } as const;
const finishMinutes = [25, 30] as const; // gravy and rest
const washMinutes = 10;
const batchWords = ["", "one", "two", "three", "four", "five", "six"];

/** What the weight input's help line adds for this roast: the thin-broth floor and the one-pot limit. */
export function potRoastScalingHelp(totalGrams: number, plan: BatchPlanId = "tested", vesselId: VesselId = defaultVesselId) {
  const limit = potRoastPotLimit(vesselId);
  const { grams } = planBatches(totalGrams, limit, plan);
  const smallest = smallestRoastGrams(vesselId);
  return `${grams < smallest * 0.95
    ? ` Below ${poundNumber(smallest / gramsPerPound)} lb per batch the stock stays at the ${vessels[vesselId].minimumLiquidMl} mL minimum, so simmer the gravy longer.`
    : ""} One pot holds about ${onePotText(limit.maxGrams)} of roast as written, and past that the roast splits into batches.`;
}

/**
 * Versions 8 and 9. Version 8 never passes a pot, so it stays the 6-quart card it was, without an
 * equipment line of its own. Version 9 passes the pot the cook chose, and in the 6-quart it reads
 * the same as Version 8.
 */
export function scalePotRoastByStage(
  totalGrams: number,
  plan: BatchPlanId = "tested",
  chosenVessel?: VesselId,
): Pick<Entry, "description" | "yield" | "ingredients" | "steps" | "notes"> & Partial<Pick<Entry, "release" | "equipment">> {
  const vesselId = chosenVessel ?? defaultVesselId;
  const pot = vessels[vesselId];
  const cookedHere = potRoastCookedIn.includes(vesselId);
  const limit = potRoastPotLimit(vesselId);
  const batches = planBatches(totalGrams, limit, plan);
  const adjusted = batches.plan === "adjusted";
  const { count, grams } = batches;
  const several = count > 1;
  const factor = grams / potRoastReferenceGrams;
  const stockGrams = braisingStockMl(grams, adjusted, vesselId);
  // The broth starts thin when the pot's minimum is more stock than the roast calls for.
  const thinBroth = !adjusted && factor < 0.95 * (pot.minimumLiquidMl / referenceStockMl);
  // Past the 6-quart, the card says how much extra stock that is. The 6-quart card reads as Version 8 did.
  const extraStockForPot = thinBroth && vesselId !== defaultVesselId ? stockGrams - scaledStockMl(grams) : 0;
  const portions = (amount: number) => Math.max(1, Math.round(amount * factor));
  const carrotLow = portions(6);
  const carrotHigh = portions(7);
  const celeryStalks = portions(4);
  const bayLeaves = Math.max(1, Math.round(2 * factor));
  const servingsLow = portions(6);
  const servingsHigh = portions(8);
  const servings = servingsLow === servingsHigh
    ? `${servingsLow} ${servingsLow === 1 ? "serving" : "servings"}`
    : `${servingsLow}–${servingsHigh} servings`;

  const load = adjusted ? "full" : factor <= 1 ? "reference" : "standard";
  // A batch bigger than the 6-quart pot holds has no times of its own yet.
  const biggerLoad = grams > potRoastBatchLimit.adjusted!.maxGrams;
  const inThisPot = (range: MinuteRange) => potMinutes(range, vesselId, potRoastCookedIn, biggerLoad);
  const pressurize = inThisPot(beefTimelines[load].pressurize);
  const release = inThisPot(beefTimelines[load].release);
  // The check-in comes from the card's own ranges, so it doesn't move with the pot.
  const beefCheckIn = beefTimelines[load].pressurize[0] + 60 + beefTimelines[load].release[0];
  const beefLow = pressurize[0] + 60 + release[0];
  const beefHigh = pressurize[1] + 60 + release[1];
  const vegetablePressurize = inThisPot(vegetableTimeline.pressurize);
  const vegetableMinutes = [
    vegetablePressurize[0] + vegetableTimeline.cook + vegetableTimeline.release[0],
    vegetablePressurize[1] + vegetableTimeline.cook + vegetableTimeline.release[1],
  ];
  const dayLow = prepMinutes[0] + beefLow + vegetableMinutes[0] + finishMinutes[0];
  const dayHigh = prepMinutes[1] + beefHigh + vegetableMinutes[1] + finishMinutes[1];
  const hours = (minutes: number) => kitchenNumber(minutes / 60, 4);
  const batchHours = `${hours(dayLow)}–${hours(dayHigh)}`;
  const allHours = `${hours(count * dayLow + (count - 1) * washMinutes)}–${hours(count * dayHigh + (count - 1) * washMinutes)}`;

  const roast = `${gramText(grams)} (${poundNumber(grams / gramsPerPound)} lb) boneless chuck roast`;
  const salt = `${gramsWithSpoons(base.salt * factor, 2 * factor, true)} fine iodized salt`;

  const oilGrams = Math.max(14, base.oil * factor);
  const oil = `${gramText(oilGrams)} (${spoonMeasure(oilGrams / (14 / 3))}) avocado oil, for searing`;
  const onion = `${gramText(base.onion * factor)} (about ${kitchenNumber(Math.max(0.25, 1.25 * factor), 4)} large) yellow onion`;
  const celery = `${gramText(base.celery * factor)} (about ${celeryStalks} ${celeryStalks === 1 ? "stalk" : "stalks"}) celery`;
  const garlic = `${aboutGrams(base.garlic * factor)} (${cloveCount(6 * factor)}) garlic`;
  const paste = `${gramText(base.paste * factor)} (${spoonMeasure(6 * factor)}) tomato paste`;
  const stock = `${aboutGrams(stockGrams)} (${cupMeasure(stockGrams / mlPerUsCup)}) low-sodium beef stock`;
  const worcestershire = `${gramText(base.worcestershire * factor)} (${spoonMeasure(6 * factor)}) Worcestershire sauce`;
  const seasoningLines = seasonings.map(({ grams: amount, teaspoons, name }) => `${gramsWithSpoons(amount * factor, teaspoons * factor)} ${name}`);
  const bay = `About ${formatGrams(bayLeaves * 0.15)} (${bayLeaves} dried bay ${bayLeaves === 1 ? "leaf" : "leaves"})`;
  const braiseSeasonings = [worcestershire, ...seasoningLines, bay];

  const potatoes = `${gramText(base.potatoes * factor)} (about ${portions(4)} medium) Yukon Gold potatoes`;
  const carrots = `${gramText(base.carrots * factor)} (about ${carrotLow === carrotHigh ? carrotLow : `${carrotLow}–${carrotHigh}`} medium) carrots`;

  const cornstarch = `${gramText(base.cornstarch * factor)} (${spoonMeasure(6 * factor)}) cornstarch`;
  const slurryWater = `${gramText(base.slurryWater * factor)} (${cupMeasure(base.slurryWater * factor / mlPerUsCup)}) cold water, for the slurry`;
  const butter = `${gramText(base.butter * factor)} (${butterMeasure(base.butter * factor)}) unsalted butter`;
  const vinegar = `${gramText(base.vinegar * factor)} (${spoonMeasure(2 * factor)}) red wine vinegar`;

  const releaseStep = adjusted
    ? `Release pressure. This pot is nearly full and the broth is thick and fatty, so use full natural release. Leave the switch on Seal until the float valve drops. Allow roughly ${release[0]}–${release[1]} minutes after the cook cycle, sometimes longer, and don’t vent early. Open only after the float valve drops.`
    : `Release pressure. Leave the switch on Seal until the float valve drops. Allow roughly ${release[0]}–${release[1]} minutes after the cook cycle, sometimes longer. For thin, non-greasy broth, you can start a separate 30-minute timer when pressure cooking ends and vent residual pressure if suitable. If the float drops sooner, proceed. Use full natural release for fatty, thick, or foamy broth. If the vent sputters, switch back to Seal and let the pressure drop naturally. Open only after the float valve drops.`;

  const steps = [
    ...several ? [`Plan ${batchWords[count] ?? count} batches. Every amount on this card is for ${mention("one batch of chuck roast", [roast])}, so brine, braise, and finish each batch on its own. Salt every batch on Day 1 and keep the batches that wait in the refrigerator, uncovered on their racks, until their turn. On Day 2, cook each batch from searing through the gravy and wash the inner pot before the next.`] : [],
    `Day 1 · Divide and trim. Pat ${mention(several ? "each batch of chuck roast" : "the chuck roast", [roast])} dry. Divide it along the natural seams into large pieces about 2–2½ inches thick. Trim excess hard exterior fat and leave the internal marbling and connective tissue.`,
    `Day 1 · Salt. Rub ${mention("the fine iodized salt", [salt])} (about 0.7% of the original roast weight) over all exposed surfaces${several ? " of each batch" : ""}. Save the pepper, MSG, and other seasonings for cooking day.`,
    `Day 1 · Refrigerate. Put ${several ? "each batch of beef on its own wire rack" : "the beef on a wire rack"} over a rimmed tray. Refrigerate uncovered on the bottom shelf for 12–24 hours at or below 40°F (4°C). Cook without rinsing or salting it again.`,
    `Day 2 · Prep. Cut ${mention("the potatoes", [potatoes])} into 2-inch chunks and ${mention("the carrots", [carrots])} into 1½–2-inch pieces. Dice ${mention("the onion and celery", [onion, celery])} and mince ${mention("the garlic", [garlic])}. Set the potatoes and carrots aside.`,
    `Sear. Preheat Sauté on High with the lid off. Use ${mention("the avocado oil", [oil])} across the beef. Sear in rounds for 4–5 minutes per broad side and 1–2 minutes on the edges. Transfer the beef to a dish and spoon off any pooled excess fat.`,
    `Build the braise. Sauté ${mention("the onion and celery", [onion, celery])} in the drippings for 4–5 minutes. Add ${mention("the garlic and tomato paste", [garlic, paste])} and cook 1 minute. Add ${mention("the stock", [stock])}${adjusted ? `, trimmed to the ${pot.minimumLiquidMl} mL minimum to leave room for the roast,` : ""} and scrape the bottom clean.${adjusted ? "" : ` ${several ? "Each batch" : "The pot"} needs at least ${pot.minimumLiquidMl} mL of thin liquid.`} Stir in ${mention("the Worcestershire, beef base, pepper, MSG, garlic powder, onion powder, thyme, rosemary, and bay leaves", braiseSeasonings)}. Return the beef and its juices${several ? " for this batch" : ""} and confirm the contents are at or below PC MAX.${several ? "" : ` If they reach it, split the roast into two batches with at least ${pot.minimumLiquidMl} mL stock each.`}`,
    `Pressure cook the beef. Cancel Sauté. Lock the lid and set the switch to Seal. Select custom Pressure Cook on High for 60 minutes${several ? " per batch" : ""}. Set Keep Warm and Vent Reminder to Off. Press Start and set a ${beefCheckIn}-minute phone check-in.`,
    releaseStep,
    "Check tenderness. Check the thickest piece for at least 145°F (63°C), followed by a 3-minute rest. The beef should pull apart when you twist a fork. If still tough, pressure cook on High for another 10 minutes and release naturally. Transfer the cooked beef to a covered dish with a splash of broth and keep it hot. Keep the broth in the liner, scoop out the cooked onion, celery, and bay leaves, and skim excess fat.",
    `Pressure cook the vegetables in the broth. Add ${mention("the potatoes and carrots", [potatoes, carrots])} directly to the liner. Make sure you have at least ${pot.minimumLiquidMl} mL (about ${(pot.minimumLiquidMl / mlPerUsCup).toFixed(1)} US cups) of thin broth. Top up with stock if needed and split the vegetables into two rounds if they would exceed PC MAX. Lock the lid and set to Seal. Select custom Pressure Cook on High for 4 minutes with Keep Warm and Vent Reminder Off. Press Start and set a 12-minute phone check-in. At cycle end, quick-release only if the broth is thin, non-greasy, and free of foam, so the vegetables stay firm. Use full natural release if the broth is fatty, thick, or foamy. If the vent spits liquid, switch back to Seal and let pressure drop naturally. When the float valve drops, ${cookedHere
      ? "lift out the vegetables with a slotted spoon."
      : "check the vegetables with a fork, because the time to reach pressure is part of this short cook. Simmer them briefly if they need longer, then lift them out with a slotted spoon."}`,
    `Reduce and thicken the gravy. Use the broth in the liner. Simmer uncovered on Sauté until the flavor is as concentrated as you like, starting with 10–15 minutes${thinBroth ? " and allowing longer because this batch’s broth is thinner than tested" : ""}. Mix ${mention("the cornstarch", [cornstarch])} with ${mention("the cold water", [slurryWater])}. Stir in enough slurry to thicken and simmer for 1–2 minutes. Stir in ${mention("the butter and vinegar", [butter, vinegar])}, then adjust salt and pepper to taste.`,
    `Rest and serve. Cancel Sauté. Spoon the hot gravy over the beef and rest it for 10–15 minutes without boiling. Serve in chunks with the potatoes and carrots.${several ? " Keep each finished batch covered in its gravy at 140°F (60°C) or above, or refrigerate it within 2 hours and reheat it gently in the gravy." : ""}`,
  ];

  const vegetableResult = "potatoes and carrots came out perfect after 4 minutes on High in the broth followed by an immediate quick release.";
  const notes = [
    cookedHere
      ? `The ${vegetableResult}`
      : `${cookedInNote(potRoastCookedIn[0], "December 6, 2026", `the ${vegetableResult}`)} In the ${pot.short} the same 4 minutes are an estimate.`,
    "Gravy is “optional”.",
    adjusted
      ? `Beef timing for this full pot from Start (an estimate): roughly ${pressurize[0]}–${pressurize[1]} min to pressurize, 60 min on High, and ${release[0]}–${release[1]} min for full natural release, or about ${beefLow}–${beefHigh} min total. Use the ${beefCheckIn}-minute phone timer to check in, and skip the timed vent in a full pot. Wait for the float valve before opening. A full pot can take longer.`
      : `Beef timing per batch from Start: roughly ${pressurize[0]}–${pressurize[1]} min to pressurize, 60 min on High, and ${release[0]}–${release[1]} min for full natural release, or about ${beefLow}–${beefHigh} min total. Use the ${beefCheckIn}-minute phone timer to check in. Start the separate 30-minute release timer at the cooker’s cycle end if using the timed option. Wait for the float valve before opening. A fuller or fattier batch can take longer.`,
    `Vegetable timing per batch from Start: about ${minuteRange(vegetablePressurize)} min to pressurize in hot broth, ${vegetableTimeline.cook} min on High, and about ${minuteRange(vegetableTimeline.release)} min for a quick release when suitable, or roughly ${vegetableMinutes[0]}–${vegetableMinutes[1]} min total. The 12-minute phone timer is a check-in. Use the cooker’s end-of-cycle signal to time the release. Allow extra time for full natural release and wait for the float valve to drop.`,
    several
      ? `For each batch, also allow ${prepMinutes[0]}–${prepMinutes[1]} min for prep, searing, and building the braise, and about ${finishMinutes[0]}–${finishMinutes[1]} min for the gravy and rest, plus about ${washMinutes} min to wash and reload the pot between batches, or about ${allHours} hours in all. Add time if the beef needs more cooking. Keep the same beef cook time for pieces about 2–2½ inches thick.`
      : `For one batch, also allow ${prepMinutes[0]}–${prepMinutes[1]} min for prep, searing, and building the braise, and about ${finishMinutes[0]}–${finishMinutes[1]} min for the gravy and rest. Add time for extra batches or if the beef needs more cooking. Keep the same beef cook time for pieces about 2–2½ inches thick.`,
    adjusted
      ? `Scaling: the salt is 0.7% of the roast weight, and everything else follows the roast. This adjusted batch is an estimate that hasn’t been cooked yet. It trims the stock to the ${pot.minimumLiquidMl} mL minimum so up to about ${poundsAndKilos(limit.adjusted!.maxGrams)} of roast fits one pot, and the more concentrated broth needs less reduction. Check that the loaded pot is at or below PC MAX before sealing, and split the roast if it is too full.${several ? ` Every amount on this card is for one batch, so shop for ${count} batches.` : ""}`
      : `Scaling: the salt is 0.7% of the roast weight, and everything else follows the roast. The stock follows it too but never drops below the ${pot.minimumLiquidMl} mL the ${pot.short} needs${extraStockForPot
        ? `. That is about ${gramText(extraStockForPot)} more stock than a ${several ? "batch" : "roast"} of this size calls for`
        : ""}${thinBroth ? ", so this batch’s broth is thinner than tested and the gravy needs longer to reduce" : ""}. One pot holds about ${onePotText(limit.maxGrams)} of roast as written, an estimate of the beef, aromatics, and stock at PC MAX. Past that, the roast splits into equal batches with the same pieces, 60 minutes, and ${pot.minimumLiquidMl} mL stock minimum.${several ? ` Every amount on this card is for one batch, so shop for ${count} batches.` : ""}`,
  ].join("\n\n");

  const poundsLabel = `${poundNumber(totalGrams / gramsPerPound)} lb`;
  // "An 8 lb roast", "an 11 lb roast", "a 5 lb roast".
  const article = /^(?:8|11(?!\d)|18(?!\d))/.test(poundsLabel) ? "An" : "A";
  return {
    description: `${article} ${poundsLabel} chuck roast${several ? `, cooked in ${count} batches,` : ""} with an overnight dry brine, Yukon Gold potatoes, carrots, and beef gravy. Allow 12–24 hours to brine and about ${batchHours} hours on cooking day for ${several ? "each batch" : "one batch"}.`,
    yield: several ? `${servings} per batch · ${count} batches` : servings,
    ingredients: [
      ingredientHeading("Dry brine"), roast, salt,
      ingredientHeading("Braise"), oil, onion, celery, garlic, paste, stock, ...braiseSeasonings,
      ingredientHeading("Vegetables"), potatoes, carrots,
      ingredientHeading("Gravy"), cornstarch, slurryWater, butter, vinegar,
    ],
    steps,
    notes,
    ...adjusted ? { release: "Beef: full natural release" } : {},
    ...chosenVessel ? { equipment: potEquipment(equipmentLine, chosenVessel) } : {},
  };
}

/** Version 8: the previous version's settings with the staged list, tappable amounts, and batch plan. */
export const stagedPotRoast = (previous: Entry): Entry => ({
  ...previous,
  ...scalePotRoastByStage(defaultPotRoastGrams),
  change: "December 20, 2026: Grouped the ingredients by stage (dry brine, braise, vegetables, gravy), gave every line grams with spoons, cups, or counts, and moved the amounts out of the directions: tap a highlighted ingredient to see them. Added a batch plan: about 5.3 lb (2.4 kg) of roast fits one pot as written, and about 5.6 lb (2.5 kg) with the stock trimmed. The 5 lb batch cooks the same food.",
});

/** Version 9: the same card in the 6-quart, and worked out for the 8-quart when the cook picks it. */
export const potAwarePotRoast = (previous: Entry): Entry => ({
  ...previous,
  ...scalePotRoastByStage(defaultPotRoastGrams, "tested", defaultVesselId),
  change: "December 24, 2026: Added the pot choice. The card works out the stock and broth minimum, the one-pot limits, the batches, and the time estimates for the 6-quart or the 8-quart Instant Pot Pro. The 8-quart needs at least 500 mL of thin liquid for each pressure cook and holds about 7 lb (3.2 kg) of roast as written, or about 7.4 lb (3.4 kg) with the stock trimmed. Its figures are calculated and stay estimates until a cook in it is recorded. In the 6-quart the card is unchanged.",
});
