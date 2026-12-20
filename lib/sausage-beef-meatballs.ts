import { aboutGramRange, aboutGrams, cloveRange, cupMeasure, eggCount, gramRange, gramText, kitchenNumber, poundNumber, spoonMeasure, spoonRange } from "./kitchen-measures";
import { ingredientHeading, mention } from "./recipe-text";
import type { Entry } from "./recipes";
import { sausageBeefMeatballsDraft } from "./sausage-beef-meatballs-draft";
import { gramsPerPound } from "./weight";

export const sausageBeefMeatballsId = "italian-sausage-beef-meatballs";

/** The pasted batch: 1 lb hot Italian sausage and 2.25 lb ground beef, raw. */
export const meatballReferenceGrams = 3.25 * gramsPerPound;
const sausageShare = 1 / 3.25;
/** About 2 tbsp of the mixture, rolled to 1½ inches. The count follows the meat; the size stays. */
export const meatballGrams = 30;

// Everything but the meat in the reference batch, by weight: eggs, breadcrumbs, milk, Parmesan,
// garlic, onion, parsley, Italian seasoning, pepper, and salt. The garlic and salt use the middle
// of their ranges. Panko weighs about 72 g less than dry breadcrumbs for the same 1½ cups.
const binderWithCrumbs = 150 + 162 + 183 + 100 + 16.5 + 110 + 11 + 1.8 + 1.725 + 3.75;
const binderWithPanko = binderWithCrumbs - (162 - 90);

// A weight in the middle of a sentence, such as "about 90 g".
const about = (grams: number) => aboutGrams(grams).replace(/^[AU]/, (letter) => letter.toLowerCase());

// Whole meatballs below 20 and the nearest 5 from there, since the scoop is only roughly 2 tbsp.
const roundCount = (count: number) => (count < 20 ? Math.max(1, Math.round(count)) : 5 * Math.round(count / 5));

/** "70–75 meatballs" for the 3.25 lb batch: panko makes the lighter mix, dry breadcrumbs the heavier. */
export function meatballCount(meatGrams: number) {
  const factor = meatGrams / meatballReferenceGrams;
  const low = roundCount((meatGrams + binderWithPanko * factor) / meatballGrams);
  const high = roundCount((meatGrams + binderWithCrumbs * factor) / meatballGrams);
  return `${low === high ? high : `${low}–${high}`} ${high === 1 ? "meatball" : "meatballs"}`;
}

// Version 2 follows the size actually rolled: about ¼ cup, with 16–20 in each Crispi load, so the
// 3.25 lb batch makes 32–40 in 2 loads. Its 2,140–2,215 g of mixture over 40–32 meatballs puts
// each one at about 55–70 g.
const quarterCupCounts = [32, 40];

/** "32–40 meatballs" for the 3.25 lb batch, and in proportion for any other weight. */
export function quarterCupMeatballCount(meatGrams: number) {
  const [low, high] = quarterCupCounts.map((count) => Math.max(1, Math.round((count * meatGrams) / meatballReferenceGrams)));
  return `${low === high ? high : `${low}–${high}`} ${high === 1 ? "meatball" : "meatballs"}`;
}

/** One Crispi load for every 1.625 lb of meat. A twentieth of a load more, about one meatball,
 * still fits in the last load, which keeps the 1,475 g preset at 2 loads. */
export function crispiLoadCount(meatGrams: number) {
  return Math.max(1, Math.ceil((2 * meatGrams) / meatballReferenceGrams - 0.05));
}

export function crispiLoads(meatGrams: number) {
  const loads = crispiLoadCount(meatGrams);
  return `${loads} ${loads === 1 ? "load" : "loads"}`;
}

// The amounts, the soaking step, and the breadcrumb substitutes for any total raw meat weight.
// Every version uses the same recipe; only the meatball size changes.
function batch(meatGrams: number) {
  const factor = meatGrams / meatballReferenceGrams;
  const sausage = meatGrams * sausageShare;
  const beef = meatGrams - sausage;
  const milk = `${gramText(183 * factor)} (${cupMeasure(0.75 * factor)})`;
  const onion = kitchenNumber(0.75 * factor, 4);

  return {
    ingredients: [
      `${gramText(sausage)} (${poundNumber(sausage / gramsPerPound)} lb) hot Italian sausage, casings removed`,
      `${gramText(beef)} (${poundNumber(beef / gramsPerPound)} lb) ground beef`,
      `${aboutGrams(150 * factor)} (${eggCount(3 * factor)})`,
      `${aboutGrams(162 * factor)} (${cupMeasure(1.5 * factor)}) dry breadcrumbs, or ${about(90 * factor)} (${cupMeasure(1.5 * factor)}) panko`,
      `${milk} milk`,
      `${aboutGrams(100 * factor)} (${cupMeasure(factor)}) grated Parmesan`,
      `${aboutGramRange(15 * factor, 18 * factor)} (${cloveRange(5 * factor, 6 * factor)}) garlic, minced`,
      `${aboutGrams(110 * factor)} (${onion ? `${onion} medium` : "under ¼ medium"}) onion, finely minced`,
      `${aboutGrams(11 * factor)} (${spoonMeasure(9 * factor)}) fresh parsley, chopped`,
      `${aboutGrams(1.8 * factor)} (${spoonMeasure(1.5 * factor)}) Italian seasoning`,
      `${aboutGrams(1.725 * factor)} (${spoonMeasure(0.75 * factor)}) ground black pepper`,
      `${gramRange(3 * factor, 4.5 * factor)} (${spoonRange(0.5 * factor, 0.75 * factor)}) iodized table salt`,
      "About 125 g (½ US cup) marinara sauce per serving, or as needed",
      "About 56 g (2 oz) dry pasta per serving, or as needed",
    ],
    soak: `Soak the breadcrumbs. Combine the breadcrumbs and ${milk} milk in a large mixing bowl. Let them soak for 3–5 minutes.`,
    substitutes: `No breadcrumbs? In their place, use ${about(90 * factor)} (${cupMeasure(3 * factor)}) torn fresh bread, ${cupMeasure(1.5 * factor)} crushed crackers, ${about(80 * factor)} (${cupMeasure(factor)}) quick oats, or ${cupMeasure(1.5 * factor)} crushed cornflakes. Soak fresh bread in the milk for 5 minutes and mash it before adding the rest.`,
  };
}

const season = "Season. Add the eggs, Parmesan, garlic, onion, parsley, Italian seasoning, pepper, and salt. Mix thoroughly before adding the meat.";
const addMeat = "Add the meat. Add the ground beef and sausage, removing any sausage casings. Mix gently until evenly combined, without overworking the meat.";
const makeAhead = "Make ahead (optional). You can prepare the whole mixture the night before. Cover it tightly and refrigerate at 40°F (4°C) or below until you cook the next day.";
const startAirFry = "Put the PowerPod on, press MODE to select Air Fry, set 12 minutes, and press START/POWER.";
const flipAndCheck = "Flip and finish. When the 12 minutes are up, lift off the PowerPod and flip the meatballs with a silicone-tipped utensil. Replace the PowerPod and Air Fry 4–6 minutes more, for 16–18 minutes in all. Before removing them, check the largest meatballs with an instant-read thermometer: they’re done at 160°F (71°C).";
const hotGlass = "Set the hot container on a dry rack, pot holder, or cloth, never on a wet or cold surface. Ninja’s Crispi guide warns that sudden temperature changes can break the glass";
const coldFood = "says not to add cool or cold food to hot glassware, so let the container cool before";
const warmSauce = "Warm the sauce. Meanwhile, warm the marinara separately on the stovetop.";
const simmer = "Simmer and serve. Transfer the cooked meatballs into the sauce and simmer gently for 5–10 minutes. Serve over pasta with extra Parmesan.";
const scaling = "Scaling: enter the total raw meat, sausage plus beef. The card was written for 1 lb hot Italian sausage and 2.25 lb ground beef (3.25 lb), and the sausage and beef lines keep that split. A split close to it works with the same binder and seasoning. With more sausage, use the low end of the salt, since the sausage is already seasoned.";

// Version 1 scales by the total raw meat. At 3.25 lb it reproduces the pasted amounts.
export function scaleSausageBeefMeatballs(meatGrams: number) {
  const { ingredients, soak, substitutes } = batch(meatGrams);
  const meatballs = meatballCount(meatGrams);

  return {
    yield: `About ${meatballs} (2 tbsp, about 30 g each)`,
    ingredients,
    steps: [
      soak,
      season,
      addMeat,
      `Shape. Roll about ${meatballs} of about 1½ inches, using roughly 2 tbsp (about 30 g) of the mixture for each.`,
      makeAhead,
      `Air fry. Arrange the meatballs in a single layer on the crisper plate in the glass container, leaving space between them. Cook in batches rather than crowding them, and keep the meatballs that are waiting in the refrigerator. ${startAirFry}`,
      `${flipAndCheck} Smaller meatballs can get there sooner, so check one when you flip.`,
      `Between loads. ${hotGlass} and ${coldFood} loading the next batch of chilled meatballs.`,
      warmSauce,
      simmer,
    ],
    notes: [
      `${scaling} The meatballs stay at about 30 g and each load still takes 16–18 minutes, so a bigger batch only adds loads.`,
      `Size: 2 tbsp of the mixture rolls into a 1½-inch meatball of about 30 g, about ${meatballs} from this batch. Larger 2-inch meatballs of about 60 g (¼ cup) make about half as many and take longer to reach 160°F (71°C). The recipe’s earlier estimate of 30–36 meatballs from 3.25 lb of meat fits that larger size.`,
      substitutes,
      "Timing: about 15–20 minutes to mix and shape, then 16–18 minutes per Crispi load plus time for the glass to cool between loads, and 5–10 minutes in the sauce. The Crispi doesn’t need preheating.",
    ].join("\n\n"),
  };
}

// Version 2 has the same amounts in 55–70 g (about ¼ cup) meatballs, with the Crispi loads counted.
export function scaleQuarterCupMeatballs(meatGrams: number) {
  const { ingredients, soak, substitutes } = batch(meatGrams);
  const meatballs = quarterCupMeatballCount(meatGrams);
  const oneLoad = crispiLoadCount(meatGrams) === 1;
  const loads = crispiLoads(meatGrams);

  return {
    yield: `About ${meatballs} (55–70 g, about ¼ cup each)`,
    ingredients,
    steps: [
      soak,
      season,
      addMeat,
      `Shape. Roll about ${meatballs} of about 2 inches, using 55–70 g (about ¼ cup) of the mixture for each.`,
      makeAhead,
      `Air fry. Arrange the meatballs in a single layer on the crisper plate in the glass container, 16–20 to a load. ${oneLoad
        ? "This batch fits in one load."
        : `This batch takes ${loads}, so keep the meatballs that are waiting in the refrigerator.`} ${startAirFry}`,
      `${flipAndCheck} If they aren’t there yet, Air Fry 2 minutes more and check again.`,
      oneLoad
        ? `After cooking. ${hotGlass}.`
        : `Between loads. ${hotGlass} and ${coldFood} the next load of chilled meatballs goes in.`,
      warmSauce,
      simmer,
    ],
    notes: [
      `${scaling} The meatballs stay at 55–70 g and each load still takes 16–18 minutes, so a bigger batch only adds loads.`,
      `Size: 55–70 g (about ¼ cup) of the mixture rolls into a meatball about 2 inches across, and a Crispi load holds 16–20 of them, so this batch makes about ${meatballs} in ${loads}. The pasted recipe called for 1½-inch meatballs of about 2 tbsp, which would make about twice as many and reach 160°F (71°C) sooner.`,
      substitutes,
      `Timing: about 15–20 minutes to mix and shape, then ${oneLoad
        ? "one Crispi load of 16–18 minutes"
        : `${loads} of 16–18 minutes each in the Crispi, with time for the glass to cool between them`}, and 5–10 minutes in the sauce. The Crispi doesn’t need preheating.`,
    ].join("\n\n"),
  };
}

export const sausageBeefMeatballs: Entry = {
  title: "Italian Sausage & Beef Meatballs — Ninja Crispi",
  category: "Main dish",
  description: "Hot Italian sausage and ground beef meatballs with Parmesan and a milk-soaked breadcrumb binder, air-fried in the Ninja Crispi and simmered in marinara. Allow 15–20 minutes to prep and 16–18 minutes per Crispi load. The mixture can be made the night before.",
  cookingMethod: "Other",
  program: "Air Fry",
  mode: "Custom",
  pressure: "Not applicable",
  minutes: 16,
  maxMinutes: 18,
  release: "Not applicable",
  keepWarm: "Not applicable",
  finish: "Flip at 12 min, then 4–6 min more. Done at 160°F (71°C).",
  equipment: "Ninja Crispi with its glass container and crisper plate, kitchen scale, large mixing bowl, saucepan, silicone-tipped tongs or spatula, and instant-read thermometer",
  ...scaleSausageBeefMeatballs(meatballReferenceGrams),
  change: "Added the April 28, 2026 Ninja Crispi recipe for 1 lb hot Italian sausage and 2.25 lb ground beef, with amounts in grams first, the yield recounted for 2 tbsp meatballs, a total meat weight input, and Ninja’s caution against cold food in hot glass.",
  source: "",
  draft: sausageBeefMeatballsDraft,
};

export const sausageBeefMeatballsQuarterCup: Entry = {
  ...sausageBeefMeatballs,
  description: "Hot Italian sausage and ground beef meatballs, about 2 inches across, with Parmesan and a milk-soaked breadcrumb binder, air-fried in the Ninja Crispi 16–20 at a time and simmered in marinara. Allow 15–20 minutes to prep and 16–18 minutes per Crispi load. The mixture can be made the night before.",
  ...scaleQuarterCupMeatballs(meatballReferenceGrams),
  change: "Changed to the size you roll: 55–70 g (about ¼ cup) per meatball, about 2 inches across, with 16–20 in each Crispi load. The 3.25 lb batch makes 32–40 in 2 loads, and the weight input shows how many loads a batch needs. If the largest meatballs aren’t at 160°F (71°C) after 18 minutes, Air Fry 2 minutes more. The amounts are the same as in Version 1.",
};

// Version 3 (December 20, 2026) groups Version 2's list by stage and moves the amounts out of the
// directions into tappable mentions. The amounts, the 55–70 g meatballs, and the Crispi loads are
// Version 2's. One mix covers the whole amount and the loads share it, so there is no batch limit.
export function scaleSausageBeefMeatballsByStage(meatGrams: number) {
  const factor = meatGrams / meatballReferenceGrams;
  const sausageGrams = meatGrams * sausageShare;
  const beefGrams = meatGrams - sausageGrams;
  const { yield: size, notes } = scaleQuarterCupMeatballs(meatGrams);
  const meatballs = quarterCupMeatballCount(meatGrams);
  const oneLoad = crispiLoadCount(meatGrams) === 1;
  const loads = crispiLoads(meatGrams);
  const onion = kitchenNumber(0.75 * factor, 4);

  const meat = [
    `${gramText(sausageGrams)} (${poundNumber(sausageGrams / gramsPerPound)} lb) hot Italian sausage, casings removed`,
    `${gramText(beefGrams)} (${poundNumber(beefGrams / gramsPerPound)} lb) ground beef`,
  ];
  const soak = [
    `${aboutGrams(162 * factor)} (${cupMeasure(1.5 * factor)}) dry breadcrumbs, or ${about(90 * factor)} (${cupMeasure(1.5 * factor)}) panko`,
    `${gramText(183 * factor)} (${cupMeasure(0.75 * factor)}) milk`,
  ];
  const mixIns = [
    `${aboutGrams(150 * factor)} (${eggCount(3 * factor)})`,
    `${aboutGrams(100 * factor)} (${cupMeasure(factor)}) grated Parmesan`,
    `${aboutGramRange(15 * factor, 18 * factor)} (${cloveRange(5 * factor, 6 * factor)}) garlic, minced`,
    `${aboutGrams(110 * factor)} (${onion ? `${onion} medium` : "under ¼ medium"}) onion, finely minced`,
    `${aboutGrams(11 * factor)} (${cupMeasure(3 * factor / 16)}) fresh parsley, chopped`,
    `${aboutGrams(1.8 * factor)} (${spoonMeasure(1.5 * factor)}) Italian seasoning`,
    `${aboutGrams(1.725 * factor)} (${spoonMeasure(0.75 * factor)}) ground black pepper`,
    `${gramRange(3 * factor, 4.5 * factor)} (${spoonRange(0.5 * factor, 0.75 * factor)}) iodized table salt`,
  ];
  const marinara = "About 125 g (½ US cup) marinara sauce per serving, or as needed";
  const pasta = "About 56 g (2 oz) dry pasta per serving, or as needed";

  return {
    yield: size,
    ingredients: [
      ingredientHeading("Meat"), ...meat,
      ingredientHeading("Soak"), ...soak,
      ingredientHeading("Mix-ins"), ...mixIns,
      ingredientHeading("To serve"), marinara, pasta,
    ],
    steps: [
      `Soak the breadcrumbs. Combine ${mention("the breadcrumbs and milk", soak)} in a large mixing bowl. Let them soak for 3–5 minutes.`,
      `Season. Add ${mention("the eggs, Parmesan, garlic, onion, parsley, Italian seasoning, pepper, and salt", mixIns)}. Mix thoroughly before adding the meat.`,
      `Add the meat. Add ${mention("the ground beef and sausage", meat)}, removing any sausage casings. Mix gently until evenly combined, without overworking the meat.`,
      `Shape. Roll about ${meatballs} of about 2 inches, using about ¼ cup of the mixture for each.`,
      makeAhead,
      `Air fry. Arrange the meatballs in a single layer on the crisper plate in the glass container, 16–20 to a load. ${oneLoad
        ? "This batch fits in one load."
        : `This batch takes ${loads}, so keep the meatballs that are waiting in the refrigerator.`} ${startAirFry}`,
      `${flipAndCheck} If they aren’t there yet, Air Fry 2 minutes more and check again.`,
      oneLoad
        ? `After cooking. ${hotGlass}.`
        : `Between loads. ${hotGlass} and ${coldFood} the next load of chilled meatballs goes in.`,
      `Warm the sauce. Meanwhile, warm ${mention("the marinara", [marinara])} separately on the stovetop.`,
      `Simmer and serve. Transfer the cooked meatballs into the sauce and simmer gently for 5–10 minutes. Serve over ${mention("pasta", [pasta])} with extra Parmesan.`,
    ],
    notes,
  };
}

export const stagedSausageBeefMeatballs: Entry = {
  ...sausageBeefMeatballsQuarterCup,
  ...scaleSausageBeefMeatballsByStage(meatballReferenceGrams),
  change: "December 20, 2026: Grouped the ingredients by stage (meat, soak, mix-ins, to serve) and moved the amounts out of the directions: tap a highlighted ingredient to see its amounts. The amounts, the 55–70 g meatballs, and the 2 Crispi loads for the 3.25 lb batch are the same as in Version 2.",
};
