// Which cards know the pot they cook in, added on December 24, 2026. A card listed here is
// pot-aware: the diary gives it the pot (lib/vessels.ts) and it works out its liquid minimum,
// one-pot limits, batches, equipment line, and time estimates for that pot. Every Instant Pot card
// must be listed for its latest version, which tests/pot-cards.test.mjs checks.
//
// The three kinds of card:
// - A card with a weight scaler (lib/card-scalers.ts) takes the pot in its scaler's batch, scale,
//   help, and defaultPlan, and needs only `cooked` and `thinLiquid` here.
// - A card with no controls gives `entry`, the whole card in a pot.
// - A card with its own controls in app/diary.tsx takes the pot there, and gives `samples` for
//   the tests and `limit` when it splits a weight into batches.

import { planBatches, type BatchLimit } from "./batch-plan";
import { butterChickenCookedIn } from "./butter-chicken";
import { cardScaler, openingPlan } from "./card-scalers";
import { hardBoiledEggsCookedIn, hardBoiledEggsInPot } from "./hard-boiled-eggs";
import { koreanOxtailSoupCookedIn } from "./korean-oxtail-soup";
import { beanPotLimit, beanPotPlan, beanThinLiquid, mexicanPintoBeansCookedIn, mexicanPintoBeansPotSamples } from "./mexican-pinto-beans";
import { risottoCookedIn } from "./oyster-mushroom-risotto";
import { plainChickenCookedIn, plainChickenInPot } from "./plain-boiled-chicken";
import { potRoastCookedIn } from "./pot-roast";
import type { Entry } from "./recipes";
import { rotisserieChickenStockCookedIn, rotisserieChickenStockPotSamples } from "./rotisserie-chicken-stock";
import { greensCookedIn, greensPotSamples } from "./sesame-garlic-greens";
import { suggestVessel, type PotFit, type PotSuggestion, type VesselId } from "./vessels";
import { wholeChickenCookedIn, wholeChickenLargeGrams } from "./whole-chicken";

export type PotCard = {
  /**
   * The pots whose figures are the card's own: the pot it is written for, and any pot a version
   * records a cook in. A new cook in another pot is added in a new version, with its own list.
   */
  cooked: readonly VesselId[];
  /**
   * Matches the ingredient lines that are the thin liquid of a pressure cook, such as
   * /unsalted chicken stock$/. Each must weigh at least the pot's minimum. Leave it out only for a
   * card that never seals the lid.
   */
  thinLiquid?: RegExp;
  /** A card with no controls: the whole card in this pot. In the 6-quart it is the version's own entry. */
  entry?: (vessel: VesselId) => Entry;
  /** A card with its own controls that splits a weight into batches: what one pot holds. */
  limit?: (vessel: VesselId, choice?: string) => BatchLimit;
  /**
   * A food that can't be split, such as a whole bird: the largest amount in grams the card is
   * written for in this pot. Past it in every pot, the card suggests the pot with the most room.
   */
  largest?: (vessel: VesselId, choice?: string) => number;
  /**
   * A card that won't make less than its smallest batch: that batch in grams in this pot. Below it,
   * the card suggests a pot that still makes the amount. A card that holds its liquid at the pot's
   * minimum and says so needs none.
   */
  smallest?: (vessel: VesselId, choice?: string) => number;
  /**
   * A card with its own controls: the card at a spread of sizes and choices in this pot, for the
   * tests, each with the help text its controls show at that setting when there is any.
   */
  samples?: (vessel: VesselId) => { label: string; entry: Entry; help?: string }[];
};

// One entry per card, keyed "<recipe id>:<version>". Each card's entry replaces its own marker
// line below, so cards converted side by side don't collide.
const potCards: Record<string, PotCard | undefined> = {
  "classic-instant-pot-butter-chicken:9": { cooked: butterChickenCookedIn, thinLiquid: /unsalted chicken stock$/ },

  "mexican-pinto-beans:6": {
    cooked: mexicanPintoBeansCookedIn,
    thinLiquid: beanThinLiquid,
    samples: mexicanPintoBeansPotSamples,
    limit: beanPotLimit,
    smallest: (vessel) => beanPotPlan(6, vessel).minBeanGrams,
  },

  "hard-boiled-eggs-4-5-5:5": { cooked: hardBoiledEggsCookedIn, thinLiquid: /cold tap water$/, entry: hardBoiledEggsInPot },

  "ultimate-instant-pot-pot-roast:9": { cooked: potRoastCookedIn, thinLiquid: /low-sodium beef stock$/ },

  "plain-boiled-chicken:6": { cooked: plainChickenCookedIn, thinLiquid: /cold water$/, entry: plainChickenInPot },

  "garlic-herb-whole-chicken-and-stock:5": {
    cooked: wholeChickenCookedIn,
    thinLiquid: /\) (?:water$|cooking liquid from the chicken|additional water)/,
    largest: () => wholeChickenLargeGrams,
  },

  "korean-sesame-garlic-greens:7": { cooked: greensCookedIn, samples: greensPotSamples },

  "oyster-mushroom-risotto:14": { cooked: risottoCookedIn, thinLiquid: /low-sodium chicken stock$/ },

  "korean-oxtail-soup:10": { cooked: koreanOxtailSoupCookedIn, thinLiquid: /(?:cold|fresh) water(?!, enough to cover)/ },

  "rotisserie-chicken-carcass-stock:3": { cooked: rotisserieChickenStockCookedIn, thinLiquid: /cold water$/, samples: rotisserieChickenStockPotSamples },
};

export const cardPot = (recipeId: string, version: number): PotCard | undefined =>
  potCards[`${recipeId}:${version}`];

/**
 * How an amount fits one pot: the batches it takes under the plan the card opens on there. A card
 * the pot doesn't split, or an amount left out, is one batch as written.
 */
export function potFit(recipeId: string, version: number, vessel: VesselId, grams?: number, choice?: string): PotFit {
  const card = cardPot(recipeId, version);
  const scaler = cardScaler(recipeId, version);
  const limit = scaler?.batch?.(choice, vessel) ?? card?.limit?.(vessel, choice);
  const amount = grams ?? scaler?.defaultGrams;
  const planned = limit && amount !== undefined ? planBatches(amount, limit, openingPlan(scaler, vessel)) : undefined;
  return {
    count: planned?.count ?? 1,
    adjusted: planned?.plan === "adjusted",
    cooked: Boolean(card?.cooked.includes(vessel)),
    // The adjusted recipe is on offer here but isn't the plan the card opens on.
    ...planned?.plan === "tested" && planned.adjusted ? { stretched: planned.adjusted.count } : {},
    ...limit ? {} : { fixed: true },
    ...amount !== undefined && amount > (card?.largest?.(vessel, choice) ?? Infinity) ? { past: true } : {},
    ...amount !== undefined && amount < (card?.smallest?.(vessel, choice) ?? 0) ? { short: true } : {},
  };
}

/** The pot a pot-aware card suggests for this amount, from the pots the cook owns. */
export function suggestCardPot(recipeId: string, version: number, owned: readonly VesselId[], grams?: number, choice?: string): PotSuggestion | undefined {
  if (!cardPot(recipeId, version)) return undefined;
  return suggestVessel(owned, (vessel) => potFit(recipeId, version, vessel, grams, choice));
}
