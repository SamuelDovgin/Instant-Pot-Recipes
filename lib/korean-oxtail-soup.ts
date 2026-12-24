import { batchPlanLabel, planBatches, splitBatches, type BatchLimit, type BatchPlanId } from "./batch-plan";
import type { Entry } from "./recipes";
import { cloveCount, cupRange, gramsWithSpoons, gramText, kitchenNumber, spoonMeasure, waterCups, waterQuarts } from "./kitchen-measures";
import { koreanOxtailSoupDraft, koreanOxtailSoupRedRadishDraft, koreanOxtailSoupServeFirstDraft } from "./korean-oxtail-soup-draft";
import { ingredientHeading, mention } from "./recipe-text";
import { defaultVesselId, fillRatio, largestBatch, minuteRange, potEquipment, potMinutes, scaleFill, vessels, type MinuteRange, type VesselId } from "./vessels";
import { gramsPerPound } from "./weight";

export const koreanOxtailSoupId = "korean-oxtail-soup";

// Version 1 is the radish alternative, Version 2 the half batches, and Version 3 the final
// whole-package recipe from the source notes. Version 4 is Version 3 with an oxtail weight
// scaler. Versions 5 and 6 use red radishes and a second extraction, with Version 6 serving
// the first broth early.
// The diary opens the latest version by default.

const equipment = "6-quart Instant Pot Pro, 8-quart or larger stockpot for parboiling (optional), colander, tongs, fine-mesh strainer, ladle, and food thermometer";

const wholePackage = "1,955 g (4.31 lb, one Costco package) frozen bone-in beef oxtail";
const parboilingWater = "About 3,000–4,000 g (3–4 US quarts) water for parboiling, enough to cover; discarded";
const cookingWater = "Up to about 1,800 g (about 7½ US cups) cold water for pressure cooking, stopping at the PC MAX line";
const dilutingWater = "Up to about 1,000 g (about 4¼ US cups) water to dilute after cooking, plus any cooking water that didn’t fit";
const greenOnions = "About 90 g (6 medium) green onions, trimmed and divided: about 45 g white and pale green parts for cooking and 45 g green tops for serving";
const ginger = "About 1 g (½ tsp) pure ground or granulated dried ginger (optional)";
const salt = "9 g (about 1½ tsp) fine table salt to start, plus more to taste";
const pepper = "About 1.2 g (½ tsp) ground black pepper, plus more at the table";

const servingExtras = [
  "About 20 g (¾ oz) dried sweet potato glass noodles (dangmyeon) per bowl",
  "About 400–600 g (2–3 US cups) uncooked short-grain white rice, for serving",
  "About 300–450 g (2–3 US cups) kimchi or kkakdugi (cubed radish kimchi), for serving",
  "About 12 g (2 tbsp) gochugaru, for the spicy paste",
  "About 18 g (1 tbsp) soy sauce, for the spicy paste",
  "About 14 g (1 tbsp) toasted sesame oil, for the spicy paste",
  "About 3 g (1 clove) garlic, minced, for the spicy paste",
];

const thaw = "Thaw just enough to separate. Seal the package in a leakproof bag if needed and submerge it in cold tap water, changing the water every 30 minutes, until the pieces can be pried apart, about 30–60 minutes or longer. Separate the pieces and trim off any thick slabs of external fat. Cook the oxtail right away. Don’t thaw it on the counter or in hot water, and don’t refreeze meat thawed this way before cooking it.";
const prepAromatics = "Prep the aromatics. Peel and halve the onion and peel the garlic. Trim the green onions, then cut the white and pale green parts (about 45 g) into 2-inch lengths for the pot. Thinly slice the green tops (about 45 g) and refrigerate them for serving.";
const parboil = "Parboil. Put the oxtail in a stockpot of 8 quarts or more and cover it with cold water. Bring it to a boil over high heat, which takes about 20–30 minutes. Once it boils, start a 15-minute timer, or 10 minutes if the pieces had fully thawed. Without a stockpot, parboil in two batches in the Instant Pot with the lid off: select Sauté, choose High, set the time to 45 minutes, and keep the pot no more than about half full so the foam can’t boil over.";
const drain = "Drain and rinse. Drain the oxtail in a colander and discard the water, which isn’t used in the soup. Gently rinse or wipe off the foam and grey bits without splashing. Wash the pot and anything the raw meat touched.";
const load = "Load the pot. Arrange the oxtail in the clean inner pot without forcing the pieces in. Add the onion, garlic, green onion whites, and ginger if using. Measure 1,800 g (about 7½ US cups) of cold water and pour it in until it’s used up or the contents reach the PC MAX line, whichever comes first. Use at least 375 g. Save any water that’s left for diluting. If the oxtail and aromatics alone reach PC MAX, cook the half batches in Version 2 instead.";
const icyRule = "Select Pressure Cook, Custom, High, and 60 minutes, or 70 minutes if the meat next to the bone in the thickest piece was still icy after parboiling. Turn Keep Warm and Reminder off.";
const pressureCook = `Pressure cook. Lock the lid and set the steam-release switch to Seal. ${icyRule} Press Start and set a phone check-in for 1 hour 50 minutes, or 2 hours 5 minutes for the 70-minute cook.`;
const noVent = "the Pro manual calls for natural release after soups and warns against quick release for fatty foods";
const release = `Release the pressure naturally. When the display shows End, leave the switch on Seal until the float valve drops, about 30–45 minutes and sometimes longer. Don’t vent this pot: ${noVent}, and a full pot of fatty broth can spray from the valve. If the float valve is still up at the check-in, look again every 10 minutes. Open the lid only once the float valve is down, tilting it away from you.`;
const checkMeat = "Check the meat. Lift out the largest piece with tongs. The meat should be well above 145°F (63°C) and pull easily from the bone. If it’s still firm, make sure the pot holds at least 375 g of liquid, lock the lid, pressure cook on High for another 10–15 minutes, and let the pressure release naturally again.";
const strainAndDilute = "Strain, skim, and dilute. Move the oxtail to a bowl and cover it. Scoop out and discard the onion and green onions, and the garlic unless you want to eat it. For a clearer broth, pour it through a fine-mesh strainer. Skim off as much fat as you like. Stir in the saved water a little at a time, tasting as you go, until the broth tastes rich but not heavy. That’s up to about 1,000 g more, or about 2,800 g of water in all, and you may not need all of it. Select Sauté, choose High, and bring the broth to a boil.";
const milkyBroth = "Optional milky broth. With the meat still out, boil the broth hard with the lid off for 20–30 minutes on Sauté High, with the Sauté time set to 30 minutes. Top up with hot water as it reduces and watch for boil-over. The broth turns cloudier and whiter, though how white depends on the bones and fat. Skip this step for a clear broth.";
const substituteSimmer = "If using a radish substitute, simmer it in the broth until tender first: about 10 minutes for turnips or carrots and 5 for napa cabbage or leeks.";
const seasonToTaste = (start: string, total: string) => `Return the oxtail and heat it through at a simmer. Stir in ${start}, and MSG if using, then taste and add more salt a little at a time. ${total} may take 12–16 g of salt in all, or keep it lightly salted and let everyone season their own bowl, as is traditional. If the pot gets too full to simmer safely, put the oxtail in the bowls and ladle the boiling broth over it.`;
const serve = "Serve. Cook the glass noodles separately following the package directions and divide them among the bowls if using. Ladle in the oxtail and broth and top with the sliced green onion tops and more pepper. Serve with rice and kimchi, and watch for small bones. For the spicy paste, mix the gochugaru, soy sauce, sesame oil, and minced garlic, and let each person stir a spoonful into their bowl.";
const store = "Store leftovers. Refrigerate them in shallow containers within 2 hours, or 1 hour above 90°F (32°C), and use within 3–4 days, or freeze for 2–3 months for best quality. The fat sets on top and the broth may gel. Lift off as much fat as you like, then bring the soup to a rolling boil to reheat.";

const wholePackageTiming = "Timing from Start (estimates): about 20–35 min to reach pressure, longest with icy pieces, then 60–70 min on High and about 30–45 min of natural release, or roughly 1 hr 50 min–2 hr 30 min. The phone check-in is a reminder to look, not a release timer. Open only after the float valve drops. With Keep Warm off, the pot cools faster.";
const potFit = "Pot fit: the oxtail can sit partly above the water, since the steam cooks it. The broth starts concentrated and is diluted afterward to keep the pot below PC MAX.";
const scalingLimits = "Keep at least 375 g of water in the pot. One pot holds about one 2 kg (4.4 lb) package; split anything bigger into batches. The 60–70 min cook time follows the size of the pieces and how icy they are, not the batch size.";
const frozenStorage = "Oxtail kept frozen at 0°F (−18°C) stays safe indefinitely, though its quality slowly declines. A sell-by date alone, like this package’s July 22, 2026, doesn’t show whether the meat was stored safely.";

export const koreanOxtailSoupWithRadish: Entry = {
  title: "Korean oxtail soup with radish (kkori gomtang)",
  category: "Soup",
  description: "The traditional version with Korean radish (mu) or daikon. A whole 4.31 lb Costco package of frozen oxtail is parboiled and pressure cooked with onion, garlic, green onions, and a little dried ginger, then thin slices of radish simmer in the finished broth. Allow about 3½–5 hours, mostly hands-off.",
  yield: "6–8 servings",
  program: "Pressure Cook",
  mode: "Custom",
  pressure: "High",
  minutes: 60,
  maxMinutes: 70,
  release: "Full natural release, about 30–45 min. Don’t vent the fatty broth.",
  keepWarm: "Off",
  finish: "Dilute, simmer the radish 10–15 min, and season. Optional: boil hard 20–30 min first for a milky broth.",
  equipment,
  ingredients: [
    wholePackage,
    parboilingWater,
    cookingWater,
    dilutingWater,
    "720 g (1.6 lb) Korean radish (mu) or daikon, about ½ a medium Korean radish",
    "150 g (about 1 medium) yellow onion, peeled and halved",
    "About 36 g (about 12 cloves) garlic, peeled and left whole",
    greenOnions,
    ginger,
    salt,
    pepper,
  ],
  optionalIngredients: ["About 2 g (½ tsp) MSG", ...servingExtras],
  steps: [
    thaw,
    `${prepAromatics} Peel the radish and cut it into thin squares about 1½ inches (4 cm) across and ¼ inch (5 mm) thick, then refrigerate it until the broth is ready.`,
    parboil,
    drain,
    load.replace("cook the half batches in Version 2 instead", "cook everything in two half batches instead"),
    pressureCook,
    release,
    checkMeat,
    strainAndDilute,
    milkyBroth,
    `Simmer the radish and season. Add the radish to the boiling broth and simmer for 10–15 minutes, until translucent and tender. ${seasonToTaste("the 9 g salt, ½ tsp pepper", "The whole pot")}`,
    serve,
    store,
  ],
  notes: [
    wholePackageTiming,
    "Before Start, allow 30–60 min to thaw, 40–55 min to parboil and clean up, and 5–10 min to load. Cut the radish while the soup cooks. After opening, allow 25–35 min to finish with the radish, plus 20–30 min for a milky broth.",
    "Radish: Korean radish (mu) is denser and sweeter than daikon, but either works. It simmers in the finished broth instead of under pressure, which leaves room in the pot for the oxtail and water and keeps the slices intact.",
    potFit,
    `Scaling: per 1 kg (2.2 lb) of bone-in oxtail, use about 1,430 g water in all, 368 g radish, 77 g onion, 18 g garlic, 46 g green onions, ¼ tsp each of ginger and pepper, 4.6 g salt to start, and 1 g MSG. ${scalingLimits}`,
    frozenStorage,
  ].join("\n\n"),
  change: "Added the radish version from the recipe notes, using their original whole-package amounts: 720 g Korean radish, 150 g onion, and 36 g garlic. The radish is sliced and simmered in the finished broth for 10–15 minutes, which leaves room in the pot for the oxtail and water. The frozen-oxtail steps, dried ginger, 60–70 minutes on High, and full natural release follow the final recipe.",
  source: "",
  draft: koreanOxtailSoupDraft,
};

export const koreanOxtailSoupHalfBatches: Entry = {
  ...koreanOxtailSoupWithRadish,
  title: "Korean oxtail soup in half batches",
  description: "The no-radish soup in half batches of about 978 g (2.15 lb) of oxtail, each of which fits easily in the 6-quart pot with all its water. Cook one batch, or two back to back when the whole package won’t fit below PC MAX. One batch takes about 3–4½ hours from frozen and two take about 5–7 hours.",
  yield: "3–4 servings per batch",
  release: "Full natural release, about 20–35 min per batch. Don’t vent the fatty broth.",
  finish: "Combine any batches, bring to a boil, and season. Optional: boil hard 20–30 min, lid off, for a milky broth.",
  ingredients: [
    "About 978 g (2.15 lb, half the package) frozen bone-in beef oxtail per batch",
    "About 2,000 g (about 2 US quarts) water for parboiling, enough to cover; discarded",
    "About 1,400 g (about 6 US cups) cold water for pressure cooking",
    "125 g (about ½ large or 1 small) yellow onion, peeled and halved",
    "About 23 g (6–8 cloves) garlic, peeled and left whole",
    "About 45 g (3 medium) green onions, trimmed and divided: about 22 g white and pale green parts for cooking and 23 g green tops for serving",
    "About 0.5 g (¼ tsp) pure ground or granulated dried ginger (optional)",
    "4.5 g (about ¾ tsp) fine table salt to start, plus more to taste",
    "About 0.6 g (¼ tsp) ground black pepper, plus more at the table",
  ],
  optionalIngredients: [
    "About 1 g (¼ tsp) MSG",
    "150–200 g (1–2 medium) turnips, 100–150 g napa cabbage, 50–75 g (1 medium) carrot, or 50–75 g (about ½) leek, in bite-size pieces, in place of radish",
    "About 20 g (¾ oz) dried sweet potato glass noodles (dangmyeon) per bowl",
    "About 200–300 g (1–1½ US cups) uncooked short-grain white rice, for serving",
    "About 150–225 g (1–1½ US cups) kimchi or kkakdugi (cubed radish kimchi), for serving",
    "About 6 g (1 tbsp) gochugaru, for the spicy paste",
    "About 9 g (1½ tsp) soy sauce, for the spicy paste",
    "About 7 g (1½ tsp) toasted sesame oil, for the spicy paste",
    "About 1.5 g (½ clove) garlic, minced, for the spicy paste",
  ],
  steps: [
    "Plan the batches. Two batches cook the whole package back to back when it won’t fit below PC MAX in one pot. To cook just one batch and save the rest raw, thaw the package in the refrigerator for about 24 hours instead of in cold water, then refreeze the unused half. Meat thawed in cold water has to be cooked before it’s refrozen.",
    "Thaw and divide. Unless you thawed it in the refrigerator, partially thaw the package in cold water, changing the water every 30 minutes, until the pieces can be pried apart, about 30–60 minutes or longer. Don’t thaw it on the counter or in hot water. Trim off any thick slabs of external fat and divide the pieces into two equal batches of about 978 g. Refrigerate the second batch, raw and covered, until its turn.",
    "Prep the aromatics for each batch. Peel and halve the onion and peel the garlic. Cut the white and pale green parts of the green onions (about 22 g) into 2-inch lengths for the pot. Thinly slice the green tops (about 23 g) and refrigerate them for serving.",
    "Parboil each batch just before it’s pressure cooked. Cover the oxtail with about 2,000 g of cold water and bring it to a boil in a stockpot, or in the Instant Pot with the lid off on Sauté High with the time set to 45 minutes. Once it boils, start a 15-minute timer, or 10 minutes if the pieces had fully thawed. Don’t parboil the second batch ahead and hold it, since partly cooked meat shouldn’t wait to finish cooking later.",
    drain,
    "Load the pot. Put the oxtail, onion, garlic, green onion whites, and ginger if using in the clean inner pot and add all 1,400 g of cold water. A half batch stays well below the PC MAX line.",
    `Pressure cook. Lock the lid and set the steam-release switch to Seal. ${icyRule} Press Start and set a phone check-in for 1 hour 35 minutes, or 1 hour 50 minutes for the 70-minute cook.`,
    `Release the pressure naturally. When the display shows End, leave the switch on Seal until the float valve drops, about 20–35 minutes. Don’t vent: ${noVent}. If the float valve is still up at the check-in, look again every 10 minutes. Open the lid only once the float valve is down, tilting it away from you.`,
    checkMeat,
    "Cook the second batch, if making one. Lift out the oxtail, scoop out and discard the onion and green onions, and refrigerate the oxtail and broth in covered containers. Wash the inner pot, then parboil, load, and cook the second batch the same way. With a stockpot, start its parboil at the first batch’s phone check-in to keep the wait short.",
    "Strain, skim, and combine. Move the oxtail to a bowl and cover it. Scoop out and discard the onion and green onions, and the garlic unless you want to eat it. For a clearer broth, pour it through a fine-mesh strainer. Skim off as much fat as you like. If you made two batches, add the first batch’s broth to the pot and its oxtail to the bowl. Select Sauté, choose High, and bring the broth to a boil. If it tastes too strong, stir in a little water.",
    milkyBroth,
    `Season. ${substituteSimmer} ${seasonToTaste("4.5 g salt and ¼ tsp pepper per batch", "Both batches together")}`,
    serve,
    store,
  ],
  notes: [
    "Timing per batch from Start (estimates): about 15–25 min to reach pressure, 60–70 min on High, and about 20–35 min of natural release, or roughly 1 hr 35 min–2 hr 10 min. The phone check-in is a reminder to look, not a release timer. Open only after the float valve drops. With Keep Warm off, the pot cools faster.",
    "One batch: allow 30–60 min to thaw, 35–45 min to parboil and clean up, 5–10 min to load, and 15–20 min to finish. Two batches back to back take about 5–7 hours in all.",
    "The cook time stays the same as for the whole package because it follows the size of the pieces. A half batch comes to pressure and releases sooner.",
    "Both batches together use the whole-package amounts: 1,955 g oxtail, 2,800 g water, 250 g onion, 45 g garlic, 90 g green onions, ½ tsp ginger, 9 g salt to start, and 2 g MSG.",
    `Scaling: per 1 kg (2.2 lb) of bone-in oxtail, use about 1,430 g water, 128 g onion, 23 g garlic, 46 g green onions, ¼ tsp each of ginger and pepper, 4.6 g salt to start, and 1 g MSG. ${scalingLimits}`,
    frozenStorage,
  ].join("\n\n"),
  change: "Dropped the radish and raised the whole-package onion to 250 g and garlic to 45 g, as in the final recipe, then halved everything into batches of about 978 g of oxtail with 1,400 g of water. Each batch fits easily below PC MAX with all its water. The cook time stays 60–70 minutes on High per batch, with a shorter natural release.",
};

export const koreanOxtailSoup: Entry = {
  ...koreanOxtailSoupWithRadish,
  title: "Korean oxtail soup (kkori gomtang)",
  description: "Clean, beef-forward Korean oxtail soup from a whole 4.31 lb Costco package of frozen oxtail, without radish. The oxtail is thawed just enough to separate, parboiled, and pressure cooked with onion, garlic, green onions, and a little dried ginger. The concentrated broth is then diluted and seasoned to taste. Allow about 3½–5 hours, mostly hands-off.",
  finish: "Dilute to taste, bring to a boil, and season. Optional: boil hard 20–30 min, lid off, for a milky broth.",
  ingredients: [
    wholePackage,
    parboilingWater,
    cookingWater,
    dilutingWater,
    "250 g (about 1 large) yellow onion, peeled and halved",
    "About 45 g (10–15 cloves, about 1 head) garlic, peeled and left whole",
    greenOnions,
    ginger,
    salt,
    pepper,
  ],
  optionalIngredients: [
    "About 2 g (½ tsp) MSG",
    "300–400 g (2–3 medium) turnips, 200–300 g napa cabbage, 100–150 g (1–2 medium) carrots, or 100–150 g (about 1) leek, in bite-size pieces, in place of radish",
    ...servingExtras,
  ],
  steps: [
    thaw,
    prepAromatics,
    parboil,
    drain,
    load,
    pressureCook,
    release,
    checkMeat,
    strainAndDilute,
    milkyBroth,
    `Season. ${substituteSimmer} ${seasonToTaste("the 9 g salt, ½ tsp pepper", "The whole pot")}`,
    serve,
    store,
  ],
  notes: [
    wholePackageTiming,
    "Before Start, allow 30–60 min to thaw, 40–55 min to parboil and clean up, and 5–10 min to load. After opening, allow 15–20 min to finish, plus 20–30 min for a milky broth.",
    potFit,
    `Scaling: per 1 kg (2.2 lb) of bone-in oxtail, use about 1,430 g water in all, 128 g onion, 23 g garlic, 46 g green onions, ¼ tsp each of ginger and pepper, 4.6 g salt to start, and 1 g MSG. ${scalingLimits}`,
    "No radish is needed: the extra onion and garlic make up for it, and Version 1 has the radish version. Ginger should stay in the background. Use up to 1 tsp for more, or leave it out.",
    frozenStorage,
  ].join("\n\n"),
  change: "The final recipe from the notes: the whole package in one pot without radish. Up to 1,800 g of water goes in before cooking, stopping at the PC MAX line, and the rest of the 2,800 g is stirred in afterward to taste. The 60–70 minutes on High and the full natural release are unchanged.",
};

// Versions 4–6 scale by the frozen, bone-in oxtail as bought, from the 1,955 g package that
// Version 3 was written for. At that weight Version 4 reproduces Version 3's amounts and timing.
// Version 5 adds peeled red radishes and an optional second pressure cook of the bones.

export type OxtailScalerVersion = 4 | 5 | 6;
/** The card versions that show the oxtail weight input. */
export const oxtailScalerVersion = (versionNumber: number): OxtailScalerVersion | undefined =>
  versionNumber === 4 || versionNumber === 5 || versionNumber === 6 ? versionNumber : undefined;
export const oxtailReferenceGrams = 1955;
/** One pot holds about one 2 kg package. More oxtail is split into batches of similar size. */
export const oxtailOnePotGrams = 2000;

const referenceWaterGrams = 2800;
const referencePotWaterGrams = 1800;
// Estimated millilitres that each gram of oxtail, with its aromatics, takes up below PC MAX.
const displacementPerGram = 1.1;
const minimumWaterGrams = 375;
// The least first-cook water the source notes aim for with the 1,955 g package.
const leastFirstWaterGrams = 1200;
/**
 * The most oxtail one adjusted pot takes (Version 9): the weight whose estimated room below PC MAX is
 * still the notes' least first-cook water for that much oxtail. It works out to about 2,305 g, rounded
 * down to 2,300 g (about 5 lb).
 */
export const oxtailAdjustedPotGrams = Math.floor((referencePotWaterGrams + displacementPerGram * oxtailReferenceGrams) /
  (displacementPerGram + leastFirstWaterGrams / oxtailReferenceGrams) / 100) * 100;
// About this much oxtail parboils at once in the inner pot when it is no more than half full.
const innerPotParboilGrams = 1000;

// The figures above are the 6-quart card's. Version 10 (December 24, 2026) works the card out for
// another pot from them: that pot brings its own minimum water, and its PC MAX line scales the fill
// the 6-quart card plans for. Earlier versions never pass a pot, so they stay the 6-quart cards they were.

/** The pots whose figures are this card's own: the 6-quart it is written for, plus any pot a version records a cook in. */
export const koreanOxtailSoupCookedIn: readonly VesselId[] = ["pro-6"];
/** The mL the 6-quart card plans for at PC MAX: the 1,955 g package with all 1,800 g of its first-cook water. */
const plannedFillMl = referencePotWaterGrams + displacementPerGram * oxtailReferenceGrams;

/** The most oxtail one pot takes. In the 6-quart that is oxtailOnePotGrams, or oxtailAdjustedPotGrams adjusted. */
function onePotOxtail(vesselId: VesselId, adjusted: boolean) {
  // As written, the oxtail and its first-cook water grow together, so the limit scales with the fill line.
  if (!adjusted) return Math.floor(oxtailOnePotGrams * fillRatio(vesselId));
  // Adjusted, the first cook keeps the notes' least water for that much oxtail, and never less than the pot's minimum.
  const loadMl = (batchGrams: number) => displacementPerGram * batchGrams +
    Math.max(vessels[vesselId].minimumLiquidMl, leastFirstWaterGrams * batchGrams / oxtailReferenceGrams);
  return Math.floor(largestBatch(loadMl, scaleFill(plannedFillMl, vesselId)) / 100) * 100;
}

// Planning estimates by the oxtail in one pot. Version 3's whole package and Version 2's half
// batch set the first two. The smallest batches reach pressure and release sooner again.
const potLoads = [
  { fromGrams: 1300, reach: [20, 35], release: [30, 45], parboil: [40, 55], boil: "20–30", fullPot: true },
  { fromGrams: 650, reach: [15, 25], release: [20, 35], parboil: [35, 45], boil: "15–20", fullPot: false },
  { fromGrams: 0, reach: [10, 20], release: [15, 25], parboil: [30, 40], boil: "10–15", fullPot: false },
] as const;
type PotLoad = (typeof potLoads)[number];

// Planning estimates for the second pressure cook. The bones without their meat
// and the saved water are a much smaller load than the first cook. The source notes give 95–125
// minutes from Start for the whole package.
const secondCookLoads = {
  full: { reach: [15, 25], release: [20, 40] },
  smaller: { reach: [10, 20], release: [15, 25] },
} as const;

const gramFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const wholeGrams = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const poundFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const numberWords = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

const roundTo = (amount: number, step: number) => Math.max(step, Math.round(amount / step) * step);
const grams = (amount: number) => `${gramFormat.format(amount)} g`;
const aboutGrams = (amount: number) => amount < 0.1 ? "Under 0.1 g" : `About ${grams(amount)}`;
const span = (low: string, high: string) => low === high ? high : `${low}–${high}`;
const pounds = (amount: number) => `${amount / gramsPerPound < 0.005 ? "under 0.01" : poundFormat.format(amount / gramsPerPound)} lb`;
const word = (count: number) => numberWords[count] ?? String(count);
const capitalized = (text: string) => `${text[0].toUpperCase()}${text.slice(1)}`;
const roughly = (spoon: string) => spoon === "a pinch" ? spoon : `about ${spoon}`;
const spiceMeasure = (teaspoons: number) => {
  const spoon = spoonMeasure(teaspoons);
  return spoon === "a pinch" ? "A pinch of" : spoon;
};
const saltTotal = (amount: number) => amount >= 10 ? String(Math.round(amount)) : gramFormat.format(amount);
const clock = (minutes: number) => `${Math.floor(minutes / 60)} hr${minutes % 60 ? ` ${minutes % 60} min` : ""}`;
function spokenClock(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return `${hours} ${hours === 1 ? "hour" : "hours"}${minutes % 60 ? ` ${minutes % 60} minutes` : ""}`;
}
// What one pot holds, rounded down to a tenth so that the weight the card names still fits.
const tenths = (amount: number) => gramFormat.format(Math.floor(amount * 10) / 10);
const limitKilograms = (amount: number) => `${tenths(amount / 1000)} kg`;
const limitPounds = (amount: number) => `${tenths(amount / gramsPerPound)} lb`;
/** One pot as written, such as "2 kg (4.4 lb)". */
const onePotText = (vesselId: VesselId) => `${limitKilograms(onePotOxtail(vesselId, false))} (${limitPounds(onePotOxtail(vesselId, false))})`;
/** One adjusted pot, such as "5 lb (2.3 kg)". */
const adjustedPotText = (vesselId: VesselId) => `${limitPounds(onePotOxtail(vesselId, true))} (${limitKilograms(onePotOxtail(vesselId, true))})`;
/**
 * The stockpot, in steps of 4 quarts from 8, that the water and the oxtail (about 0.9 mL per gram)
 * fill no more than ¾. Parboiling a batch that fits the 6-quart pot always takes 8 quarts.
 */
const stockpotFor = (waterGrams: number, oxtailGrams: number) =>
  Math.max(8, Math.ceil((waterGrams + 0.9 * oxtailGrams) / 946.353 / 0.75 / 4) * 4);

const toTaste = "then taste and add more salt a little at a time.";
const lightlySalted = "or keep it lightly salted and let everyone season their own bowl, as is traditional.";
const tooFull = "If the pot gets too full to simmer safely, put the oxtail in the bowls and ladle the boiling broth over it.";

/** How the oxtail divides into pots: one batch up to about 2 kg, otherwise equal batches. */
export function oxtailBatches(oxtailGrams: number, onePotGrams = oxtailOnePotGrams) {
  const count = Math.max(1, Math.ceil(oxtailGrams / onePotGrams));
  return { count, grams: oxtailGrams / count };
}

function servings(factor: number) {
  const fewest = Math.max(1, Math.round(6 * factor));
  const most = Math.max(fewest, Math.round(8 * factor));
  return `${span(String(fewest), String(most))} ${most === 1 ? "serving" : "servings"}`;
}

function onion(factor: number) {
  const weight = `${wholeGrams.format(roundTo(250 * factor, 5))} g`;
  const quarters = Math.round(factor * 4);
  if (quarters === 0) return `${weight} (a wedge) yellow onion, peeled`;
  if (quarters === 1) return `${weight} (about ¼ large) yellow onion, peeled`;
  if (quarters === 2) return `${weight} (about ½ large or 1 small) yellow onion, peeled and halved`;
  if (quarters === 3) return `${weight} (about ¾ large) yellow onion, peeled and cut in large pieces`;
  return `${weight} (about ${kitchenNumber(factor, 2)} large) yellow onion, peeled and halved`;
}

// Version 5's 200 g onion is about one medium onion.
function mediumOnion(factor: number) {
  const weight = `${wholeGrams.format(roundTo(200 * factor, 5))} g`;
  const quarters = Math.round(factor * 4);
  if (quarters === 0) return `${weight} (a wedge) yellow onion, peeled`;
  if (quarters < 3) return `${weight} (about ${kitchenNumber(quarters / 4, 4)} medium) yellow onion, peeled`;
  if (quarters === 3) return `${weight} (about ¾ medium) yellow onion, peeled and cut in large pieces`;
  return `${weight} (about 1 medium) yellow onion, peeled and halved`;
}

function garlicCloves(factor: number, referenceGrams = 45) {
  const weight = Math.max(1, Math.round(referenceGrams * factor));
  const cloves = (each: number) => weight / each < 0.75 ? "½" : String(Math.round(weight / each));
  const most = cloves(3);
  const halfHeads = Math.round(factor * 2);
  const heads = weight >= 34 ? `, about ${kitchenNumber(halfHeads / 2, 2)} ${halfHeads > 2 ? "heads" : "head"}` : "";
  return `About ${weight} g (${span(cloves(4.5), most)} ${most === "½" || most === "1" ? "clove" : "cloves"}${heads}) garlic, peeled and left whole`;
}

function redRadishes(factor: number) {
  const weight = roundTo(350 * factor, 5);
  // Estimates: halved radishes fill a US cup at about 116 g, like sliced ones, and trimming and
  // peeling small radishes takes off about a fifth of their weight as bought.
  const asBought = weight / 0.8;
  const asBoughtPounds = asBought / gramsPerPound;
  const shopping = asBoughtPounds >= 0.375 ? `${kitchenNumber(asBoughtPounds, 4)} lb` : `${Math.max(1, Math.round(asBought / 28.3495))} oz`;
  return `${grams(weight)} (about ${cupRange(weight / 116, weight / 116)}) red radishes, trimmed, peeled, and halved or quartered, from about ${shopping} as bought`;
}

function radishSubstitutes(factor: number) {
  const weight = (amount: number) => wholeGrams.format(roundTo(amount * factor, 25));
  // Whole vegetables round to a whole count, or to half of one for less than ¾ of a vegetable.
  const units = (amount: number) => amount * factor < 0.75 ? "½" : String(Math.round(amount * factor));
  const count = (low: number, high: number) => span(units(low), units(high));
  const plural = (counted: string, noun: string) => /(^|–)(½|1)$/.test(counted) ? noun : `${noun}s`;
  const turnips = count(300 / 150, 400 / 150);
  const carrots = count(100 / 75, 150 / 75);
  return `${span(weight(300), weight(400))} g (${turnips} medium) ${plural(turnips, "turnip")}, ${span(weight(200), weight(300))} g napa cabbage, ${span(weight(100), weight(150))} g (${carrots} medium) ${plural(carrots, "carrot")}, or ${span(weight(100), weight(150))} g (about ${units(1)}) leek, in bite-size pieces, in place of radish`;
}

function scaledServingExtras(factor: number, useSpoonForSmallSpices = false) {
  const rice = [400, 600].map((amount) => roundTo(amount * factor, 50));
  const kimchi = [300, 450].map((amount) => roundTo(amount * factor, 25));
  const pasteGarlic = Math.max(1, Math.round(factor * 2)) / 2;
  const gochugaruTeaspoons = 6 * factor;
  return [
    servingExtras[0],
    `About ${span(wholeGrams.format(rice[0]), wholeGrams.format(rice[1]))} g (${cupRange(rice[0] / 200, rice[1] / 200)}) uncooked short-grain white rice, for serving`,
    `About ${span(wholeGrams.format(kimchi[0]), wholeGrams.format(kimchi[1]))} g (${cupRange(kimchi[0] / 150, kimchi[1] / 150)}) kimchi or kkakdugi (cubed radish kimchi), for serving`,
    `${useSpoonForSmallSpices && gochugaruTeaspoons <= 1
      ? spiceMeasure(gochugaruTeaspoons)
      : `${aboutGrams(12 * factor)} (${spoonMeasure(gochugaruTeaspoons)})`} gochugaru, for the spicy paste`,
    `${aboutGrams(18 * factor)} (${spoonMeasure(3 * factor)}) soy sauce, for the spicy paste`,
    `${aboutGrams(14 * factor)} (${spoonMeasure(3 * factor)}) toasted sesame oil, for the spicy paste`,
    `${aboutGrams(3 * factor)} (${kitchenNumber(pasteGarlic, 2)} ${pasteGarlic > 1 ? "cloves" : "clove"}) garlic, minced, for the spicy paste`,
  ];
}

function cookingDayHours(load: PotLoad, batches: number) {
  // Thaw, the first parboil, each batch's loading and pressure cycle, a wash between batches,
  // and the finish. With a stockpot, later batches parboil during the previous release.
  const fastest = 30 + load.parboil[0] + batches * (5 + load.reach[0] + 60 + load.release[0]) + (batches - 1) * 10 + 15;
  const slowest = 60 + load.parboil[1] + batches * (10 + load.reach[1] + 70 + load.release[1]) + (batches - 1) * 10 + 20;
  return `${kitchenNumber(fastest / 60, 2)}–${kitchenNumber(slowest / 60, 2)} hours`;
}

function redRadishDayHours(load: PotLoad, batches: number, secondCook: boolean) {
  // As above with 25–35 minutes to finish with the radishes. Each optional second cook adds
  // 15–25 minutes to pull the meat off and reload, then its own pressure cycle.
  const second = load.fullPot ? secondCookLoads.full : secondCookLoads.smaller;
  const fastest = 30 + load.parboil[0] + batches * (5 + load.reach[0] + 60 + load.release[0]) + (batches - 1) * 10 + 25 +
    (secondCook ? batches * (15 + second.reach[0] + 60 + second.release[0]) : 0);
  const slowest = 60 + load.parboil[1] + batches * (10 + load.reach[1] + 70 + load.release[1]) + (batches - 1) * 10 + 35 +
    (secondCook ? batches * (25 + second.reach[1] + 60 + second.release[1]) : 0);
  return `${kitchenNumber(fastest / 60, 2)}–${kitchenNumber(slowest / 60, 2)} hours`;
}

type ScaledOxtailCard = Pick<Entry, "description" | "yield" | "release" | "finish" | "equipment" | "ingredients" | "optionalIngredients" | "steps" | "notes">;

/**
 * The amounts, timing, and directions that every scaled version shares at one oxtail weight, for
 * the pot it cooks in. Only Version 10 passes a pot.
 */
function oxtailPlan(oxtailGrams: number, onePotGrams = oxtailOnePotGrams, vesselId: VesselId = defaultVesselId) {
  const { count, grams: batchGrams } = oxtailBatches(oxtailGrams, onePotGrams);
  const several = count > 1;
  const factor = batchGrams / oxtailReferenceGrams;
  const load = potLoads.find(({ fromGrams }) => batchGrams >= fromGrams) ?? potLoads[potLoads.length - 1];
  const wholePackage = !several && Math.round(oxtailGrams) === oxtailReferenceGrams;

  // The water in all follows the oxtail. Each pressure cook needs at least the pot's minimum,
  // and no more than fits below PC MAX goes in before cooking.
  const minimumWater = vessels[vesselId].minimumLiquidMl;
  const waterInAll = roundTo(referenceWaterGrams * factor, 50);
  const room = roundTo(referencePotWaterGrams + displacementPerGram * (oxtailReferenceGrams - batchGrams) +
    (scaleFill(plannedFillMl, vesselId) - plannedFillMl), 50);
  const minimumWins = referenceWaterGrams * factor < minimumWater;
  // Salt, pepper, and MSG season the broth, so they follow the water once the pot's minimum
  // is more than the oxtail's share. Everything else follows the oxtail.
  const seasoning = minimumWins ? minimumWater / referenceWaterGrams : factor;
  // The first cook's water with a second cook to follow: its 1,800 g share, as far as that fits.
  const firstWater = Math.max(minimumWater, Math.min(roundTo(referencePotWaterGrams * factor, 50), room));
  // The times below go by the weight of the batch. How full it leaves the pot goes by the pot.
  const fillsPot = batchGrams >= scaleFill(potLoads[0].fromGrams, vesselId);

  // Both pressure cooks' ranges in this pot. In one the card hasn't been cooked in, the top end
  // grows, and grows again for a batch with more oxtail or more first-cook water than the 6-quart
  // card ever holds. The low ends stay, so the phone check-ins don't move.
  const biggerLoad = batchGrams > oxtailAdjustedPotGrams || firstWater > referencePotWaterGrams;
  const inThisPot = ({ reach, release }: { reach: MinuteRange; release: MinuteRange }) => ({
    reach: potMinutes(reach, vesselId, koreanOxtailSoupCookedIn, biggerLoad),
    release: potMinutes(release, vesselId, koreanOxtailSoupCookedIn, biggerLoad),
  });
  const first = inThisPot(load);
  const second = inThisPot(load.fullPot ? secondCookLoads.full : secondCookLoads.smaller);

  const parboilWater = [1.5, 2].map((perGram) => roundTo(perGram * batchGrams, 500));
  const parboilRounds = Math.ceil(batchGrams / innerPotParboilGrams);
  const greenOnionWeight = Math.max(2, Math.round(90 * factor));
  const whites = Math.floor(greenOnionWeight / 2);
  const tops = greenOnionWeight - whites;
  const salt = 9 * seasoning;
  const pepper = spoonMeasure(0.5 * seasoning);
  const pepperToStir = pepper === "a pinch" ? "a pinch of pepper" : `${pepper} pepper`;
  const [fastReach, slowReach] = first.reach;
  const [fastRelease, slowRelease] = first.release;
  const checkIn = fastReach + 60 + fastRelease;
  const icyCheckIn = fastReach + 5 + 70 + fastRelease;
  const longest = slowReach + 70 + slowRelease;
  const batches = `${word(count)} batches of about ${wholeGrams.format(batchGrams)} g`;
  const everyBatch = count === 2 ? "both batches" : `all ${word(count)} batches`;
  const allOxtail = `${pounds(oxtailGrams)} (${wholeGrams.format(oxtailGrams)} g)`;

  const boil = `Bring it to a boil over high heat, which takes about ${load.boil} minutes. Once it boils, start a 15-minute timer, or 10 minutes if the pieces had fully thawed.`;
  const innerPotParboil = "in the Instant Pot with the lid off: select Sauté, choose High, set the time to 45 minutes, and keep the pot no more than about half full so the foam can’t boil over.";

  return {
    oxtailGrams, count, several, factor, load, wholePackage, waterInAll, room, minimumWins, seasoning,
    whites, tops, greenOnionWeight, salt, everyBatch, batches, allOxtail, fastRelease, slowRelease,
    minimumWater, firstWater, fillsPot, first, second,
    parboilTime: `${load.parboil[0]}–${load.parboil[1]}`,
    halfBatches: `two batches of about ${wholeGrams.format(Math.round(oxtailGrams) / 2)} g`,
    // One pot for the combined broth and oxtail of several batches, and for parboiling one batch in
    // the least water listed to cover it.
    stockpotQuarts: several ? stockpotFor(waterInAll * count, oxtailGrams) : 8,
    parboilQuarts: stockpotFor(parboilWater[0], batchGrams),
    yield: several ? `${servings(factor * count)} from ${word(count)} batches` : servings(factor),
    timing: `${minuteRange(first.reach)} min to reach pressure, longest with icy pieces, then 60–70 min on High and about ${minuteRange(first.release)} min of natural release, or roughly ${clock(checkIn)}–${clock(longest)}. The phone check-in is a reminder to look, not a release timer. Open only after the float valve drops. With Keep Warm off, the pot cools faster.`,

    planBatches: `Plan the batches. ${capitalized(batches)} cook back to back, since more than about 2 kg won’t fit below PC MAX in one pot. The amounts listed are per batch. To cook only some of the batches now and save the rest raw, thaw the oxtail in the refrigerator for about 24 hours instead of in cold water, then refreeze what you don’t cook. Meat thawed in cold water has to be cooked before it’s refrozen.`,
    thawAndDivide: `Thaw and divide. Unless you thawed it in the refrigerator, partially thaw the oxtail in cold water, changing the water every 30 minutes, until the pieces can be pried apart, about 30–60 minutes or longer. Don’t thaw it on the counter or in hot water. Trim off any thick slabs of external fat and divide the pieces into ${batches}. Refrigerate the waiting batches, raw and covered, until their turn.`,
    parboil: several
      ? `Parboil each batch just before it’s pressure cooked. Put the batch in a stockpot of 8 quarts or more and cover it with cold water. ${boil} Without a stockpot, parboil it ${parboilRounds > 1 ? `in ${word(parboilRounds)} rounds ` : ""}${innerPotParboil} Don’t parboil a batch ahead and hold it, since partly cooked meat shouldn’t wait to finish cooking later.`
      : `Parboil. Put the oxtail in a stockpot of 8 quarts or more and cover it with cold water. ${boil} Without a stockpot, parboil ${parboilRounds > 1 ? `in ${word(parboilRounds)} batches` : "it"} ${innerPotParboil}`,
    pressureCook: `Pressure cook. Lock the lid and set the steam-release switch to Seal. ${icyRule} Press Start and set a phone check-in for ${spokenClock(checkIn)}, or ${spokenClock(icyCheckIn)} for the 70-minute cook.`,
    releaseStep: `Release the pressure naturally. When the display shows End, leave the switch on Seal until the float valve drops, about ${minuteRange(first.release)} minutes and sometimes longer. Don’t vent this pot: ${noVent}, and ${fillsPot ? "a full pot of fatty broth" : "fatty broth"} can spray from the valve. If the float valve is still up at the check-in, look again every 10 minutes. Open the lid only once the float valve is down, tilting it away from you.`,
    stirInSeasoning: several
      ? `Stir in ${grams(salt)} salt and ${pepperToStir} per batch, and MSG if using, ${toTaste} ${capitalized(everyBatch)} together may take ${saltTotal(12 * seasoning * count)}–${saltTotal(16 * seasoning * count)} g of salt in all, ${lightlySalted} ${tooFull}`
      : `Stir in the ${grams(salt)} salt, ${pepperToStir}, and MSG if using, ${toTaste} The whole pot may take ${saltTotal(12 * seasoning)}–${saltTotal(16 * seasoning)} g of salt in all, ${lightlySalted} ${tooFull}`,

    oxtailLine: several
      ? `About ${wholeGrams.format(batchGrams)} g (${pounds(batchGrams)}) frozen bone-in beef oxtail per batch, in ${word(count)} batches from ${allOxtail}. Every other amount is per batch.`
      : `${wholeGrams.format(oxtailGrams)} g (${pounds(oxtailGrams)}${wholePackage ? ", one Costco package" : ""}) frozen bone-in beef oxtail`,
    parboilWaterLine: `About ${span(wholeGrams.format(parboilWater[0]), wholeGrams.format(parboilWater[1]))} g (${waterQuarts(parboilWater[0], parboilWater[1])}) water for parboiling, enough to cover; discarded`,
    greenOnionLine: `About ${greenOnionWeight} g (${Math.max(1, Math.round(greenOnionWeight / 15))} medium) green onions, trimmed and divided: about ${whites} g white and pale green parts for cooking and ${tops} g green tops for serving`,
    gingerLine: `${aboutGrams(factor)} (${spoonMeasure(0.5 * factor)}) pure ground or granulated dried ginger (optional)`,
    saltLine: `${grams(salt)} (${roughly(spoonMeasure(1.5 * seasoning))}) fine table salt to start, plus more to taste`,
    pepperLine: `${aboutGrams(1.2 * seasoning)} (${pepper}) ground black pepper, plus more at the table`,
    msgLine: `${aboutGrams(2 * seasoning)} (${spoonMeasure(0.5 * seasoning)}) MSG`,
  };
}
type OxtailPlan = ReturnType<typeof oxtailPlan>;

/** Version 4: Version 3 without radish. */
function scaleWithoutRadish(plan: OxtailPlan): ScaledOxtailCard {
  const { oxtailGrams, count, several, factor, load, wholePackage, waterInAll, room, minimumWins, whites, tops, everyBatch, batches, allOxtail, stockpotQuarts } = plan;
  // As much water as fits below PC MAX goes in before cooking, never less than the pot's
  // minimum, and the rest is stirred in afterward.
  const potWater = Math.max(minimumWaterGrams, Math.min(waterInAll, room));
  const savedWater = minimumWins ? 0 : Math.max(0, waterInAll - potWater);
  const onionWeight = roundTo(250 * factor, 5);
  const garlicWeight = Math.max(1, Math.round(45 * factor));
  const hours = cookingDayHours(load, count);

  const prep = `Prep the aromatics${several ? " for each batch" : ""}. Peel and halve the onion and peel the garlic. Trim the green onions, then cut the white and pale green parts (about ${whites} g) into 2-inch lengths for the pot. Thinly slice the green tops (about ${tops} g) and refrigerate them for serving.`;
  const water = minimumWins
    ? `Pour in ${grams(potWater)} (about ${waterCups(potWater)}) of cold water, the minimum for the pot. The broth starts thinner than usual, so simmer it down after cooking if you like.`
    : `Measure ${grams(potWater)} (about ${waterCups(potWater)}) of cold water and pour it in until it’s used up or the contents reach the PC MAX line, whichever comes first. Use at least 375 g. Save any water that’s left for diluting.${load.fullPot
      ? ` If the oxtail and aromatics alone reach PC MAX, ${several ? "split that batch in two" : `cook it in ${plan.halfBatches} instead`}.`
      : ""}`;
  const loadPot = `Load the pot. Arrange ${several ? "one batch of oxtail" : "the oxtail"} in the clean inner pot without forcing the pieces in. Add ${several ? "that batch’s" : "the"} onion, garlic, green onion whites, and ginger if using. ${water}`;
  const strain = "Move the oxtail to a bowl and cover it. Scoop out and discard the onion and green onions, and the garlic unless you want to eat it. For a clearer broth, pour it through a fine-mesh strainer. Skim off as much fat as you like.";

  const steps = several ? [
    plan.planBatches,
    plan.thawAndDivide,
    prep,
    plan.parboil,
    drain,
    loadPot,
    plan.pressureCook,
    plan.releaseStep,
    checkMeat,
    `${count === 2 ? "Cook the second batch" : "Cook the remaining batches"}. Move the oxtail to a bowl, scoop out and discard the onion and green onions, and refrigerate the oxtail and broth in covered containers. Wash the inner pot, then parboil, load, and cook the next batch the same way${count === 2 ? "" : ", and repeat until every batch is cooked"}. With a stockpot, start each batch’s parboil at the previous batch’s phone check-in to keep the wait short.`,
    `Strain, skim, and combine. After the last batch, move its oxtail to the bowl and discard its onion and green onions, and the garlic unless you want to eat it. Pour all the broth into a stockpot of ${stockpotQuarts} quarts or more, through a fine-mesh strainer for a clearer broth, and skim off as much fat as you like. ${savedWater
      ? `Stir in the saved water a little at a time, tasting as you go, until the broth tastes rich but not heavy. That’s up to about ${grams(savedWater * count)} more, or about ${grams(waterInAll * count)} of water in all.`
      : "If it tastes too strong, stir in a little water, starting with any you saved."} Bring the broth to a boil over high heat. Without a stockpot that size, finish the batches one at a time in the inner pot on Sauté High.`,
    "Optional milky broth. With the meat still out, boil the broth hard with the lid off for 20–30 minutes. Top up with hot water as it reduces and watch for boil-over. The broth turns cloudier and whiter, though how white depends on the bones and fat. Skip this step for a clear broth.",
    `Season. ${substituteSimmer} Return the oxtail and heat it through at a simmer. ${plan.stirInSeasoning}`,
    serve,
    store,
  ] : [
    thaw,
    prep,
    plan.parboil,
    drain,
    loadPot,
    plan.pressureCook,
    plan.releaseStep,
    checkMeat,
    savedWater
      ? `Strain, skim, and dilute. ${strain} Stir in the saved water a little at a time, tasting as you go, until the broth tastes rich but not heavy. That’s up to about ${grams(savedWater)} more, or about ${grams(waterInAll)} of water in all, and you may not need all of it. Select Sauté, choose High, and bring the broth to a boil.`
      : minimumWins
        ? `Strain and skim. ${strain} Select Sauté, choose High, and bring the broth to a boil. If it tastes thin, let it boil down with the lid off for a few minutes.`
        : `Strain and skim. ${strain} If the broth tastes too strong, stir in a little water, starting with any you saved. Select Sauté, choose High, and bring the broth to a boil.`,
    milkyBroth,
    `Season. ${substituteSimmer} Return the oxtail and heat it through at a simmer. ${plan.stirInSeasoning}`,
    serve,
    store,
  ];

  const notes = [
    `Timing ${several ? "per batch " : ""}from Start (estimates): about ${plan.timing}`,
    several
      ? `Before the first Start, allow 30–60 min to thaw, ${plan.parboilTime} min to parboil and clean up, and 5–10 min to load. With a stockpot, start each later batch’s parboil at the previous batch’s phone check-in. After the last batch, allow 15–20 min to finish, plus 20–30 min for a milky broth. ${capitalized(everyBatch)} take about ${hours} from thawing to serving.`
      : `Before Start, allow 30–60 min to thaw, ${plan.parboilTime} min to parboil and clean up, and 5–10 min to load. After opening, allow 15–20 min to finish, plus 20–30 min for a milky broth.`,
    savedWater ? potFit : minimumWins
      ? "Pot fit: a batch this small still needs the pot’s minimum of 375 g of water, more than its share, so the broth starts thinner and the salt, pepper, and MSG follow the water."
      : "Pot fit: a batch this size should fit with all its water below PC MAX. If the contents reach the line first, stop there and save the rest of the water for diluting.",
    ...(several ? [`${capitalized(everyBatch)} together use ${wholeGrams.format(oxtailGrams)} g oxtail, about ${grams(waterInAll * count)} water for the soup, ${grams(onionWeight * count)} onion, ${grams(garlicWeight * count)} garlic, ${grams(plan.greenOnionWeight * count)} green onions, and ${grams(plan.salt * count)} salt to start.`] : []),
    "Scaling: the oxtail weight sets every amount, scaled from the 1,955 g package. Per 1 kg (2.2 lb) of oxtail, that’s about 1,430 g water in all, 128 g onion, 23 g garlic, 46 g green onions, and 4.6 g salt to start. Each pot needs at least 375 g of water and holds about 2 kg (4.4 lb) of oxtail, so more is split into batches. The 60–70 min cook time follows the size of the pieces and how icy they are, not the batch size, but a smaller load reaches pressure and releases sooner.",
    "No radish is needed: the extra onion and garlic make up for it, and Version 1 has the radish version. Ginger should stay in the background. Use up to twice as much for more, or leave it out.",
    frozenStorage,
  ].join("\n\n");

  return {
    description: several
      ? `Clean, beef-forward Korean oxtail soup from ${allOxtail} of frozen oxtail, without radish, cooked in ${batches} since that’s more than one pot holds. Each batch is parboiled and pressure cooked with onion, garlic, green onions, and a little dried ginger, then the broth is ${savedWater ? "combined, diluted, and seasoned" : "combined and seasoned"} to taste. Allow about ${hours}, mostly hands-off.`
      : `Clean, beef-forward Korean oxtail soup from ${wholePackage ? "a whole 4.31 lb Costco package" : allOxtail} of frozen oxtail, without radish. The oxtail is thawed just enough to separate, parboiled, and pressure cooked with onion, garlic, green onions, and a little dried ginger. ${savedWater ? "The concentrated broth is then diluted and seasoned to taste." : "The broth is then seasoned to taste."} Allow about ${hours}, mostly hands-off.`,
    yield: plan.yield,
    release: `Full natural release, about ${plan.fastRelease}–${plan.slowRelease} min${several ? " per batch" : ""}. Don’t vent the fatty broth.`,
    finish: `${several
      ? `Combine the batches, ${savedWater ? "dilute to taste, " : ""}bring to a boil, and season`
      : savedWater ? "Dilute to taste, bring to a boil, and season" : "Bring to a boil and season"}. Optional: boil hard 20–30 min, lid off, for a milky broth.`,
    equipment: several
      ? `6-quart Instant Pot Pro, ${stockpotQuarts}-quart or larger stockpot for parboiling and combining (optional), colander, tongs, fine-mesh strainer, ladle, and food thermometer`
      : equipment,
    ingredients: [
      plan.oxtailLine,
      plan.parboilWaterLine,
      minimumWins
        ? `${grams(potWater)} (about ${waterCups(potWater)}) cold water for pressure cooking, the minimum for the pot`
        : savedWater
          ? `Up to about ${grams(potWater)} (about ${waterCups(potWater)}) cold water for pressure cooking, stopping at the PC MAX line`
          : `About ${grams(potWater)} (about ${waterCups(potWater)}) cold water for pressure cooking`,
      ...(savedWater ? [`Up to about ${grams(savedWater)} (about ${waterCups(savedWater)}) water to dilute after cooking, plus any cooking water that didn’t fit`] : []),
      onion(factor),
      garlicCloves(factor),
      plan.greenOnionLine,
      plan.gingerLine,
      plan.saltLine,
      plan.pepperLine,
    ],
    optionalIngredients: [
      plan.msgLine,
      radishSubstitutes(factor),
      ...scaledServingExtras(factor),
    ],
    steps,
    notes,
  };
}

function earlyServingDirections(plan: OxtailPlan, firstSteps: string[], secondWater: number):
  Pick<ScaledOxtailCard, "description" | "release" | "finish" | "steps" | "notes"> {
  const { several, first, second, wholePackage, allOxtail, batches, stockpotQuarts } = plan;
  const [fastReach, slowReach] = second.reach;
  const [fastRelease, slowRelease] = second.release;
  const checkIn = fastReach + 60 + fastRelease;
  const longest = slowReach + 60 + slowRelease;
  const cookRange = `${minuteRange(first.release)} min`;
  const secondRange = `${minuteRange(second.release)} min`;
  const releases = cookRange === secondRange
    ? `${cookRange} after each cook`
    : `${cookRange} after the first cook and ${secondRange} after the second`;
  const water = `${grams(secondWater)} (about ${waterCups(secondWater)}) of fresh water`;

  return {
    description: `Korean oxtail soup with peeled red radishes, made from ${wholePackage ? "a whole 4.31 lb Costco package" : allOxtail} of frozen oxtail${several ? ` in ${batches}` : ""}. Boil the first broth until milky and serve a bowl. Then pressure cook the bones a second time and add that broth to the remaining soup.`,
    release: `Full natural release, about ${releases}${several ? " per batch" : ""}. Keep the switch on Seal until the float valve drops.`,
    finish: "Boil the first broth uncovered for 20–30 min and serve. Pressure cook the bones again on High for 60 min with full natural release, then combine the broths.",
    steps: [
      ...(several ? [`${plan.planBatches} Take each batch through the second pressure cook before starting the next.`] : []),
      ...firstSteps,
      "Separate the meat and strain the first broth. Lift the oxtail out with tongs. Once it’s cool enough to handle, pull the meat off the bones. Refrigerate the meat in a shallow container and set the bones and cartilage aside in the fridge for the second cook. Remove the aromatics and pour the first broth through a fine-mesh strainer.",
      "Make the first broth milky. Return the strained broth to the inner pot. Set Sauté to High for 30 minutes with the lid off. Once the broth reaches a vigorous rolling boil, boil for 20–30 minutes, or until it’s as milky as you like. Restart Sauté if the timer runs out. Watch for boil-over and add a splash of hot water if it reduces too far.",
      "Simmer the radishes, if using. Add this batch’s radishes to the milky broth and simmer gently for 10–15 minutes, until fork-tender.",
      "Serve the first bowl. Reheat a serving of meat in some of the broth to 165°F (74°C) if chilled. Add the radishes if using, season the bowl to taste, and top with sliced green onions. Refrigerate the remaining broth, meat, and radishes separately in shallow containers while the bones cook.",
      `Second pressure cook${several ? " for each batch" : ""}. Put the bones and cartilage in the clean inner pot with ${water}, keeping the contents below PC MAX. Lock the lid, set the switch to Seal, and select Pressure Cook, Custom, High, and 60 minutes. Turn Keep Warm and Reminder off. Press Start and set a phone check-in for ${spokenClock(checkIn)}. When the display shows End, let the pressure release naturally, without venting, until the float valve drops, about ${fastRelease}–${slowRelease} minutes and sometimes longer. If it’s still up at the check-in, look again in 10 minutes. Open only once the float valve is down. Strain the second broth and discard the bones.`,
      ...(several ? ["Cook the remaining batches. Refrigerate each strained second broth in shallow containers. Wash the inner pot, then repeat for the next batch."] : []),
      `Combine the broths. ${several ? `Add the strained second broths to the remaining first broths in a ${stockpotQuarts}-quart or larger stockpot, or finish one batch at a time in the inner pot.` : "Add the strained second broth to the remaining first broth in the inner pot."} Use high heat (Sauté High in the Instant Pot) to bring the combined broth to a rolling boil. If it looks less milky than you like, keep it at a vigorous rolling boil with the lid off for another 10–20 minutes.`,
      "Finish and season. Return the remaining meat and radishes and reheat to 165°F (74°C) if chilled. Season the combined soup to taste, using the listed salt, pepper, and optional MSG as a guide. Start with less if you already served some of the first broth.",
      serve,
      store,
    ],
    notes: [
      `First pressure cook${several ? ", per batch" : ""}, from Start (estimates): about ${plan.timing}`,
      `Second pressure cook${several ? ", per batch" : ""}, from Start (estimates): about ${minuteRange(second.reach)} min to reach pressure, 60 min on High, and about ${secondRange} of natural release, or roughly ${clock(checkIn)}–${clock(longest)}. The phone check-in is measured from Start. Let the float valve drop on its own for both cooks.`,
      `Before the first Start, allow 30–60 min to thaw, ${plan.parboilTime} min to parboil and clean up, and 5–10 min to load. After the first release, allow roughly 50–80 min to strain, separate the meat, bring the broth to a boil, boil it for 20–30 min, simmer the radishes if using, and serve before reloading. After the second release, allow about 10–20 min to strain, combine, and reheat, plus 10–20 min if the combined broth needs more boiling.`,
    ].join("\n\n"),
  };
}

/** Scaled red-radish versions with two broth extractions. */
function scaleWithRedRadishes(plan: OxtailPlan, serveFirst: boolean): ScaledOxtailCard {
  const { oxtailGrams, count, several, factor, load, wholePackage, waterInAll, room, minimumWins, whites, tops, everyBatch, batches, allOxtail, stockpotQuarts } = plan;
  // The first cook takes the source notes' 1,800 g, scaled, as far as it fits below PC MAX and
  // never less than the pot's minimum. The rest of the water goes into the optional second cook,
  // which also needs the minimum, or dilutes the broth afterward.
  const firstWater = Math.max(minimumWaterGrams, Math.min(roundTo(referencePotWaterGrams * factor, 50), room));
  const firstMinimumWins = referencePotWaterGrams * factor < minimumWaterGrams;
  const savedWater = Math.max(0, waterInAll - firstWater);
  const secondWater = Math.max(minimumWaterGrams, serveFirst
    ? roundTo((referenceWaterGrams - referencePotWaterGrams) * factor, 50)
    : savedWater);
  const soak = `If the oxtail is already fully thawed, you can soak ${several ? "each batch" : "it"} in cold water in the refrigerator for about an hour to draw out some blood, then drain.`;

  const prep = `Prep the vegetables${several ? " for each batch" : ""}. Peel and halve the onion and peel the garlic. Trim the green onions, then cut the white and pale green parts (about ${whites} g) into 2-inch lengths for the pot. Thinly slice the green tops (about ${tops} g) and refrigerate them for serving. Trim the radishes, peel them so the red skin can’t tint the broth pink, and halve or quarter them into similar-size pieces. Refrigerate them until the broth is ready.`;
  const water = firstMinimumWins
    ? `Pour in ${grams(firstWater)} (about ${waterCups(firstWater)}) of cold water, the minimum for the pot.${minimumWins ? " The broth starts thinner than usual, so simmer it down after cooking if you like." : ""}`
    : `Measure ${grams(firstWater)} (about ${waterCups(firstWater)}) of cold water and pour it in until it’s used up or the contents reach the PC MAX line, whichever comes first.${load.fullPot ? "" : " Use at least 375 g."}${serveFirst ? "" : " Save any water that’s left for the second pressure cook or for diluting."}${load.fullPot
      ? ` If less than about ${grams(roundTo(1200 * factor, 50))} fits, ${several ? "split that batch in two" : `cook it in ${plan.halfBatches} instead`} so the broth has enough water.`
      : ""}`;
  const loadPot = `Load the pot. Arrange ${several ? "one batch of oxtail" : "the oxtail"} in the clean inner pot without forcing the pieces in. Add ${several ? "that batch’s" : "the"} onion, garlic, green onion whites, and ginger if using. ${water}`;
  const firstSteps = [several ? `${plan.thawAndDivide} ${soak}` : `${thaw} ${soak}`, prep, plan.parboil, drain,
    loadPot, plan.pressureCook, plan.releaseStep, checkMeat];
  const ingredients = [
    plan.oxtailLine,
    plan.parboilWaterLine,
    firstMinimumWins
      ? `${grams(firstWater)} (about ${waterCups(firstWater)}) cold water for the first pressure cook, the minimum for the pot`
      : load.fullPot
        ? `Up to about ${grams(firstWater)} (about ${waterCups(firstWater)}) cold water for the first pressure cook, stopping at the PC MAX line`
        : `About ${grams(firstWater)} (about ${waterCups(firstWater)}) cold water for the first pressure cook`,
    serveFirst
      ? `${grams(secondWater)} (about ${waterCups(secondWater)}) fresh water for the second pressure cook${secondWater === minimumWaterGrams ? ", the minimum for the pot" : ""}`
      : savedWater >= minimumWaterGrams
        ? `About ${grams(savedWater)} (about ${waterCups(savedWater)}) water for the optional second pressure cook or for diluting, plus any first-cook water that didn’t fit`
        : `${grams(secondWater)} (about ${waterCups(secondWater)}) water for the optional second pressure cook, the minimum for the pot${savedWater ? `, or about ${grams(savedWater)} to dilute without it` : ""}`,
    mediumOnion(factor),
    garlicCloves(factor, 30),
    plan.greenOnionLine,
    redRadishes(factor),
    serveFirst ? `${spiceMeasure(0.5 * factor)} pure ground or granulated dried ginger (optional)` : plan.gingerLine,
    plan.saltLine,
    serveFirst ? `${spiceMeasure(0.5 * plan.seasoning)} ground black pepper, plus more at the table` : plan.pepperLine,
  ];
  const common = {
    yield: plan.yield,
    equipment: `6-quart Instant Pot Pro, ${several ? `${stockpotQuarts}-quart or larger stockpot for parboiling and combining` : `${plan.parboilQuarts}-quart or larger stockpot for parboiling`} (optional), colander, tongs, fine-mesh strainer, ladle, vegetable peeler, and food thermometer`,
    ingredients,
    optionalIngredients: [
      serveFirst ? `${spiceMeasure(0.5 * plan.seasoning)} MSG` : plan.msgLine,
      ...scaledServingExtras(factor, serveFirst),
    ],
  };
  if (serveFirst) return { ...common, ...earlyServingDirections(plan, firstSteps, secondWater) };

  const second = load.fullPot ? secondCookLoads.full : secondCookLoads.smaller;
  const secondCheckIn = second.reach[0] + 60 + second.release[0];
  const secondLongest = second.reach[1] + 60 + second.release[1];
  const onionWeight = roundTo(200 * factor, 5);
  const garlicWeight = Math.max(1, Math.round(30 * factor));
  const radishWeight = roundTo(350 * factor, 5);
  const hours = redRadishDayHours(load, count, false);
  const withSecondCook = redRadishDayHours(load, count, true);
  const secondCooks = several ? "second pressure cooks" : "second pressure cook";
  const radishes = `Simmer the radishes. Add ${several ? "all the" : "the"} radishes to the boiling broth and simmer gently for 10–15 minutes, until fork-tender. They lose most of their peppery bite as they cook.`;
  const strain = "Strain and skim. Move the oxtail to a bowl and cover it. Scoop out and discard the onion and green onions, and the garlic unless you want to eat it. Pour the broth through a fine-mesh strainer into a large bowl and skim off as much fat as you like, leaving a little for flavor.";
  const secondCook = `Optional second pressure cook${several ? " for each batch" : ""}. When the oxtail is cool enough to handle, pull the meat off the bones and refrigerate the meat and broth in separate shallow containers, not on the counter. Put the bones and cartilage in the clean inner pot with ${savedWater >= minimumWaterGrams ? `the saved water, about ${grams(savedWater)} plus any first-cook water that didn’t fit,` : `${grams(secondWater)} of water, the minimum for the pot,`} stopping at the PC MAX line. It should mostly cover the bones. Don’t add salt or more aromatics. Lock the lid, set the switch to Seal, and select Pressure Cook, Custom, High, and 60 minutes. Turn Keep Warm and Reminder off. Press Start and set a phone check-in for ${spokenClock(secondCheckIn)}. Let the pressure release naturally, without venting, until the float valve drops, about ${second.release[0]}–${second.release[1]} minutes. Strain this broth and discard the bones. Or, for a milkier broth, boil the bones in the water with the lid off for 60–90 minutes on Sauté High, topping up with hot water and restarting Sauté after an hour.`;
  const milky = `Optional milky broth. Taste first: a clear broth is traditional too and can taste less greasy. With the meat still out, boil the broth hard with the lid off for 20–30 minutes${several ? "" : " on Sauté High, with the Sauté time set to 30 minutes"}. Top up with hot water as it reduces and watch for boil-over. How white it turns depends on the bones and fat, and whiteness isn’t a sign of more gelatin or of safety.`;
  const season = `Season. Return the meat, or the oxtail if you skipped the ${secondCooks}, and heat it through at a simmer, to at least 165°F (74°C) if it was refrigerated. ${plan.stirInSeasoning}`;

  const steps = several ? [
    `${plan.planBatches} Each batch gets its own first pressure cook and, if you’re making it, its own second pressure cook.`,
    ...firstSteps,
    strain,
    secondCook,
    `${count === 2 ? "Cook the second batch" : "Cook the remaining batches"}. Refrigerate this batch’s broth and its meat or oxtail in covered containers. Wash the inner pot, then parboil, load, and cook the next batch the same way, with its own second pressure cook if you’re making them${count === 2 ? "" : ", and repeat until every batch is cooked"}. With a stockpot, start each batch’s parboil at the previous pressure cook’s phone check-in to keep the wait short.`,
    `Combine. After the last batch, pour all the first broths into a stockpot of ${stockpotQuarts} quarts or more, then add the second broths a little at a time, tasting as you go. They can be weak, so you may not need all of them. ${savedWater
      ? `If you skipped the second pressure cooks, stir in the saved water the same way instead, up to about ${grams(savedWater * count)}, until the broth tastes rich but not heavy. `
      : ""}Bring the broth to a boil over high heat. Without a stockpot that size, finish the batches one at a time in the inner pot on Sauté High.`,
    milky,
    radishes,
    season,
    serve,
    store,
  ] : [
    ...firstSteps,
    strain,
    secondCook,
    `Combine. Return the first broth to the inner pot and add the second broth a little at a time, tasting as you go. It can be weak, so you may not need all of it. ${savedWater
      ? `If you skipped the second pressure cook, stir in the saved water the same way instead, up to about ${grams(savedWater)}, until the broth tastes rich but not heavy. `
      : ""}Select Sauté, choose High, and bring the broth to a boil.`,
    milky,
    radishes,
    season,
    serve,
    store,
  ];

  const potFitNote = load.fullPot
    ? "Pot fit: the oxtail can sit partly above the water, since the steam cooks it. The water that doesn’t fit goes into the second pressure cook or dilutes the broth afterward."
    : firstMinimumWins
      ? "Pot fit: a batch this small needs the pot’s minimum of 375 g of water in each pressure cook, more than its share, so the broth starts thinner. Simmer it down after cooking if you like."
      : savedWater < minimumWaterGrams
        ? "Pot fit: a batch this size fits with its first-cook water below PC MAX. The second pressure cook still needs the pot’s minimum of 375 g of water, more than this batch’s share, so add its broth to taste."
        : "Pot fit: a batch this size fits with its first-cook water below PC MAX. If the contents reach the line first, stop there and save the rest of the water.";
  const notes = [
    `First pressure cook${several ? ", per batch" : ""}, from Start (estimates): about ${plan.timing}`,
    `Optional second pressure cook${several ? ", per batch" : ""}, from Start (estimates): about ${second.reach[0]}–${second.reach[1]} min to reach pressure, 60 min on High, and about ${second.release[0]}–${second.release[1]} min of natural release, or roughly ${clock(secondCheckIn)}–${clock(secondLongest)}. It can draw a little more from the bones, but it won’t necessarily make the soup richer or whiter.`,
    several
      ? `Before the first Start, allow 30–60 min to thaw, ${plan.parboilTime} min to parboil and clean up, and 5–10 min to load. Allow 15–25 min between pressure cooks, and after the last one, 25–35 min to finish with the radishes, plus 20–30 min for a milky broth. ${capitalized(everyBatch)} take about ${hours}, or ${withSecondCook} with the second pressure cooks.`
      : `Before Start, allow 30–60 min to thaw, ${plan.parboilTime} min to parboil and clean up, and 5–10 min to load. Between the pressure cooks, allow 15–25 min to pull the meat off the bones and reload. After the last release, allow 25–35 min to finish with the radishes, plus 20–30 min for a milky broth.`,
    potFitNote,
    ...(several ? [`${capitalized(everyBatch)} together use ${wholeGrams.format(oxtailGrams)} g oxtail, about ${grams(Math.max(waterInAll, firstWater) * count)} water for the soup, ${grams(onionWeight * count)} onion, ${grams(garlicWeight * count)} garlic, ${grams(plan.greenOnionWeight * count)} green onions, ${grams(radishWeight * count)} radishes, and ${grams(plan.salt * count)} salt to start.`] : []),
    "Red radishes turn mild and tender as they cook, but they aren’t Korean radish (mu), which Version 1 uses. Skip them if you have none.",
    "Scaling: the oxtail weight sets every amount, scaled from the 1,955 g package. Per 1 kg (2.2 lb) of oxtail, that’s about 1,430 g water in all, 102 g onion, 15 g garlic, 46 g green onions, 179 g radishes, and 4.6 g salt to start. Each pressure cook needs at least 375 g of water, and a pot holds about 2 kg (4.4 lb) of oxtail, so more is split into batches. The cook time follows the size of the pieces, not the batch size, but a smaller load reaches pressure and releases sooner.",
  ].join("\n\n");

  return {
    description: several
      ? `Korean oxtail soup from ${allOxtail} of frozen oxtail, with peeled red radishes, cooked in ${batches} since that’s more than one pot holds. Each batch is parboiled and pressure cooked with onion, garlic, green onions, and a little dried ginger, and its bones can go back in for an optional second broth. Allow about ${hours}, or ${withSecondCook} with the second pressure cooks, mostly hands-off.`
      : `Korean oxtail soup from ${wholePackage ? "a whole 4.31 lb Costco package" : allOxtail} of frozen oxtail, with peeled red radishes and an optional second pressure cook. The oxtail is parboiled and pressure cooked with onion, garlic, green onions, and a little dried ginger. The bones can then go back in for a second broth, and the radishes simmer in the finished soup. Allow about ${hours}, or ${withSecondCook} with the second pressure cook, mostly hands-off.`,
    ...common,
    release: second.release[0] === plan.fastRelease && second.release[1] === plan.slowRelease
      ? `Full natural release, about ${plan.fastRelease}–${plan.slowRelease} min after each pressure cook. Don’t vent the fatty broth.`
      : `Full natural release, about ${plan.fastRelease}–${plan.slowRelease} min${several ? " per batch" : ""} (${second.release[0]}–${second.release[1]} min after ${several ? "each" : "the"} optional second cook). Don’t vent the fatty broth.`,
    finish: several
      ? "Optional: pressure cook each batch’s bones again for 60 min with natural release. Combine the broths to taste, simmer the radishes 10–15 min, and season."
      : `Optional: pressure cook the bones again for 60 min with natural release. Add that broth${savedWater ? " or the saved water" : ""} to taste, simmer the radishes 10–15 min, and season.`,
    steps,
    notes,
  };
}

/**
 * A scaled version at any oxtail weight. Above about 2 kg, every amount but the oxtail is per batch.
 * Versions 4–6 are 6-quart cards. For another pot only the times and the stockpot are worked out here,
 * because Version 7 on takes just those lines and writes its own water.
 */
export function scaleKoreanOxtailSoup(oxtailGrams: number, version: OxtailScalerVersion = 4, onePotGrams = oxtailOnePotGrams, vesselId: VesselId = defaultVesselId): ScaledOxtailCard {
  const plan = oxtailPlan(oxtailGrams, onePotGrams, vesselId);
  return version === 4 ? scaleWithoutRadish(plan) : scaleWithRedRadishes(plan, version === 6);
}

export const koreanOxtailSoupScaled: Entry = {
  ...koreanOxtailSoup,
  ...scaleKoreanOxtailSoup(oxtailReferenceGrams),
  change: "Added an oxtail weight input in grams or pounds, starting at the 1,955 g package. The water, onion, garlic, green onions, seasonings, and serving extras follow the weight. The time to reach pressure, the natural release, and the phone check-in follow the size of the load, and more than about 2 kg is split into batches. At 1,955 g the amounts and timing match Version 3.",
};

export const koreanOxtailSoupWithRedRadishes: Entry = {
  ...koreanOxtailSoupScaled,
  title: "Korean oxtail soup with red radishes (kkori gomtang)",
  ...scaleKoreanOxtailSoup(oxtailReferenceGrams, 5),
  change: "Added the double-extraction notes with peeled red radishes. The onion drops to 200 g and the garlic to 30 g, and 350 g of peeled red radishes simmer in the finished broth for 10–15 minutes. After the first cook, an optional second pressure cook of the bones uses the saved 1,000 g of water for 60 minutes with a full natural release. Without it, that water dilutes the broth as before. The oxtail weight input, 60–70 minutes on High, and full natural release are unchanged.",
  draft: koreanOxtailSoupRedRadishDraft,
};

export const koreanOxtailSoupServeFirst: Entry = {
  ...koreanOxtailSoupWithRedRadishes,
  ...scaleKoreanOxtailSoup(oxtailReferenceGrams, 6),
  change: "Boil the first broth until milky and serve a bowl before returning the bones and cartilage to the pot with 1,000 g of fresh water. Pressure cook again on High for 60 minutes with full natural release. Strain and add the second broth to the remaining first broth, then boil again for 10–20 minutes if it needs more cloudiness.",
  draft: koreanOxtailSoupServeFirstDraft,
};

// Version 7 (December 20, 2026) cooks Version 6 at every weight. It groups the ingredients by stage,
// gives the ginger, pepper, and MSG their grams, splits the green onions between the pot and the
// garnish, and moves the amounts out of the directions into tappable mentions. The weight input is
// now a generic CardScaler (lib/card-scalers.ts) that shows a batch plan past one pot, while
// Versions 4–6 keep the input wired in app/diary.tsx. Every direction it doesn't change is
// Version 6's own text, taken from scaleKoreanOxtailSoup, so the two can't drift apart.

/**
 * As written, one 6-quart pot holds about one 2 kg package of oxtail. The recipe already cooks the
 * broth concentrated, which is how a pot is usually stretched: the first cook takes only the water
 * that fits below PC MAX, the rest of the water waits for the second cook, and the radishes simmer
 * in after pressure cooking. Nothing is left to hold back or move, so past the limit the oxtail
 * splits into equal batches as written, and there is no adjusted plan to choose.
 *
 * The limit is the card's existing one-package estimate, not a tested capacity. At 2 kg the card's
 * own fill estimate (1.1 mL per gram of oxtail and aromatics) still leaves about 1,750 mL for the
 * first cook, above the 1,200 mL the recipe aims for, so the limit is on the cautious side.
 */
export const oxtailBatchLimit: BatchLimit = {
  maxGrams: oxtailOnePotGrams,
  reason: "Past about 2 kg (4.4 lb) of oxtail, the pieces and their first-cook water are estimated to fill the 6-quart pot past PC MAX.",
};

const parboilInInnerPot = "in the Instant Pot with the lid off: select Sauté, choose High, set the time to 45 minutes, and keep the pot no more than about half full so the foam can’t boil over.";

/** The text with one phrase swapped, which throws when the phrase has moved. */
function swap(text: string, from: string, to: string) {
  if (!text.includes(from)) throw new Error(`The oxtail step no longer says "${from}"`);
  return text.replace(from, to);
}

/**
 * Version 7 at any oxtail weight. Past one pot, about 2 kg in the 6-quart, every amount but the
 * oxtail's total is per batch. `adjusted` fills each pot further, up to oxtailAdjustedPotGrams in
 * the 6-quart. Only Versions 9 and 10 ask for it, and only Version 10 passes a pot.
 */
export function scaleKoreanOxtailSoupByStage(totalGrams: number, adjusted = false, vesselId: VesselId = defaultVesselId): ScaledOxtailCard {
  const onePotGrams = onePotOxtail(vesselId, adjusted);
  // The batch plan in the diary rounds a hair of float noise past the limit down to one batch, so this does too.
  const oxtailGrams = Math.min(totalGrams, splitBatches(totalGrams, onePotGrams).count * onePotGrams);
  const plan = oxtailPlan(oxtailGrams, onePotGrams, vesselId);
  const earlier = scaleKoreanOxtailSoup(oxtailGrams, 6, onePotGrams, vesselId);
  const sameAsVersion6 = (title: string) => {
    const step = earlier.steps.find((text) => text.startsWith(title));
    if (!step) throw new Error(`Version 6 has no step that starts "${title}"`);
    return step;
  };
  const { count, several, factor, load: potLoad, minimumWater, firstWater, fillsPot, second, minimumWins, seasoning, whites, tops, greenOnionWeight, salt: saltGrams, everyBatch } = plan;
  const batchGrams = oxtailGrams / count;
  const stalks = Math.max(1, Math.round(greenOnionWeight / 15));
  // Version 6's water: the first cook takes the 1,800 g of the source notes as far as it fits below
  // PC MAX and never less than the pot's minimum, and the second cook gets the other 1,000 g. An
  // adjusted pot has room for less, and the source notes put what didn't fit into the second cook.
  const firstMinimumWins = referencePotWaterGrams * factor < minimumWater;
  const secondShare = roundTo((referenceWaterGrams - referencePotWaterGrams) * factor, 50);
  const secondWater = Math.max(minimumWater, adjusted ? plan.waterInAll - firstWater : secondShare);
  // How much more water a pot's minimum takes than the oxtail calls for. The 6-quart card doesn't say.
  const extraWater = vesselId === defaultVesselId ? 0
    : Math.max(0, minimumWater - roundTo(referencePotWaterGrams * factor, 50)) + Math.max(0, minimumWater - secondShare);
  const parboilRange = [1.5, 2].map((perGram) => roundTo(perGram * batchGrams, 500));
  const rice = [400, 600].map((amount) => roundTo(amount * factor, 50));
  const kimchi = [300, 450].map((amount) => roundTo(amount * factor, 25));
  const sameCount = (low: number, high: number) => span(wholeGrams.format(low), wholeGrams.format(high));

  // Each line is declared once and used by both the list and the mentions in the steps.
  const oxtail = plan.oxtailLine;
  const parboilWater = `About ${sameCount(parboilRange[0], parboilRange[1])} g (${waterQuarts(parboilRange[0], parboilRange[1])}) cold water, enough to cover; discarded`;
  const onionLine = mediumOnion(factor);
  const garlicLine = garlicCloves(factor, 30);
  const whitesLine = `About ${whites} g (from ${stalks} medium) green onions, white and pale green parts`;
  const gingerLine = `${gramsWithSpoons(factor, 0.5 * factor)} pure ground or granulated dried ginger (optional)`;
  const firstWaterLine = firstMinimumWins
    ? `${gramText(firstWater)} (about ${waterCups(firstWater)}) cold water, the minimum for the pot`
    : `${fillsPot ? "Up to about" : "About"} ${gramText(firstWater)} (about ${waterCups(firstWater)}) cold water${fillsPot ? ", stopping at the PC MAX line" : ""}`;
  const radishLine = redRadishes(factor);
  const secondWaterLine = `${gramText(secondWater)} (about ${waterCups(secondWater)}) fresh water${secondWater === minimumWater ? ", the minimum for the pot" : adjusted ? ", plus any first-cook water that didn’t fit" : ""}`;
  const saltLine = `${gramsWithSpoons(saltGrams, 1.5 * seasoning, true)} fine table salt to start, plus more to taste`;
  const pepperLine = `${gramsWithSpoons(1.2 * seasoning, 0.5 * seasoning)} ground black pepper, plus more at the table`;
  const msgLine = `${gramsWithSpoons(2 * seasoning, 0.5 * seasoning)} MSG (optional)`;
  const topsLine = `About ${tops} g (from the same ${stalks === 1 ? "stalk" : `${stalks} medium`}) green onions, green tops, thinly sliced`;
  const noodlesLine = `${servingExtras[0]} (optional)`;
  const riceLine = `About ${sameCount(rice[0], rice[1])} g (${cupRange(rice[0] / 200, rice[1] / 200)}) uncooked short-grain white rice (optional)`;
  const kimchiLine = `About ${sameCount(kimchi[0], kimchi[1])} g (${cupRange(kimchi[0] / 150, kimchi[1] / 150)}) kimchi or kkakdugi (cubed radish kimchi) (optional)`;
  const pasteLines = [
    `${gramsWithSpoons(12 * factor, 6 * factor)} gochugaru`,
    `${gramsWithSpoons(18 * factor, 3 * factor)} soy sauce`,
    `${gramsWithSpoons(14 * factor, 3 * factor)} toasted sesame oil`,
    `${aboutGrams(3 * factor)} (${cloveCount(factor)}) garlic, minced`,
  ];

  const soak = `If the oxtail is already fully thawed, you can soak ${several ? "each batch" : "it"} in cold water in the refrigerator for about an hour to draw out some blood, then drain.`;
  const rounds = Math.ceil(batchGrams / innerPotParboilGrams);
  const boil = `Bring it to a boil over high heat, which takes about ${potLoad.boil} minutes. Once it boils, start a 15-minute timer, or 10 minutes if the pieces had fully thawed.`;
  const loadWater = firstMinimumWins
    ? `Pour in ${mention("the cold water", [firstWaterLine])}, the minimum for the pot.${minimumWins ? " The broth starts thinner than usual, so simmer it down after cooking if you like." : ""}`
    : `Measure ${mention("the cold water", [firstWaterLine])} and pour it in until it’s used up or the contents reach the PC MAX line, whichever comes first.${adjusted
      ? ` Don’t fill past the line, counting the oxtail as well as the water. Use at least ${minimumWater} mL, and save any that’s left for the second pressure cook.`
      : fillsPot
        ? ` If less than about ${wholeGrams.format(roundTo(1200 * factor, 50))} mL fits, ${several ? "split that batch in two" : "cook it in two equal batches instead"} so the broth has enough water.`
        : ` Use at least ${minimumWater} mL.`}`;
  // Checked while the pieces are raw, because parboiled meat shouldn't wait for a second batch.
  const fitCheck = adjusted
    ? ` Before parboiling, check the fit: stack ${several ? "one batch of raw pieces" : "the raw pieces"} in the inner pot. They should sit below the PC MAX line with a little room for the onion. If they don’t, choose “${batchPlanLabel("tested", splitBatches(oxtailGrams, onePotOxtail(vesselId, false)))}” under Batch plan instead.`
    : "";

  const steps = [
    ...several ? [`Plan the batches. ${capitalized(word(count))} batches cook back to back, since more than about ${onePotText(vesselId)} of oxtail won’t fit below PC MAX in one pot. Every amount on this card is for ${mention("one batch of oxtail", [oxtail])}, so use the amounts once for each batch. To cook only some of the batches now and save the rest raw, thaw the oxtail in the refrigerator for about 24 hours instead of in cold water, then refreeze what you don’t cook. Meat thawed in cold water has to be cooked before it’s refrozen. Take each batch through the second pressure cook before starting the next.`] : [],
    several
      ? `Thaw and divide. Unless you thawed it in the refrigerator, partially thaw ${mention("the oxtail", [oxtail])} in cold water, changing the water every 30 minutes, until the pieces can be pried apart, about 30–60 minutes or longer. Don’t thaw it on the counter or in hot water. Trim off any thick slabs of external fat and divide the pieces into ${word(count)} equal batches. Refrigerate the waiting batches, raw and covered, until their turn. ${soak}${fitCheck}`
      : `${swap(thaw, "Seal the package", `Seal ${mention("the package", [oxtail])}`)} ${soak}${fitCheck}`,
    `Prep the vegetables${several ? " for each batch" : ""}. Peel and halve ${mention("the onion", [onionLine])} and peel ${mention("the garlic", [garlicLine])}. Trim the green onions, then cut ${mention("the white and pale green parts", [whitesLine])} into 2-inch lengths for the pot. Thinly slice ${mention("the green tops", [topsLine])} and refrigerate them for serving. Trim ${mention("the radishes", [radishLine])}, peel them so the red skin can’t tint the broth pink, and halve or quarter them into similar-size pieces. Refrigerate them until the broth is ready.`,
    several
      ? `Parboil each batch just before it’s pressure cooked. Put the batch in a stockpot of ${plan.parboilQuarts} quarts or more and cover it with ${mention("cold water", [parboilWater])}. ${boil} Without a stockpot, parboil it ${rounds > 1 ? `in ${word(rounds)} rounds ` : ""}${parboilInInnerPot} Don’t parboil a batch ahead and hold it, since partly cooked meat shouldn’t wait to finish cooking later.`
      : `Parboil. Put the oxtail in a stockpot of ${plan.parboilQuarts} quarts or more and cover it with ${mention("cold water", [parboilWater])}. ${boil} Without a stockpot, parboil ${rounds > 1 ? `in ${word(rounds)} rounds` : "it"} ${parboilInInnerPot}`,
    drain,
    `Load the pot. Arrange ${mention(several ? "one batch of oxtail" : "the oxtail", [oxtail])} in the clean inner pot without forcing the pieces in. Add ${mention(several ? "that batch’s onion, garlic, green onion whites, and ginger if using" : "the onion, garlic, green onion whites, and ginger if using", [onionLine, garlicLine, whitesLine, gingerLine])}. ${loadWater}`,
    plan.pressureCook,
    plan.releaseStep,
    swap(checkMeat, "at least 375 g of liquid", `at least ${minimumWater} mL of liquid`),
    sameAsVersion6("Separate the meat and strain the first broth."),
    sameAsVersion6("Make the first broth milky."),
    `Simmer the radishes, if using. Add ${mention(several ? "this batch’s radishes" : "the radishes", [radishLine])} to the milky broth and simmer gently for 10–15 minutes, until fork-tender.`,
    sameAsVersion6("Serve the first bowl."),
    `Second pressure cook${several ? " for each batch" : ""}. Put the bones and cartilage in the clean inner pot with ${mention("the fresh water", [secondWaterLine])}, keeping the contents below PC MAX. Lock the lid, set the switch to Seal, and select Pressure Cook, Custom, High, and 60 minutes. Turn Keep Warm and Reminder off. Press Start and set a phone check-in for ${spokenClock(second.reach[0] + 60 + second.release[0])}. When the display shows End, let the pressure release naturally, without venting, until the float valve drops, about ${minuteRange(second.release)} minutes and sometimes longer. If it’s still up at the check-in, look again in 10 minutes. Open only once the float valve is down. Strain the second broth and discard the bones.`,
    ...several ? [sameAsVersion6("Cook the remaining batches.")] : [],
    sameAsVersion6("Combine the broths."),
    swap(sameAsVersion6("Finish and season."), "the listed salt, pepper, and optional MSG", mention("the listed salt, pepper, and optional MSG", [saltLine, pepperLine, msgLine])),
    `Serve. Cook ${mention("the glass noodles", [noodlesLine])} separately following the package directions and divide them among the bowls if using. Ladle in the oxtail and broth and top with ${mention("the sliced green onion tops", [topsLine])} and more pepper. Serve with ${mention("rice and kimchi", [riceLine, kimchiLine])}, and watch for small bones. For the spicy paste, mix ${mention("the gochugaru, soy sauce, sesame oil, and minced garlic", pasteLines)}, and let each person stir a spoonful into their bowl.`,
    store,
  ];

  const fits = fillsPot && !several
    ? ` If less than about ${wholeGrams.format(roundTo(1200 * factor, 50))} mL of water fits in the first cook, cook ${plan.halfBatches} instead.`
    : "";
  const thinner = extraWater
    ? ` At this weight that’s about ${gramText(extraWater)} more water over the two cooks than the oxtail calls for, so the soup starts thinner. Simmer it down after cooking if you like.`
    : "";
  const scaling = `Scaling: the frozen oxtail weight sets every amount, scaled from the 1,955 g package, and each pressure cook needs at least ${minimumWater} mL of water.${thinner} One pot holds about ${onePotText(vesselId)} of oxtail, an estimate, so more is cooked in equal batches as written.${fits} There is no adjusted one-pot plan: the first cook already takes only the water that fits below PC MAX, and the radishes already wait until after pressure cooking.`;
  const batches = several
    ? `Every amount on this card is for one batch, so shop for ${word(count)} batches. ${capitalized(everyBatch)} take about ${redRadishDayHours(potLoad, count, true)} from thawing to serving, since each batch repeats both pressure cooks (an estimate).`
    : "";

  return {
    description: earlier.description,
    yield: several ? `${servings(factor)} per batch · ${count} batches` : servings(factor),
    release: earlier.release,
    finish: earlier.finish,
    equipment: earlier.equipment,
    ingredients: [
      ingredientHeading("Parboil"), oxtail, parboilWater,
      ingredientHeading("First cook"), onionLine, garlicLine, whitesLine, gingerLine, firstWaterLine,
      ingredientHeading("Radishes"), radishLine,
      ingredientHeading("Second cook"), secondWaterLine,
      ingredientHeading("Season"), saltLine, pepperLine, msgLine,
      ingredientHeading("To serve"), topsLine, noodlesLine, riceLine, kimchiLine,
    ],
    optionalIngredients: [ingredientHeading("Spicy paste"), ...pasteLines],
    steps,
    notes: [earlier.notes, scaling, batches].filter(Boolean).join("\n\n"),
  };
}

export const koreanOxtailSoupStaged: Entry = {
  ...koreanOxtailSoupServeFirst,
  ...scaleKoreanOxtailSoupByStage(oxtailReferenceGrams),
  change: "December 20, 2026: Grouped the ingredients by stage. Every line now has a gram weight, including the ginger, pepper, and MSG, and the green onions are listed for the pot and for the garnish. Only the spicy paste is still an optional group. The directions no longer repeat amounts: tap a highlighted ingredient to see them. Past about 2 kg of oxtail, a batch plan splits it into equal batches as written. The food, times, and release stay the same.",
};

// Version 8 (December 20, 2026) puts the total time in the description, for one batch as well as
// several. Version 7 gave a total only for several batches, and that estimate left out boiling
// each first broth milky, so Version 8 adds up the stages its own timing notes list instead.
const addMinutes = (...ranges: MinuteRange[]) =>
  ranges.reduce<[number, number]>((total, [low, high]) => [total[0] + low, total[1] + high], [0, 0]);
const hoursText = ([low, high]: MinuteRange, denominator: 2 | 4 = 2) => {
  const [from, to] = [low, high].map((minutes) => kitchenNumber(minutes / 60, denominator));
  return `${from === to ? to : `${from}–${to}`} hours`;
};

/** The day's estimates in minutes: to the first bowl, for every batch, and for each batch in the pot. */
export function oxtailDay({ load, first, second }: Pick<OxtailPlan, "load" | "first" | "second">, batches: number) {
  // Thaw, then parboil and clean up.
  const before = addMinutes([30, 60], load.parboil);
  // Load the pot, then from Start: reach pressure, 60 minutes on High, and the natural release.
  const firstCook = addMinutes([5, 10], first.reach, [60, 70], first.release);
  // Strain, separate the meat, boil the broth milky, simmer the radishes, and serve a bowl.
  const afterFirst: MinuteRange = [50, 80];
  // Reload with the bones, then from Start as above.
  const secondCook = addMinutes([5, 10], second.reach, [60, 60], second.release);
  const perBatch = addMinutes(firstCook, afterFirst, secondCook);
  // With a stockpot, each later batch parboils during the previous second cook. About 10 minutes
  // to wash the pot between batches, and 10–40 minutes to strain, combine, reheat, and boil more.
  const all = addMinutes(before, ...Array.from({ length: batches }, () => perBatch), [10 * (batches - 1), 10 * (batches - 1)], [10, 40]);
  return { firstBowl: addMinutes(before, firstCook, afterFirst), all, perBatch };
}

export function scaleKoreanOxtailSoupWithDayTotal(totalGrams: number, adjusted = false, vesselId: VesselId = defaultVesselId): ScaledOxtailCard {
  const staged = scaleKoreanOxtailSoupByStage(totalGrams, adjusted, vesselId);
  // The same clamp as Version 7, so the batches here match the ones it planned.
  const onePotGrams = onePotOxtail(vesselId, adjusted);
  const oxtailGrams = Math.min(totalGrams, splitBatches(totalGrams, onePotGrams).count * onePotGrams);
  const plan = oxtailPlan(oxtailGrams, onePotGrams, vesselId);
  const { count, several } = plan;
  const day = oxtailDay(plan, count);
  const description = several
    ? `${staged.description} Allow about ${hoursText(day.all)} for ${count === 2 ? "both" : `all ${word(count)}`} batches, mostly hands-off, or spread them over more than one day.`
    : `${staged.description} Allow about ${hoursText(day.all)}, mostly hands-off, with the first bowl after about ${hoursText(day.firstBowl).replace(" hours", "")}.`;

  const paragraphs = staged.notes.split("\n\n");
  const batchesNote = paragraphs.findIndex((paragraph) => paragraph.startsWith("Every amount on this card is for one batch"));
  if (several !== (batchesNote >= 0)) throw new Error("Version 7's oxtail notes no longer end with the batches note.");
  const notes = several
    ? paragraphs.map((paragraph, index) => index === batchesNote
      ? `Every amount on this card is for one batch, so shop for ${word(count)} batches. Each batch keeps the pot busy for about ${hoursText(day.perBatch, 4)}, since it repeats both pressure cooks and the milky boil (an estimate). To cook some batches on another day, thaw the oxtail in the refrigerator, as the first step says.`
      : paragraph).join("\n\n")
    : staged.notes;

  return { ...staged, description, notes };
}

export const koreanOxtailSoupWithDayTotal: Entry = {
  ...koreanOxtailSoupStaged,
  ...scaleKoreanOxtailSoupWithDayTotal(oxtailReferenceGrams),
  change: "December 20, 2026: The description now gives the total time: about 6–9 hours from thawing to the finished soup for one batch, mostly hands-off, with the first bowl after about 4–6. Several batches get a total too, which now counts boiling each first broth milky, so it’s longer than Version 7’s estimate. The food, amounts, and method are unchanged.",
};

// Version 9 (December 23, 2026) adds a one-batch choice past 2 kg. A 4.61 lb pack is 91 g over the
// limit, and splitting it adds about four hours. Version 7 found nothing left to move out of a full
// pot, but the source notes save the first-cook water that doesn't fit for the second cook, and that
// makes room for more oxtail. Two batches stay the recommended plan, and the card opens on them,
// because no adjusted cook has been recorded.

/** The 2 kg limit as written, and one adjusted pot of up to about 5 lb. */
export const oxtailBatchChoice: BatchLimit = {
  maxGrams: oxtailOnePotGrams,
  reason: "Past about 2 kg (4.4 lb) of oxtail, the pieces and all their first-cook water are estimated to fill the 6-quart pot past PC MAX, so splitting is recommended.",
  adjusted: {
    maxGrams: oxtailAdjustedPotGrams,
    summary: "Don’t fill the pot past the PC MAX line, counting the oxtail and the water. Water that doesn’t fit goes into the second cook, so the first broth is a little stronger and the soup still gets all its water. One pot holds up to about 5 lb (2.3 kg) this way, an estimate until it has been cooked.",
  },
};

/**
 * What one pot holds, as written and adjusted (Version 10). In the 6-quart it is oxtailBatchChoice.
 * For another pot both limits come from the 6-quart card's own fill estimate, scaled to that pot's
 * PC MAX line (see onePotOxtail), so they stay estimates too.
 */
export function oxtailPotLimit(vesselId: VesselId = defaultVesselId): BatchLimit {
  return {
    maxGrams: onePotOxtail(vesselId, false),
    reason: `Past about ${onePotText(vesselId)} of oxtail, the pieces and all their first-cook water are estimated to fill the ${vessels[vesselId].pot} past PC MAX, so splitting is recommended.`,
    adjusted: {
      maxGrams: onePotOxtail(vesselId, true),
      summary: `Don’t fill the pot past the PC MAX line, counting the oxtail and the water. Water that doesn’t fit goes into the second cook, so the first broth is a little stronger and the soup still gets all its water. One pot holds up to about ${adjustedPotText(vesselId)} this way, an estimate until it has been cooked.`,
    },
  };
}

/**
 * Version 8 at any oxtail weight, split as written or in fewer, fuller batches. Version 9 never
 * passes a pot, so it stays the 6-quart card it was. Version 10 passes the pot the cook chose, and
 * in the 6-quart it reads the same as Version 9.
 */
export function scaleKoreanOxtailSoupWithBatchChoice(totalGrams: number, plan: BatchPlanId = "tested", chosenVessel?: VesselId): ScaledOxtailCard {
  const vesselId = chosenVessel ?? defaultVesselId;
  const batches = planBatches(totalGrams, oxtailPotLimit(vesselId), plan);
  const adjusted = batches.plan === "adjusted";
  const card = scaleKoreanOxtailSoupWithDayTotal(totalGrams, adjusted, vesselId);

  const fuller = batches.adjusted && !adjusted
    ? ` To cook ${word(batches.adjusted.count)} fuller ${batches.adjusted.count === 1 ? "batch" : "batches"} instead, choose “${batchPlanLabel("adjusted", batches.adjusted)}” under Batch plan.`
    : "";
  const steps = batches.count > 1
    ? [swap(card.steps[0], `, since more than about ${onePotText(vesselId)} of oxtail won’t fit below PC MAX in one pot.`, adjusted
      ? ", each filled no higher than the PC MAX line."
      : `, since one pot holds about ${onePotText(vesselId)} of oxtail as written.${fuller}`), ...card.steps.slice(1)]
    : card.steps;

  const scaling = card.notes.split("\n\n").find((paragraph) => paragraph.startsWith("Scaling:"));
  if (!scaling) throw new Error("Version 8's oxtail notes no longer have a scaling paragraph.");
  // An adjusted 6-quart pot is as full as the package the times were worked out for. An adjusted
  // batch in a bigger pot is a bigger load than any of them, so its ranges are longer.
  const adjustedTimes = koreanOxtailSoupCookedIn.includes(vesselId)
    ? "It fills the pot to the same line as the 1,955 g package, so the time estimates are the same, though they may run toward the longer end."
    : "It’s a bigger load than the card has times for, so the estimates above allow longer to reach pressure and to release.";
  const notes = swap(card.notes, scaling, adjusted
    ? `Scaling: the frozen oxtail weight sets every amount, scaled from the 1,955 g package, and each pressure cook needs at least ${vessels[vesselId].minimumLiquidMl} mL of water. One pot holds about ${onePotText(vesselId)} of oxtail as written, and up to about ${adjustedPotText(vesselId)} when the first-cook water that doesn’t fit below PC MAX moves to the second cook. This adjusted plan is an estimate that hasn’t been cooked yet. ${adjustedTimes}`
    : swap(scaling, "There is no adjusted one-pot plan: the first cook already takes only the water that fits below PC MAX, and the radishes already wait until after pressure cooking.",
      `Past ${limitKilograms(onePotOxtail(vesselId, false))}, the batch plan also offers fuller pots of up to about ${adjustedPotText(vesselId)}, which move the first-cook water that doesn’t fit below PC MAX to the second cook.`));

  return { ...card, ...chosenVessel ? { equipment: potEquipment(card.equipment!, chosenVessel) } : {}, steps, notes };
}

export const koreanOxtailSoupWithBatchChoice: Entry = {
  ...koreanOxtailSoupWithDayTotal,
  ...scaleKoreanOxtailSoupWithBatchChoice(oxtailReferenceGrams),
  change: "December 23, 2026: Added a one-batch option past about 2 kg of oxtail. Two batches are still recommended, and the card still opens on them. One adjusted batch holds up to about 5 lb (2.3 kg): don’t fill past PC MAX, and any water that doesn’t fit goes into the second cook. At 4.61 lb, one batch takes about 6–9 hours instead of 9½–14 for two. Up to 2 kg, the food, amounts, and times are unchanged.",
};

// Version 10 (December 24, 2026) is Version 9 worked out for the pot the cook picks. Each cook's water
// is the recipe's own share, 1,800 g and then 1,000 g for the 1,955 g package, so it follows the
// oxtail in every pot. The source notes aim for 1,200–1,800 g in the first cook, and a half package
// takes half of each although the pot has room for all of it. Only the room below PC MAX caps the
// first cook. A bigger pot therefore lists the same water, and takes more oxtail before any of that
// water has to wait for the second cook.

export const koreanOxtailSoupWithPotChoice: Entry = {
  ...koreanOxtailSoupWithBatchChoice,
  ...scaleKoreanOxtailSoupWithBatchChoice(oxtailReferenceGrams, "tested", defaultVesselId),
  change: "December 24, 2026: Added the pot choice. The card works out the water minimum, the one-pot limits, the batches, and the time estimates for the 6-quart or the 8-quart Instant Pot Pro. The 8-quart needs at least 500 mL of water in each cook and holds about 5.8 lb of oxtail as written, or 6.6 lb adjusted. Parboiling in the pot stays at about 1 kg a round. The 8-quart figures are calculated and stay estimates until a cook in it is recorded. In the 6-quart the card is unchanged.",
};
