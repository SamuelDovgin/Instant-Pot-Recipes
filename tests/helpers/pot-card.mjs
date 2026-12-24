// Shared checks for pot-aware cards ($protein-first-recipe-scaling, "Fit the pot", December 24,
// 2026). tests/pot-cards.test.mjs runs them on every pot-aware card in every pot. Import
// assertPotCard and potCardSamples in a card's own test to check its sizes and choices as well.
import assert from "node:assert/strict";
import { batchPlanIds } from "../../lib/batch-plan.ts";
import { cardPot } from "../../lib/card-pots.ts";
import { cardScaler } from "../../lib/card-scalers.ts";
import { entrySchema } from "../../lib/recipes.ts";
import { ingredientLines, plainStep } from "../../lib/recipe-text.ts";
import { cookedInNotePattern, vesselIds, vessels } from "../../lib/vessels.ts";

/** The weight an ingredient line leads with, such as 612 from "About 612 g (2⅝ US cups) stock". */
export function leadingGrams(line) {
  const match = line.match(/^(?:About |Up to about )?([\d,]+(?:\.\d+)?)(?:–[\d,.]+)? g\b/);
  return match ? Number(match[1].replaceAll(",", "")) : undefined;
}

/** Words that name a pot by size, such as "6-quart Pro" or "6 qt". A stockpot "of 8 quarts or more" doesn't count. */
export const namesPot = (id) => new RegExp(`\\b${vessels[id].quarts}[- ]?(?:quart|qt)\\b(?! or larger| stockpot)`, "i");

/**
 * Everything on the card the cook reads, without the version note and the pasted original. A
 * paragraph written with cookedInNote names the pot a cook happened in, so it is left out.
 */
export function cardText(entry) {
  return [
    entry.description, entry.yield, entry.program, entry.release, entry.finish, entry.equipment ?? "",
    ...entry.ingredients, ...(entry.optionalIngredients ?? []), ...entry.steps.map(plainStep),
    ...entry.steps.flatMap((step) => [...step.matchAll(/\|([^|{}]+)/g)].map((match) => match[1])),
    ...entry.notes.split("\n\n").filter((paragraph) => !cookedInNotePattern.test(paragraph)),
  ].join("\n");
}

/**
 * Checks words written for one pot: they don't name another pot or state another pot's minimum.
 * Use it on a card's text and on the help and batch-plan sentences shown with it. A sentence
 * written with cookedInNote records a cook in the pot it names, so it is left out.
 */
export function assertPotWording(words, vesselId, label) {
  const pot = vessels[vesselId];
  const text = words.split(/(?<=[.!?])\s+/).filter((sentence) => !cookedInNotePattern.test(sentence)).join(" ");
  for (const otherId of vesselIds) {
    if (otherId === vesselId) continue;
    const other = vessels[otherId];
    const named = text.match(namesPot(otherId));
    assert.ok(!named, `${label}: names the ${other.short}: …${text.slice(Math.max(0, (named?.index ?? 0) - 80), (named?.index ?? 0) + 60)}…`);
    if (other.minimumLiquidMl !== pot.minimumLiquidMl) {
      const stated = text.match(new RegExp(`\\b${other.minimumLiquidMl} mL\\b`));
      assert.ok(!stated, `${label}: states the ${other.short}'s ${other.minimumLiquidMl} mL minimum: …${text.slice(Math.max(0, (stated?.index ?? 0) - 80), (stated?.index ?? 0) + 40)}…`);
    }
  }
}

/**
 * Checks one card as worked out for one pot: it is a valid card, its equipment line names the pot,
 * nothing on it names another pot or states another pot's minimum, and each thin-liquid line of a
 * pressure cook weighs at least the pot's minimum.
 */
export function assertPotCard(entry, vesselId, potCard, label = `${entry.title} in the ${vessels[vesselId].short}`) {
  const pot = vessels[vesselId];
  const parsed = entrySchema.safeParse(entry);
  assert.ok(parsed.success, `${label}: ${parsed.success ? "" : JSON.stringify(parsed.error.issues)}`);
  assert.ok(entry.equipment?.includes(pot.name), `${label}: the equipment line doesn't name the ${pot.name}: ${entry.equipment}`);
  assertPotWording(cardText(entry), vesselId, label);
  if (potCard.thinLiquid) {
    const lines = ingredientLines([...entry.ingredients, ...(entry.optionalIngredients ?? [])]).filter((line) => potCard.thinLiquid.test(line));
    assert.ok(lines.length, `${label}: no ingredient line matches thinLiquid ${potCard.thinLiquid}`);
    for (const line of lines) {
      const grams = leadingGrams(line);
      assert.ok(grams !== undefined && grams >= pot.minimumLiquidMl, `${label}: below the ${pot.minimumLiquidMl} mL minimum: ${line}`);
    }
  } else {
    assert.equal(entry.pressure, "Not applicable", `${label}: a card that pressure cooks needs thinLiquid in lib/card-pots.ts`);
  }
}

/** Weights from a small batch to several pots' worth, with each preset and the default. */
function sweepWeights(scaler) {
  const weights = new Set([scaler.defaultGrams, ...scaler.presets.g]);
  for (let grams = 100; grams <= 9000; grams += grams < 3000 ? 150 : 400) weights.add(grams);
  return [...weights].sort((a, b) => a - b);
}

/**
 * The card at a spread of sizes, choices, and plans in one pot, as the diary would show it: from
 * its weight scaler, its static entry, or its own samples. A sample carries the help text shown
 * with the card at that setting when there is any.
 */
export function potCardSamples(recipe, version, vesselId) {
  const potCard = cardPot(recipe.id, version.number);
  assert.ok(potCard, `${recipe.id} Version ${version.number} isn't in lib/card-pots.ts`);
  const scaler = cardScaler(recipe.id, version.number);
  const samples = [];
  if (scaler) {
    for (const choice of scaler.choice ? scaler.choice.options.map(({ id }) => id) : [undefined]) {
      for (const plan of scaler.batch ? batchPlanIds : [undefined]) {
        for (const grams of sweepWeights(scaler)) {
          samples.push({
            label: `${recipe.id} at ${Math.round(grams)} g${choice ? `, ${choice}` : ""}${plan ? `, ${plan}` : ""} in the ${vessels[vesselId].short}`,
            entry: { ...version.entry, ...scaler.scale(grams, choice, plan, vesselId) },
            help: scaler.help(grams, choice, plan, vesselId),
          });
        }
      }
    }
  }
  if (potCard.entry) samples.push({ label: `${recipe.id} in the ${vessels[vesselId].short}`, entry: potCard.entry(vesselId) });
  for (const sample of potCard.samples?.(vesselId) ?? []) samples.push({ ...sample, label: `${recipe.id}, ${sample.label}, in the ${vessels[vesselId].short}` });
  assert.ok(samples.length, `${recipe.id}: a pot-aware card needs a weight scaler, an entry, or samples`);
  return samples;
}
