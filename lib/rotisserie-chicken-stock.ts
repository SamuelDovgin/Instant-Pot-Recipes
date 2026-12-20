import type { Entry } from "./recipes";

export const rotisserieChickenStockId = "rotisserie-chicken-carcass-stock";
export type CarcassCount = 1 | 2;
/** The version with the 1 or 2 carcass choice. It opens on 1. */
export const carcassChoiceVersion = 1;
export const stockMinutes = 90;

type Range = [low: number, high: number];
type Batch = {
  carcass: string;
  water: string;
  yield: string;
  /** Estimated minutes from Start to pressure, and from the cycle's end to the float valve dropping. */
  pressurize: Range;
  release: Range;
};

// The anchor is the picked carcass, counted whole: how much meat comes off decides its weight,
// so the line says what to weigh instead of giving grams. The water is what covers it below
// PC MAX in the 6-quart pot, so two carcasses get only 2 more cups and a richer stock. The
// optional vegetables and spices season the water and stay the same.
const batches: Record<CarcassCount, Batch> = {
  1: {
    carcass: "1 picked Costco rotisserie chicken carcass with its skin, cartilage, and scraps, plus the container juices and jelly (weight varies; weigh them together to record it)",
    water: "1,900 g (about 8 US cups)",
    yield: "About 1.7–1.9 L (7–8 US cups) stock",
    pressurize: [20, 30],
    release: [30, 45],
  },
  2: {
    carcass: "2 picked Costco rotisserie chicken carcasses with their skin, cartilage, and scraps, plus the container juices and jelly (weight varies; weigh them together to record it)",
    water: "2,400 g (about 10 US cups)",
    yield: "About 2–2.4 L (8½–10 US cups) richer stock",
    pressurize: [25, 35],
    release: [35, 60],
  },
};

const range = ([low, high]: Range) => `${low}–${high}`;

/** Such as "2 hours", "1 hour 45 minutes", or "2 hours 10 minutes". */
function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  const hourText = hours ? `${hours} hour${hours > 1 ? "s" : ""}` : "";
  return [hourText, rest ? `${rest} minutes` : ""].filter(Boolean).join(" ");
}

/** Minutes from Start: pressurizing, the High cycle, and full natural release. */
export function stockTimeline(count: CarcassCount) {
  const { pressurize, release } = batches[count];
  const low = pressurize[0] + stockMinutes + release[0];
  const high = pressurize[1] + stockMinutes + release[1];
  // The phone check-in falls near the middle of the window, to the nearest 5 minutes.
  const checkIn = Math.round((low + high) / 10) * 5;
  return { low, high, checkIn };
}

export const carcassChoiceHelp = (count: CarcassCount) => count === 1
  ? `One carcass with ${batches[1].water} water. Ingredients, directions, and timing update.`
  : `Two carcasses with ${batches[2].water} water make a richer stock and fill the pot: stop at PC MAX if the water reaches it first. Cook more in batches of 1 or 2.`;

/** The card for one or two picked carcasses. */
export function scaleRotisserieChickenStock(count: CarcassCount) {
  const batch = batches[count];
  const one = count === 1;
  const timeline = stockTimeline(count);
  const total = `${duration(timeline.low)} to ${duration(timeline.high)}`;
  const checkIn = duration(timeline.checkIn).replaceAll(" ", "-").replace(/s(?=-|$)/g, "");
  return {
    description: `Stock from ${one ? "the picked carcass of one Costco rotisserie chicken" : "the picked carcasses of two Costco rotisserie chickens"}: bones, skin, and the container juices pressure-cooked in water, with no added salt. Allow about 10 minutes to load the pot and about ${total} from Start, plus time to strain and cool.`,
    yield: batch.yield,
    release: `Full natural release, about ${range(batch.release)} min`,
    ingredients: [
      batch.carcass,
      `${batch.water} cold water`,
    ],
    optionalIngredients: [
      "About 150 g (1 medium) yellow onion, halved",
      "About 75 g (1 medium) carrot, halved",
      "About 40 g (1 stalk) celery, halved",
      "About 150–250 g (2–3 US cups, loosely packed) saved vegetable scraps, such as onion ends and skins, carrot peels, and celery ends and leaves",
      "About 0.3 g (2 dried bay leaves)",
      "About 1 g (½ tsp) whole black peppercorns",
    ],
    steps: [
      `Pick the chicken. Pull off the meat you want to eat and refrigerate it within 2 hours of buying the chicken. Keep the bones, skin, cartilage, wing tips, and every bit of juice and jelly from the container${one ? "" : "s"} for the stock. If you won’t cook the stock right away, refrigerate or freeze the ${one ? "carcass" : "carcasses"} too.`,
      `Load the pot. Break the ${one ? "carcass" : "carcasses"} apart at the joints, snap the ${one ? "backbone so it lies" : "backbones so they lie"} flat in the inner pot, and crack any leg bones you can. Add the container juices and jelly and any of the optional vegetables, scraps, bay leaves, and peppercorns. Pour in ${batch.water} cold water. It should just cover the bones and stay below PC MAX${one ? "" : ", so stop at the line if the water reaches it first"}. Don’t add salt: the rotisserie chicken is already salted.`,
      `Pressure cook. Lock the lid and set the switch to Seal. Choose Pressure Cook · Custom · High for ${stockMinutes} minutes. Set Keep Warm and Reminder Off. Press Start and set a ${checkIn} phone check-in.`,
      `Release naturally. When pressure cooking ends, leave the switch on Seal and let the pressure drop on its own, about ${range(batch.release)} minutes. Don’t vent: venting makes the stock boil hard and turn cloudy, and a full pot of fatty stock can spit through the valve. Open only after the float valve drops.`,
      "Strain. Lift out the bones and vegetables with tongs or a slotted spoon, then pour the stock through a fine-mesh strainer into a large bowl. Discard the solids.",
      "Cool and store. Cool the stock quickly in an ice-water bath or divided into shallow containers, and refrigerate it within 2 hours. After chilling, lift off the fat and save it for sautéing if you like. Keep refrigerated for 3–4 days, or freeze in 1- and 2-cup portions for 2–3 months for best quality, leaving about 2.5 cm (1 inch) of headspace so jars don’t crack. Bring it to a boil before using.",
    ],
    notes: [
      `Timing from Start (estimates): about ${range(batch.pressurize)} minutes to pressurize, ${stockMinutes} minutes on High, and about ${range(batch.release)} minutes for full natural release, or roughly ${total}. The ${checkIn} phone timer is a check-in; the float valve tells you when the lid can open. A frozen carcass takes longer to reach pressure.`,
      `Why ${stockMinutes} minutes: Costco carcass stocks online run from 30 minutes to 2 hours on High. Chris Young puts 90 minutes at about 7–8 hours of simmering, and it matches the stock stage of the whole chicken card.`,
      `Two carcasses get ${batches[2].water.replace(/ \(.*/, "")} of water instead of ${batches[1].water.replace(/ \(.*/, "")}, about all that fits below PC MAX, so the stock is richer and gels more reliably. The optional vegetables and spices stay the same: they season the water, which grows only 2 cups.`,
      "Saving carcasses: refrigerate a picked carcass and cook it within 3–4 days, or freeze it and cook it from frozen with the same settings. Two fill the pot, so cook more in batches of 1 or 2. Three may fit one batch with water only up to PC MAX, for a concentrated stock to thin with hot water (an untested estimate).",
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
  equipment: "6-quart Instant Pot Pro, tongs or a slotted spoon, fine-mesh strainer, large bowl, and shallow containers",
  ...scaleRotisserieChickenStock(1),
  change: "New card for stock from a picked Costco rotisserie chicken carcass, with a 1 or 2 carcass choice that starts on 1.",
  source: "https://www.dadcooksdinner.com/instant-pot-rotisserie-chicken-broth/",
  draft: "",
};
