// The pots a card can cook in, added on December 24, 2026. Every Instant Pot card was written and
// cooked in the 6-quart Pro. A pot-aware card (lib/card-pots.ts) takes one of these ids and works
// out its liquid minimum, one-pot limits, batches, equipment line, and time estimates for that pot.
//
// What comes from the Instant Pot Pro manual, which covers both sizes: the sizes, the wattage, and
// the least thin liquid for pressure cooking (1½ cups, 375 mL, in the 6-quart and 2 cups, 500 mL,
// in the 8-quart). The manual gives the fill rules (PC MAX at two-thirds, Half Fill for food that
// expands) but no volumes, so the fill volumes below are planning figures.

export type VesselId = "pro-6" | "pro-8";

export type Vessel = {
  id: VesselId;
  quarts: number;
  /** As an equipment line names it, such as "6-quart Instant Pot Pro". */
  name: string;
  /** After the first mention and on buttons, such as "6-quart Pro". */
  short: string;
  /** The pot alone, such as "6-quart pot". */
  pot: string;
  watts: number;
  /** The least thin liquid for pressure cooking, in mL, from the manual. */
  minimumLiquidMl: number;
  /**
   * The volume the cards plan to at the PC MAX line, in mL. The 6-quart figure is the 3,750 mL the
   * pot roast and butter chicken were worked out with, just under two-thirds of 6 quarts.
   */
  pcMaxMl: number;
  /** The volume at the Half Fill line, in mL: half the pot's size. */
  halfFillMl: number;
  /**
   * True while the fill volumes are the 6-quart's scaled by size instead of measured. To replace
   * them, weigh the water that fills the empty inner pot to each line (1 g is 1 mL).
   */
  fillIsEstimate: boolean;
};

export const vessels: Record<VesselId, Vessel> = {
  "pro-6": {
    id: "pro-6",
    quarts: 6,
    name: "6-quart Instant Pot Pro",
    short: "6-quart Pro",
    pot: "6-quart pot",
    watts: 1200,
    minimumLiquidMl: 375,
    pcMaxMl: 3750,
    halfFillMl: 2839,
    fillIsEstimate: false,
  },
  "pro-8": {
    id: "pro-8",
    quarts: 8,
    name: "8-quart Instant Pot Pro",
    short: "8-quart Pro",
    pot: "8-quart pot",
    watts: 1400,
    minimumLiquidMl: 500,
    pcMaxMl: 5000,
    halfFillMl: 3785,
    fillIsEstimate: true,
  },
};

/** Every pot, smallest first. */
export const vesselIds: readonly VesselId[] = ["pro-6", "pro-8"];

/** The pot every card was written for, and the one a card shows when no pot is chosen. */
export const defaultVesselId: VesselId = "pro-6";

export const isVesselId = (value: unknown): value is VesselId =>
  typeof value === "string" && Object.hasOwn(vessels, value);

/** The pots a cook owns, from a saved setting: known ids only, smallest first, and never empty. */
export function ownedVessels(value: unknown): VesselId[] {
  const owned = vesselIds.filter((id) => Array.isArray(value) && value.includes(id));
  return owned.length ? owned : [defaultVesselId];
}

export type FillLine = "pcMax" | "halfFill";

const lineVolume = (id: VesselId, line: FillLine) => line === "pcMax" ? vessels[id].pcMaxMl : vessels[id].halfFillMl;

/** How many times the 6-quart pot's volume this pot holds at a fill line. */
export const fillRatio = (id: VesselId, line: FillLine = "pcMax") =>
  lineVolume(id, line) / lineVolume(defaultVesselId, line);

/**
 * A card's own 6-quart figure for a fill line, carried to this pot: a fill budget in mL, or an
 * amount that the line alone limits. Use it when the card worked out its own budget in the 6-quart
 * pot, so the 6-quart card keeps its numbers and the other pots follow them.
 */
export const scaleFill = (sixQuartAmount: number, id: VesselId, line: FillLine = "pcMax") =>
  sixQuartAmount * fillRatio(id, line);

/**
 * The largest whole-gram batch whose load fits the budget. `loadMl` is the card's estimate of what
 * is in the pot, in mL, for a batch of that many grams, and it must not shrink as the batch grows.
 */
export function largestBatch(loadMl: (grams: number) => number, budgetMl: number, upToGrams = 50_000) {
  if (loadMl(1) > budgetMl) return 0;
  if (loadMl(upToGrams) <= budgetMl) return upToGrams;
  let fits = 1;
  let over = upToGrams;
  while (over - fits > 1) {
    const middle = Math.floor((fits + over) / 2);
    if (loadMl(middle) <= budgetMl) fits = middle;
    else over = middle;
  }
  return fits;
}

// Times. The programmed time never changes with the pot. The time to reach pressure and the
// natural release depend on the pot and the load, and nothing has been timed in a pot until a card
// records a cook there, so those ranges widen at the top and stay labeled as estimates.

export type MinuteRange = readonly [low: number, high: number];

/** Added to the top of an estimated range in a pot the card has no recorded cook in. */
export const untestedPotMinutes = 5;
/** Added again when the batch is bigger than any batch the card has times for. */
export const biggerLoadMinutes = 5;

/**
 * An estimated range (the time to reach pressure, or a natural release) in this pot. In a pot the
 * card has a recorded cook in it is the card's own range. Anywhere else the low end stays, so a
 * check-in timer still brings the cook back early enough, and the top grows by untestedPotMinutes,
 * plus biggerLoadMinutes when the batch is bigger than the largest one the card has times for.
 */
export function potMinutes(range: MinuteRange, id: VesselId, cooked: readonly VesselId[], biggerLoad = false): [number, number] {
  if (cooked.includes(id)) return [range[0], range[1]];
  return [range[0], range[1] + untestedPotMinutes + (biggerLoad ? biggerLoadMinutes : 0)];
}

/** A range as the cards write it, such as "10–20". */
export const minuteRange = ([low, high]: MinuteRange) => low === high ? `${low}` : `${low}–${high}`;

// Wording. A card names its own pot through these, so a card written for one pot never carries
// another pot's name or minimum by accident. The tests look for these exact sentences.

/** The equipment line in this pot: the card's 6-quart line with this pot's name in its place. */
export function potEquipment(sixQuartLine: string, id: VesselId) {
  const from = vessels[defaultVesselId].name;
  if (!sixQuartLine.includes(from)) throw new Error(`The equipment line doesn’t name the ${from}: ${sixQuartLine}`);
  return sixQuartLine.replace(from, vessels[id].name);
}

/**
 * The note a card adds in a pot it has no recorded cook in, and "" in a pot it has. Pass
 * `pressure: false` for a card that never seals the lid, where no fill line or minimum applies.
 */
export function untestedPotNote(id: VesselId, cooked: readonly VesselId[], { pressure = true } = {}) {
  if (cooked.includes(id)) return "";
  const { short, quarts, minimumLiquidMl } = vessels[id];
  const tested = vessels[cooked[0] ?? defaultVesselId].short;
  return pressure
    ? `Not yet cooked in the ${short}. The amounts are worked out from the ${tested} card with the ${quarts}-quart’s ${minimumLiquidMl} mL minimum and its fill lines, and the times to reach pressure and to release are estimates. Check the loaded pot against the fill line before sealing, and record the first cook in a new version.`
    : `Not yet cooked in the ${short}. The recipe is the same as in the ${tested}, and the times are estimates. Record the first cook in a new version.`;
}

/**
 * For a pressure cook of 10 minutes or less on food that can overcook: the first cook in a pot the
 * card has no recorded cook in is a trial. "" in a pot it has.
 */
export function trialCookNote(id: VesselId, cooked: readonly VesselId[]) {
  if (cooked.includes(id)) return "";
  return `This is a short cook, so treat the first one in the ${vessels[id].short} as a trial: the time to reach pressure is part of the cooking and hasn’t been measured in this pot. Check doneness before serving.`;
}

/**
 * Starts a record of a cook in one pot when the card is showing another, so the reader knows which
 * pot it was. In the notes it starts its own paragraph. In help or a batch plan it is one sentence.
 * Nothing else on a card worked out for one pot may name another.
 */
export const cookedInNote = (id: VesselId, when: string, what: string) =>
  `Cooked in the ${vessels[id].short} on ${when}: ${what}`;

/** Matches a paragraph or a sentence written with cookedInNote. */
export const cookedInNotePattern = /^Cooked in the \d+-quart Pro on /;

// The suggestion. Each card works out how the amount fits each pot the cook owns, and the rule
// below picks one. It is a pure function of the amount, the pots, and the card's own records.

export type PotFit = {
  /** Batches the amount takes in this pot under the plan the card opens on there. */
  count: number;
  /** True when that plan is the adjusted one. A card opens on it only where it records an adjusted cook. */
  adjusted: boolean;
  /** True when the card's figures for this pot are its own: the pot it was written for, or one it records a cook in. */
  cooked: boolean;
  /**
   * Batches under an adjusted recipe the card offers in this pot but has no recorded cook of, when
   * that saves a batch. It never decides the suggestion. The reason mentions it, so the cook knows.
   */
  stretched?: number;
  /** True when the card has no limit that follows the pot, so no pot changes how it splits. */
  fixed?: boolean;
  /**
   * True when the amount is past the largest size the card is written for in this pot and the food
   * can't be split, such as a whole bird.
   */
  past?: boolean;
  /** True when the amount is below the smallest batch the card makes in this pot and the card won't make less there. */
  short?: boolean;
};

export type PotSuggestion = { id: VesselId; reason: string };

const countWords = ["", "one", "two", "three", "four", "five", "six"];
const batchCount = (count: number) => `${countWords[count] ?? count} ${count === 1 ? "batch" : "batches"}`;

/**
 * The pot a card suggests. In order: the fewest batches, then the recipe as written before an
 * adjusted one, then a pot the card is written for or has been cooked in, then the smaller pot.
 * A pot the amount is outside the card's range for comes after one it is inside. That is an amount
 * past the largest size of a food that can't be split, or below the smallest batch the card makes.
 * When every pot is outside, the card suggests the roomiest for too much and the smallest for too little.
 */
export function suggestVessel(owned: readonly VesselId[], fit: (id: VesselId) => PotFit): PotSuggestion {
  const fits = ownedVessels(owned).map((id) => ({ id, ...fit(id) }));
  const everyPot = fits.length === 2 ? "either pot" : "any of these pots";
  if (fits.length > 1 && fits.every(({ past }) => past)) {
    const roomiest = fits.reduce((most, next) => vessels[next.id].quarts > vessels[most.id].quarts ? next : most);
    return {
      id: roomiest.id,
      reason: `This is past the largest size the card is written for in ${everyPot}, so the card suggests the ${vessels[roomiest.id].short}, which has the most room.`,
    };
  }
  if (fits.length > 1 && fits.every(({ short }) => short)) {
    const smallest = fits.reduce((least, next) => vessels[next.id].quarts < vessels[least.id].quarts ? next : least);
    return {
      id: smallest.id,
      reason: `This is below the smallest batch the card makes in ${everyPot}, so the card suggests the ${vessels[smallest.id].short}, which needs the least.`,
    };
  }
  const outside = ({ past, short }: PotFit) => Number(Boolean(past || short));
  const ranked = fits.sort((a, b) => outside(a) - outside(b) || a.count - b.count ||
    Number(a.adjusted) - Number(b.adjusted) || Number(b.cooked) - Number(a.cooked) || vessels[a.id].quarts - vessels[b.id].quarts);
  const [first, second] = ranked;
  const pot = vessels[first.id];
  if (!second) return { id: first.id, reason: `The ${pot.short} is the pot you have.` };
  const other = vessels[second.id];
  const both = ranked.length === 2 ? "Both pots take" : "These pots take";
  const how = (adjusted: boolean) => adjusted ? "with the adjusted recipe" : "as written";
  // A card with no limit that follows the pot splits the same way in every pot, so no count is given.
  const same = ranked.every(({ fixed }) => fixed)
    ? "The pot doesn’t change the batches on this card"
    : `${both} ${batchCount(first.count)} ${how(first.adjusted)}`;
  // The other pot could match the suggestion with an adjusted recipe nobody has cooked there, so its count is the as-written one.
  const matched = second.stretched === first.count
    ? ` as written, or ${batchCount(second.stretched)} with the adjusted recipe, which hasn’t been cooked in that pot`
    : "";
  const why = outside(first) !== outside(second)
    ? second.past
      ? `This is past the largest size the card is written for in the ${other.short}.`
      : `This is below the smallest batch the card makes in the ${other.short}.`
    : first.count < second.count
    ? `The ${pot.short} takes this in ${batchCount(first.count)} ${how(first.adjusted)}. The ${other.short} would take ${batchCount(second.count)}${matched}.`
    : first.adjusted !== second.adjusted
    ? `${both} ${batchCount(first.count)}. The ${pot.short} holds it as written, and the ${other.short} needs the adjusted recipe.`
    : first.cooked !== second.cooked
    ? `${same}, and ${ranked.every(({ fixed }) => fixed) ? "it" : "this card"} is written for the ${pot.short}.`
    : `${same}, so the card suggests the smaller one.`;
  // An adjusted recipe nobody has cooked in that pot never decides the suggestion, but it is worth knowing about.
  const fewer = ranked.filter(({ stretched }) => stretched !== undefined && stretched < first.count)
    .sort((a, b) => a.stretched! - b.stretched!)[0];
  const also = !fewer ? ""
    : ` ${fewer.id === first.id ? "It" : `The ${vessels[fewer.id].short}`} could take it in ${batchCount(fewer.stretched!)} with the adjusted recipe, which hasn’t been cooked in that pot.`;
  return { id: first.id, reason: `${why}${also}` };
}
