import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { scaleAirFryerBurgers } from "../lib/air-fryer-burgers.ts";
import { butterChickenPlan, scaleButterChicken } from "../lib/butter-chicken.ts";
import { cardScaler } from "../lib/card-scalers.ts";
import { scaleQuiche } from "../lib/ham-broccoli-quiche.ts";
import { scaleOysterMushroomRisotto } from "../lib/oyster-mushroom-risotto.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { gramsPerPound } from "../lib/weight.ts";
import { scaleWholeChicken } from "../lib/whole-chicken.ts";

const risotto = "oyster-mushroom-risotto";
const butter = "classic-instant-pot-butter-chicken";
const chicken = "garlic-herb-whole-chicken-and-stock";
const burgers = "air-fryer-burgers";
const quiche = "ham-broccoli-quiche";
const plain = "plain-boiled-chicken";
const eggs = "hard-boiled-eggs-4-5-5";
const smoothie = "berry-kefir-smoothie";

const scaled = [[risotto, 3], [butter, 4], [chicken, 2], [burgers, 4]];
const added = [...scaled.filter(([id]) => id !== risotto && id !== butter && id !== burgers), [quiche, 6], [smoothie, 2]];

const recipeOf = (id) => starterRecipes.find((recipe) => recipe.id === id);
const entryOf = (id, number) => recipeOf(id).versions.find((version) => version.number === number).entry;
const cardMarkup = (id, number) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: recipeOf(id), version: recipeOf(id).versions.find((version) => version.number === number),
  canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const lines = (card) => [...card.ingredients, ...(card.optionalIngredients ?? []), ...card.steps];
const find = (card, ending) => {
  const line = lines(card).find((item) => item.endsWith(ending));
  assert.ok(line, ending);
  return line;
};

test("each card opens on its new December 17 version", () => {
  for (const [id, number] of added) {
    const version = recipeOf(id).versions.find((item) => item.number === number);
    assert.equal(version.number, number, id);
    assert.equal(version.publishedOn, "2026-12-17", id);
    assert.ok(version.entry.change, id);
    assert.ok(entrySchema.safeParse(version.entry).success, id);
  }
});

test("each weight input's starting weight reproduces the card it opens on", () => {
  for (const [id, number] of scaled) {
    const scaler = cardScaler(id, number);
    const entry = entryOf(id, number);
    for (const [key, value] of Object.entries(scaler.scale(scaler.defaultGrams))) assert.deepEqual(entry[key], value, `${id} ${key}`);
  }
});

test("the starting batches keep the previous versions' amounts and directions", () => {
  for (const [id, number] of [[risotto, 3], [butter, 4], [burgers, 4], [quiche, 6]]) {
    const before = entryOf(id, number - 1);
    const after = entryOf(id, number);
    assert.deepEqual(after.ingredients, before.ingredients, id);
    assert.deepEqual(after.optionalIngredients, before.optionalIngredients, id);
    assert.deepEqual(after.steps, before.steps, id);
  }
  const before = entryOf(chicken, 1);
  const after = entryOf(chicken, 2);
  assert.deepEqual(after.ingredients.slice(1), before.ingredients.slice(1));
  assert.deepEqual(after.steps.filter((step) => !step.startsWith("Chicken · Cook.")), before.steps.filter((step) => !step.startsWith("Chicken · Cook.")));
});

test("weight inputs belong to the new versions only", () => {
  for (const [id, number] of scaled) {
    assert.ok(cardScaler(id, number), id);
    assert.equal(cardScaler(id, number - 1), undefined, id);
    assert.ok(cardMarkup(id, number).includes('id="recipe-weight"'), id);
    assert.ok(!cardMarkup(id, number - 1).includes('id="recipe-weight"'), `${id} earlier`);
  }
  for (const [id, number] of [[plain, 4], [eggs, 2], [smoothie, 2], [quiche, 6]]) {
    assert.ok(!cardMarkup(id, number).includes('id="recipe-weight"'), id);
  }
});

test("every weight from 100 g to 8 kg gives a card that can be saved", () => {
  for (const [id, number] of scaled) {
    const scaler = cardScaler(id, number);
    for (let grams = 100; grams <= 8000; grams += 37) {
      const card = { ...entryOf(id, number), ...scaler.scale(grams) };
      const result = entrySchema.safeParse(card);
      assert.ok(result.success, `${id} at ${grams} g`);
      for (const line of [...lines(card), card.notes, card.yield, scaler.help(grams)]) {
        assert.doesNotMatch(line, /NaN|undefined|Infinity/, `${id} at ${grams} g`);
      }
      for (const line of [...card.ingredients, ...(card.optionalIngredients ?? [])]) {
        if (line.endsWith("from 1 cooked chicken (weight varies)")) continue;
        assert.match(line, /^(?:About |Under |Up to about )?[\d,.]+(?:–[\d,.]+)? g\b/, line);
      }
    }
  }
});

test("the risotto follows the mushrooms, holds 2 servings of rice, and splits above 1 kg", () => {
  const harvest = scaleOysterMushroomRisotto(350);
  assert.equal(harvest.yield, "3 servings");
  assert.equal(find(harvest, "Arborio rice, unrinsed"), "210 g (about 1 US cup) Arborio rice, unrinsed");
  assert.match(find(harvest, "low-sodium chicken stock"), /^About 525 g \(525 mL/);

  const small = scaleOysterMushroomRisotto(150);
  assert.equal(small.yield, "2 servings");
  assert.match(find(small, "weighed after trimming"), /^150 g /);
  assert.match(find(small, "low-sodium chicken stock"), /^About 375 g \(375 mL/);
  assert.match(find(small, "Arborio rice, unrinsed"), /^150 g /);

  const large = scaleOysterMushroomRisotto(1500);
  assert.equal(large.yield, "6 servings per batch · 2 batches");
  assert.match(find(large, "weighed after trimming"), /^750 g /);
  assert.match(find(large, "Arborio rice, unrinsed"), /^450 g /);
});

test("butter chicken keeps the stock minimum and splits above 4 lb", () => {
  const half = scaleButterChicken(680.5);
  assert.match(find(half, "boneless, skinless chicken thighs"), /^681 g \(1\.5 lb\)/);
  assert.match(find(half, "unsalted chicken stock"), /^About 375 g \(375 mL/);
  assert.match(find(half, "crushed tomatoes"), /^About 397 g \(about ½ of a 28 oz can\)/);
  assert.match(find(half, "plain full-fat Greek yogurt, for the marinade"), /^60 g \(¼ US cup\)/);
  assert.equal(half.yield, "4–5 servings");

  const twoBatches = scaleButterChicken(2722);
  assert.equal(twoBatches.yield, "8–10 servings per batch · 2 batches");
  assert.match(find(twoBatches, "crushed tomatoes"), /^794 g \(one 28 oz can\)/);
});

test("the whole chicken time follows the card's 6 minutes per pound", () => {
  for (const [pounds, minutes] of [[4, 24], [4.5, 27], [5, 30], [5.5, 33], [5.75, 35], [6, 36]]) {
    const card = scaleWholeChicken(pounds * gramsPerPound);
    assert.equal(card.minutes, minutes, `${pounds} lb`);
    assert.ok(card.steps.some((step) => step.includes(`Set ${minutes} minutes for this ${pounds} lb bird`)), `${pounds} lb`);
    assert.ok(card.ingredients.includes("475 g (about 2 US cups) water for the chicken"));
    assert.ok(card.ingredients.includes("200 g (about 1 large) yellow onion for the stock"));
  }
  assert.match(find(scaleWholeChicken(4 * gramsPerPound), "less if the chicken is already brined"), /^10\.4 g /);
});

test("burgers move in whole 89 g patties with ⅔ slice of cheese each", () => {
  for (const [pounds, patties, cheese] of [[1, 5, "3⅓ slices"], [2, 10, "6⅔ slices"], [3, 15, "10 slices"]]) {
    const card = scaleAirFryerBurgers(pounds * gramsPerPound);
    assert.equal(card.yield, `${patties} burgers (about 91 g beef each)`);
    assert.match(find(card, "American cheese, ⅔ slice per burger"), new RegExp(`\\(${cheese} at 21 g each\\)`));
  }
  const one = scaleAirFryerBurgers(100);
  assert.equal(one.yield, "1 burger (about 100 g beef each)");
  assert.match(one.notes, /each patty is about 100 g instead of 89 g/);
});

test("one quiche halves the two-quiche card and keeps the bake", () => {
  const one = scaleQuiche(1);
  const two = scaleQuiche(2);
  assert.equal(one.yield, "1 standard 9-inch quiche");
  assert.equal(two.yield, "2 standard 9-inch quiches");
  assert.deepEqual(one.ingredients.length, two.ingredients.length);
  const leading = (line) => Number(line.match(/^(?:About )?([\d,.]+)/)[1].replace(/,/g, ""));
  one.ingredients.slice(0, -1).forEach((line, index) => {
    assert.ok(Math.abs(leading(two.ingredients[index]) - 2 * leading(line)) <= 1, line);
  });
  assert.ok(one.steps.some((step) => step.startsWith("Bake and top. Bake for 30 minutes at 350°F")));
  assert.ok(entrySchema.safeParse({ ...entryOf(quiche, 6), ...one }).success);

  const markup = cardMarkup(quiche, 6);
  assert.match(markup, /aria-pressed="false">1 quiche<\/button>/);
  assert.match(markup, /aria-pressed="true">2 quiches<\/button>/);
  assert.ok(!cardMarkup(quiche, 5).includes("quiche-count-title"));
});

test("cards without a weight input say what stays the same", () => {
  assert.match(entryOf(plain, 4).notes, /^Any amount of chicken: keep the 375 g water, 10 minutes on High/);
  assert.match(entryOf(eggs, 2).notes, /^Any number of eggs: keep the 375 g water and 4-5-5/);
  assert.match(entryOf(smoothie, 2).notes, /^Scale by glasses:/);
  assert.match(entryOf(quiche, 6).notes, /^Choose 1 or 2 quiches/);
});

test("the risotto's Version 4 opens on the original and offers jasmine rice and onion", () => {
  const four = cardScaler(risotto, 4);
  const three = cardScaler(risotto, 3);
  assert.equal(four.choice.defaultId, "arborio");
  assert.deepEqual(four.choice.options.map(({ id }) => id), ["arborio", "jasmine"]);
  assert.equal(three.choice, undefined);
  // The original is Version 3 as published, at every weight.
  for (let grams = 100; grams <= 8000; grams += 37) {
    assert.deepEqual(four.scale(grams, "arborio"), three.scale(grams), `${grams} g`);
    assert.equal(four.help(grams, "arborio"), three.help(grams), `${grams} g`);
  }
  for (const key of ["description", "yield", "minutes", "release", "finish", "ingredients", "optionalIngredients", "steps", "notes"]) {
    assert.deepEqual(entryOf(risotto, 4)[key], entryOf(risotto, 3)[key], key);
  }

  const markup = cardMarkup(risotto, 4);
  assert.match(markup, /aria-pressed="true">Original: Arborio and shallots<\/button>/);
  assert.match(markup, /aria-pressed="false">Alternative: jasmine rice and onion<\/button>/);
  assert.ok(markup.includes("300 g (about 1½ US cups) Arborio rice, unrinsed"));
  assert.ok(!cardMarkup(risotto, 3).includes("scaler-choice-title"));
});

test("the jasmine alternative follows the tested jasmine swap and splits above 800 g", () => {
  const card = scaleOysterMushroomRisotto(500, "jasmine");
  assert.equal(card.minutes, 10);
  assert.equal(find(card, "jasmine rice, unrinsed"), "300 g (about 1⅝ US cups or 2¼ rice-cooker cups) jasmine rice, unrinsed");
  assert.equal(find(card, "low-sodium chicken stock"), "About 990 g (990 mL, about 4⅛ US cups) low-sodium chicken stock");
  assert.equal(find(card, "yellow onion"), "80 g (about ¾ medium, ½ US cup finely diced) yellow onion");
  assert.ok(!card.ingredients.some((line) => /arborio|shallot/i.test(line)));
  assert.ok(!card.steps.some((step) => /shallot/i.test(step)));
  assert.ok(card.steps.some((step) => step.includes("High pressure, and 10 minutes") && step.includes("15-minute phone check-in")));
  assert.ok(card.steps.some((step) => step.startsWith("Quick-release right away.")));
  assert.ok(card.steps.some((step) => step.includes("Never add it before pressure cooking")));
  // The Recipe Well uses half again as much lemon with jasmine; the original keeps 1 tsp.
  assert.equal(find(card, "fresh lemon juice"), "About 7.5 g (1½ tsp) fresh lemon juice");
  assert.equal(find(scaleOysterMushroomRisotto(500), "fresh lemon juice"), "About 5 g (1 tsp) fresh lemon juice");
  assert.ok(card.steps.some((step) => step.includes("Add the rice without rinsing it")));
  assert.match(card.notes, /One reader made it with jasmine and said it turned out perfect/);
  assert.match(card.notes, /Twosleevers/);
  assert.doesNotMatch(card.notes, /basmati/);

  const small = scaleOysterMushroomRisotto(150, "jasmine");
  assert.equal(small.yield, "2 servings");
  assert.match(find(small, "low-sodium chicken stock"), /^About 495 g \(495 mL/);

  assert.equal(scaleOysterMushroomRisotto(800, "jasmine").yield, "6½ servings");
  assert.equal(scaleOysterMushroomRisotto(900, "jasmine").yield, "3½ servings per batch · 2 batches");
  assert.equal(scaleOysterMushroomRisotto(900).yield, "7 servings");
  assert.match(cardScaler(risotto, 4).help(900, "jasmine"), /More than 800 g \(1\.8 lb\) with jasmine’s extra stock passes the Half Fill line, so this cooks in 2 batches of about 450 g/);

  for (let grams = 100; grams <= 8000; grams += 37) {
    const jasmine = { ...entryOf(risotto, 4), ...cardScaler(risotto, 4).scale(grams, "jasmine") };
    assert.ok(entrySchema.safeParse(jasmine).success, `${grams} g`);
    for (const line of [...lines(jasmine), jasmine.notes, jasmine.yield, jasmine.description, cardScaler(risotto, 4).help(grams, "jasmine")]) {
      assert.doesNotMatch(line, /NaN|undefined|Infinity/, `${grams} g`);
    }
    for (const line of [...jasmine.ingredients, ...jasmine.optionalIngredients]) {
      assert.match(line, /^(?:About |Under |Up to about )?[\d,.]+(?:–[\d,.]+)? g\b/, line);
    }
  }
});

test("Version 5 scales the finishing salt and liquid for both rice choices", () => {
  const scaler = cardScaler(risotto, 5);
  for (const rice of ["arborio", "jasmine"]) {
    const card = scaler.scale(500, rice);
    assert.ok(card.ingredients.includes("½ tsp fine salt, for finishing"));
    assert.ok(card.ingredients.includes("About 79 g (⅓ US cup) warm water or low-sodium stock, for finishing"));
    assert.ok(card.steps.some((step) => step.startsWith("Finish.") && step.includes("½ tsp fine salt")));
    assert.ok(card.steps.some((step) => step.includes("Once the rice is cooked") && step.includes("79 g (⅓ US cup)")));

    const halfBatch = scaler.scale(250, rice);
    assert.ok(halfBatch.ingredients.includes("¼ tsp fine salt, for finishing"));
    assert.match(find(halfBatch, "warm water or low-sodium stock, for finishing"), /^About 40 g /);
  }
  assert.deepEqual(entryOf(risotto, 5).ingredients, scaler.scale(500).ingredients);
});

test("risotto Version 11 scales onion and finishing amounts from the 200 g mushroom batch", () => {
  const version = recipeOf(risotto).versions.find((item) => item.number === 11);
  assert.equal(version.number, 11);
  assert.equal(version.publishedOn, "2026-12-18");
  assert.ok(entrySchema.safeParse(version.entry).success);

  const scaler = cardScaler(risotto, 11);
  for (const rice of ["arborio", "jasmine"]) {
    for (const grams of [200, 250, 500]) {
      const card = scaler.scale(grams, rice);
      assert.equal(card.ingredients.filter((line) => /\bsalted butter\b/.test(line)).length, 3);
      assert.ok(!card.ingredients.some((line) => line.includes("unsalted butter")));
      assert.ok(card.ingredients.includes(`About ${grams === 500 ? "220 g (2 medium)" : "110 g (1 medium)"} yellow onion, finely diced`));
      assert.ok(card.steps.some((step) => step.includes("Cook the yellow onion")));
      assert.ok(!lines(card).some((line) => /shallot/i.test(line)));
      const vinegar = grams === 500 ? "1 tsp" : "½ tsp";
      const deglazingStock = grams === 500 ? "120 g (½ US cup)" : "60 g (¼ US cup)";
      assert.ok(card.ingredients.some((line) => line.includes(`${deglazingStock} extra low-sodium stock plus ${vinegar} unseasoned rice vinegar`)));
      assert.ok(card.steps.some((step) => step.includes("scrape up all the browned bits") && step.includes(vinegar)));
      const butterSteps = card.steps.filter((step) => step.includes(" tbsp) ") && step.includes(" butter"));
      assert.equal(butterSteps.length, 3);
      assert.match(butterSteps[1], grams === 500 ? /15 g \(about 1 tbsp\) butter/ : /7.5 g \(about ½ tbsp\) butter/);
      assert.match(butterSteps[2], grams === 500 ? /25 g \(about 1¾ tbsp\) cold butter/ : /12.5 g \(about ⅞ tbsp\) cold butter/);
      const pressureWater = grams === 500 ? "236 g (1 US cup)" : "118 g (½ US cup)";
      assert.ok(card.ingredients.includes(`About ${pressureWater} water or low-sodium stock, for pressure cooking`));
      assert.ok(card.steps.some((step) => step.startsWith("Deglaze") && step.includes(pressureWater) && step.includes("nothing is stuck")));
      const salt = grams === 500 ? "1 tsp" : "½ tsp";
      const liquid = grams === 500 ? "158 g (⅔ US cup)" : "79 g (⅓ US cup)";
      assert.ok(card.ingredients.includes(`${salt} fine salt, for finishing`));
      assert.ok(card.ingredients.includes(`About ${liquid} warm water or low-sodium stock, for finishing`));
      assert.ok(card.steps.some((step) => step.startsWith("Finish.") && step.includes(`${salt} fine salt`)));
      assert.ok(card.steps.some((step) => step.includes("Once the rice is cooked") && step.includes(liquid)));
    }
  }
  assert.deepEqual(version.entry.ingredients, scaler.scale(scaler.defaultGrams).ingredients);
  for (const [rice, limit] of [["arborio", 850], ["jasmine", 700]]) {
    assert.doesNotMatch(scaler.scale(limit, rice).yield, /batches/);
    assert.match(scaler.scale(limit + 1, rice).yield, /2 batches/);
    assert.match(scaler.help(limit + 1, rice), /2 batches/);
  }
});

test("butter chicken v5 plans the same 5.28 lb weight in either sauce mode", () => {
  const grams = 5.28 * gramsPerPound;
  const scaler = cardScaler(butter, 5);
  assert.equal(recipeOf(butter).versions.find((version) => version.number === 5).publishedOn, "2026-12-18");
  assert.match(cardMarkup(butter, 5), /Fit in one batch/);
  assert.match(cardMarkup(butter, 5), /True match/);
  const fit = scaler.scale(grams);
  assert.match(fit.ingredients[0], /2,395 g/);
  assert.match(find(fit, "unsalted chicken stock"), /375 mL/);
  assert.match(fit.steps.join(" "), /Set aside 1,033 g/);
  assert.match(scaler.scale(grams, "match").yield, /2 batches/);
  assert.equal(butterChickenPlan(6 * gramsPerPound).count, 2);
  assert.equal(butterChickenPlan(3 * gramsPerPound, "match").reserve, 0);
  assert.doesNotMatch(fit.notes, /More than 4 lb/);
});
