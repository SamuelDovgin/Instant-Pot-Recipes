// How a scaled batch that is too big for one pot gets cooked, added on December 20, 2026.
// Past the single-batch limit, the cook chooses between splitting into batches as written and
// cooking fewer batches with the recipe adjusted to fit.

export type BatchPlanId = "tested" | "adjusted";
export const batchPlanIds: BatchPlanId[] = ["tested", "adjusted"];
export const isBatchPlanId = (value: unknown): value is BatchPlanId => value === "tested" || value === "adjusted";

export type BatchLimit = {
  /** The largest anchor weight, in grams, that one batch holds as written. */
  maxGrams: number;
  /** What sets the limit, in one sentence, such as "Past 850 g the rice passes the Half Fill line." */
  reason: string;
  /** How far an adjusted recipe stretches one batch. Leave it out when the food must be split. */
  adjusted?: {
    maxGrams: number;
    /** What the adjusted batch changes, in one or two sentences. */
    summary: string;
  };
};

export type Batches = { count: number; grams: number };

/** The fewest equal batches of at most maxGrams each. */
export function splitBatches(totalGrams: number, maxGrams: number): Batches {
  const count = Number.isFinite(maxGrams) && maxGrams > 0 ? Math.max(1, Math.ceil(totalGrams / maxGrams - 1e-9)) : 1;
  return { count, grams: totalGrams / count };
}

export type PlannedBatches = Batches & {
  /** The plan the batches follow. Up to the limit this is always "tested". */
  plan: BatchPlanId;
  /** True when the adjusted plan saves at least one batch, so the cook can choose. */
  choice: boolean;
  tested: Batches;
  adjusted?: Batches;
};

/** The batches for this weight and plan. Up to the limit the plan doesn't matter. */
export function planBatches(totalGrams: number, limit: BatchLimit | undefined, plan: BatchPlanId = "tested"): PlannedBatches {
  const tested = splitBatches(totalGrams, limit?.maxGrams ?? Infinity);
  const stretched = limit?.adjusted ? splitBatches(totalGrams, Math.max(limit.adjusted.maxGrams, limit.maxGrams)) : undefined;
  const adjusted = stretched && stretched.count < tested.count ? stretched : undefined;
  const useAdjusted = Boolean(adjusted && plan === "adjusted");
  return { ...(useAdjusted ? adjusted! : tested), plan: useAdjusted ? "adjusted" : "tested", choice: Boolean(adjusted), tested, adjusted };
}

const countWords = ["", "One", "Two", "Three", "Four", "Five", "Six"];

/** A short button label, such as "2 batches as written" or "One batch, adjusted". */
export function batchPlanLabel(plan: BatchPlanId, { count }: Pick<Batches, "count">) {
  if (plan === "adjusted") return `${countWords[count] ?? count} ${count === 1 ? "batch" : "batches"}, adjusted`;
  return `${count} ${count === 1 ? "batch" : "batches"} as written`;
}
