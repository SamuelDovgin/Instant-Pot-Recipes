// Butter chicken Version 9 (December 24, 2026): the model pot-aware card. Version 8's own checks
// are in tests/recipe-layout.test.mjs.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { planBatches } from "../lib/batch-plan.ts";
import {
  butterChickenAdjustedCookedIn, butterChickenBatchLimit, butterChickenCookedGrams, butterChickenCookedIn, butterChickenLoadMl,
  butterChickenPotLimit, butterChickenReferenceGrams, scaleButterChickenByStage,
} from "../lib/butter-chicken.ts";
import { cardPot, potFit, suggestCardPot } from "../lib/card-pots.ts";
import { cardScaler, openingPlan } from "../lib/card-scalers.ts";
import { plainStep } from "../lib/recipe-text.ts";
import { latest, starterRecipes } from "../lib/recipes.ts";
import { cookedInNotePattern, vessels } from "../lib/vessels.ts";
import { gramsPerPound } from "../lib/weight.ts";
import { assertPotCard } from "./helpers/pot-card.mjs";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const id = "classic-instant-pot-butter-chicken";
const recipe = () => starterRecipes.find((item) => item.id === id);
const versionOf = (number) => recipe().versions.find((version) => version.number === number);
const pounds = (amount) => amount * gramsPerPound;
const both = ["pro-6", "pro-8"];
const markup = (pots) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: recipe(), version: latest(recipe()), canSave: true, onVersion: () => {}, onEdit: () => {}, ...pots ? { pots } : {},
}));

test("Version 9 is the latest card and keeps Version 8 in the dropdown", () => {
  const nine = latest(recipe());
  assert.equal(nine.number, 9);
  assert.equal(nine.publishedOn, "2026-12-24");
  assert.match(nine.entry.change, /^December 24, 2026: /);
  assert.equal(versionOf(8).publishedOn, "2026-12-20");
  assert.deepEqual({ ...nine.entry, change: "" }, { ...versionOf(8).entry, change: "" });
  assert.ok(cardScaler(id, 9) && cardPot(id, 9));
  assert.equal(cardPot(id, 8), undefined);
  assert.deepEqual([butterChickenCookedIn, butterChickenAdjustedCookedIn], [["pro-6"], ["pro-6"]]);
});

test("in the 6-quart Version 9 reads exactly as Version 8 at every weight and plan", () => {
  const eight = cardScaler(id, 8);
  const nine = cardScaler(id, 9);
  assert.deepEqual(butterChickenPotLimit("pro-6"), butterChickenBatchLimit);
  assert.deepEqual(nine.batch(undefined, "pro-6"), eight.batch());
  assert.equal(openingPlan(nine, "pro-6"), "adjusted");
  assert.equal(openingPlan(eight), "adjusted");
  for (let grams = 100; grams <= 9000; grams += 37) {
    for (const plan of ["tested", "adjusted"]) {
      const { equipment, ...card } = nine.scale(grams, undefined, plan, "pro-6");
      assert.equal(equipment, versionOf(8).entry.equipment);
      assert.deepEqual(card, eight.scale(grams, undefined, plan), `${grams} g, ${plan}`);
      assert.equal(nine.help(grams, undefined, plan, "pro-6"), eight.help(grams, undefined, plan));
    }
  }
});

test("each pot's limits come from the same load model with its own fill budget and minimum", () => {
  const six = butterChickenPotLimit("pro-6");
  const eight = butterChickenPotLimit("pro-8");
  assert.deepEqual([six.maxGrams, six.adjusted.maxGrams], [1701, 2496]);
  assert.deepEqual([eight.maxGrams, eight.adjusted.maxGrams], [2269, 3390]);
  for (const [vesselId, limit] of [["pro-6", six], ["pro-8", eight]]) {
    const budget = vessels[vesselId].pcMaxMl;
    assert.ok(butterChickenLoadMl(limit.maxGrams, false, vesselId) <= budget, vesselId);
    assert.ok(butterChickenLoadMl(limit.maxGrams + 1, false, vesselId) > budget, vesselId);
    assert.ok(butterChickenLoadMl(limit.adjusted.maxGrams, true, vesselId) <= budget, vesselId);
    assert.ok(butterChickenLoadMl(limit.adjusted.maxGrams + 1, true, vesselId) > budget, vesselId);
  }
  assert.equal(eight.reason, "Past about 5 lb (2.3 kg) of thighs, the chicken, stock, and tomatoes as written fill the 8-quart pot past PC MAX.");
  assert.match(eight.adjusted.summary, /^Each pot gets about 737 g \(3⅛ US cups\) stock, one 28 oz can of crushed tomatoes/);
  assert.match(eight.adjusted.summary, /This is an estimate for the 8-quart Pro, up to about 7\.47 lb a pot, and it hasn’t been cooked there\. Cooked in the 6-quart Pro on December 19, 2026: one pot held 5\.3 lb this way\. Check that the loaded pot is below PC MAX before sealing\.$/);
  assert.match(six.adjusted.summary, /One pot held 5\.3 lb this way on December 19\./);

  // The card opens on the adjusted batch only in the pot it was cooked in.
  const scaler = cardScaler(id, 9);
  assert.equal(openingPlan(scaler, "pro-8"), "tested");
  const at = (amount, vesselId, plan) => planBatches(pounds(amount), butterChickenPotLimit(vesselId), plan);
  assert.deepEqual([at(5, "pro-8").count, at(5.3, "pro-8").count, at(5.3, "pro-8", "adjusted").count], [1, 2, 1]);
  assert.deepEqual([at(7.4, "pro-8", "adjusted").count, at(7.6, "pro-8", "adjusted").count, at(10, "pro-8").count], [1, 2, 2]);
});

test("the 8-quart card keeps at least 500 mL of stock and says when that thins the sauce", () => {
  const scaler = cardScaler(id, 9);
  const card = (amount, plan = "tested") => ({ ...latest(recipe()).entry, ...scaler.scale(pounds(amount), undefined, plan, "pro-8") });
  const stock = (entry) => entry.ingredients.find((line) => line.endsWith("unsalted chicken stock"));

  // 3 lb is the recipe as written, and the 8-quart needs more stock than it calls for.
  const three = card(3);
  assert.equal(three.equipment, "8-quart Instant Pot Pro and food thermometer. Immersion blender optional.");
  assert.equal(stock(three), "About 500 g (2⅛ US cups) unsalted chicken stock");
  assert.equal(stock(scaler.scale(pounds(3), undefined, "tested", "pro-6")), "About 375 g (1⅝ US cups) unsalted chicken stock");
  assert.match(three.notes, /the stock never drops below the 500 mL the 8-quart Pro needs\. At this weight that minimum is about 125 g more stock than the thighs call for, so the sauce starts thinner and takes longer to reduce\./);
  assert.match(plainStep(three.steps.find((step) => step.startsWith("Reduce the sauce."))), /for 15–30 minutes/);
  assert.match(plainStep(three.steps.find((step) => step.startsWith("Deglaze and layer."))), /two batches with at least 500 mL stock each\.$/);

  // From about 4 lb the stock follows the thighs again, and one pot holds 5 lb as written.
  const five = card(5);
  assert.equal(stock(five), "About 625 g (2⅝ US cups) unsalted chicken stock");
  assert.doesNotMatch(five.notes, /more stock than the thighs call for/);
  assert.equal(five.yield, "13–17 servings");
  assert.doesNotMatch(plainStep(five.steps[0]), /^Plan \w+ batches/);

  // 5.3 lb splits as written, or goes in one adjusted batch that hasn't been cooked in this pot.
  const split = card(5.3);
  assert.match(split.yield, /per batch · 2 batches$/);
  assert.equal(stock(split), "About 500 g (2⅛ US cups) unsalted chicken stock");
  const adjusted = card(5.3, "adjusted");
  assert.equal(stock(adjusted), "About 737 g (3⅛ US cups) unsalted chicken stock");
  assert.ok(adjusted.ingredients.includes("794 g (one 28 oz can) crushed tomatoes, before pressure cooking"));
  const record = adjusted.notes.split("\n\n").find((paragraph) => cookedInNotePattern.test(paragraph));
  assert.match(record, /^Cooked in the 6-quart Pro on December 19, 2026: about 2,404 g \(5\.3 lb\) of thighs fit in one pot with about 612 g/);
  assert.match(record, /In the 8-quart Pro the same adjusted batch is an estimate that hasn’t been cooked: about 737 g of stock and one can before pressure cooking\./);
  assert.doesNotMatch(adjusted.notes, /December 19, 2026 cooking note/);

  for (const amount of [1, 2, 3, 4, 5, 5.3, 6, 7.4, 8, 12]) {
    for (const plan of ["tested", "adjusted"]) {
      for (const vesselId of both) {
        const entry = { ...latest(recipe()).entry, ...scaler.scale(pounds(amount), undefined, plan, vesselId) };
        assertStagedCard(entry, `butter chicken v9 at ${amount} lb, ${plan}, ${vesselId}`);
        assertPotCard(entry, vesselId, cardPot(id, 9), `butter chicken v9 at ${amount} lb, ${plan}, ${vesselId}`);
      }
    }
  }
});

test("time estimates widen at the top in the 8-quart and the check-in stays", () => {
  const timeline = (amount, plan, vesselId) => scaleButterChickenByStage(pounds(amount), plan, vesselId).notes.split("\n\n")[0];
  assert.match(timeline(3, "tested", "pro-6"), /about 10–20 minutes or longer to pressurize, 5 minutes on High, and about 20–35 minutes for full natural release\. Plan on roughly 35–60 minutes to opening.*Check the display 30 minutes after Start/);
  assert.match(timeline(3, "tested", "pro-8"), /about 10–25 minutes or longer to pressurize, 5 minutes on High, and about 20–40 minutes for full natural release\. Plan on roughly 35–70 minutes to opening.*Check the display 30 minutes after Start/);
  // A batch bigger than the 6-quart has ever held has no times of its own, so the top widens again.
  assert.match(timeline(5.3, "adjusted", "pro-8"), /about 12–27 minutes or longer to pressurize.*about 25–45 minutes for full natural release\. Plan on roughly 42–77 minutes/);
  assert.match(timeline(7, "adjusted", "pro-8"), /about 12–32 minutes or longer to pressurize.*about 25–50 minutes for full natural release\. Plan on roughly 42–87 minutes.*Check the display 35 minutes after Start/);
});

test("the card suggests the pot that takes the fewest batches as written", () => {
  const suggest = (amount, owned = both) => suggestCardPot(id, 9, owned, pounds(amount));
  assert.deepEqual(suggest(3), { id: "pro-6", reason: "Both pots take one batch as written, and this card is written for the 6-quart Pro." });
  assert.deepEqual(suggest(4.5), { id: "pro-8", reason: "Both pots take one batch. The 8-quart Pro holds it as written, and the 6-quart Pro needs the adjusted recipe." });
  // 5.3 lb is the December 19 cook: one adjusted batch in the 6-quart, against two as written in the 8-quart.
  // The 8-quart's own adjusted batch would match it, but nobody has cooked it there, so the reason only says so.
  assert.deepEqual(suggestCardPot(id, 9, both), suggest(5.3));
  assert.deepEqual(suggest(5.3), { id: "pro-6", reason: "The 6-quart Pro takes this in one batch with the adjusted recipe. The 8-quart Pro would take two batches as written, or one batch with the adjusted recipe, which hasn’t been cooked in that pot." });
  // An uncooked adjusted batch is mentioned only when it would beat the suggestion.
  assert.deepEqual(suggest(7), { id: "pro-6", reason: "Both pots take two batches as written, and this card is written for the 6-quart Pro. The 8-quart Pro could take it in one batch with the adjusted recipe, which hasn’t been cooked in that pot." });
  assert.equal(suggest(8).id, "pro-8");
  assert.equal(suggest(4.5, ["pro-6"]).id, "pro-6");
  assert.equal(suggest(3, ["pro-8"]).id, "pro-8");
  assert.deepEqual(potFit(id, 9, "pro-8", pounds(5.3)), { count: 2, adjusted: false, cooked: false, stretched: 1 });
  assert.deepEqual(potFit(id, 9, "pro-6", pounds(5.3)), { count: 1, adjusted: true, cooked: true });
  assert.equal(butterChickenCookedGrams, Math.round(pounds(5.3)));
  assert.equal(butterChickenReferenceGrams, 1361);
});

test("the diary shows the pot row with both pots and works the card out for the 8-quart alone", () => {
  // One 6-quart pot: the card opens as Version 8 did, with no pot row.
  const six = markup();
  assert.doesNotMatch(six, /id="pot-title"/);
  assert.match(six, /aria-pressed="true">One batch, adjusted<\/button>/);
  assert.ok(six.includes("<strong>Equipment</strong> 6-quart Instant Pot Pro and food thermometer."));

  // Both pots at the 5.3 lb default: the 6-quart is suggested, as cooked on December 19.
  const two = markup(both);
  assert.match(two, /<h4 id="pot-title">Pot<\/h4>/);
  assert.match(two, /aria-pressed="true">6-quart Pro<span class="pot-suggested"> · suggested<\/span><\/button>/);
  assert.match(two, /aria-pressed="false">8-quart Pro<\/button>/);
  assert.ok(two.includes("The 6-quart Pro takes this in one batch with the adjusted recipe. The 8-quart Pro would take two batches as written, or one batch with the adjusted recipe, which hasn’t been cooked in that pot."));
  assert.doesNotMatch(two, /Not yet cooked in/);
  assert.ok(two.indexOf('id="pot-title"') < two.indexOf('id="batch-plan-title"'), "the pot comes before the batch plan");

  // Only the 8-quart: two batches as written, the adjusted batch on offer, and the notes about estimates.
  const eight = markup(["pro-8"]);
  assert.match(eight, /aria-pressed="true">2 batches as written<\/button>/);
  assert.match(eight, /aria-pressed="false">One batch, adjusted<\/button>/);
  assert.ok(eight.includes("About 500 g (2⅛ US cups) unsalted chicken stock"));
  assert.ok(eight.includes("<strong>Equipment</strong> 8-quart Instant Pot Pro and food thermometer."));
  assert.ok(eight.includes("This card is worked out for the 8-quart Pro, the pot you have."));
  assert.ok(eight.includes("Not yet cooked in the 8-quart Pro. The amounts are worked out from the 6-quart Pro card with the 8-quart’s 500 mL minimum and its fill lines"));
  assert.ok(eight.includes("This is a short cook, so treat the first one in the 8-quart Pro as a trial"));
  assert.doesNotMatch(eight, /pot-suggested/);
});
