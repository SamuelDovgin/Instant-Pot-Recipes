import assert from "node:assert/strict";
import { test } from "node:test";
import { isDeepStrictEqual } from "node:util";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardPot, potFit, suggestCardPot } from "../lib/card-pots.ts";
import { cardScaler } from "../lib/card-scalers.ts";
import {
  plainChickenBatches, plainChickenBatchLimitGrams, plainChickenCookedIn, plainChickenInPot, plainChickenLoadMl,
  plainChickenPcMaxMl, plainChickenWaterGrams,
} from "../lib/plain-boiled-chicken.ts";
import { ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { largestBatch, vessels } from "../lib/vessels.ts";
import { gramsPerPound } from "../lib/weight.ts";
import { assertPotCard, cardText } from "./helpers/pot-card.mjs";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const id = "plain-boiled-chicken";
const chicken = starterRecipes.find((recipe) => recipe.id === id);
const versionOf = (number) => chicken.versions.find((version) => version.number === number);
const markup = (number, pots) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: chicken, version: versionOf(number), canSave: true, onVersion: () => {}, onEdit: () => {}, ...pots ? { pots } : {},
}));
const leadingGrams = (lines) => ingredientLines(lines).map((line) => line.match(/^(?:About )?([\d,.–]+) g/)[1]);

test("Version 5 points to the chicken and water from the first step, and the list has no headings", () => {
  const { number, publishedOn, entry } = versionOf(5);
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
  const after = versionOf(5).entry;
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
  const { notes } = versionOf(5).entry;
  assert.ok(entrySchema.safeParse(versionOf(5).entry).success);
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

// Version 6 (December 24, 2026): the pot choice. The card has no weight input, so each pot has one card.
const both = ["pro-6", "pro-8"];
const paragraphs = (vesselId) => {
  const [anyAmount, batch, water, timeline] = plainChickenInPot(vesselId).notes.split("\n\n");
  return { anyAmount, batch, water, timeline };
};

test("Version 6 is the latest card, and in the 6-quart it is Version 5", () => {
  const six = latest(chicken);
  assert.equal(six.number, 6);
  assert.equal(six.publishedOn, "2026-12-24");
  assert.match(six.entry.change, /^December 24, 2026: Added the pot choice\. .* In the 6-quart the card is unchanged\.$/);
  assert.equal(versionOf(5).publishedOn, "2026-12-20");
  assert.deepEqual({ ...six.entry, change: "" }, { ...versionOf(5).entry, change: "" });
  assert.deepEqual(plainChickenInPot("pro-6"), six.entry);
  assert.deepEqual(plainChickenCookedIn, ["pro-6"]);
  assert.ok(cardPot(id, 6));
  assert.equal(cardPot(id, 5), undefined);
  // Nothing but the chicken changes, so the card still has no weight input.
  assert.equal(cardScaler(id, 6), undefined);
});

test("the 8-quart takes its own minimum water and changes nothing about the cook", () => {
  const six = plainChickenInPot("pro-6");
  const eight = plainChickenInPot("pro-8");
  // The water only builds pressure: the card's 375 g or the pot's minimum, whichever is more.
  for (const vesselId of both) {
    assert.equal(plainChickenWaterGrams(vesselId), Math.max(375, vessels[vesselId].minimumLiquidMl), vesselId);
  }
  assert.deepEqual([plainChickenWaterGrams("pro-6"), plainChickenWaterGrams("pro-8")], [375, 500]);
  assert.deepEqual(eight.ingredients, [
    "2,268 g (5 lb) boneless, skinless chicken breasts, thawed",
    "500 g (about 2⅛ US cups) cold water",
  ]);
  // 2⅛ US cups is 503 mL, so the rounded cup measure stays above the 500 mL minimum.
  assert.ok(2.125 * 236.588 >= 500);
  assert.equal(eight.equipment, "8-quart Instant Pot Pro and food thermometer");
  assert.match(eight.description, /^Unseasoned chicken breasts with the minimum starting water for the 8-quart Instant Pot Pro\./);
  assert.match(paragraphs("pro-8").anyAmount, /^Any amount of chicken: keep the 500 g water, 10 minutes on High, and the same release/);
  assert.match(paragraphs("pro-8").water, /^Measure the water before adding the chicken\. 500 mL is the 8-quart Pro manual’s minimum/);

  // The settings, the yield, and every direction but the water's amount and the release estimate stay as cooked.
  assert.deepEqual(Object.keys(six).filter((key) => !isDeepStrictEqual(six[key], eight[key])),
    ["description", "equipment", "ingredients", "steps", "notes"]);
  assert.deepEqual(eight.steps.map((step, index) => step === six.steps[index]), [false, true, false, true, true, true]);
  assert.equal(plainStep(eight.steps[0]), plainStep(six.steps[0]));
  assert.deepEqual(mentionedLines(eight.steps[0]), [eight.ingredients[1], eight.ingredients[0]]);
});

test("one batch stays at the tested 5 lb in the 8-quart, and the note says that isn't what the pot holds", () => {
  // 5 lb isn't a fill limit in either pot. At 1 mL per gram plus the water, PC MAX is further off.
  assert.deepEqual(both.map((vesselId) => plainChickenLoadMl(plainChickenBatchLimitGrams, vesselId)), [2643, 2768]);
  assert.deepEqual(both.map((vesselId) => Math.round(plainChickenPcMaxMl(vesselId))), [3800, 5067]);
  const atTheLine = both.map((vesselId) => largestBatch((grams) => plainChickenLoadMl(grams, vesselId), plainChickenPcMaxMl(vesselId)));
  assert.deepEqual(atTheLine, [3425, 4566]);
  for (const grams of atTheLine) assert.ok(grams > plainChickenBatchLimitGrams);

  assert.match(paragraphs("pro-6").batch, /^One batch holds up to 2,268 g \(5 lb\) of breasts, the size this card is cooked at\. .* an estimated 2\.6 L, roughly 70% of the 6-quart pot’s PC MAX line \(about 3\.8 L\)/);
  assert.match(paragraphs("pro-8").batch, /^One batch is up to 2,268 g \(5 lb\) of breasts, the largest size this card has been cooked at, not the most this pot holds\. .* an estimated 2\.8 L, roughly 55% of the 8-quart pot’s PC MAX line \(about 5\.1 L\)/);
  assert.equal(Math.round(plainChickenLoadMl(plainChickenBatchLimitGrams, "pro-8") / plainChickenPcMaxMl("pro-8") * 100), 55);
  // Past 5 lb both pots split the same way.
  for (const vesselId of both) {
    assert.match(paragraphs(vesselId).batch, /Past 5 lb, split the chicken into the fewest equal batches, such as two batches of 1,361 g \(3 lb\) for 6 lb, each with fresh water, the same 10 minutes, and the same release\./, vesselId);
  }
});

test("time estimates widen at the top in the 8-quart and the check-in stays", () => {
  assert.match(paragraphs("pro-6").timeline, /^Allow an estimated 15–25 minutes to pressurize, 10 minutes at High, and about 25–35 minutes for full natural release, for roughly 50–70 minutes from Start\. .* the vent check is about 45–55 minutes from Start.* The 55-minute phone timer is a check-in\./);
  assert.match(paragraphs("pro-8").timeline, /^Allow an estimated 15–30 minutes to pressurize, 10 minutes at High, and about 25–40 minutes for full natural release, for roughly 50–80 minutes from Start\. .* the vent check is about 45–60 minutes from Start.* The 55-minute phone timer is a check-in\./);

  // The description, the directions, and the batch note give the same times as the timeline.
  const eight = plainChickenInPot("pro-8");
  assert.match(eight.description, /Plan on about 50–80 minutes from Start with a full natural release\. Check in at 55 minutes\.$/);
  assert.match(eight.steps[1], /High, and 10 minutes\. .* set a 55-minute phone timer as a check-in\.$/);
  assert.match(eight.steps[2], /Allow about 25–40 minutes after the cook cycle, sometimes longer\.$/);
  assert.match(eight.steps[3], /start a separate 20-minute timer/);
  assert.match(paragraphs("pro-8").batch, /each batch’s full cycle \(about 50–80 minutes from Start\)/);
  assert.doesNotMatch(cardText(eight), /15–25|25–35|50–70|45–55/);
});

test("Version 6 passes the staged and pot checks in both pots", () => {
  for (const vesselId of both) {
    const entry = plainChickenInPot(vesselId);
    assertStagedCard(entry, `plain chicken v6, ${vesselId}`, { grouped: false });
    assertPotCard(entry, vesselId, cardPot(id, 6), `plain chicken v6, ${vesselId}`);
    // The diary labels the estimates under the Pot row, so the card's own notes don't.
    assert.doesNotMatch(entry.notes, /not yet cooked|hasn’t been cooked|trial/i, vesselId);
  }
  assert.doesNotMatch(cardText(plainChickenInPot("pro-8")), /\b375\b/);
});

test("the card suggests the 6-quart it was cooked in", () => {
  // With no weight input and the same 5 lb batch in both pots, the amount never decides it.
  const suggestion = { id: "pro-6", reason: "The pot doesn’t change the batches on this card, and it is written for the 6-quart Pro." };
  for (const grams of [undefined, gramsPerPound, plainChickenBatchLimitGrams]) {
    assert.deepEqual(suggestCardPot(id, 6, both, grams), suggestion, String(grams));
  }
  assert.equal(suggestCardPot(id, 6, ["pro-6"]).id, "pro-6");
  assert.equal(suggestCardPot(id, 6, ["pro-8"]).id, "pro-8");
  assert.deepEqual(potFit(id, 6, "pro-6"), { count: 1, adjusted: false, cooked: true, fixed: true });
  assert.deepEqual(potFit(id, 6, "pro-8"), { count: 1, adjusted: false, cooked: false, fixed: true });
  assert.equal(suggestCardPot(id, 5, both), undefined);
});

test("the diary shows the pot row with both pots and works the card out for the 8-quart alone", () => {
  // One 6-quart pot: the card reads as Version 5 did, apart from the version's own date and note.
  const shown = (html) => html.replace(/<select.*?<\/select>/s, "").replace(/<div class="version-note">.*?<\/div>/s, "");
  assert.equal(shown(markup(6)), shown(markup(5)));
  assert.equal(markup(6, ["pro-6"]), markup(6));
  assert.doesNotMatch(markup(6), /id="pot-title"/);

  // Both pots: the 6-quart is suggested, and the 8-quart is on offer.
  const two = markup(6, both);
  assert.match(two, /<h3 id="pot-title">Pot<\/h3>/);
  assert.match(two, /aria-pressed="true">6-quart Pro<span class="pot-suggested"> · suggested<\/span><\/button>/);
  assert.match(two, /aria-pressed="false">8-quart Pro<\/button>/);
  assert.ok(two.includes("The pot doesn’t change the batches on this card, and it is written for the 6-quart Pro."));
  assert.ok(two.includes("<span>375 g (about 1⅝ US cups) cold water</span>"));
  assert.doesNotMatch(two, /Not yet cooked in|recipe-weight|Batch plan/);

  // Only the 8-quart: its water, its times, and the notes about estimates and the trial cook.
  const eight = markup(6, ["pro-8"]);
  assert.ok(eight.includes("<span>500 g (about 2⅛ US cups) cold water</span>"));
  assert.ok(eight.includes("<strong>Equipment</strong> 8-quart Instant Pot Pro and food thermometer"));
  assert.ok(eight.includes("Plan on about 50–80 minutes from Start with a full natural release."));
  assert.ok(eight.includes("This card is worked out for the 8-quart Pro, the pot you have."));
  assert.ok(eight.includes("Not yet cooked in the 8-quart Pro. The amounts are worked out from the 6-quart Pro card with the 8-quart’s 500 mL minimum"));
  assert.ok(eight.includes("This is a short cook, so treat the first one in the 8-quart Pro as a trial"));
  assert.doesNotMatch(eight, /pot-suggested|375 g/);

  // Version 5 has no pot to choose.
  assert.equal(markup(5, both), markup(5));
});
