export const gramsPerPound = 453.59237;
export type WeightUnit = "g" | "lb";

const gramsFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });

export function formatGrams(grams: number) {
  return grams > 0 && grams < 0.005 ? "<0.01 g" : `${gramsFormat.format(grams)} g`;
}

export function weightInGrams(input: string, unit: WeightUnit) {
  const grams = Number(input) * (unit === "lb" ? gramsPerPound : 1);
  return grams > 0 && Number.isSafeInteger(Math.ceil(grams)) ? grams : undefined;
}

export function weightInputValue(grams: number, unit: WeightUnit) {
  const converted = unit === "lb" ? grams / gramsPerPound : grams;
  // A whole-gram weight taken from a round pound figure (2,404 g from 5.3 lb) shows that figure.
  const hundredths = Number(converted.toFixed(2));
  if (unit === "lb" && hundredths && Math.abs(hundredths * gramsPerPound - grams) < 0.5) return String(hundredths);
  const rounded = Number(converted.toFixed(unit === "lb" ? 4 : 2));
  return String(rounded || converted);
}
