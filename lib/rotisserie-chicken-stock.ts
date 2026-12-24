import { gramText, kitchenNumber } from "./kitchen-measures";
import { mention } from "./recipe-text";
import type { Entry } from "./recipes";
import { defaultVesselId, minuteRange, potEquipment, potMinutes, scaleFill, type MinuteRange, type VesselId } from "./vessels";

export const rotisserieChickenStockId = "rotisserie-chicken-carcass-stock";
export type CarcassCount = 1 | 2;
/** The version with the 1 or 2 carcass choice. It opens on 1. */
export const carcassChoiceVersion = 1;
/** Version 2 keeps the same choice and points to the water amount from the directions. */
export const stagedCarcassVersion = 2;
/** Version 3 keeps both and works the card out for the pot it cooks in. */
export const potCarcassVersion = 3;
export const isCarcassChoiceVersion = (version: number) =>
  version === carcassChoiceVersion || version === stagedCarcassVersion || version === potCarcassVersion;
export const stockMinutes = 90;

/** The pots whose figures are Version 3's own: the 6-quart it is written for. A later version that records a cook in another pot gets its own list. */
export const rotisserieChickenStockCookedIn: readonly VesselId[] = ["pro-6"];

type Times = {
  /** Estimated minutes from Start to pressure, and from the cycle's end to the float valve dropping. */
  pressurize: MinuteRange;
  release: MinuteRange;
};
/** One batch in the 6-quart pot, with its water in grams. */
type Batch = Times & { carcass: string; water: number };

// The anchor is the picked carcass, counted whole: how much meat comes off decides its weight,
// so the line says what to weigh instead of giving grams. The water is what covers it below
// PC MAX in the 6-quart pot, so two carcasses get only 2 more cups and a richer stock. The
// optional vegetables and spices season the water and stay the same.
const batches: Record<CarcassCount, Batch> = {
  1: {
    carcass: "1 picked Costco rotisserie chicken carcass with its skin, cartilage, and scraps, plus the container juices and jelly (weight varies; weigh them together to record it)",
    water: 1900,
    pressurize: [20, 30],
    release: [30, 45],
  },
  2: {
    carcass: "2 picked Costco rotisserie chicken carcasses with their skin, cartilage, and scraps, plus the container juices and jelly (weight varies; weigh them together to record it)",
    water: 2400,
    pressurize: [25, 35],
    release: [35, 60],
  },
};

// Version 3 (December 24, 2026) works the same card out for the pot it cooks in. The two water
// amounts are set by different things. One carcass takes what covers its bones. With every optional
// vegetable that load is at most about 3,215 mL by the card's own weights, under the 3,750 mL at
// the 6-quart pot's PC MAX, so the line doesn't set it and it is the same in every pot. Two would
// take twice the water, and PC MAX is what stops them at 2,400 g in the 6-quart, so theirs follows
// the pot's line.

/** The grams of water for one batch in this pot, never more than 1,900 g a carcass. */
export const stockWaterGrams = (count: CarcassCount, vesselId: VesselId = defaultVesselId) => count === 1
  ? batches[1].water
  : Math.min(Math.round(scaleFill(batches[2].water, vesselId)), 2 * batches[1].water);

/** The bones and vegetables hold some water back: both 6-quart yields are the water less up to this much a carcass. */
const heldBackGrams = 200;
/** US cups of water or stock to the nearest ½, such as "8½". */
const usCups = (grams: number) => kitchenNumber(grams / 236.588, 2);
const liters = (grams: number) => Math.round(grams / 100) / 10;

/** One batch as this pot cooks it: the water, the yield, and the time estimates. */
function potBatch(count: CarcassCount, vesselId: VesselId) {
  const { carcass, pressurize, release } = batches[count];
  const most = stockWaterGrams(count, vesselId);
  const least = most - heldBackGrams * count;
  // A pot with more water than the 6-quart card ever pours has no times of its own yet.
  const biggerLoad = most > batches[2].water;
  const estimate = (range: MinuteRange) => potMinutes(range, vesselId, rotisserieChickenStockCookedIn, biggerLoad);
  return {
    carcass,
    water: `${gramText(most)} (about ${usCups(most)} US cups)`,
    yield: `About ${liters(least)}–${liters(most)} L (${usCups(least)}–${usCups(most)} US cups) ${count === 1 ? "" : "richer "}stock`,
    pressurize: estimate(pressurize),
    release: estimate(release),
  };
}

/** Such as "2 hours", "1 hour 45 minutes", or "2 hours 10 minutes". */
function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const hourText = hours ? `${hours} hour${hours > 1 ? "s" : ""}` : "";
  return [hourText, rest ? `${rest} minutes` : ""].filter(Boolean).join(" ");
}

/** Minutes from Start: pressurizing, the High cycle, and full natural release. */
export function stockTimeline(count: CarcassCount, vesselId: VesselId = defaultVesselId) {
  const fromStart = ({ pressurize, release }: Times): MinuteRange =>
    [pressurize[0] + stockMinutes + release[0], pressurize[1] + stockMinutes + release[1]];
  const [low, high] = fromStart(potBatch(count, vesselId));
  // The phone check-in falls near the middle of the window, to the nearest 5 minutes. It goes by
  // the card's own window, so it doesn't move when a pot the card hasn't been cooked in widens it.
  const [cardLow, cardHigh] = fromStart(batches[count]);
  const checkIn = Math.round((cardLow + cardHigh) / 10) * 5;
  return { low, high, checkIn };
}

const tapHint = "Tap a highlighted ingredient in the directions to see its amount.";

/**
 * In a pot other than the 6-quart, two carcasses are the size the card is written for, not what the
 * pot holds. The card records no dated cook at either count, so it doesn't call them tested.
 */
const writtenMost = "the most this card is written for";

export const carcassChoiceHelp = (count: CarcassCount, version = carcassChoiceVersion, vesselId: VesselId = defaultVesselId) => {
  const staged = version >= stagedCarcassVersion;
  const sixQuart = vesselId === defaultVesselId;
  const { water } = potBatch(count, vesselId);
  return count === 1
    ? `One carcass with ${water} water. ${!staged ? "" : sixQuart ? "One batch holds up to 2 carcasses. " : `One batch takes up to 2 carcasses, ${writtenMost}. `}Ingredients, directions, and timing update.${staged ? ` ${tapHint}` : ""}`
    : `Two carcasses with ${water} water make a richer stock and fill the pot: stop at PC MAX if the water reaches it first. ${staged
      ? `${sixQuart ? "That is the most one batch holds" : `Two is ${writtenMost}`}, so cook three or more carcasses in batches of 1 or 2. Ingredients, directions, and timing update. ${tapHint}`
      : "Cook more in batches of 1 or 2."}`;
};

const optionalAromatics = [
  "About 150 g (1 medium) yellow onion, halved",
  "About 75 g (1 medium) carrot, halved",
  "About 40 g (1 stalk) celery, halved",
  "About 150–250 g (2–3 US cups, loosely packed) saved vegetable scraps, such as onion ends and skins, carrot peels, and celery ends and leaves",
  "About 0.3 g (2 dried bay leaves)",
  "About 1 g (½ tsp) whole black peppercorns",
];

const stockEquipment = "6-quart Instant Pot Pro, tongs or a slotted spoon, fine-mesh strainer, large bowl, and shallow containers";

/**
 * The card for one or two picked carcasses. Version 2 shows the water, the carcass, and the optional
 * aromatics in popovers from the steps instead of repeating the water amount in the directions.
 * Version 3 passes the pot the cook chose, and in the 6-quart it reads the same as Version 2.
 */
export function scaleRotisserieChickenStock(count: CarcassCount, version = carcassChoiceVersion, chosenVessel?: VesselId) {
  const vesselId = chosenVessel ?? defaultVesselId;
  const sixQuart = vesselId === defaultVesselId;
  const staged = version >= stagedCarcassVersion;
  const batch = potBatch(count, vesselId);
  const one = count === 1;
  const timeline = stockTimeline(count, vesselId);
  const total = `${duration(timeline.low)} to ${duration(timeline.high)}`;
  const checkIn = duration(timeline.checkIn).replaceAll(" ", "-").replace(/s(?=-|$)/g, "");
  const water = `${batch.water} cold water`;
  const point = (label: string, lines: string[]) => staged ? mention(label, lines) : label;
  const [waterForOne, waterForTwo] = [stockWaterGrams(1, vesselId), stockWaterGrams(2, vesselId)];
  const moreCups = usCups(waterForTwo - waterForOne);
  // A bigger pot gives two carcasses more water than the 6-quart does, so there the stock is only a
  // little richer than one carcass's and the same vegetables taste milder in it.
  const twoCarcasses = sixQuart
    ? `so the stock is richer and gels more reliably. The optional vegetables and spices stay the same: they season the water, which grows only ${moreCups} cups.`
    : `so the stock is a little richer and gels more reliably. The optional vegetables and spices stay the same, so with ${moreCups} more cups of water they taste milder.`;
  const mostPerBatch = !sixQuart ? `Two is ${writtenMost}` : staged ? "Two fill the pot and are the most one batch holds" : "Two fill the pot";
  return {
    ...chosenVessel ? { equipment: potEquipment(stockEquipment, chosenVessel) } : {},
    description: `Stock from ${one ? "the picked carcass of one Costco rotisserie chicken" : "the picked carcasses of two Costco rotisserie chickens"}: bones, skin, and the container juices pressure-cooked in water, with no added salt. Allow about 10 minutes to load the pot and about ${total} from Start, plus time to strain and cool.`,
    yield: batch.yield,
    release: `Full natural release, about ${minuteRange(batch.release)} min`,
    ingredients: [batch.carcass, water],
    optionalIngredients: [...optionalAromatics],
    steps: [
      `Pick the chicken. Pull off the meat you want to eat and refrigerate it within 2 hours of buying the chicken. Keep ${point(`the bones, skin, cartilage, wing tips, and every bit of juice and jelly from the container${one ? "" : "s"}`, [batch.carcass])} for the stock. If you won’t cook the stock right away, refrigerate or freeze the ${one ? "carcass" : "carcasses"} too.`,
      `Load the pot. Break ${point(one ? "the carcass" : "the carcasses", [batch.carcass])} apart at the joints, snap the ${one ? "backbone so it lies" : "backbones so they lie"} flat in the inner pot, and crack any leg bones you can. Add the container juices and jelly and ${point("any of the optional vegetables, scraps, bay leaves, and peppercorns", optionalAromatics)}. Pour in ${staged ? mention("the cold water", [water]) : water}. It should just cover the bones and stay below PC MAX${one ? "" : ", so stop at the line if the water reaches it first"}. Don’t add salt: the rotisserie chicken is already salted.`,
      `Pressure cook. Lock the lid and set the switch to Seal. Choose Pressure Cook · Custom · High for ${stockMinutes} minutes. Set Keep Warm and Reminder Off. Press Start and set a ${checkIn} phone check-in.`,
      `Release naturally. When pressure cooking ends, leave the switch on Seal and let the pressure drop on its own, about ${minuteRange(batch.release)} minutes. Don’t vent: venting makes the stock boil hard and turn cloudy, and a full pot of fatty stock can spit through the valve. Open only after the float valve drops.`,
      "Strain. Lift out the bones and vegetables with tongs or a slotted spoon, then pour the stock through a fine-mesh strainer into a large bowl. Discard the solids.",
      "Cool and store. Cool the stock quickly in an ice-water bath or divided into shallow containers, and refrigerate it within 2 hours. After chilling, lift off the fat and save it for sautéing if you like. Keep refrigerated for 3–4 days, or freeze in 1- and 2-cup portions for 2–3 months for best quality, leaving about 2.5 cm (1 inch) of headspace so jars don’t crack. Bring it to a boil before using.",
    ],
    notes: [
      `Timing from Start (estimates): about ${minuteRange(batch.pressurize)} minutes to pressurize, ${stockMinutes} minutes on High, and about ${minuteRange(batch.release)} minutes for full natural release, or roughly ${total}. The ${checkIn} phone timer is a check-in; the float valve tells you when the lid can open. A frozen carcass takes longer to reach pressure.`,
      `Why ${stockMinutes} minutes: Costco carcass stocks online run from 30 minutes to 2 hours on High. Chris Young puts 90 minutes at about 7–8 hours of simmering, and it matches the stock stage of the whole chicken card.`,
      `Two carcasses get ${gramText(waterForTwo)} of water instead of ${gramText(waterForOne)}, about all that fits below PC MAX, ${twoCarcasses}`,
      `Saving carcasses: refrigerate a picked carcass and cook it within 3–4 days, or freeze it and cook it from frozen with the same settings. ${mostPerBatch}, so cook more in batches of 1 or 2${staged ? " with fresh water in each" : ""}. Three may fit one batch with water only up to PC MAX, for a concentrated stock to thin with hot water (an untested estimate).`,
      "Salt: Costco brines and seasons the chicken, so the stock already has some salt. Don’t add any; salt the dish you make with it.",
      "Gel: the container jelly is gelatin the chicken has already given up, so add all of it. Chilled stock may set like jelly, and stock that stays liquid is still good.",
      "Vegetable scraps: freeze clean onion ends and skins, carrot peels, celery ends and leaves, and mushroom or parsley stems in a bag, and add them frozen in place of or with the fresh vegetables. Rinse off dirt. Onion skins mostly add color, and a mostly onion bag makes a sweeter stock. Skip potatoes, peppers, broccoli and other cabbage-family scraps, and anything moldy or slimy.",
      "Weight: a picked carcass with its skin and juices is roughly 550–800 g (an estimate; one weighed Costco chicken was 1,467 g whole with 811 g of meat).",
    ].join("\n\n"),
  };
}

export const rotisserieChickenStock: Entry = {
  title: "Rotisserie chicken carcass stock",
  category: "Soup",
  program: "Pressure Cook",
  mode: "Custom",
  pressure: "High",
  minutes: stockMinutes,
  keepWarm: "Off",
  finish: "Strain, cool quickly, and refrigerate within 2 hours",
  equipment: stockEquipment,
  ...scaleRotisserieChickenStock(1),
  change: "New card for stock from a picked Costco rotisserie chicken carcass, with a 1 or 2 carcass choice that starts on 1.",
  source: "https://www.dadcooksdinner.com/instant-pot-rotisserie-chicken-broth/",
  draft: "",
};

// Version 2 (December 20, 2026) moves the water amount out of the directions into a tappable
// ingredient. The carcass line stays without grams because carcasses vary, and its popover says what
// to weigh. Everything else, including the release, timeline, and phone check-in, is Version 1's.
export const stagedRotisserieChickenStock: Entry = {
  ...rotisserieChickenStock,
  ...scaleRotisserieChickenStock(1, stagedCarcassVersion),
  change: "December 20, 2026: Moved the water amount out of the directions. The carcass, the optional vegetables and spices, and the water are now highlighted in the directions: tap one to see its amount. The carcass line still has no weight because carcasses vary, so it says what to weigh. The amounts, 90-minute cook, release, and timeline are unchanged. The help and notes now say one batch holds at most two carcasses.",
};

/** Version 3: the same card in the 6-quart, and worked out for the 8-quart when the cook picks it. */
export const potAwareRotisserieChickenStock: Entry = {
  ...stagedRotisserieChickenStock,
  ...scaleRotisserieChickenStock(1, potCarcassVersion, defaultVesselId),
  change: "December 24, 2026: Added the pot choice. The card works out the water for two carcasses, the yield, and the time estimates for the 6-quart or the 8-quart Instant Pot Pro. In the 8-quart, two carcasses get about 3,200 g (13½ US cups) of water. One carcass keeps its 1,900 g, and a batch stays at the 1 or 2 carcasses the card is written for. The 8-quart figures are calculated and stay estimates until a cook in it is recorded. In the 6-quart the card is unchanged.",
};

/** Both batch sizes as the diary shows them in a pot, with the help under the carcass buttons, for the pot tests. */
export const rotisserieChickenStockPotSamples = (vessel: VesselId) => ([1, 2] as const).map((count) => ({
  label: `${count} ${count === 1 ? "carcass" : "carcasses"}`,
  entry: { ...potAwareRotisserieChickenStock, ...scaleRotisserieChickenStock(count, potCarcassVersion, vessel) },
  help: carcassChoiceHelp(count, potCarcassVersion, vessel),
}));
