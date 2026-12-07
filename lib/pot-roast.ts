import type { Entry } from "./recipes";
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
