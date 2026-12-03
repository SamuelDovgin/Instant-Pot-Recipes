export const gramsPerPound = 453.59237;
export type SalmonWeightUnit = "g" | "lb";

export function salmonWeightInGrams(input: string, unit: SalmonWeightUnit) {
  const grams = Number(input) * (unit === "lb" ? gramsPerPound : 1);
  return grams > 0 && Number.isSafeInteger(Math.ceil(grams)) ? grams : undefined;
}

export function salmonWeightInputValue(grams: number, unit: SalmonWeightUnit) {
  const converted = unit === "lb" ? grams / gramsPerPound : grams;
  const rounded = Number(converted.toFixed(unit === "lb" ? 4 : 2));
  return String(rounded || converted);
}
