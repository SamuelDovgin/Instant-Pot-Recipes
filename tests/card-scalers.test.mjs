import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { scaleAirFryerBurgers } from "../lib/air-fryer-burgers.ts";
import { scaleButterChicken } from "../lib/butter-chicken.ts";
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
const added = [...scaled, [quiche, 6], [plain, 4], [eggs, 2], [smoothie, 2]];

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
    const version = latest(recipeOf(id));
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
