// Every card that cooks in the Instant Pot must know its pot ($protein-first-recipe-scaling,
// "Fit the pot"). A new Instant Pot card, or a new version of one, fails here until it is listed in
// lib/card-pots.ts and reads right in the 6-quart and the 8-quart.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardPot, potFit, suggestCardPot } from "../lib/card-pots.ts";
import { cardScaler, openingPlan } from "../lib/card-scalers.ts";
import { latest, starterRecipes } from "../lib/recipes.ts";
import { defaultVesselId, untestedPotNote, vesselIds, vessels } from "../lib/vessels.ts";
import { assertPotCard, assertPotWording, potCardSamples } from "./helpers/pot-card.mjs";

// Cards still to convert. A card leaves this list when it is listed in lib/card-pots.ts, and a card
// that is listed there gets every check below whether or not it is still named here.
const pending = new Set([
  "mexican-pinto-beans",
  "hard-boiled-eggs-4-5-5",
  "ultimate-instant-pot-pot-roast",
  "plain-boiled-chicken",
  "garlic-herb-whole-chicken-and-stock",
  "korean-sesame-garlic-greens",
  "oyster-mushroom-risotto",
  "korean-oxtail-soup",
  "rotisserie-chicken-carcass-stock",
]);

const usesInstantPot = ({ cookingMethod }) => !cookingMethod || cookingMethod === "Instant Pot";
const instantPotCards = starterRecipes.filter((recipe) => usesInstantPot(latest(recipe).entry));
const potAware = instantPotCards.filter((recipe) => cardPot(recipe.id, latest(recipe).number));
const markup = (recipe, pots) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe, version: latest(recipe), canSave: true, onVersion: () => {}, onEdit: () => {}, ...pots ? { pots } : {},
}));

test("every Instant Pot card is pot-aware in its latest version", () => {
  assert.ok(instantPotCards.length >= 10);
  for (const recipe of instantPotCards) {
    const { number, entry } = latest(recipe);
    assert.ok(entry.equipment?.includes(vessels[defaultVesselId].name), `${recipe.id}: the equipment line names the pot it was written in`);
    if (cardPot(recipe.id, number)) continue;
    assert.ok(pending.has(recipe.id),
      `${recipe.id} Version ${number} cooks in the Instant Pot but isn't pot-aware. List it in lib/card-pots.ts and follow "Fit the pot" in $protein-first-recipe-scaling.`);
  }
  for (const id of pending) assert.ok(instantPotCards.some((recipe) => recipe.id === id), `${id} is not an Instant Pot card`);
  // Cards that don't cook in the Instant Pot stay out of the list.
  for (const recipe of starterRecipes) {
    if (!usesInstantPot(latest(recipe).entry)) assert.equal(cardPot(recipe.id, latest(recipe).number), undefined, recipe.id);
  }
});

test("a pot-aware card reads right in every pot, at every size, choice, and plan", () => {
  assert.ok(potAware.length);
  for (const recipe of potAware) {
    const version = latest(recipe);
    const potCard = cardPot(recipe.id, version.number);
    assert.ok(potCard.cooked.length && potCard.cooked.every((id) => vesselIds.includes(id)), `${recipe.id}: cooked lists the pots with a recorded cook`);
    const scaler = cardScaler(recipe.id, version.number);
    for (const vesselId of vesselIds) {
      for (const { label, entry, help } of potCardSamples(recipe, version, vesselId)) {
        assertPotCard(entry, vesselId, potCard, label);
        // The help under the card's controls is written for the same pot.
        if (help) assertPotWording(help, vesselId, `${label}, help`);
      }
      // So are the batch plan's sentences.
      for (const choice of scaler?.choice ? scaler.choice.options.map(({ id }) => id) : [undefined]) {
        const limit = scaler?.batch?.(choice, vesselId) ?? potCard.limit?.(vesselId, choice);
        if (limit) assertPotWording(`${limit.reason}\n${limit.adjusted?.summary ?? ""}`, vesselId, `${recipe.id} batch plan in the ${vessels[vesselId].short}`);
      }
    }
  }
});

test("in the 6-quart a pot-aware card is the card as published", () => {
  for (const recipe of potAware) {
    const version = latest(recipe);
    const potCard = cardPot(recipe.id, version.number);
    const scaler = cardScaler(recipe.id, version.number);
    if (potCard.entry) assert.deepEqual(potCard.entry(defaultVesselId), version.entry, recipe.id);
    if (scaler) {
      const choice = scaler.choice?.defaultId;
      const published = { ...version.entry, ...scaler.scale(scaler.defaultGrams, choice, openingPlan(scaler, defaultVesselId), defaultVesselId) };
      assert.deepEqual(published, version.entry, recipe.id);
      // Without a pot the scaler answers for the 6-quart.
      for (const grams of [scaler.defaultGrams / 2, scaler.defaultGrams, scaler.defaultGrams * 2]) {
        assert.deepEqual(scaler.batch?.(choice), scaler.batch?.(choice, defaultVesselId), recipe.id);
        assert.deepEqual({ ...scaler.scale(grams, choice, "tested"), equipment: version.entry.equipment },
          { ...scaler.scale(grams, choice, "tested", defaultVesselId), equipment: version.entry.equipment }, recipe.id);
      }
    }
  }
});

test("a bigger pot never holds less, and a card opens on an adjusted batch only where one was cooked", () => {
  for (const recipe of potAware) {
    const version = latest(recipe);
    const potCard = cardPot(recipe.id, version.number);
    const scaler = cardScaler(recipe.id, version.number);
    for (const choice of scaler?.choice ? scaler.choice.options.map(({ id }) => id) : [undefined]) {
      const limits = vesselIds.map((id) => scaler?.batch?.(choice, id) ?? potCard.limit?.(id, choice));
      for (const [index, limit] of limits.entries()) {
        if (!limit) continue;
        const pot = vessels[vesselIds[index]];
        assert.ok(limit.maxGrams > 0 && limit.reason, `${recipe.id} in the ${pot.short}`);
        if (limit.adjusted) assert.ok(limit.adjusted.maxGrams >= limit.maxGrams && limit.adjusted.summary, `${recipe.id} adjusted in the ${pot.short}`);
        const smaller = limits[index - 1];
        if (smaller) assert.ok(limit.maxGrams >= smaller.maxGrams, `${recipe.id}: the ${pot.short} holds at least what the smaller pot holds`);
      }
    }
    for (const id of vesselIds) {
      if (openingPlan(scaler, id) === "adjusted") assert.ok(potCard.cooked.includes(id), `${recipe.id} opens on the adjusted batch in the ${vessels[id].short} without a recorded cook`);
    }
  }
});

test("each pot-aware card suggests a pot from the pots the cook owns", () => {
  for (const recipe of potAware) {
    const { number } = latest(recipe);
    const potCard = cardPot(recipe.id, number);
    assert.equal(suggestCardPot(recipe.id, number, [defaultVesselId]).id, defaultVesselId, recipe.id);
    assert.equal(suggestCardPot(recipe.id, number, ["pro-8"]).id, "pro-8", recipe.id);
    const suggestion = suggestCardPot(recipe.id, number, vesselIds);
    assert.ok(vesselIds.includes(suggestion.id) && suggestion.reason.endsWith("."), recipe.id);
    for (const id of vesselIds) {
      const fit = potFit(recipe.id, number, id);
      assert.ok(Number.isInteger(fit.count) && fit.count >= 1, recipe.id);
      assert.equal(fit.cooked, potCard.cooked.includes(id), recipe.id);
    }
  }
  // A card that isn't pot-aware has no suggestion.
  assert.equal(suggestCardPot("berry-kefir-smoothie", 3, vesselIds), undefined);
});

test("the diary adds the pot row only when there is a pot to choose or a pot to warn about", () => {
  for (const recipe of potAware) {
    const { number } = latest(recipe);
    const potCard = cardPot(recipe.id, number);
    // One 6-quart pot, the default: the card is exactly as it was.
    const plain = markup(recipe);
    assert.doesNotMatch(plain, /id="pot-title"/, recipe.id);
    assert.equal(markup(recipe, [defaultVesselId]), plain, recipe.id);

    // Both pots: the row offers both and marks the suggested one.
    const both = markup(recipe, [...vesselIds]);
    const suggested = suggestCardPot(recipe.id, number, vesselIds).id;
    assert.match(both, /id="pot-title">Pot<\/h[34]>/, recipe.id);
    for (const id of vesselIds) {
      const button = new RegExp(`aria-pressed="${id === suggested}">${vessels[id].short}${id === suggested ? '<span class="pot-suggested"> · suggested</span>' : ""}</button>`);
      assert.match(both, button, `${recipe.id}: ${vessels[id].short}`);
    }

    // Only a pot the card hasn't been cooked in: no choice to make, and the note says what is estimated.
    for (const id of vesselIds) {
      if (potCard.cooked.includes(id)) continue;
      const only = markup(recipe, [id]);
      assert.match(only, /id="pot-title">Pot<\/h[34]>/, recipe.id);
      assert.ok(only.includes(`This card is worked out for the ${vessels[id].short}, the pot you have.`), recipe.id);
      assert.ok(only.includes(`Not yet cooked in the ${vessels[id].short}.`), recipe.id);
      assert.ok(only.includes(`<strong>Equipment</strong> ${vessels[id].name}`), recipe.id);
      assert.doesNotMatch(only, /pot-suggested/, recipe.id);
    }
  }
  // A card that isn't pot-aware, and an earlier version of one that is, never show the row.
  const smoothie = starterRecipes.find(({ id }) => id === "berry-kefir-smoothie");
  assert.doesNotMatch(markup(smoothie, [...vesselIds]), /id="pot-title"/);
  for (const recipe of potAware) {
    const earlier = recipe.versions.at(-2);
    if (!earlier || cardPot(recipe.id, earlier.number)) continue;
    const shown = renderToStaticMarkup(createElement(RecipeCard, { recipe, version: earlier, canSave: true, onVersion: () => {}, onEdit: () => {}, pots: [...vesselIds] }));
    assert.doesNotMatch(shown, /id="pot-title"/, `${recipe.id} Version ${earlier.number}`);
  }
  assert.ok(untestedPotNote("pro-8", ["pro-6"]).startsWith("Not yet cooked in the 8-quart Pro."));
});
