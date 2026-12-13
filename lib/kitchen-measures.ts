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
