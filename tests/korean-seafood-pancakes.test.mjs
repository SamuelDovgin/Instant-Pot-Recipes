import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { planBatches } from "../lib/batch-plan.ts";
import { cardScaler } from "../lib/card-scalers.ts";
import {
  koreanSeafoodPancakesId, oilPerPancake, scaleKoreanSeafoodPancakes, seafoodBagGrams, seafoodPancakeBatch, seafoodPancakeCount,
  seafoodPancakeHelp, seafoodPancakeInches, seafoodPancakeLimit,
} from "../lib/korean-seafood-pancakes.ts";
import { ingredientGroups, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import { gramsPerPound } from "../lib/weight.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const recipe = () => starterRecipes.find(({ id }) => id === koreanSeafoodPancakesId);
const scaler = () => cardScaler(koreanSeafoodPancakesId, 1);
/** The card as the diary shows it for this much frozen seafood. */
const card = (seafood) => ({ ...latest(recipe()).entry, ...scaler().scale(seafood, undefined, "tested") });
/** The weight a line leads with: "About 50 g (1 large egg, without the shell)" is 50. */
const grams = (line) => Number(line.match(/^(?:About )?([\d,.]+) g\b/)[1].replaceAll(",", ""));
const group = (entry, title) => ingredientGroups(entry.ingredients).find((item) => item.title === title).lines;
const render = (item, version) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: item, version, canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const limit = seafoodPancakeLimit.maxGrams;
const sizes = [30, 60, 113, 170, 227, 300, seafoodBagGrams, 400, 454, limit, limit + 1, 680, 1000, 1020, 2000, gramsPerPound];

test("the seafood pancakes are a new December 22 card that opens on one whole frozen bag", () => {
  const { versions } = recipe();
  assert.equal(versions.length, 1);
  const [first] = versions;
  assert.equal(first.number, 1);
  assert.equal(first.publishedOn, "2026-12-22");
  assert.ok(entrySchema.safeParse(first.entry).success);
  assert.match(first.entry.change, /^December 22, 2026: .*not cooked yet\.$/);
  assert.equal(first.entry.category, "Main dish");
  assert.equal(first.entry.cookingMethod, "Stovetop");
  assert.equal(first.entry.program, "Nonstick or cast-iron skillet");
  assert.equal(first.entry.temperature, "Medium-high, then medium");
  assert.equal(first.entry.pressure, "Not applicable");
  assert.equal(first.entry.release, "Not applicable");
  assert.deepEqual([first.entry.minutes, first.entry.maxMinutes], [7, 9]);
  assert.equal(first.entry.finish, "Per pancake: 4–5 min on the first side, then 3–4 min after the flip");
  assert.equal(first.entry.source, "https://www.koreanbapsang.com/haemul-pajeon/");

  const weight = scaler();
  assert.equal(weight.ingredient, "seafood");
  // The bag's printed net weight, 12 oz (340 g).
  assert.equal(weight.defaultGrams, 340);
  assert.equal(weight.defaultUnit, "g");
  assert.deepEqual(weight.presets, { g: [227, 340, 454, 680], lb: [0.5, 0.75, 1, 1.5] });
  // Mixed batter can't wait, so there is no adjusted plan and the card always opens on the split as written.
  assert.equal(weight.defaultPlan, undefined);
  assert.equal(weight.batch().adjusted, undefined);
  for (const [key, value] of Object.entries(weight.scale(weight.defaultGrams, undefined, "tested"))) {
    assert.deepEqual(first.entry[key], value, key);
  }
});

test("one 340 g bag makes three 10-inch pancakes", () => {
  const entry = scaleKoreanSeafoodPancakes(seafoodBagGrams);
  assert.equal(entry.yield, "3 pancakes, about 10 inches each · serves 3");
  assert.deepEqual(entry.ingredients, [
    "## Filling",
    "340 g (one 12 oz bag) frozen seafood mix, such as Tong Tong Bay, weighed frozen",
    "170 g (about 4¼ US cups, or ½ of a 0.8 lb bunch) trimmed Chinese chives (buchu), cut into 2-inch pieces",
    "## Dipping sauce",
    "54 g (3 tbsp) soy sauce",
    "30 g (2 tbsp) unseasoned rice vinegar",
    "30 g (2 tbsp) water",
    "4.2 g (1 tsp) granulated sugar",
    "1 g (½ tsp) gochugaru",
    "2.9 g (1 tsp) toasted sesame seeds",
    "## Batter",
    "150 g (1¼ US cups) all-purpose flour",
    "32 g (4 tbsp) cornstarch",
    "2 g (½ tsp) baking powder",
    "4.5 g (¾ tsp) fine salt",
    "3 g (1 tsp) garlic powder",
    "2.4 g (1 tsp) onion powder",
    "2 g (½ tsp) MSG",
    "About 50 g (1 large egg, without the shell)",
    "240 g (1 US cup) ice water, measured without the ice",
    "## Frying",
    "84 g (6 tbsp) neutral oil for the first side, 28 g (2 tbsp) per pancake",
    "42 g (3 tbsp) neutral oil for the second side, 14 g (1 tbsp) per pancake",
  ]);
  // The lb button's ¾ lb is the same bag.
  assert.match(scaleKoreanSeafoodPancakes(0.75 * gramsPerPound).ingredients[1], /^340 g \(one 12 oz bag\) /);
  assert.match(scaleKoreanSeafoodPancakes(454).ingredients[1], /^454 g \(1 lb\) frozen seafood mix/);
});

test("the chives, sauce, and batter follow the seafood, with one whole egg to a bowl", () => {
  const batch = seafoodPancakeBatch;
  const sauce = [batch.soySauce, batch.riceVinegar, batch.sauceWater, batch.sugar, batch.gochugaru, batch.sesameSeeds];
  const dry = [batch.flour, batch.cornstarch, batch.bakingPowder, batch.salt, batch.garlicPowder, batch.onionPowder, batch.msg];
  const close = (line, expected, label) =>
    assert.ok(Math.abs(grams(line) - expected) <= (expected < 20 ? 0.051 : 0.51), `${label}: ${line}, expected ${expected} g`);
  for (const seafood of [60, 113, 170, 227, 300, 340, 454, limit]) {
    const entry = scaleKoreanSeafoodPancakes(seafood);
    const factor = seafood / seafoodBagGrams;
    const label = `${seafood} g of seafood`;
    close(group(entry, "Filling")[0], seafood, label);
    close(group(entry, "Filling")[1], batch.chives * factor, label);
    group(entry, "Dipping sauce").forEach((line, index) => close(line, sauce[index] * factor, label));
    const batter = group(entry, "Batter");
    dry.forEach((amount, index) => close(batter[index], amount * factor, label));
    // The egg and the ice water always add up to the same share of the batter.
    const [egg, iceWater] = batter.slice(-2);
    assert.ok(Math.abs(grams(egg) + grams(iceWater) - batch.liquid * factor) <= 0.6, `${label}: ${egg} + ${iceWater}`);
    if (seafood >= 113) assert.equal(egg, "About 50 g (1 large egg, without the shell)", label);
    else assert.match(egg, /a little beaten egg/, label);
  }
});

test("more seafood makes more pancakes of the same thickness, never a longer fry", () => {
  for (const [seafood, count, inches] of [
    [30, 1, "5"], [113, 1, "10"], [125, 1, "10½"], [126, 2, "7½"], [170, 2, "8½"], [227, 2, "10"],
    [340, 3, "10"], [375, 3, "10½"], [376, 4, "9"], [454, 4, "10"], [500, 4, "10½"],
  ]) {
    const label = `${seafood} g of seafood`;
    assert.equal(seafoodPancakeCount(seafood), count, label);
    assert.equal(seafoodPancakeInches(seafood), inches, label);
    const entry = scaleKoreanSeafoodPancakes(seafood);
    assert.ok(entry.yield.startsWith(`${count} ${count === 1 ? "pancake" : "pancakes"}, about ${inches} inches ${count === 1 ? "wide" : "each"}`), entry.yield);
    // The oil belongs to the skillet, so it follows the pancakes instead of the seafood.
    assert.deepEqual(group(entry, "Frying").map(grams), [oilPerPancake.pan * count, oilPerPancake.flip * count], label);
    const text = entry.steps.map(plainStep).join(" ");
    assert.ok(text.includes(`about ${inches} inches wide and ¼ inch thick`), label);
    assert.ok(text.includes("cook for 4–5 minutes without moving it"), label);
    assert.ok(text.includes("cook for 3–4 minutes more"), label);
    assert.ok(text.includes(`Spread ${["", "all", "half", "a third", "a quarter"][count]} of the mixture`), label);
    assert.equal(/Fry the rest\./.test(text), count > 1, label);
  }
  // The width comes from the share of seafood in each pancake, so equal areas take equal batter.
  for (const seafood of [113, 227, 340, 454]) {
    const area = Number(seafoodPancakeInches(seafood).replace("½", ".5")) ** 2 * seafoodPancakeCount(seafood);
    assert.ok(Math.abs(area / seafood - 300 / 340) < 0.02, `${seafood} g: ${area} square inches`);
  }
});

test("past one bowl the seafood splits into equal batches as written", () => {
  assert.equal(limit, 500);
  assert.match(seafoodPancakeLimit.reason, /^Past 500 g \(1\.1 lb\) of seafood, one bowl makes more than 4 pancakes/);
  assert.equal(planBatches(limit, seafoodPancakeLimit).count, 1);
  assert.equal(planBatches(limit + 1, seafoodPancakeLimit).count, 2);
  assert.deepEqual(planBatches(680, seafoodPancakeLimit, "adjusted"), planBatches(680, seafoodPancakeLimit, "tested"));

  // Two bags are the one-bag recipe twice.
  const twoBags = scaleKoreanSeafoodPancakes(680);
  assert.deepEqual(twoBags.ingredients, scaleKoreanSeafoodPancakes(340).ingredients);
  assert.equal(twoBags.yield, "3 pancakes per batch, about 10 inches each · 2 batches");
  assert.match(plainStep(twoBags.steps[0]), /^Plan two batches\. .*you make two equal batches\./);
  assert.deepEqual(mentionedLines(twoBags.steps[0]), [group(twoBags, "Filling")[0]]);
  assert.match(plainStep(twoBags.steps.at(-2)), /^Make the second batch\. Mix a fresh bowl of batter and more sauce, /);
  assert.match(twoBags.notes, /Every amount is for one batch, so shop for two\./);
  assert.match(seafoodPancakeHelp(680), /^3 pancakes per batch, 6 in all, about 10 inches wide, with about 113 g of frozen seafood each\./);

  const threeBags = scaleKoreanSeafoodPancakes(1020);
  assert.match(threeBags.yield, / · 3 batches$/);
  assert.match(plainStep(threeBags.steps.at(-2)), /^Make the other batches\. .* Repeat for each batch\.$/);
});

test("each size groups the list by stage and opens each stage's amounts from the directions", () => {
  for (const seafood of sizes) {
    const entry = card(seafood);
    const label = `${seafood} g of seafood`;
    assertStagedCard(entry, label);
    assert.deepEqual(ingredientGroups(entry.ingredients).map(({ title }) => title), ["Filling", "Dipping sauce", "Batter", "Frying"], label);
    const steps = planBatches(seafood, seafoodPancakeLimit).count > 1 ? entry.steps.slice(1) : entry.steps;
    const [filling, sauce, batter, frying] = ["Filling", "Dipping sauce", "Batter", "Frying"].map((title) => group(entry, title));
    assert.deepEqual(mentionedLines(steps[0]), [filling[0]], label);
    assert.deepEqual(mentionedLines(steps[2]), sauce, label);
    assert.deepEqual(mentionedLines(steps[3]), [filling[1]], label);
    assert.deepEqual(mentionedLines(steps[4]), batter, label);
    assert.deepEqual(mentionedLines(steps[5]), filling, label);
    assert.deepEqual(mentionedLines(steps[6]), [frying[0]], label);
    assert.deepEqual(mentionedLines(steps[7]), [frying[1]], label);
    for (const step of entry.steps) assert.ok(step.length <= 2000, label);
    assert.ok(entry.notes.length <= 2000, `${label}: notes are ${entry.notes.length} characters`);
    assert.ok(entry.yield.length <= 80, label);
  }
});

test("the method keeps the seafood safe and the pancakes crisp", () => {
  for (const seafood of [113, seafoodBagGrams, 680]) {
    const { steps, notes } = card(seafood);
    const text = steps.map(plainStep).join(" ");
    for (const phrase of ["in the refrigerator overnight, in a bowl to catch drips", "If the bag is vacuum-packed tight, cut it open first",
      "submerge the sealed bag in cold water for 30–60 minutes, changing the water after 30 minutes",
      "press it between paper towels until they stop coming away wet", "just before you fry, because the salt draws water out of them",
      "the seafood is firm and opaque, and the middle reaches 160°F (71°C)"]) {
      assert.ok(text.includes(phrase), `${seafood} g: ${phrase}`);
    }
    assert.match(notes, /Check the back of the bag for whether the mix is raw or partly cooked\. This card cooks it as raw/);
    assert.match(notes, /For fresh seafood, enter 1¼ times its weight/);
    assert.match(notes, /refrigerate within 2 hours and eat within 3–4 days/);
    assert.match(notes, /Not cooked yet: /);
  }
  // Korean pancake mix replaces everything dry in the batter.
  const dry = group(card(seafoodBagGrams), "Batter").slice(0, 7).map(grams).reduce((sum, amount) => sum + amount, 0);
  assert.equal(Math.round(dry), 196);
  assert.match(card(seafoodBagGrams).notes, /Korean pancake mix \(buchimgaru\) can replace everything dry in the batter: use 196 g \(about 1⅝ US cups\)/);
});

test("the diary opens on the whole bag with a seafood weight input", () => {
  const html = render(recipe(), latest(recipe()));
  assert.match(html, /<h3 id="weight-scaler-title">Scale by seafood weight<\/h3>/);
  assert.match(html, /<label for="recipe-weight">Frozen seafood mix weight<\/label>/);
  assert.match(html, /value="340"/);
  assert.match(html, /aria-pressed="true">340 g<\/button>/);
  assert.match(html, /aria-pressed="false">680 g<\/button>/);
  assert.ok(html.includes(seafoodPancakeHelp(seafoodBagGrams)));
  assert.doesNotMatch(html, /Batch plan/);
  for (const title of ["Filling", "Dipping sauce", "Batter", "Frying"]) {
    assert.ok(html.includes(`<div class="ingredient-group"><h4>${title}</h4>`), title);
  }
  assert.match(html, /class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the seafood and chives<\/span>/);
  assert.match(html, /seafood-pancake\.webp/);
  assert.doesNotMatch(html, /\{\{|\}\}/);

  // A personal version saved from the card keeps its own text and has no weight input.
  const saved = { number: 2, savedAt: "2026-12-22T12:00:00.000Z", entry: latest(recipe()).entry };
  assert.doesNotMatch(render({ ...recipe(), versions: [...recipe().versions, saved] }, saved), /Scale by seafood weight/);
});

test("search finds the seafood pancakes", () => {
  for (const query of ["seafood pancake", "Korean pancakes", "haemul", "pajeon", "buchu", "Chinese chives", "Tong Tong Bay"]) {
    assert.ok(searchRecipes(starterRecipes, query).some(({ id }) => id === koreanSeafoodPancakesId), query);
  }
});
