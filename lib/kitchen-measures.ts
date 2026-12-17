// Shared kitchen-measure formatting for new weight scalers. The older scalers keep their own
// formatters so the text of their published cards stays exactly as it was.

const fractions = ["", "⅛", "¼", "⅜", "½", "⅝", "¾", "⅞"];
const gramsOfWaterPerUsCup = 236.588;
const gramsOfWaterPerUsQuart = 946.353;

/** Rounds to the nearest 1/denominator and writes a kitchen fraction, such as 1.5 → "1½". Zero is "". */
export function kitchenNumber(amount: number, denominator: 2 | 4 | 8) {
  const rounded = Math.round(amount * denominator);
  if (rounded <= 0) return "";
  const whole = Math.floor(rounded / denominator);
  return `${whole || ""}${fractions[(rounded % denominator) * (8 / denominator)]}`;
}

/**
 * The cards' spoon steps: the nearest ⅛ tsp below 1 tsp, ¼ tsp from 1 tsp, ¼ tbsp from 1 tbsp,
 * and a pinch when the measure rounds to nothing.
 */
export function spoonMeasure(teaspoons: number) {
  if (teaspoons < 1) {
    const eighths = kitchenNumber(teaspoons, 8);
    return eighths ? `${eighths} tsp` : "a pinch";
  }
  if (Math.round(teaspoons * 4) < 12) return `${kitchenNumber(teaspoons, 4)} tsp`;
  return `${kitchenNumber(teaspoons / 3, 4)} tbsp`;
}

/**
 * spoonMeasure with ⅛ tsp steps up to 1 tbsp, for a seasoning split into parts that must add up,
 * such as 1½ tsp of pepper as 1⅛ tsp in the pot and ⅜ tsp to taste.
 */
export function fineSpoonMeasure(teaspoons: number) {
  if (Math.round(teaspoons * 8) >= 24) return spoonMeasure(teaspoons);
  const eighths = kitchenNumber(teaspoons, 8);
  return eighths ? `${eighths} tsp` : "a pinch";
}

const oneDecimal = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });
const wholeNumber = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const twoDecimals = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

/** A scaled weight without its unit: one decimal below 20 g and whole grams from there. */
export const gramNumber = (grams: number) => (grams < 20 ? oneDecimal : wholeNumber).format(grams);

/** A weight that can lead an ingredient line, such as "10.5 g" or "1,361 g". */
export const gramText = (grams: number) => grams < 0.1 ? "Under 0.1 g" : `${gramNumber(grams)} g`;

/** gramText with "About", which "Under 0.1 g" already implies. */
export const aboutGrams = (grams: number) => grams < 0.1 ? gramText(grams) : `About ${gramText(grams)}`;

export const poundNumber = (pounds: number) => pounds < 0.005 ? "under 0.01" : twoDecimals.format(pounds);

/** Two spoon measures as one range, such as "1–2 tsp". */
export function spoonRange(lowTeaspoons: number, highTeaspoons: number) {
  const low = spoonMeasure(lowTeaspoons);
  const high = spoonMeasure(highTeaspoons);
  if (low === high) return low;
  const unit = [" tsp", " tbsp"].find((suffix) => low.endsWith(suffix) && high.endsWith(suffix));
  return unit ? `${low.slice(0, -unit.length)}–${high}` : `${low} to ${high}`;
}

/** US cups to the nearest ⅛ from ¼ cup. Smaller amounts read better in spoons. */
export function cupMeasure(cups: number) {
  // A hair under ¼ cup still reads as ¼ cup, such as exactly half of a ½ cup measure.
  if (cups < 0.245) return spoonMeasure(cups * 48);
  return `${kitchenNumber(cups, 8)} US ${Math.round(cups * 8) > 8 ? "cups" : "cup"}`;
}

/** Garlic cloves to the nearest half, and at least a half. */
export function cloveCount(cloves: number) {
  const amount = Math.max(0.5, cloves);
  return `${kitchenNumber(amount, 2)} ${Math.round(amount * 2) > 2 ? "cloves" : "clove"}`;
}

/** A cup range to the nearest ¼ cup, such as "1–1½ US cups". */
export function cupRange(lowCups: number, highCups: number) {
  const low = kitchenNumber(lowCups, 4) || "¼";
  const high = kitchenNumber(highCups, 4) || "¼";
  return `${low === high ? high : `${low}–${high}`} US ${Math.round(highCups * 4) > 4 ? "cups" : "cup"}`;
}

/** Water in US cups to the nearest ¼ cup, such as "7½ US cups". */
export function waterCups(grams: number) {
  const cups = grams / gramsOfWaterPerUsCup;
  return cupRange(cups, cups);
}

/** A range of water in US quarts to the nearest ½ quart, such as "3–4 US quarts". */
export function waterQuarts(lowGrams: number, highGrams: number) {
  const low = kitchenNumber(lowGrams / gramsOfWaterPerUsQuart, 2) || "½";
  const high = kitchenNumber(highGrams / gramsOfWaterPerUsQuart, 2) || "½";
  return `${low === high ? high : `${low}–${high}`} US ${Math.round(highGrams / gramsOfWaterPerUsQuart * 2) > 2 ? "quarts" : "quart"}`;
}
