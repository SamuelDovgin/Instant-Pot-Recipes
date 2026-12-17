import { aboutGrams, cloveCount, gramText, kitchenNumber, poundNumber, spoonMeasure } from "./kitchen-measures";
import type { Entry } from "./recipes";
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
