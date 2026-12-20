import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import {
  cajunBlackenedSalmonId, defaultCremaBatches, salmonCremaVersion, salmonReferenceGrams, salmonRoastRounds, salmonScalerVersion, salmonSheetPanGrams,
  salmonWeightHelp, scaleCajunBlackenedSalmon,
} from "../lib/cajun-blackened-salmon.ts";
import { headingTitle, ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const salmon = () => starterRecipes.find(({ id }) => id === cajunBlackenedSalmonId);
const versionOf = (number) => salmon().versions.find((version) => version.number === number);
const leadingGrams = (line) => Number(line.match(/^(?:About )?([\d,.]+) g\b/)[1].replace(/,/g, ""));
const cardMarkup = (number) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: salmon(), version: versionOf(number), canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const weights = [227, 454, 567, 907, salmonReferenceGrams, 1361, 2268, 4536];

test("the salmon card opens on Version 5 and keeps the earlier versions", () => {
  const recipe = salmon();
  assert.deepEqual(recipe.versions.map(({ number, publishedOn }) => [number, publishedOn]),
    [[1, "2026-12-02"], [2, "2026-12-02"], [3, "2026-12-16"], [4, "2026-12-20"], [5, "2026-12-20"]]);
  assert.equal(latest(recipe).number, 5);
  assert.equal(salmonCremaVersion, 3, "the crema badge starts at Version 3");
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(salmonScalerVersion), [1, 2, 3, 4, 5, undefined]);
  for (const { number, entry } of recipe.versions) {
    assert.ok(entrySchema.safeParse(entry).success, `Version ${number}`);
  }
});

test("Version 3 roasts at 430°F for 25 minutes or more in the settings, directions, and notes", () => {
  const entry = versionOf(3).entry;
  assert.deepEqual([entry.cookingMethod, entry.program, entry.temperature, entry.minutes, entry.maxMinutes],
    ["Oven", "Convection or air fry", "430°F", 25, undefined]);
  assert.match(entry.steps.find((step) => step.startsWith("Preheat.")), /Set the oven to 430°F convection or air-fry mode\./);
  assert.match(entry.steps.find((step) => step.startsWith("Roast.")), /needed 25 minutes or more at 430°F\. Start checking the thickest part at 25 minutes/);
  assert.match(entry.steps.find((step) => step.startsWith("Broil.")), /switch back to 430°F convection or air fry/);
  assert.match(entry.notes, /^Sheet-pan test\nThe salmon needed 25 minutes or more at 430°F\./);
  assert.doesNotMatch([...entry.steps, entry.notes].join("\n"), /425°F|17 minutes/);
  assert.match(entry.change, /^Roast at 430°F for 25 minutes or more, up from about 17 minutes at 425°F\./);
});

test("Version 3 is the scaler's reference batch with a double crema", () => {
  const { entry } = versionOf(3);
  assert.equal(defaultCremaBatches, 2);
  const scaled = scaleCajunBlackenedSalmon(salmonReferenceGrams, 3, defaultCremaBatches);
  for (const key of Object.keys(scaled)) assert.deepEqual(entry[key], scaled[key], key);
  assert.deepEqual(entry.optionalIngredients, [
    "120 g (about ½ cup) sour cream or Greek yogurt",
    "56 g (about 4 tbsp) mayonnaise",
    "30 g (about 2 tbsp) lime juice",
    "1.6 g (about ½ tsp) garlic powder",
    "1.2 g (about ½ tsp) smoked paprika",
    "2 g (about ⅜ tsp) fine salt",
    "About 0.5 g (2 small pinches) MSG, to taste",
  ]);
  assert.match(entry.steps.at(-1), /^Optional Cajun lime crema \(double batch\)\./);
});

test("a single crema batch matches the Version 2 crema and leaves the salmon and rub alone", () => {
  const single = scaleCajunBlackenedSalmon(salmonReferenceGrams, 3, 1);
  assert.deepEqual(single.optionalIngredients, versionOf(2).entry.optionalIngredients);
  assert.equal(single.steps.at(-1), versionOf(2).entry.steps.at(-1));

  for (const grams of weights) {
    const one = scaleCajunBlackenedSalmon(grams, 3, 1);
    const two = scaleCajunBlackenedSalmon(grams, 3, 2);
    assert.deepEqual(two.ingredients, one.ingredients, `${grams} g ingredients`);
    assert.equal(two.yield, one.yield);
    assert.equal(two.notes, one.notes);
    assert.deepEqual(two.steps.slice(0, -1), one.steps.slice(0, -1), `${grams} g steps`);
    // Every measured crema line doubles. The MSG is counted in whole pinches, at least one.
    one.optionalIngredients.slice(0, -1).forEach((line, index) => {
      assert.ok(Math.abs(leadingGrams(two.optionalIngredients[index]) - 2 * leadingGrams(line)) <= 0.011, `${grams} g: ${line}`);
    });
    const pinches = Math.max(1, Math.round((2 * grams) / salmonReferenceGrams));
    assert.match(two.optionalIngredients.at(-1), new RegExp(`\\(${pinches === 1 ? "a small pinch" : `${pinches} small pinches`}\\) MSG`));
  }
});

test("Versions 1 and 2 keep a single crema batch and 425°F", () => {
  for (const number of [1, 2]) {
    const { entry } = versionOf(number);
    const scaled = scaleCajunBlackenedSalmon(salmonReferenceGrams, number);
    for (const key of Object.keys(scaled)) assert.deepEqual(entry[key], scaled[key], `Version ${number} ${key}`);
    assert.equal(entry.temperature, "425°F");
    assert.ok(entry.optionalIngredients.includes("60 g (about ¼ cup) sour cream or Greek yogurt"));
    assert.equal(entry.steps.at(-1), "Optional Cajun lime crema. Mix the optional ingredients and serve the crema on the side.");
  }
});

test("the Version 3 card shows the crema badge on 2× and the earlier versions don't", () => {
  const markup = cardMarkup(3);
  const badge = markup.match(/<div class="batch-badge" role="group" aria-labelledby="crema-title">(.*?)<\/div>/)?.[1];
  assert.ok(badge, "crema badge");
  assert.match(markup, /<h4 class="optional-ingredients" id="crema-title">Optional Cajun lime crema<\/h4>/);
  assert.match(badge, /<button type="button" aria-pressed="false">1×<span class="sr-only"> batch<\/span><\/button>/);
  assert.match(badge, /<button type="button" aria-pressed="true">2×<span class="sr-only"> batch<\/span><\/button>/);
  assert.ok(markup.includes("120 g (about ½ cup) sour cream or Greek yogurt"));
  assert.ok(markup.includes("Or longer, until 145°F"));
  assert.ok(markup.includes('id="recipe-weight"'), "salmon weight scaler");

  for (const number of [1, 2]) {
    const earlier = cardMarkup(number);
    assert.ok(!earlier.includes("batch-badge"), `Version ${number}`);
    assert.ok(earlier.includes("60 g (about ¼ cup) sour cream or Greek yogurt"), `Version ${number}`);
    assert.ok(earlier.includes('id="recipe-weight"'), `Version ${number} scaler`);
  }
});

// Version 4 (December 20, 2026) groups the list by stage and opens every amount from the directions.
const stagedWeights = [150, 227, 454, 567, 907, salmonReferenceGrams, 1361, 2268, 4536];
// The leading gram amount of a line. "Under 0.1 g" counts as zero.
const gramsOf = (line) => {
  const match = line.match(/^(?:About |Under )?([\d,.]+) g\b/);
  return line.startsWith("Under ") ? 0 : Number(match[1].replace(/,/g, ""));
};
const sameGrams = (next, old, label) => assert.ok(
  Math.abs(gramsOf(next) - gramsOf(old)) <= (Math.max(gramsOf(next), gramsOf(old)) < 20 ? 0.11 : 0.51), `${label}: ${next} vs ${old}`);

test("Version 4 cooks Version 3's salmon and changes only how the card is laid out", () => {
  const v3 = versionOf(3);
  const v4 = versionOf(4);
  for (const key of Object.keys(v3.entry)) {
    if (["ingredients", "optionalIngredients", "steps", "notes", "change"].includes(key)) continue;
    assert.deepEqual(v4.entry[key], v3.entry[key], key);
  }
  assert.deepEqual([v4.entry.temperature, v4.entry.minutes, v4.entry.finish], ["430°F", 25, "Optional High Broil up to 1½ min, then rest 2–3 min"]);
  assert.match(v4.entry.change, /^December 20, 2026: /);
  assert.ok(v4.entry.change.length <= 500);

  const scaled = scaleCajunBlackenedSalmon(salmonReferenceGrams, 4, defaultCremaBatches);
  for (const key of Object.keys(scaled)) assert.deepEqual(v4.entry[key], scaled[key], key);

  const plain = v4.entry.steps.map(plainStep);
  assert.deepEqual(plain.map((step) => step.split(".")[0]),
    ["Dry-brine", "Season", "Preheat", "Roast", "Broil", "Transfer and rest", "Optional Cajun lime crema (double batch)"]);
  // The oven, broil, and rest directions are Version 3's, word for word.
  for (const index of [2, 4, 5]) assert.equal(plain[index], v3.entry.steps[index]);
  assert.match(plain[3], /Your batch needed 25 minutes or more at 430°F\. Start checking the thickest part at 25 minutes, then every 2–3 minutes, so you can catch it around 135–140°F if you plan to broil\.$/);
  assert.match(v4.entry.notes, /^Sheet-pan test\nThe salmon needed 25 minutes or more at 430°F\. Start checking the thickest part at 25 minutes\./);
  assert.match(v4.entry.notes, /reduce the cayenne to about 0\.5–1 g \(¼–½ tsp\)\. Keep the MSG in the rub/);
  assert.doesNotMatch([...v4.entry.steps.map(plainStep), v4.entry.notes].join("\n"), /425°F|17 minutes/);
});

test("Version 4 groups the list by stage, and every ingredient is a tap away in the directions", () => {
  const { entry } = versionOf(4);
  assert.deepEqual(ingredientGroups(entry.ingredients).map(({ title }) => title), ["Dry-brine", "Season", "Roast", "To serve"]);
  assert.ok(!entry.optionalIngredients.some((line) => headingTitle(line)), "the crema stays one list under its own heading");
  assert.deepEqual(ingredientGroups(entry.ingredients).map(({ lines }) => lines.length), [2, 10, 1, 1]);
  const [dryBrine, season, roast, serve] = ingredientGroups(entry.ingredients).map(({ lines }) => lines);
  // Each step opens the lines for what the cook adds in it, and the rest of the steps have none.
  assert.deepEqual(entry.steps.map((step) => mentionedLines(step)), [dryBrine, season, [], roast, [], serve, entry.optionalIngredients]);
  for (const grams of stagedWeights) {
    for (const batches of [1, 2]) {
      assertStagedCard({ ...entry, ...scaleCajunBlackenedSalmon(grams, 4, batches) }, `Version 4 at ${grams} g with a ${batches}× crema`);
    }
  }
});

test("Version 4 keeps Version 3's amounts at every weight and splits the oil into fish and sheet", () => {
  for (const grams of stagedWeights) {
    for (const batches of [1, 2]) {
      const label = `${grams} g, ${batches}× crema`;
      const old = scaleCajunBlackenedSalmon(grams, 3, batches);
      const next = scaleCajunBlackenedSalmon(grams, 4, batches);
      assert.equal(next.yield, old.yield, label);
      const lines = ingredientLines(next.ingredients);
      // Salmon, salt, and the nine rub lines.
      old.ingredients.slice(0, 11).forEach((line, index) => sameGrams(lines[index], line, `${label} line ${index}`));
      const fishOil = gramsOf(lines[11]);
      const sheetOil = gramsOf(lines[12]);
      assert.ok(Math.abs(fishOil + sheetOil - gramsOf(old.ingredients[11])) <= (fishOil + sheetOil < 20 ? 0.16 : 1.01), `${label} oil`);
      assert.ok(Math.abs(sheetOil - 0.2 * (fishOil + sheetOil)) <= (sheetOil < 20 ? 0.16 : 1.01), `${label} the sheet takes a fifth of the oil`);
      assert.equal(`${lines[13]}, for serving`, old.ingredients[12], label);
      old.optionalIngredients.slice(0, 6).forEach((line, index) => sameGrams(next.optionalIngredients[index], line, `${label} crema ${index}`));
      assert.equal(next.optionalIngredients[6].replace(/^About [\d.]+ g/, ""), old.optionalIngredients[6].replace(/^About [\d.]+ g/, ""), `${label} MSG`);
      sameGrams(next.optionalIngredients[6], old.optionalIngredients[6], `${label} MSG`);
      assert.equal(next.steps.at(-1).startsWith(`Optional Cajun lime crema${batches === 2 ? " (double batch)" : ""}. Mix `), true, label);
    }
  }
  // The default's oil is Version 3's 27.2 g for the fish and 6.8 g for the sheet.
  assert.deepEqual(ingredientLines(versionOf(4).entry.ingredients).slice(11, 13), ["27 g (2 tbsp) avocado oil", "6.8 g (1½ tsp) avocado oil, for the sheet"]);
});

test("Version 4 gives the single-sheet limit in grams and roasts bigger amounts in rounds", () => {
  assert.equal(salmonSheetPanGrams, salmonReferenceGrams, "the sheet-pan test roasted the 2.5 lb reference batch in one round");
  assert.deepEqual([150, 227, 1134].map((grams) => salmonRoastRounds(grams).count), [1, 1, 1]);
  assert.deepEqual([1135, 1361, 2268, 2269, 4536].map((grams) => salmonRoastRounds(grams).count), [2, 2, 2, 3, 4]);
  assert.equal(salmonRoastRounds(2268).grams, 1134);

  const rest = (grams) => plainStep(scaleCajunBlackenedSalmon(grams, 4, 2).steps[3]);
  for (const grams of [150, 227, 1134]) {
    assert.match(rest(grams), /upper-middle rack\. Your batch needed/, `${grams} g`);
    assert.doesNotMatch(rest(grams), /rounds/, `${grams} g stays one round`);
    assert.equal(salmonWeightHelp(grams), "Ingredient amounts below update automatically. One sheet holds about 1,134 g (2½ lb) of fillets in a single layer. Spoon and cup measures are approximate.");
  }
  assert.match(rest(1361), /upper-middle rack\. Work in two equal rounds, one at a time, and keep the other fillets covered in the refrigerator\./);
  assert.match(rest(2268), /Work in two equal rounds/);
  assert.match(rest(4536), /Work in four equal rounds/);
  assert.match(rest(4536), /Every round takes the same roast time/);
  // The directions leave the weights to the list, the help under the weight input, and the notes.
  for (const grams of [150, 1134, 1361, 4536]) assert.doesNotMatch(rest(grams), /\d\s*(?:g|lb|oz)\b|[½¼¾]\s*lb\b/, `${grams} g`);
  assert.equal(salmonWeightHelp(1361), "Ingredient amounts below update automatically. One sheet holds about 1,134 g (2½ lb) of fillets in a single layer, so this amount roasts in two equal rounds of about 681 g (1½ lb) from one prep. Spoon and cup measures are approximate.");
  assert.match(salmonWeightHelp(4536), /in four equal rounds of about 1,134 g \(2½ lb\) from one prep/);
  assert.match(scaleCajunBlackenedSalmon(4536, 4, 2).notes, /One sheet holds the 1,134 g \(2½ lb\) the sheet-pan test roasted[^]*This amount takes four rounds of about 1,134 g \(2½ lb\), so allow the roast time for each one\./);
  assert.doesNotMatch(scaleCajunBlackenedSalmon(1134, 4, 2).notes, /This amount takes/);
  // Limits in the steps are pounds, never grams, and the rounds are not a batch plan.
  for (const grams of stagedWeights) {
    assert.doesNotMatch(scaleCajunBlackenedSalmon(grams, 4, 1).steps.map(plainStep).join("\n"), /\d g\b/, `${grams} g`);
  }
  assert.equal("batch" in scaleCajunBlackenedSalmon(4536, 4, 2), false);
});

test("the Version 4 card keeps the crema badge on 2× and shows the stages and tappable ingredients", () => {
  const markup = cardMarkup(4);
  const badge = markup.match(/<div class="batch-badge" role="group" aria-labelledby="crema-title">(.*?)<\/div>/)?.[1];
  assert.ok(badge, "crema badge");
  assert.match(markup, /<h4 class="optional-ingredients" id="crema-title">Optional Cajun lime crema<\/h4>/);
  assert.match(badge, /<button type="button" aria-pressed="false">1×<span class="sr-only"> batch<\/span><\/button>/);
  assert.match(badge, /<button type="button" aria-pressed="true">2×<span class="sr-only"> batch<\/span><\/button>/);
  for (const title of ["Dry-brine", "Season", "Roast", "To serve"]) assert.ok(markup.includes(`<div class="ingredient-group"><h4>${title}</h4>`), title);
  assert.match(markup, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the dry spices and MSG<\/span>/);
  assert.ok(markup.includes("120 g (½ US cup) sour cream or Greek yogurt"));
  assert.ok(markup.includes("Or longer, until 145°F"));
  assert.ok(markup.includes('id="recipe-weight"'), "salmon weight scaler");
  assert.doesNotMatch(markup, /Batch plan/);
});

test("Version 5 keeps at least ½ tsp of oil for the sheet and changes nothing else", () => {
  const v4 = versionOf(4).entry;
  const v5 = versionOf(5).entry;
  for (const key of Object.keys(v4)) {
    if (["notes", "change"].includes(key)) continue;
    assert.deepEqual(v5[key], v4[key], key);
  }
  assert.match(v5.change, /^December 20, 2026: The avocado oil for the sheet no longer drops below about 2\.3 g \(½ tsp\)/);
  assert.ok(v5.change.length <= 500);
  assert.ok(entrySchema.safeParse(v5).success);
  const scaled = scaleCajunBlackenedSalmon(salmonReferenceGrams, 5, defaultCremaBatches);
  for (const key of Object.keys(scaled)) assert.deepEqual(v5[key], scaled[key], key);
  assert.equal(v5.notes, v4.notes.replace("crusting it.", "crusting it. The sheet’s oil never drops below 2.3 g (½ tsp), enough to coat the metal under the fillets."));

  const sheetLine = (grams, version) => scaleCajunBlackenedSalmon(grams, version, 2).ingredients.find((line) => line.endsWith("avocado oil, for the sheet"));
  // Small amounts stop at the floor, and from about 378 g up Version 5 matches Version 4.
  for (const grams of [50, 113, 227, 340]) assert.equal(sheetLine(grams, 5), "2.3 g (½ tsp) avocado oil, for the sheet", `${grams} g`);
  assert.equal(sheetLine(113, 4), "0.7 g (⅛ tsp) avocado oil, for the sheet");
  for (const grams of [378, 454, 907, 1134, 1361, 4536]) assert.equal(sheetLine(grams, 5), sheetLine(grams, 4), `${grams} g`);
  for (const grams of stagedWeights) {
    for (const batches of [1, 2]) {
      const next = scaleCajunBlackenedSalmon(grams, 5, batches);
      const old = scaleCajunBlackenedSalmon(grams, 4, batches);
      assertStagedCard({ ...v5, ...next }, `Version 5 at ${grams} g with a ${batches}× crema`);
      // Only the sheet's line can differ.
      next.ingredients.forEach((line, index) => {
        if (!line.endsWith("for the sheet")) assert.equal(line, old.ingredients[index], `${grams} g line ${index}`);
      });
      assert.ok(gramsOf(next.ingredients.find((line) => line.endsWith("for the sheet"))) >= 2.3, `${grams} g`);
    }
  }
  const markup = cardMarkup(5);
  assert.ok(markup.includes('id="recipe-weight"'), "salmon weight scaler");
  assert.match(markup, /<h4 class="optional-ingredients" id="crema-title">Optional Cajun lime crema<\/h4>/);
  assert.ok(markup.includes("6.8 g (1½ tsp) avocado oil, for the sheet"));
});
