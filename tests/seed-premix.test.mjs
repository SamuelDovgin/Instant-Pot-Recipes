import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardScaler } from "../lib/card-scalers.ts";
import { berryKefirSmoothieId, defaultSmoothieGlasses, isSmoothieGlasses, scaleBerryKefirSmoothie, scaleSeedPremix, seedPremixReferenceGrams, smoothieBlenderGlasses, smoothieGlassOptions, smoothieGlassesHelp, smoothieGlassesVersion, smoothieRounds } from "../lib/berry-kefir-smoothie.ts";
import { headingTitle, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";

test("the 686 g premix reproduces both reference blends in ingredient order", () => {
  const proposed = scaleSeedPremix(seedPremixReferenceGrams, "proposed");
  const original = scaleSeedPremix(seedPremixReferenceGrams, "original");

  assert.deepEqual(proposed.map(({ name }) => name), ["Chia seeds", "Hemp hearts", "Ground flaxseed"]);
  assert.deepEqual(proposed.map(({ grams }) => grams), [274, 240, 172]);
  assert.deepEqual(proposed.map(({ percent }) => percent), [40, 35, 25]);
  assert.deepEqual(original.map(({ grams }) => grams), [325, 271, 90]);
  assert.deepEqual(original.map(({ percent }) => percent), [47.4, 39.5, 13.1]);
});

test("scaled weights stay nonnegative and add up to the selected batch weight", () => {
  for (const ratio of ["proposed", "original"]) {
    for (const total of [1, 2, 350, 687, 1000, 1372, 2500]) {
      const amounts = scaleSeedPremix(total, ratio).map(({ grams }) => grams);
      assert.ok(amounts.every((grams) => grams >= 0 && Number.isInteger(grams)));
      assert.equal(amounts.reduce((sum, grams) => sum + grams, 0), total);
    }
    for (const invalid of [0, -10, 0.5, NaN, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
      assert.equal(scaleSeedPremix(invalid, ratio), undefined);
    }
  }
  assert.deepEqual(scaleSeedPremix(1000, "proposed").map(({ grams }) => grams), [400, 350, 250]);
  assert.deepEqual(scaleSeedPremix(1372, "original").map(({ grams }) => grams), [650, 542, 180]);
});

test("the dairy and berry smoothie is a searchable three-serving recipe", () => {
  const [recipe] = searchRecipes(starterRecipes, "smoothie kefir");
  assert.equal(recipe.id, berryKefirSmoothieId);
  const { entry } = latest(recipe);
  assert.deepEqual(recipe.versions.map(({ number, publishedOn }) => [number, publishedOn]), [[1, "2026-12-08"], [2, "2026-12-17"], [3, "2026-12-20"]]);
  assert.equal(entry.yield, "3 servings");
  assert.equal(entry.minutes, 0);
  assert.ok(entrySchema.safeParse(entry).success);
  assert.ok(entry.ingredients.some((ingredient) => ingredient.includes("3 level tbsp")));
});

// Version 3 (December 20, 2026): a glasses count, 1 to 6, opening on the tested 3-glass blend.
const smoothie = () => starterRecipes.find(({ id }) => id === berryKefirSmoothieId);
const versionThree = () => smoothie().versions[2].entry;
const at = (glasses) => ({ ...versionThree(), ...scaleBerryKefirSmoothie(glasses) });
const markup = (version = smoothie().versions[2]) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: smoothie(), version, canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const leadingNumbers = (line) => [...line.match(/^(?:About |Under )?([\d,.]+)(?:–([\d,.]+))? g/).slice(1)].filter(Boolean).map((text) => Number(text.replaceAll(",", "")));
const tablespoons = (line) => {
  const [, whole = "", fraction = ""] = line.match(/\((\d*)([½¼¾]?) level tbsp\)/);
  return Number(whole || 0) + ({ "": 0, "½": 0.5, "¼": 0.25, "¾": 0.75 })[fraction];
};

test("Version 3 is the December 20 card and cooks the same 3-glass blend as Version 2", () => {
  const [, two, three] = smoothie().versions;
  assert.deepEqual([two.number, three.number, three.publishedOn], [2, 3, "2026-12-20"]);
  assert.equal(latest(smoothie()), three);
  assert.match(three.entry.change, /^December 20, 2026: /);
  assert.ok(three.entry.change.length <= 500);
  assert.ok(entrySchema.safeParse(three.entry).success);

  assert.deepEqual(three.entry.ingredients, [
    "About 648 g (2⅔ US cups or 631 mL) plain unsweetened kefir",
    "100 g (about 1 small) banana, peeled",
    "300 g (about 2⅛ US cups) frozen unsweetened mixed berries",
    "About 28 g (3 level tbsp) seed premix, 1 level tbsp per glass",
  ]);
  assert.deepEqual(three.entry.optionalIngredients, [
    "15 g (1 tbsp) cold water at a time, as needed to thin",
    "30–50 g (about 1–1⅔ US cups) baby spinach",
    "150 g (about ⅝ US cup) plain Greek yogurt",
  ]);
  // The same grams as Version 2, line for line.
  assert.deepEqual(three.entry.ingredients.map(leadingNumbers), two.entry.ingredients.map(leadingNumbers));
  assert.deepEqual(three.entry.optionalIngredients.map(leadingNumbers), two.entry.optionalIngredients.map(leadingNumbers));
  assert.ok(!three.entry.ingredients.some((line) => headingTitle(line)), "everything goes into the blender together, so there are no stage headings");
  // The same card otherwise: title, description, yield, method, and equipment carry forward.
  for (const key of Object.keys(two.entry)) {
    if (!["ingredients", "optionalIngredients", "steps", "notes", "change"].includes(key)) assert.deepEqual(three.entry[key], two.entry[key], key);
  }
  assert.equal(three.entry.yield, "3 servings");
  // The same three steps, now pointing to the amounts.
  assert.equal(three.entry.steps.length, 3);
  assert.deepEqual(three.entry.steps.map(plainStep), [
    "Add the kefir to the blender, then add the peeled banana, frozen berries, and seed premix, plus any spinach or yogurt you’re using.",
    "Blend until smooth. If the smoothie is too thick or the blades stall, add cold water a little at a time and blend again.",
    "Divide evenly among three glasses.",
  ]);
  assert.deepEqual(mentionedLines(three.entry.steps[0]), [...three.entry.ingredients, three.entry.optionalIngredients[1], three.entry.optionalIngredients[2]]);
  assert.deepEqual(mentionedLines(three.entry.steps[1]), [three.entry.optionalIngredients[0]]);
  // Version 2 keeps its own text.
  assert.match(two.entry.notes, /^Scale by glasses: each one takes about 216 g/);
  assert.ok(two.entry.steps[0].includes("3 level tablespoons of seed premix"));
});

test("the glasses count at its default reproduces the card exactly", () => {
  assert.equal(defaultSmoothieGlasses, 3);
  assert.equal(smoothieBlenderGlasses, 3);
  assert.equal(smoothieGlassesVersion, 3);
  assert.deepEqual(smoothieGlassOptions, [1, 2, 3, 4, 5, 6]);
  for (const [key, value] of Object.entries(scaleBerryKefirSmoothie(defaultSmoothieGlasses))) assert.deepEqual(versionThree()[key], value, key);
  for (const value of smoothieGlassOptions) assert.ok(isSmoothieGlasses(value), String(value));
  for (const value of [0, 7, 2.5, -1, "3", null, undefined, NaN, [3]]) assert.ok(!isSmoothieGlasses(value), String(value));
});

test("every glasses count gives a card that points to its amounts, with no stage headings", () => {
  for (const glasses of smoothieGlassOptions) {
    const card = at(glasses);
    assertStagedCard(card, `${glasses} glasses`, { grouped: false });
    assert.ok(entrySchema.safeParse(card).success, `${glasses} glasses`);
    for (const text of [...card.ingredients, ...card.optionalIngredients, ...card.steps, card.notes, card.yield, card.description, smoothieGlassesHelp(glasses)]) {
      assert.doesNotMatch(text, /NaN|undefined|Infinity|\(\s*\)|\bUnder\b/, `${glasses} glasses: ${text}`);
    }
    assert.ok(card.notes.length <= 2000);
    assert.ok(card.steps.every((step) => step.length <= 2000));
    assert.ok(/\bUS cups?\b|\btbsp\b|\btsp\b/.test(card.ingredients[2]), card.ingredients[2]);
  }
  const words = ["one", "two", "three", "four", "five", "six"];
  for (const glasses of smoothieGlassOptions) {
    assert.ok(at(glasses).description.includes(`for ${words[glasses - 1]} with`), String(glasses));
    assert.ok(plainStep(at(glasses).steps.at(-1)).includes(glasses === 1 ? "your glass" : words[glasses - 1] + " glasses"), String(glasses));
  }
  assert.equal(plainStep(at(1).steps.at(-1)), "Pour the smoothie into your glass.");
  assert.equal(plainStep(at(2).steps.at(-1)), "Divide evenly between two glasses.");
  assert.equal(plainStep(at(3).steps.at(-1)), "Divide evenly among three glasses.");
});

test("each glass takes the same amounts, and the seed premix stays 1 level tbsp per glass", () => {
  const grams = { 1: [216, 33, 100, 9.3], 2: [432, 67, 200, 18.7], 3: [648, 100, 300, 28] };
  for (const glasses of [1, 2, 3]) {
    const [kefir, banana, berries, premix] = at(glasses).ingredients;
    assert.deepEqual([kefir, banana, berries, premix].map((line) => leadingNumbers(line)[0]), grams[glasses], `${glasses} glasses`);
    assert.equal(tablespoons(premix), glasses, `${glasses} glasses`);
    assert.ok(premix.endsWith("seed premix, 1 level tbsp per glass"), premix);
    assert.match(at(glasses).notes, /1 level tbsp seed premix \(about 9\.3 g\)/);
    assert.ok(smoothieGlassesHelp(glasses).includes("1 level tbsp of seed premix in each"), String(glasses));
  }
  // Grams per glass of the optional extras: 10–16.7 g of spinach, 50 g of yogurt, and 15 g of water a time.
  assert.deepEqual(leadingNumbers(at(1).optionalIngredients[1]), [10, 16.7]);
  assert.deepEqual(leadingNumbers(at(2).optionalIngredients[2]), [100]);
  for (const glasses of smoothieGlassOptions) assert.equal(at(glasses).optionalIngredients[0], "15 g (1 tbsp) cold water at a time, as needed to thin");
  // The kefir in millilitres follows the card's own 648 g = 631 mL.
  assert.ok(at(1).ingredients[0].endsWith("or 210 mL) plain unsweetened kefir"));
  assert.ok(at(2).ingredients[0].endsWith("or 421 mL) plain unsweetened kefir"));
});

test("past 3 glasses the card blends in equal rounds, each with its own amounts, and says that limit is an estimate", () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((glasses) => smoothieRounds(glasses)), [
    { count: 1, glasses: 1 }, { count: 1, glasses: 2 }, { count: 1, glasses: 3 },
    { count: 2, glasses: 2 }, { count: 2, glasses: 2.5 }, { count: 2, glasses: 3 },
  ]);
  for (const glasses of [4, 5, 6]) {
    const card = at(glasses);
    assert.equal(card.steps.length, 4, `${glasses} glasses`);
    assert.match(plainStep(card.steps[0]), /^Plan two rounds\. The tested blend is 3 glasses, so this blends \w+ glasses in two equal rounds of [\d½]+ glasses, an estimate that depends on your blender’s max line\. Every amount on this card is for one round\./);
    assert.match(plainStep(card.steps[0]), /Keep the second round’s kefir in the refrigerator and its berries in the freezer until you blend it\./);
    assert.match(plainStep(card.steps.at(-1)), /^Pour the first round into a large pitcher\. Blend the second round the same way, pour it in, stir, and divide evenly among \w+ glasses\.$/);
    assert.match(card.yield, new RegExp(`^${glasses} servings · two rounds of [\\d½]+ glasses$`));
    assert.match(smoothieGlassesHelp(glasses), /^Past 3 glasses, the card blends \d glasses in two equal rounds of [\d½]+ glasses, and every amount is for one round\./);
    assert.match(smoothieGlassesHelp(glasses), /this limit is an estimate: go by your blender’s max line\.$/);
    assert.match(card.notes, /Past that, the card blends in equal rounds, which is an estimate: if the blender reaches its max line, blend smaller rounds\./);
    assert.match(card.notes, new RegExp(`Every amount on this card is for one round\\. In all, ${glasses} glasses take `));
  }
  // 4 glasses is two rounds of the 2-glass lines, and 6 is two rounds of the tested 3-glass lines.
  assert.deepEqual(at(4).ingredients, at(2).ingredients);
  assert.deepEqual(at(4).optionalIngredients, at(2).optionalIngredients);
  assert.deepEqual(at(6).ingredients, versionThree().ingredients);
  assert.deepEqual(at(6).optionalIngredients, versionThree().optionalIngredients);
  assert.deepEqual(at(5).ingredients, [
    "About 540 g (2¼ US cups or 526 mL) plain unsweetened kefir",
    "83 g (a scant 1 small) banana, peeled",
    "250 g (about 1¾ US cups) frozen unsweetened mixed berries",
    "About 23 g (2½ level tbsp) seed premix, 1 level tbsp per glass",
  ]);
  assert.equal(tablespoons(at(5).ingredients[3]), 2.5);
  // Two rounds of the per-round kefir, banana, berries, and premix are the whole batch, and the note says so.
  for (const glasses of [4, 5, 6]) {
    const [kefir, banana, berries] = at(glasses).ingredients.map((line) => leadingNumbers(line)[0]);
    assert.ok(Math.abs(2 * kefir - 216 * glasses) <= 1, `${glasses} kefir`);
    assert.ok(Math.abs(2 * banana - 100 / 3 * glasses) <= 1, `${glasses} banana`);
    assert.equal(2 * berries, 100 * glasses);
  }
  assert.match(at(4).notes, /In all, 4 glasses take 864 g kefir, 133 g banana, 400 g frozen berries, and 4 level tbsp \(about 37 g\) seed premix\./);
  assert.match(at(6).notes, /In all, 6 glasses take 1,296 g kefir, 200 g banana, 600 g frozen berries, and 6 level tbsp \(about 56 g\) seed premix\./);
  // Up to 3 glasses there is one blend, so no plan, no rounds, and no estimate in the help.
  for (const glasses of [1, 2, 3]) {
    const card = at(glasses);
    assert.equal(card.steps.length, 3);
    assert.doesNotMatch(card.yield, /rounds/);
    assert.doesNotMatch(card.steps.map(plainStep).join(" "), /round/);
    assert.doesNotMatch(card.notes, /In all,|Every amount on this card is for one round/);
    assert.doesNotMatch(smoothieGlassesHelp(glasses), /estimate/);
  }
  assert.match(at(3).notes, /^Glasses: choose 1 to 6 at the top of the card\. Each glass takes about 216 g \(about ⅞ US cup\) kefir, ⅓ small banana \(33 g\), 100 g frozen berries, and 1 level tbsp seed premix \(about 9\.3 g\), so every line follows the number of glasses\. Three glasses is the tested blend and fits the blender\./);
});

test("the notes keep the premix scoop and nutrition paragraphs from the first version", () => {
  const [, premixNote, nutritionNote, ...rest] = at(3).notes.split("\n\n");
  const [first] = smoothie().versions;
  const [originalPremix, originalNutrition] = first.entry.notes.split("\n\n");
  assert.equal(premixNote, originalPremix);
  assert.equal(nutritionNote, originalNutrition);
  assert.deepEqual(rest, []);
});

test("the diary offers 1 to 6 glasses on Version 3 only, opening on 3", () => {
  const html = markup();
  assert.match(html, /<h3 id="smoothie-glasses-title">How many glasses<\/h3>/);
  assert.match(html, /role="group" aria-label="Number of glasses"/);
  assert.match(html, /aria-pressed="false">1 glass<\/button>/);
  for (const count of [2, 4, 5, 6]) assert.match(html, new RegExp(`aria-pressed="false">${count} glasses</button>`));
  assert.match(html, /aria-pressed="true">3 glasses<\/button>/);
  const section = html.slice(html.indexOf('<section class="weight-scaler" aria-labelledby="smoothie-glasses-title">'), html.indexOf('<section class="weight-scaler" aria-labelledby="seed-premix-title">'));
  assert.equal((section.match(/aria-pressed="true"/g) ?? []).length, 1, "one glasses button is pressed");
  assert.equal((section.match(/<button/g) ?? []).length, 7, "six counts and Reset to defaults");
  assert.match(section, /<\/svg> Reset to defaults<\/button>/, "the shared reset button");
  assert.match(html, /<p class="greens-help" role="status">Three glasses is the tested blend and fits the blender\. Every amount follows the glasses, with 1 level tbsp of seed premix in each\.<\/p>/);
  assert.ok(html.includes("About 648 g (2⅔ US cups or 631 mL) plain unsweetened kefir"));
  assert.ok(html.includes("About 28 g (3 level tbsp) seed premix, 1 level tbsp per glass"));
  // The amounts are tappable in the directions, and the list has no stage headings.
  assert.match(html, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the kefir<\/span>/);
  assert.doesNotMatch(html, /\{\{|\}\}|ingredient-group/);
  assert.ok(!html.includes('id="recipe-weight"'));
  assert.equal(cardScaler(berryKefirSmoothieId, 3), undefined);
  // The premix calculator is still on the card, below the glasses.
  assert.ok(html.includes('id="seed-premix-title"'));
  assert.ok(html.indexOf("smoothie-glasses-title") < html.indexOf("seed-premix-title"));
  assert.match(html, /<h4 class="optional-ingredients">Optional ingredients<\/h4>/);
});

test("earlier versions and saved versions have no glasses count", () => {
  for (const version of smoothie().versions.slice(0, 2)) {
    const earlier = markup(version);
    assert.ok(!earlier.includes("smoothie-glasses-title"), `Version ${version.number}`);
    assert.ok(earlier.includes('id="seed-premix-title"'), `Version ${version.number}`);
  }
  const saved = { ...smoothie().versions[2], number: 4, savedAt: "2026-12-21T00:00:00.000Z", publishedOn: undefined };
  assert.ok(!markup(saved).includes("smoothie-glasses-title"));
  const savedCopy = { ...smoothie().versions[2], savedAt: "2026-12-21T00:00:00.000Z", publishedOn: undefined };
  const copy = markup(savedCopy);
  assert.ok(!copy.includes("smoothie-glasses-title"), "a saved copy of Version 3 keeps its own text");
  assert.ok(copy.includes("About 648 g (2⅔ US cups or 631 mL) plain unsweetened kefir"));
  assert.ok(copy.includes('id="seed-premix-title"'));
});

test("the glasses help says what each count does", () => {
  assert.equal(smoothieGlassesHelp(1), "One glass in one blend. Every amount follows the glasses, with 1 level tbsp of seed premix in each. Three glasses is the tested blend.");
  assert.equal(smoothieGlassesHelp(2), "Two glasses in one blend. Every amount follows the glasses, with 1 level tbsp of seed premix in each. Three glasses is the tested blend.");
  assert.equal(smoothieGlassesHelp(3), "Three glasses is the tested blend and fits the blender. Every amount follows the glasses, with 1 level tbsp of seed premix in each.");
  assert.equal(smoothieGlassesHelp(5), "Past 3 glasses, the card blends 5 glasses in two equal rounds of 2½ glasses, and every amount is for one round. Three glasses is the tested blend, so this limit is an estimate: go by your blender’s max line.");
  // Every list line in every count leads with grams.
  for (const glasses of smoothieGlassOptions) {
    for (const line of ingredientLines([...at(glasses).ingredients, ...at(glasses).optionalIngredients])) assert.match(line, /^(?:About |Under )?[\d,.]+(?:–[\d,.]+)? g\b/, line);
  }
});
