import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { plainChickenBatches, plainChickenBatchLimitGrams } from "../lib/plain-boiled-chicken.ts";
import { ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { gramsPerPound } from "../lib/weight.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const chicken = starterRecipes.find(({ id }) => id === "plain-boiled-chicken");
const versionOf = (number) => chicken.versions.find((version) => version.number === number);
const markup = (number) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: chicken, version: versionOf(number), canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const leadingGrams = (lines) => ingredientLines(lines).map((line) => line.match(/^(?:About )?([\d,.–]+) g/)[1]);

test("Version 5 points to the chicken and water from the first step, and the list has no headings", () => {
  const { number, publishedOn, entry } = latest(chicken);
  assert.equal(number, 5);
  assert.equal(publishedOn, "2026-12-20");
  assert.match(entry.change, /^December 20, 2026: /);
  // The chicken and water go in together, so there are no stage groups.
  assertStagedCard(entry, "plain chicken v5", { grouped: false });
  assert.ok(ingredientGroups(entry.ingredients).every(({ title }) => !title));
  assert.deepEqual(entry.ingredients, [
    "2,268 g (5 lb) boneless, skinless chicken breasts, thawed",
    "375 g (about 1⅝ US cups) cold water",
  ]);
  // The water is a mention like any other line.
  assert.deepEqual(mentionedLines(entry.steps[0]), [entry.ingredients[1], entry.ingredients[0]]);
  assert.match(plainStep(entry.steps[0]), /^Pour the cold water into the inner pot\. Add the fully thawed breasts directly/);
});

test("Version 5 cooks what Version 4 cooks", () => {
  const before = versionOf(4).entry;
  const after = latest(chicken).entry;
  for (const key of ["title", "category", "description", "yield", "program", "mode", "pressure", "minutes", "release", "keepWarm", "finish", "equipment", "source", "draft"]) {
    assert.deepEqual(after[key], before[key], key);
  }
  assert.deepEqual(leadingGrams(after.ingredients), leadingGrams(before.ingredients));
  assert.deepEqual(after.steps.slice(1), before.steps.slice(1));
  assert.match(before.steps[0], /^Pour 375 g \(about 1½ US cups plus 1 tbsp and 1 tsp\) cold water into the inner pot\. Add the fully thawed breasts directly to the water, with space between pieces\. Keep the chicken and water below the PC MAX line\. If the breasts only fit tightly packed or reach the line, split into two batches and measure fresh water for each batch\.$/);
  assert.equal(
    plainStep(after.steps[0]),
    "Pour the cold water into the inner pot. Add the fully thawed breasts directly to the water, with space between pieces. Keep the chicken and water below the PC MAX line. If the breasts only fit tightly packed or reach the line, split them into equal batches and measure fresh water for each batch.",
  );
  // The measuring and timing paragraphs carry over word for word.
  const [, measure, timeline] = before.notes.split("\n\n");
  assert.deepEqual(after.notes.split("\n\n").slice(2), [measure, timeline]);
  // 1⅝ US cups is 385 mL, so the rounded cup measure stays above the 375 mL minimum.
  assert.ok(1.625 * 236.588 >= 375);
});

test("the note gives the one-batch limit and the plan past it", () => {
  const { notes } = latest(chicken).entry;
  assert.ok(entrySchema.safeParse(latest(chicken).entry).success);
  assert.equal(plainChickenBatchLimitGrams, 2268);
  assert.equal(Math.round(plainChickenBatchLimitGrams / gramsPerPound * 100) / 100, 5);
  assert.deepEqual(plainChickenBatches(plainChickenBatchLimitGrams), { count: 1, grams: plainChickenBatchLimitGrams });
  assert.equal(plainChickenBatches(plainChickenBatchLimitGrams + 1).count, 2);
  const six = plainChickenBatches(6 * gramsPerPound);
  assert.equal(six.count, 2);
  assert.ok(Math.abs(six.grams - 1361) < 0.5, String(six.grams));
  assert.equal(plainChickenBatches(10 * gramsPerPound).count, 2);
  assert.equal(plainChickenBatches(10.5 * gramsPerPound).count, 3);
  for (let grams = 100; grams <= 20000; grams += 97) {
    const { count, grams: each } = plainChickenBatches(grams);
    assert.ok(each <= plainChickenBatchLimitGrams + 1e-6 && count === Math.ceil(grams / plainChickenBatchLimitGrams - 1e-9), `${grams} g`);
  }
  assert.match(notes, /^Any amount of chicken: keep the 375 g water, 10 minutes on High, and the same release, as long as the breasts are similar thickness\./);
  assert.match(notes, /One batch holds up to 2,268 g \(5 lb\) of breasts, the size this card is cooked at\./);
  assert.match(notes, /an estimated 2\.6 L, roughly 70% of the 6-quart pot’s PC MAX line \(about 3\.8 L\)/);
  assert.match(notes, /The loaded pot below PC MAX is the deciding check\./);
  assert.match(notes, /Past 5 lb, split the chicken into the fewest equal batches, such as two batches of 1,361 g \(3 lb\) for 6 lb, each with fresh water, the same 10 minutes, and the same release\./);
  assert.match(notes, /Keep any chicken that is waiting in the refrigerator/);
  assert.match(notes, /for roughly 50–70 minutes from Start\./);
});

test("the diary shows tappable chicken and water, no weight input, and keeps Version 4 plain", () => {
  const html = markup(5);
  for (const label of ["the cold water", "the fully thawed breasts"]) {
    assert.match(html, new RegExp(`aria-controls="mention-0-\\d+">${label}</span>`), label);
  }
  assert.doesNotMatch(html, /\{\{|\}\}|ingredient-group|Batch plan|recipe-weight/);
  assert.match(html, /<li><label><input type="checkbox"\/><span>375 g \(about 1⅝ US cups\) cold water<\/span><\/label><\/li>/);

  const earlier = markup(4);
  assert.doesNotMatch(earlier, /class="mention"/);
  assert.match(earlier, /<span>Pour 375 g \(about 1½ US cups plus 1 tbsp and 1 tsp\) cold water into the inner pot/);
});
