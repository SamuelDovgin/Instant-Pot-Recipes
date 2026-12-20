// Shared checks for cards that group ingredients by stage and use step mentions
// ($recipe-measurements, December 20, 2026). Import assertStagedCard in a card's own test.
import assert from "node:assert/strict";
import { entrySchema } from "../../lib/recipes.ts";
import { headingTitle, ingredientLines, mentionedLines, plainStep, stepParts } from "../../lib/recipe-text.ts";

export const gramWeight = /^(?:About |Under |Up to about |<)?[\d,.]+(?:–[\d,.]+)? g\b/;
const spoonMeasure = /\b(?:tsp|tbsp|pinch|pinches|US cups?|sticks?)\b/;
/** Butter, fats, salt, and seasonings, which always carry a spoon measure. */
export const needsSpoons = /\b(?:butter|oil|ghee|salt|sugar|honey|syrup|MSG|bouillon|paprika|cumin|coriander|turmeric|cayenne|garam masala|pepper(?! flakes)|pepper flakes|chili powder|garlic powder|onion powder|oregano|thyme|rosemary|basil|Italian seasoning|kasuri methi|gochugaru|ginger, grated|dried ginger|curry paste|tomato paste|miso|soy sauce|fish sauce|Worcestershire|vinegar|lemon juice|lime juice|sesame seeds|cornstarch|baking (?:soda|powder)|extract)\b/i;

/**
 * Checks a staged card: grams lead every line, butter and seasonings have spoons, every mention
 * shows real ingredient lines, every ingredient is mentioned in a step, and no step repeats a
 * gram amount outside its mentions. Pass `grouped: false` for a card whose ingredients all go in
 * together, and `unmentioned` patterns for lines no step adds, such as a serving side.
 */
export function assertStagedCard(entry, label = entry.title, { unmentioned = [], grouped = true } = {}) {
  const parsed = entrySchema.safeParse(entry);
  assert.ok(parsed.success, `${label}: ${parsed.success ? "" : JSON.stringify(parsed.error.issues)}`);
  const all = [...entry.ingredients, ...(entry.optionalIngredients ?? [])];
  const lines = ingredientLines(all);
  if (grouped) assert.ok(entry.ingredients.some((line) => headingTitle(line)), `${label}: no stage headings`);
  assert.ok(!headingTitle(entry.ingredients.at(-1)), `${label}: a heading ends the list`);
  for (const line of lines) {
    assert.match(line, gramWeight, `${label}: ${line}`);
    if (needsSpoons.test(line)) assert.match(line, spoonMeasure, `${label}: needs a spoon measure: ${line}`);
  }
  const mentioned = new Set(entry.steps.flatMap(mentionedLines));
  for (const line of mentioned) assert.ok(lines.includes(line), `${label}: a mention shows a line that isn't on the list: ${line}`);
  for (const line of lines) {
    if (!unmentioned.some((pattern) => pattern.test(line))) assert.ok(mentioned.has(line), `${label}: no step mentions ${line}`);
  }
  for (const step of entry.steps) {
    assert.doesNotMatch(plainStep(step), /\d g\b/, `${label}: a step repeats a gram amount inline: ${plainStep(step)}`);
    for (const part of stepParts(step)) if ("label" in part) assert.ok(part.label.trim(), `${label}: an empty mention`);
  }
}
