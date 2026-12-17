import { aboutGramRange, aboutGrams, cloveRange, cupMeasure, eggCount, gramRange, gramText, kitchenNumber, poundNumber, spoonMeasure, spoonRange } from "./kitchen-measures";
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

// Version 1 scales by the total raw meat. At 3.25 lb it reproduces the pasted amounts.
export function scaleSausageBeefMeatballs(meatGrams: number) {
  const factor = meatGrams / meatballReferenceGrams;
  const sausage = meatGrams * sausageShare;
  const beef = meatGrams - sausage;
  const milk = `${gramText(183 * factor)} (${cupMeasure(0.75 * factor)})`;
  const meatballs = meatballCount(meatGrams);
  const onion = kitchenNumber(0.75 * factor, 4);

  return {
    yield: `About ${meatballs} (2 tbsp, about 30 g each)`,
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
    steps: [
      `Soak the breadcrumbs. Combine the breadcrumbs and ${milk} milk in a large mixing bowl. Let them soak for 3–5 minutes.`,
      "Season. Add the eggs, Parmesan, garlic, onion, parsley, Italian seasoning, pepper, and salt. Mix thoroughly before adding the meat.",
      "Add the meat. Add the ground beef and sausage, removing any sausage casings. Mix gently until evenly combined, without overworking the meat.",
      `Shape. Roll about ${meatballs} of about 1½ inches, using roughly 2 tbsp (about 30 g) of the mixture for each.`,
      "Make ahead (optional). You can prepare the whole mixture the night before. Cover it tightly and refrigerate at 40°F (4°C) or below until you cook the next day.",
      "Air fry. Arrange the meatballs in a single layer on the crisper plate in the glass container, leaving space between them. Cook in batches rather than crowding them, and keep the meatballs that are waiting in the refrigerator. Put the PowerPod on, press MODE to select Air Fry, set 12 minutes, and press START/POWER.",
      "Flip and finish. When the 12 minutes are up, lift off the PowerPod and flip the meatballs with a silicone-tipped utensil. Replace the PowerPod and Air Fry 4–6 minutes more, for 16–18 minutes in all. Before removing them, check the largest meatballs with an instant-read thermometer: they’re done at 160°F (71°C). Smaller meatballs can get there sooner, so check one when you flip.",
      "Between loads. Set the hot container on a dry rack, pot holder, or cloth, never on a wet or cold surface. Ninja’s Crispi guide warns that sudden temperature changes can break the glass and says not to add cool or cold food to hot glassware, so let the container cool before loading the next batch of chilled meatballs.",
      "Warm the sauce. Meanwhile, warm the marinara separately on the stovetop.",
      "Simmer and serve. Transfer the cooked meatballs into the sauce and simmer gently for 5–10 minutes. Serve over pasta with extra Parmesan.",
    ],
    notes: [
      "Scaling: enter the total raw meat, sausage plus beef. The card was written for 1 lb hot Italian sausage and 2.25 lb ground beef (3.25 lb), and the sausage and beef lines keep that split. A split close to it works with the same binder and seasoning. With more sausage, use the low end of the salt, since the sausage is already seasoned. The meatballs stay at about 30 g and each load still takes 16–18 minutes, so a bigger batch only adds loads.",
      `Size: 2 tbsp of the mixture rolls into a 1½-inch meatball of about 30 g, about ${meatballs} from this batch. Larger 2-inch meatballs of about 60 g (¼ cup) make about half as many and take longer to reach 160°F (71°C). The recipe’s earlier estimate of 30–36 meatballs from 3.25 lb of meat fits that larger size.`,
      `No breadcrumbs? In their place, use ${about(90 * factor)} (${cupMeasure(3 * factor)}) torn fresh bread, ${cupMeasure(1.5 * factor)} crushed crackers, ${about(80 * factor)} (${cupMeasure(factor)}) quick oats, or ${cupMeasure(1.5 * factor)} crushed cornflakes. Soak fresh bread in the milk for 5 minutes and mash it before adding the rest.`,
      "Timing: about 15–20 minutes to mix and shape, then 16–18 minutes per Crispi load plus time for the glass to cool between loads, and 5–10 minutes in the sauce. The Crispi doesn’t need preheating.",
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
