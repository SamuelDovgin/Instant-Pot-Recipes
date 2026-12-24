import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardPot, potFit, suggestCardPot } from "../lib/card-pots.ts";
import { eggBatchLimit, eggBatches, eggCheckInMinutes, hardBoiledEggsCookedIn, hardBoiledEggsInPot } from "../lib/hard-boiled-eggs.ts";
import { ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { minuteRange, potMinutes, vesselIds, vessels } from "../lib/vessels.ts";
import { assertPotCard } from "./helpers/pot-card.mjs";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const eggs = starterRecipes.find(({ id }) => id === "hard-boiled-eggs-4-5-5");
const versionOf = (number) => eggs.versions.find((version) => version.number === number);
const markup = (number, pots) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: eggs, version: versionOf(number), canSave: true, onVersion: () => {}, onEdit: () => {}, ...pots ? { pots } : {},
}));
const leadingGrams = (lines) => ingredientLines(lines).map((line) => line.match(/^(?:About )?([\d,.–]+) g/)[1]);

test("Version 3 groups the list as Pot and Ice bath and points to the amounts from the steps", () => {
  const { number, publishedOn, entry } = versionOf(3);
  assert.equal(number, 3);
  assert.equal(publishedOn, "2026-12-20");
  assert.match(entry.change, /^December 20, 2026: /);
  assertStagedCard(entry, "hard-boiled eggs v3");
  const groups = ingredientGroups(entry.ingredients);
  assert.deepEqual(groups.map(({ title }) => title), ["Pot", "Ice bath"]);
  const [pot, bath] = groups;
  assert.equal(pot.lines[0], "About 340–680 g (6–12 large refrigerated eggs, weighed in their shells)");
  assert.deepEqual(mentionedLines(entry.steps[0]), [pot.lines[1], pot.lines[0]]);
  assert.deepEqual(mentionedLines(entry.steps[2]), bath.lines);
  assert.ok(!entry.ingredients.some((line) => /for the pot|for the ice bath/.test(line)));
  assert.deepEqual(entry.ingredients.slice(3), ["## Ice bath", "300 g (about 2 US cups) ice", "1,000 g (about 4¼ US cups) water, or enough to submerge the eggs"]);
  assert.equal(pot.lines[1], "375 g (about 1⅝ US cups) cold tap water");
});

test("Version 3 cooks what Version 2 cooks", () => {
  const before = versionOf(2).entry;
  const after = versionOf(3).entry;
  for (const key of ["title", "category", "description", "yield", "program", "mode", "pressure", "minutes", "release", "keepWarm", "finish", "equipment", "source", "draft"]) {
    assert.deepEqual(after[key], before[key], key);
  }
  assert.deepEqual(leadingGrams(after.ingredients), leadingGrams(before.ingredients));
  assert.equal(plainStep(after.steps[0]), before.steps[0].replace("the 375 g of cold tap water", "the cold tap water"));
  for (const index of [1, 2, 3, 4]) assert.equal(plainStep(after.steps[index]), before.steps[index], `step ${index + 1}`);
  assert.equal(after.steps.length, before.steps.length);
});

test("the note gives the one-batch limit and the plan past it", () => {
  const { notes } = versionOf(3).entry;
  assert.equal(eggBatchLimit, 12);
  assert.ok(entrySchema.safeParse(versionOf(3).entry).success);
  for (const [count, batches, perBatch] of [[1, 1, 1], [6, 1, 6], [12, 1, 12], [13, 2, 7], [18, 2, 9], [24, 2, 12], [25, 3, 9], [30, 3, 10], [36, 3, 12], [37, 4, 10]]) {
    assert.deepEqual(eggBatches(count), { count: batches, eggsPerBatch: perBatch }, `${count} eggs`);
  }
  for (let count = 1; count <= 200; count++) {
    const { count: batches, eggsPerBatch } = eggBatches(count);
    assert.equal(batches, Math.ceil(count / eggBatchLimit), `${count} eggs`);
    assert.ok(eggsPerBatch <= eggBatchLimit && eggsPerBatch * batches >= count, `${count} eggs`);
  }
  assert.match(notes, /^Any number of eggs: keep the 375 g water and 4-5-5 \(4 minutes on High, 5 minutes natural release, 5 minutes in ice\)/);
  assert.match(notes, /One batch is 6–12 large eggs \(about 340–680 g in their shells\)/);
  assert.match(notes, /Past 12, split the eggs into the fewest batches of 12 or fewer/);
  assert.match(notes, /18 eggs is two batches of 9, and 30 eggs is three batches of 10/);
  assert.match(notes, /fresh cold tap water in the pot \(375 g\) and a fresh ice bath \(300 g of ice with 1,000 g of water\)/);
  assert.match(notes, /Keep the eggs that are waiting in the refrigerator/);
  assert.match(notes, /Refrigerate at 40°F \(4°C\) or below and use within 7 days, peeled or unpeeled\.$/);
});

test("Version 4 adds a check-in from Start and the timeline, and cooks what Version 3 cooks", () => {
  const { number, publishedOn, entry } = versionOf(4);
  const before = versionOf(3).entry;
  assert.equal(number, 4);
  assert.equal(publishedOn, "2026-12-20");
  assert.match(entry.change, /^December 20, 2026: Added a 9-minute phone check-in from pressing Start/);
  assert.ok(entrySchema.safeParse(entry).success);
  assertStagedCard(entry, "hard-boiled eggs v4");
  for (const key of ["title", "category", "description", "yield", "program", "mode", "pressure", "minutes", "release", "keepWarm", "finish", "equipment", "source", "draft", "ingredients"]) {
    assert.deepEqual(entry[key], before[key], key);
  }
  assert.equal(entry.steps.length, before.steps.length);
  for (const index of [0, 3, 4]) assert.equal(entry.steps[index], before.steps[index], `step ${index + 1}`);
  assert.equal(eggCheckInMinutes, 9);
  assert.equal(entry.steps[1], `${before.steps[1]} and set a 9-minute phone check-in. The pot takes about 5–10 minutes to reach pressure before it counts down the 4 minutes.`.replace("Press Start. and", "Press Start and"));
  assert.match(plainStep(entry.steps[2]), /When cooking ends, start a separate 5-minute timer with the switch still set to Seal\. Don’t wait for a full natural release, which would keep cooking the eggs\.$/);
  assert.deepEqual(mentionedLines(entry.steps[2]), mentionedLines(before.steps[2]));
  // The timeline adds up to the description's total, and the check-in comes before the earliest end of cooking.
  const [timeline, ...rest] = entry.notes.split("\n\n");
  assert.equal(rest.join("\n\n"), before.notes);
  assert.match(timeline, /^Timeline from pressing Start \(estimates\): about 5–10 minutes to reach pressure, 4 minutes on High, the 5-minute release on its own timer/);
  assert.match(timeline, /or about 20–25 minutes in all\. The 9-minute phone check-in/);
  assert.match(entry.description, /about 20–25 minutes total/);
  assert.equal(eggCheckInMinutes, 5 + entry.minutes);
});

test("the diary shows the groups and tappable water, eggs, and ice bath, and keeps Version 2 plain", () => {
  const html = markup(3);
  assert.match(html, /<div class="ingredient-group"><h4>Pot<\/h4>/);
  assert.match(html, /<div class="ingredient-group"><h4>Ice bath<\/h4>/);
  for (const label of ["the cold tap water", "the eggs", "the ice bath"]) {
    assert.match(html, new RegExp(`aria-controls="mention-\\d+-\\d+">${label}</span>`), label);
  }
  // A note is enough: nothing but the number of eggs changes.
  assert.doesNotMatch(html, /\{\{|\}\}|Batch plan|recipe-weight/);

  const earlier = markup(2);
  assert.doesNotMatch(earlier, /ingredient-group|class="mention"/);
  assert.match(earlier, /<span>Pour the 375 g of cold tap water into the inner pot/);
});

// Version 5 (December 24, 2026) works the same card out for the pot it is cooked in.
const waterLine = (entry) => entry.ingredients.find((line) => line.endsWith("cold tap water"));

test("Version 5 is the latest card, and in the 6-quart it is Version 4 with a new version note", () => {
  const { number, publishedOn, entry } = latest(eggs);
  assert.equal(number, 5);
  assert.equal(publishedOn, "2026-12-24");
  assert.equal(versionOf(4).publishedOn, "2026-12-20");
  assert.deepEqual({ ...entry, change: "" }, { ...versionOf(4).entry, change: "" });
  assert.deepEqual(hardBoiledEggsInPot("pro-6"), entry);
  assert.match(entry.change, /^December 24, 2026: Added the pot choice\. .*In the 6-quart the card is unchanged\.$/);
  assert.ok(cardPot(eggs.id, 5));
  assert.equal(cardPot(eggs.id, 4), undefined);
  assert.deepEqual(hardBoiledEggsCookedIn, ["pro-6"]);
});

test("the water is the recipe's 375 g or the pot's minimum, whichever is more", () => {
  const six = hardBoiledEggsInPot("pro-6");
  const eight = hardBoiledEggsInPot("pro-8");
  for (const [vesselId, entry] of [["pro-6", six], ["pro-8", eight]]) {
    assert.equal(Number(leadingGrams([waterLine(entry)])[0]), Math.max(375, vessels[vesselId].minimumLiquidMl), vesselId);
    assert.equal(mentionedLines(entry.steps[0])[0], waterLine(entry), vesselId);
  }
  assert.equal(waterLine(six), "375 g (about 1⅝ US cups) cold tap water");
  assert.equal(waterLine(eight), "500 g (about 2⅛ US cups) cold tap water");
  assert.equal(eight.equipment, "8-quart Instant Pot Pro and stainless steel trivet");

  // The notes give the same water, say how much more it is, and leave nothing to fix.
  assert.match(eight.notes, /\n\nAny number of eggs: keep the 500 g water and 4-5-5 /);
  assert.match(eight.notes, /Every batch gets fresh cold tap water in the pot \(500 g\)/);
  assert.match(eight.notes, /The 8-quart Pro needs at least 500 mL of water to build pressure, 125 g more than the recipe was written with\. The water stays under the trivet and only makes steam, so there is nothing else to adjust\./);
  assert.doesNotMatch(six.notes, /needs at least|more than the recipe/);
});

test("the 8-quart cooks the same 4-5-5, and one batch stays at the tested 12 eggs", () => {
  const six = hardBoiledEggsInPot("pro-6");
  const eight = hardBoiledEggsInPot("pro-8");
  for (const key of ["title", "category", "yield", "program", "mode", "pressure", "minutes", "release", "keepWarm", "finish", "change", "source", "draft"]) {
    assert.deepEqual(eight[key], six[key], key);
  }
  // The eggs and the ice bath don't follow the pot, and only the wait for pressure reads differently.
  const withoutWater = ({ ingredients }) => ingredients.filter((line) => !line.endsWith("cold tap water"));
  assert.deepEqual(withoutWater(eight), withoutWater(six));
  assert.deepEqual(eight.steps.map(plainStep), six.steps.map((step) => plainStep(step).replace("takes about 5–10 minutes", "takes about 5–15 minutes")));
  assert.equal(eight.yield, `6–${eggBatchLimit} eggs`);
  assert.match(eight.notes, /One batch is 6–12 large eggs \(about 340–680 g in their shells\), the range this card is written for\. That isn’t the most the 8-quart pot holds\. Past 12, split the eggs/);
  assert.match(eight.notes, /18 eggs is two batches of 9, and 30 eggs is three batches of 10/);
  assert.doesNotMatch(six.notes, /the most the \d-quart pot holds/);
});

test("the wait for pressure widens at the top in the 8-quart, and the check-in stays at 9 minutes", () => {
  for (const [vesselId, toPressure, inAll] of [["pro-6", [5, 10], [20, 25]], ["pro-8", [5, 15], [20, 30]]]) {
    const { description, steps, notes, minutes } = hardBoiledEggsInPot(vesselId);
    const [timeline, , oneBatch] = notes.split("\n\n");
    assert.deepEqual(potMinutes([5, 10], vesselId, hardBoiledEggsCookedIn), toPressure, vesselId);
    // The total is the wait, 4 minutes on High, the 5-minute release, about a minute to vent, and 5 in ice.
    assert.deepEqual(toPressure.map((wait) => wait + minutes + 5 + 1 + 5), inAll, vesselId);
    const wait = minuteRange(toPressure);
    const total = minuteRange(inAll);
    assert.ok(plainStep(steps[1]).endsWith(`Press Start and set a 9-minute phone check-in. The pot takes about ${wait} minutes to reach pressure before it counts down the 4 minutes.`), vesselId);
    assert.ok(timeline.startsWith(`Timeline from pressing Start (estimates): about ${wait} minutes to reach pressure, 4 minutes on High, the 5-minute release on its own timer, about a minute to vent`), vesselId);
    assert.ok(timeline.includes(`or about ${total} minutes in all. The 9-minute phone check-in`), vesselId);
    assert.ok(description.endsWith(`about ${total} minutes total.`), vesselId);
    assert.ok(oneBatch.endsWith(`add about ${total} minutes for each batch.`), vesselId);
    // The check-in is the earliest the 4 minutes can end, and the low end of the wait doesn't move.
    assert.equal(eggCheckInMinutes, toPressure[0] + minutes, vesselId);
  }
  // The version note gives the figures the 8-quart card shows.
  assert.ok(latest(eggs).entry.change.includes(`The 8-quart needs at least ${vessels["pro-8"].minimumLiquidMl} mL of water and about 20–30 minutes in all. One batch stays at 6–${eggBatchLimit} eggs in either pot`));
});

test("Version 5 reads right in both pots, and its notes leave the estimate caveats to the diary", () => {
  for (const vesselId of vesselIds) {
    const entry = hardBoiledEggsInPot(vesselId);
    assertStagedCard(entry, `hard-boiled eggs v5, ${vesselId}`);
    assertPotCard(entry, vesselId, cardPot(eggs.id, 5), `hard-boiled eggs v5, ${vesselId}`);
    assert.doesNotMatch(entry.notes, /not yet cooked|trial/i, vesselId);
  }
});

test("a batch is the same in both pots, so the card suggests the 6-quart it was cooked in", () => {
  const cookedIn = { id: "pro-6", reason: "The pot doesn’t change the batches on this card, and it is written for the 6-quart Pro." };
  assert.deepEqual(suggestCardPot(eggs.id, 5, ["pro-6", "pro-8"]), cookedIn);
  // The card has no amount to enter, so an amount never changes the suggestion.
  for (const grams of [340, 680, 2000]) assert.deepEqual(suggestCardPot(eggs.id, 5, ["pro-6", "pro-8"], grams), cookedIn);
  assert.equal(suggestCardPot(eggs.id, 5, ["pro-6"]).id, "pro-6");
  assert.deepEqual(suggestCardPot(eggs.id, 5, ["pro-8"]), { id: "pro-8", reason: "The 8-quart Pro is the pot you have." });
  assert.deepEqual(potFit(eggs.id, 5, "pro-6"), { count: 1, adjusted: false, cooked: true, fixed: true });
  assert.deepEqual(potFit(eggs.id, 5, "pro-8"), { count: 1, adjusted: false, cooked: false, fixed: true });
});

test("the diary shows the pot row with both pots and works the card out for the 8-quart alone", () => {
  // One 6-quart pot: the card reads exactly as Version 4 did, apart from its version note.
  const card = (html) => html.replace(/<select[\s\S]*?<\/select>/, "").replace(/<div class="version-note">[\s\S]*?<\/div>/, "");
  assert.equal(card(markup(5)), card(markup(4)));
  assert.equal(markup(5, ["pro-6"]), markup(5));
  assert.doesNotMatch(markup(5), /id="pot-title"/);

  // Both pots: the 6-quart is suggested and shown, with nothing to warn about.
  const two = markup(5, ["pro-6", "pro-8"]);
  assert.match(two, /<h3 id="pot-title">Pot<\/h3>/);
  assert.match(two, /aria-pressed="true">6-quart Pro<span class="pot-suggested"> · suggested<\/span><\/button>/);
  assert.match(two, /aria-pressed="false">8-quart Pro<\/button>/);
  assert.ok(two.includes("The pot doesn’t change the batches on this card, and it is written for the 6-quart Pro."));
  assert.ok(two.includes("375 g (about 1⅝ US cups) cold tap water"));
  assert.doesNotMatch(two, /Not yet cooked in|This is a short cook/);

  // Only the 8-quart: its water, times, and equipment, and the diary's notes about estimates.
  const eight = markup(5, ["pro-8"]);
  assert.ok(eight.includes("<strong>Equipment</strong> 8-quart Instant Pot Pro and stainless steel trivet"));
  assert.ok(eight.includes("500 g (about 2⅛ US cups) cold tap water"));
  assert.ok(eight.includes("The pot takes about 5–15 minutes to reach pressure"));
  assert.doesNotMatch(eight, /375 g/);
  assert.ok(eight.includes("This card is worked out for the 8-quart Pro, the pot you have."));
  assert.ok(eight.includes("Not yet cooked in the 8-quart Pro. The amounts are worked out from the 6-quart Pro card with the 8-quart’s 500 mL minimum"));
  assert.ok(eight.includes("This is a short cook, so treat the first one in the 8-quart Pro as a trial"));
  assert.doesNotMatch(eight, /pot-suggested|Batch plan|recipe-weight/);

  // Version 4 stays the 6-quart card, whatever pots the cook has.
  assert.equal(markup(4, ["pro-8"]), markup(4));
});
