import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { batchPlanLabel, planBatches } from "../lib/batch-plan.ts";
import { cardPot, potFit, suggestCardPot } from "../lib/card-pots.ts";
import { cardScaler, openingPlan } from "../lib/card-scalers.ts";
import {
  defaultPotRoastGrams, defaultPotRoastPounds, latestPotRoastBrothVersion, potRoastBatchLimit, potRoastBeefLoadMl,
  potRoastBrothVersion, potRoastCookedIn, potRoastId, potRoastPotLimit, potRoastReferenceGrams, potRoastSteamerVersion,
  scalePotRoast, scalePotRoastByStage,
} from "../lib/pot-roast.ts";
import { ingredientGroups, ingredientLines, mentionedLines, plainStep, stepParts } from "../lib/recipe-text.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { cookedInNotePattern, vesselIds, vessels } from "../lib/vessels.ts";
import { gramsPerPound, weightInputValue } from "../lib/weight.ts";
import { assertPotCard } from "./helpers/pot-card.mjs";
import { assertStagedCard, gramWeight } from "./helpers/staged-card.mjs";

const recipe = () => starterRecipes.find(({ id }) => id === potRoastId);
const version = (number) => recipe().versions.find((item) => item.number === number);
const scaler = () => cardScaler(potRoastId, 8);
const scaleAt = (pounds, plan = "tested") => scaler().scale(pounds * gramsPerPound, undefined, plan);
const cardAt = (pounds, plan) => ({ ...version(8).entry, ...scaleAt(pounds, plan) });
const batchesAt = (pounds, plan) => planBatches(pounds * gramsPerPound, potRoastBatchLimit, plan);
const markup = (number) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: recipe(), version: version(number), canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const lineFor = (card, pattern) => {
  const found = ingredientLines(card.ingredients).find((line) => pattern.test(line));
  assert.ok(found, String(pattern));
  return found;
};
const leadingGrams = (line) => Number(line.match(/^(?:About |Under )?([\d,.]+) g/)[1].replaceAll(",", ""));
const paragraphs = (card) => card.notes.split("\n\n");

test("Version 8 is dated December 20 and groups the list by stage", () => {
  const { versions } = recipe();
  assert.equal(versions.length, 9);
  assert.deepEqual(versions.slice(0, 7).map(({ publishedOn }) => publishedOn),
    ["2026-11-29", "2026-11-29", "2026-11-29", "2026-12-05", "2026-12-06", "2026-12-06", "2026-12-06"]);
  const v8 = version(8);
  assert.equal(v8.publishedOn, "2026-12-20");
  assert.match(v8.entry.change, /^December 20, 2026: /);
  assert.ok(v8.entry.change.length <= 500);
  assert.ok(entrySchema.safeParse(v8.entry).success);
  assert.deepEqual(ingredientGroups(v8.entry.ingredients).map(({ title }) => title), ["Dry brine", "Braise", "Vegetables", "Gravy"]);
  assert.match(ingredientGroups(v8.entry.ingredients)[0].lines[0], /boneless chuck roast$/);
  assert.ok(!v8.entry.ingredients.some((line) => /for the overnight dry brine|, divided/.test(line)));
});

test("Version 8 at 5 lb cooks the same food as Version 7", () => {
  const v7 = version(7).entry;
  const v8 = version(8).entry;
  for (const key of ["title", "category", "program", "mode", "pressure", "minutes", "maxMinutes", "keepWarm", "release", "finish", "equipment", "source", "draft", "yield", "description"]) {
    assert.deepEqual(v8[key], v7[key], key);
  }
  // Every gram amount is the same, only grouped and reformatted.
  const grams = (card) => ingredientLines(card.ingredients).map(leadingGrams).sort((a, b) => a - b);
  assert.deepEqual(grams(v8), grams(v7));
  assert.equal(ingredientLines(v8.ingredients).length, v7.ingredients.length);
  // The timeline and cooking notes are Version 7's words, followed by one new scaling paragraph.
  assert.deepEqual(paragraphs(v8).slice(0, -1), paragraphs(v7));
  assert.match(paragraphs(v8).at(-1), /^Scaling: /);
  // The notes state the one-pot limit and what happens past it, and the change note quotes the same limits.
  assert.match(paragraphs(v8).at(-1), /One pot holds about 5\.3 lb \(2\.4 kg\) of roast as written.*Past that, the roast splits into equal batches with the same pieces, 60 minutes, and 375 mL stock minimum\.$/);
  assert.match(v8.change, /about 5\.3 lb \(2\.4 kg\) of roast fits one pot as written, and about 5\.6 lb \(2\.5 kg\) with the stock trimmed/);
  assert.ok(potRoastBatchLimit.reason.includes("5.3 lb (2.4 kg)") && potRoastBatchLimit.adjusted.summary.includes("5.6 lb (2.5 kg)"));
  // Settings, times, and temperatures in the directions carry forward.
  const steps = v8.steps.map(plainStep).join(" ");
  const earlier = v7.steps.join(" ");
  for (const text of ["Sauté on High", "4–5 minutes per broad side", "for 60 minutes", "95-minute phone check-in", "20–40 minutes after the cook cycle",
    "separate 30-minute timer", "145°F (63°C)", "another 10 minutes", "4 minutes with Keep Warm and Vent Reminder Off", "12-minute phone check-in",
    "10–15 minutes", "1–2 minutes", "2–2½ inches thick", "12–24 hours at or below 40°F (4°C)", "0.7% of the original roast weight"]) {
    assert.ok(steps.includes(text), text);
    assert.ok(earlier.includes(text.replace("for 60 minutes", "for 60 minutes per batch")), `Version 7: ${text}`);
  }
  assert.equal(v8.steps.length, v7.steps.length);
});

test("no step repeats an amount, and the amounts Version 7 repeated are now mentions", () => {
  const v7 = version(7).entry;
  const repeating = v7.steps.filter((step) => /\d g\b/.test(step));
  assert.equal(repeating.length, 4);
  for (const label of ["Day 1 · Salt.", "Sear.", "Build the braise.", "Reduce and thicken the gravy."]) {
    assert.ok(repeating.some((step) => step.startsWith(label)), label);
  }
  const v8 = version(8).entry;
  assert.equal(v8.steps.filter((step) => /\d g\b/.test(plainStep(step))).length, 0);
  for (const label of ["Day 1 · Salt.", "Sear.", "Build the braise.", "Reduce and thicken the gravy."]) {
    const step = v8.steps.find((item) => item.startsWith(label));
    assert.ok(mentionedLines(step).length > 0, label);
  }
  // The stock mention carries the amount the step used to repeat.
  const braise = v8.steps.find((step) => step.startsWith("Build the braise."));
  assert.ok(mentionedLines(braise).includes("About 490 g (2⅛ US cups) low-sodium beef stock"));
  const salt = v8.steps.find((step) => step.startsWith("Day 1 · Salt."));
  assert.deepEqual(mentionedLines(salt), ["15.9 g (2½ tsp) fine iodized salt"]);
  assert.ok(stepParts(salt).some((part) => part.label === "the fine iodized salt"));
});

test("the weight input at its default reproduces Version 8 and keeps the old input's presets", () => {
  const { entry } = version(8);
  const input = scaler();
  for (const [key, value] of Object.entries(input.scale(input.defaultGrams, undefined, "tested"))) assert.deepEqual(entry[key], value, key);
  for (const [key, value] of Object.entries(input.scale(input.defaultGrams))) assert.deepEqual(entry[key], value, key);
  assert.equal(input.defaultGrams, defaultPotRoastGrams);
  assert.equal(input.defaultUnit, "lb");
  assert.equal(weightInputValue(input.defaultGrams, input.defaultUnit), "5");
  assert.equal(input.fallback, "5 lb");
  assert.deepEqual(input.presets, { g: [potRoastReferenceGrams, Math.round(defaultPotRoastGrams)], lb: [3.84, defaultPotRoastPounds] });
  assert.deepEqual(input.presets, { g: [1742, 2268], lb: [3.84, 5] });
  assert.equal(input.defaultPlan, undefined);
  assert.equal(input.choice, undefined);
  assert.equal(input.batch(), potRoastBatchLimit);
  assert.match(input.label, /chuck/);
  assert.match(input.label, /before trimming/);
  // A different weight changes the card, and the same weight in either unit gives the same card.
  assert.notDeepEqual(input.scale(3 * gramsPerPound).ingredients, entry.ingredients);
  assert.deepEqual(input.scale(5 * gramsPerPound), input.scale(2267.96185));
});

test("every size and plan keeps the staged layout, mentions, and gram-first lines", () => {
  const pounds = [0.5, 1, 2, 3.84, 5, 5.3, 5.32, 5.4, 5.55, 5.56, 5.6, 6, 8, 10.6, 11, 12, 16, 30];
  for (const size of pounds) {
    for (const plan of ["tested", "adjusted"]) {
      const card = cardAt(size, plan);
      assertStagedCard(card, `pot roast v8 at ${size} lb, ${plan}`);
      const listed = ingredientLines(card.ingredients);
      for (const step of card.steps) {
        for (const part of stepParts(step)) {
          if (!("lines" in part)) continue;
          const places = part.lines.map((line) => listed.indexOf(line));
          assert.ok(places.every((place, index) => place >= 0 && (index === 0 || place > places[index - 1])), `${size} lb ${plan}: ${part.label} lists its lines out of order`);
        }
      }
      assert.ok(card.notes.length <= 2000, `${size} lb ${plan} notes: ${card.notes.length}`);
      assert.ok(card.steps.every((step) => step.length <= 2000), `${size} lb ${plan} steps`);
    }
  }
});

test("one pot holds about 5.3 lb as written and about 5.6 lb with the stock trimmed", () => {
  const { maxGrams, adjusted, reason } = potRoastBatchLimit;
  assert.equal(maxGrams, 2412);
  assert.equal(adjusted.maxGrams, 2520);
  // The limits are the largest roast whose estimated beef load fits the 3,750 mL working fill.
  assert.ok(potRoastBeefLoadMl(maxGrams) <= 3750);
  assert.ok(potRoastBeefLoadMl(maxGrams + 1) > 3750);
  assert.ok(potRoastBeefLoadMl(adjusted.maxGrams, true) <= 3750);
  assert.ok(potRoastBeefLoadMl(adjusted.maxGrams + 1, true) > 3750);
  // The 5 lb default and the tested roast both fit with room to spare, and the limit is past the default.
  assert.ok(maxGrams > defaultPotRoastGrams);
  assert.ok(potRoastBeefLoadMl(defaultPotRoastGrams) < 3750 * 0.95);
  assert.ok(potRoastBeefLoadMl(potRoastReferenceGrams) < 3750 * 0.75);
  // The load counts the roast, what cooks with it, and the stock: 375 mL at the tested weight.
  const load = (grams) => potRoastBeefLoadMl(grams);
  assert.equal(Math.round(load(potRoastReferenceGrams)), Math.round(potRoastReferenceGrams + 590.5 + 375));
  assert.match(reason, /^Past about 5\.3 lb \(2\.4 kg\) of chuck roast, .*6-quart pot past PC MAX\.$/);
  assert.match(adjusted.summary, /375 mL \(1⅝ US cups\) minimum/);
  assert.match(adjusted.summary, /about 5\.6 lb \(2\.5 kg\)/);
  assert.match(adjusted.summary, /full natural release/);
  assert.match(adjusted.summary, /estimate until it has been cooked/);
  // The vegetables cook after the beef in their own cycle. At the largest one-pot roast they weigh under half of PC MAX before any broth.
  const vegetables = ingredientLines(scaleAt(adjusted.maxGrams / gramsPerPound, "adjusted").ingredients)
    .filter((line) => /Yukon Gold|carrots/.test(line)).map(leadingGrams);
  assert.equal(vegetables.length, 2);
  assert.ok(vegetables[0] + vegetables[1] < 3750 / 2);
});

test("batches split evenly past the limit, with the adjusted plan only where it saves one", () => {
  const at = (pounds, plan) => batchesAt(pounds, plan);
  assert.deepEqual([at(5, "adjusted").choice, at(5, "adjusted").count, at(5, "adjusted").plan], [false, 1, "tested"]);
  assert.deepEqual([at(5.3, "adjusted").choice, at(5.3, "adjusted").count], [false, 1]);
  // 5.4 lb is past one pot as written and fits one pot with the stock trimmed.
  assert.deepEqual([at(5.4).count, at(5.4).plan, at(5.4).choice], [2, "tested", true]);
  assert.deepEqual([at(5.4, "adjusted").count, at(5.4, "adjusted").plan], [1, "adjusted"]);
  assert.deepEqual([at(5.55, "adjusted").count, at(5.55, "adjusted").choice], [1, true]);
  // At 5.6 lb and 6 lb both plans need two batches, so there is nothing to choose.
  for (const pounds of [5.6, 6, 8]) assert.deepEqual([at(pounds, "adjusted").choice, at(pounds, "adjusted").count], [false, 2], String(pounds));
  assert.equal(Math.round(at(8).grams), 1814);
  // 11 lb is three batches as written and two adjusted batches of about 5.5 lb.
  assert.deepEqual([at(11).count, at(11, "adjusted").count, at(11).choice], [3, 2, true]);
  assert.deepEqual([at(12).count, at(12, "adjusted").count, at(12).choice], [3, 3, false]);
  assert.equal(batchPlanLabel("tested", at(11).tested), "3 batches as written");
  assert.equal(batchPlanLabel("adjusted", at(11).adjusted), "Two batches, adjusted");
  // The card opens on the split as written: no adjusted cook has been recorded.
  assert.equal(scaler().defaultPlan, undefined);
});

test("past the limit every amount is for one batch and the first step says how many to cook", () => {
  const split = scaleAt(8);
  assert.equal(split.yield, "6–8 servings per batch · 2 batches");
  assert.match(split.description, /^An 8 lb chuck roast, cooked in 2 batches, with an overnight dry brine/);
  assert.match(split.description, /for each batch\.$/);
  assert.match(plainStep(split.steps[0]), /^Plan two batches\. Every amount on this card is for one batch of chuck roast/);
  assert.deepEqual(mentionedLines(split.steps[0]), ["1,814 g (4 lb) boneless chuck roast"]);
  assert.ok(split.ingredients.includes("1,814 g (4 lb) boneless chuck roast"));
  assert.ok(split.ingredients.includes("About 390 g (1⅝ US cups) low-sodium beef stock"));
  assert.match(plainStep(split.steps.find((step) => step.startsWith("Pressure cook the beef."))), /60 minutes per batch/);
  assert.match(paragraphs(split).at(-1), /shop for 2 batches\.$/);
  assert.match(paragraphs(split).at(-2), /^For each batch, also allow 40–50 min .*wash and reload the pot between batches, or about 6–7½ hours in all\./);
  assert.equal(scaleAt(12).steps[0].startsWith("Plan three batches."), true);
  assert.match(scaleAt(12).yield, /per batch · 3 batches$/);
  assert.match(plainStep(split.steps.at(-1)), /Keep each finished batch covered in its gravy at 140°F \(60°C\) or above/);
  // The 375 mL minimum stays in the braise step: "The pot" for one batch, "Each batch" when split.
  const braiseText = (card) => plainStep(card.steps.find((step) => step.startsWith("Build the braise.")));
  assert.match(braiseText(split), /scrape the bottom clean\. Each batch needs at least 375 mL of thin liquid\. Stir in/);
  assert.match(braiseText(scaleAt(5)), /scrape the bottom clean\. The pot needs at least 375 mL of thin liquid\. Stir in/);
  assert.equal(braiseText(scaleAt(5.4, "adjusted")).includes("thin liquid"), false);
  // One batch needs none of that wording.
  const one = scaleAt(5);
  assert.doesNotMatch(one.steps.join(" "), /Plan \w+ batches|per batch|each batch/i);
  assert.doesNotMatch(one.notes, /shop for/);
});

test("the stock follows the roast with a 375 mL floor, and a smaller batch says its broth is thinner", () => {
  const stockOf = (card) => lineFor(card, /beef stock$/);
  assert.equal(stockOf(scaleAt(5)), "About 490 g (2⅛ US cups) low-sodium beef stock");
  assert.equal(stockOf(scaleAt(3.84)), "About 375 g (1⅝ US cups) low-sodium beef stock");
  assert.equal(stockOf(scaleAt(5.3)), "About 520 g (2¼ US cups) low-sodium beef stock");
  const small = scaleAt(2);
  assert.equal(stockOf(small), "About 375 g (1⅝ US cups) low-sodium beef stock");
  assert.match(small.notes, /this batch’s broth is thinner than tested and the gravy needs longer to reduce/);
  assert.match(plainStep(small.steps.find((step) => step.startsWith("Reduce and thicken"))), /allowing longer because this batch’s broth is thinner than tested/);
  assert.match(scaler().help(2 * gramsPerPound, undefined, "tested"), /Below 3\.84 lb per batch the stock stays at the 375 mL minimum, so simmer the gravy longer\./);
  for (const pounds of [3.84, 5, 5.3]) {
    assert.doesNotMatch(scaleAt(pounds).notes, /thinner than tested/, String(pounds));
    assert.doesNotMatch(scaler().help(pounds * gramsPerPound, undefined, "tested"), /Below/, String(pounds));
  }
  // Searing oil keeps a thin film: at least 1 tbsp however small the roast.
  assert.equal(lineFor(scaleAt(1), /avocado oil/), "14 g (1 tbsp) avocado oil, for searing");
  assert.equal(lineFor(scaleAt(5), /avocado oil/), "36 g (2½ tbsp) avocado oil, for searing");
});

test("the adjusted batch trims the stock, needs a full natural release, and has its own timeline", () => {
  const tested = scaleAt(5.4, "tested");
  const adjusted = scaleAt(5.4, "adjusted");
  assert.match(tested.yield, /per batch · 2 batches$/);
  assert.equal(adjusted.yield, "8–11 servings");
  assert.equal(adjusted.release, "Beef: full natural release");
  assert.equal(tested.release, undefined);
  assert.equal(lineFor(adjusted, /beef stock$/), "About 375 g (1⅝ US cups) low-sodium beef stock");
  assert.equal(leadingGrams(lineFor(adjusted, /boneless chuck roast/)), 2449);
  // Everything else still follows the roast at the full scaled amount: potatoes are 680 g per 1,742 g of roast.
  const potatoes = leadingGrams(lineFor(adjusted, /Yukon Gold/));
  assert.ok(Math.abs(potatoes / 2449 - 680 / potRoastReferenceGrams) < 0.001, String(potatoes));
  assert.ok(Math.abs(leadingGrams(lineFor(adjusted, /cornstarch/)) / 2449 - 16 / potRoastReferenceGrams) < 0.001);
  const braise = adjusted.steps.find((step) => step.startsWith("Build the braise."));
  assert.match(plainStep(braise), /Add the stock, trimmed to the 375 mL minimum to leave room for the roast, and scrape the bottom clean\. Stir in/);
  assert.match(plainStep(braise), /confirm the contents are at or below PC MAX\. If they reach it, split the roast into two batches/);
  const release = plainStep(adjusted.steps.find((step) => step.startsWith("Release pressure.")));
  assert.match(release, /use full natural release/);
  assert.match(release, /Allow roughly 25–45 minutes/);
  assert.doesNotMatch(release, /30-minute timer|vent residual pressure/);
  assert.match(plainStep(adjusted.steps.find((step) => step.startsWith("Pressure cook the beef."))), /100-minute phone check-in/);
  const [, , timing] = paragraphs(adjusted);
  assert.match(timing, /^Beef timing for this full pot from Start \(an estimate\): roughly 15–25 min to pressurize, 60 min on High, and 25–45 min for full natural release, or about 100–130 min total\. Use the 100-minute phone timer to check in, and skip the timed vent/);
  assert.doesNotMatch(timing, /separate 30-minute release timer/);
  assert.match(paragraphs(adjusted).at(-1), /hasn’t been cooked yet.*up to about 5\.6 lb \(2\.5 kg\).*less reduction.*at or below PC MAX before sealing/);
  assert.match(adjusted.description, /3–3¾ hours on cooking day for one batch\.$/);
  // Where the adjusted plan saves no batch, it reads exactly like the plan as written.
  for (const pounds of [3, 5, 5.3, 6, 8, 12]) assert.deepEqual(scaleAt(pounds, "adjusted"), scaleAt(pounds, "tested"), String(pounds));
  // Two adjusted batches of 5.5 lb: each is a full pot.
  const two = scaleAt(11, "adjusted");
  assert.equal(two.release, "Beef: full natural release");
  assert.match(two.yield, /per batch · 2 batches$/);
  assert.equal(leadingGrams(lineFor(two, /boneless chuck roast/)), 2495);
});

test("the pressure step, the release step, and the notes agree on the timeline at every size", () => {
  for (const pounds of [1, 2, 3.84, 4, 5, 5.3, 5.4, 6, 8, 11, 14]) {
    for (const plan of ["tested", "adjusted"]) {
      const card = scaleAt(pounds, plan);
      const label = `${pounds} lb ${plan}`;
      const pressure = plainStep(card.steps.find((step) => step.startsWith("Pressure cook the beef.")));
      const release = plainStep(card.steps.find((step) => step.startsWith("Release pressure.")));
      const [, , timing] = paragraphs(card);
      const checkIn = Number(pressure.match(/(\d+)-minute phone check-in/)[1]);
      assert.equal(Number(timing.match(/(\d+)-minute phone timer/)[1]), checkIn, label);
      const [, low, high] = timing.match(/about (\d+)–(\d+) min total/).map(Number);
      const [, pressurizeLow, pressurizeHigh, releaseLow, releaseHigh] = timing.match(/roughly (\d+)–(\d+) min to pressurize, 60 min on High, and (\d+)–(\d+) min for full natural release/).map(Number);
      assert.equal(low, pressurizeLow + 60 + releaseLow, label);
      assert.equal(high, pressurizeHigh + 60 + releaseHigh, label);
      assert.equal(checkIn, low, label);
      assert.match(release, new RegExp(`Allow roughly ${releaseLow}–${releaseHigh} minutes`), label);
      const timed = /separate 30-minute timer/.test(release);
      assert.equal(timed, !card.release, `${label}: the timed vent is offered only with the plan as written`);
      assert.equal(/separate 30-minute release timer/.test(timing), timed, label);
      assert.equal(/the vegetables|12-minute phone timer/.test(paragraphs(card)[3]), true, label);
    }
  }
  // Smaller loads pressurize sooner, as the tested 1,742 g roast did.
  assert.match(paragraphs(scaleAt(2))[2], /roughly 10–15 min to pressurize.*about 90–115 min total\. Use the 90-minute phone timer/);
  assert.match(paragraphs(scaleAt(5))[2], /roughly 15–20 min to pressurize.*about 95–120 min total\. Use the 95-minute phone timer/);
});

test("every weight from 100 g to 12 kg gives a card that can be saved, in both plans", () => {
  const input = scaler();
  for (let grams = 100; grams <= 12000; grams += 61) {
    for (const plan of ["tested", "adjusted"]) {
      const card = { ...version(8).entry, ...input.scale(grams, undefined, plan) };
      assert.ok(entrySchema.safeParse(card).success, `${grams} g ${plan}`);
      for (const text of [...card.ingredients, ...card.steps, card.notes, card.yield, card.description, input.help(grams, undefined, plan)]) {
        assert.doesNotMatch(text, /NaN|undefined|Infinity/, `${grams} g ${plan}`);
      }
      for (const line of ingredientLines(card.ingredients)) assert.match(line, gramWeight, `${grams} g ${plan}: ${line}`);
    }
  }
  // The per-batch roast never passes the limit for the plan shown.
  for (let grams = 1000; grams <= 9000; grams += 113) {
    const tested = leadingGrams(lineFor({ ...scalePotRoastByStage(grams, "tested") }, /boneless chuck roast/));
    assert.ok(tested <= potRoastBatchLimit.maxGrams + 1, `${grams} g: ${tested}`);
    const adjusted = scalePotRoastByStage(grams, "adjusted");
    assert.ok(leadingGrams(lineFor(adjusted, /boneless chuck roast/)) <= potRoastBatchLimit.adjusted.maxGrams + 1, `${grams} g`);
  }
});

test("the diary shows the staged list, tappable amounts, and the weight input on Version 8", () => {
  const v8 = markup(8);
  assert.match(v8, /<div class="ingredient-group"><h4>Dry brine<\/h4>/);
  assert.match(v8, /<div class="ingredient-group"><h4>Gravy<\/h4>/);
  assert.match(v8, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the garlic and tomato paste<\/span>/);
  assert.doesNotMatch(v8, /\{\{|\}\}/);
  assert.equal(v8.match(/id="recipe-weight"/g).length, 1);
  assert.match(v8, /<h3 id="weight-scaler-title">Scale by chuck roast weight<\/h3>/);
  assert.match(v8, /<label for="recipe-weight">Raw boneless chuck roast weight, before trimming<\/label>/);
  assert.match(v8, /id="recipe-weight"[^>]*value="5"/);
  assert.match(v8, /aria-pressed="false">3\.84 lb<\/button><button[^>]*aria-pressed="true">5 lb<\/button>/);
  assert.match(v8, /One pot holds about 5\.3 lb \(2\.4 kg\) of roast as written, and past that the roast splits into batches\./);
  // At 5 lb one pot is enough, so the batch plan stays out of the way.
  assert.doesNotMatch(v8, /Batch plan/);
  assert.match(v8, /A 5 lb chuck roast with an overnight dry brine/);
  assert.match(v8, /<strong>Version 8<\/strong><time dateTime="2026-12-20">Dec 20, 2026<\/time><p>December 20, 2026: Grouped the ingredients by stage/);
});

test("Versions 4 to 7 keep the roast's own input, and Version 8 never takes it over", () => {
  assert.equal(potRoastSteamerVersion, 4);
  assert.equal(potRoastBrothVersion, 5);
  assert.equal(latestPotRoastBrothVersion, 7);
  for (const number of [1, 2, 3, 4, 5, 6, 7]) assert.equal(cardScaler(potRoastId, number), undefined, `Version ${number}`);
  assert.ok(cardScaler(potRoastId, 8));
  assert.equal(cardScaler(potRoastId, 10), undefined);
  for (const number of [1, 2, 3]) assert.doesNotMatch(markup(number), /id="recipe-weight"/, `Version ${number}`);
  for (const number of [4, 5, 6, 7]) {
    const old = markup(number);
    assert.match(old, /<h3 id="weight-scaler-title">Scale by meat weight<\/h3>/, `Version ${number}`);
    assert.match(old, /<label for="recipe-weight">Raw chuck roast weight<\/label>/, `Version ${number}`);
    assert.doesNotMatch(old, /class="mention"|ingredient-group|Batch plan/, `Version ${number}`);
  }
  // The earlier scale function still builds the earlier cards.
  assert.deepEqual(scalePotRoast(defaultPotRoastGrams, potRoastBrothVersion).ingredients, version(5).entry.ingredients);
  assert.deepEqual(scalePotRoast(defaultPotRoastGrams, potRoastSteamerVersion).steps, version(4).entry.steps);
  assert.deepEqual(scalePotRoast(defaultPotRoastGrams, potRoastBrothVersion).steps, version(7).entry.steps);
});

// Version 9 (December 24, 2026): the pot choice. Everything above tests the card before it knew its pot.
const potScaler = () => cardScaler(potRoastId, 9);
const potScale = (pounds, vesselId, plan = "tested") => potScaler().scale(pounds * gramsPerPound, undefined, plan, vesselId);
const potCardAt = (pounds, vesselId, plan) => ({ ...latest(recipe()).entry, ...potScale(pounds, vesselId, plan) });
const potHelp = (pounds, vesselId, plan = "tested") => potScaler().help(pounds * gramsPerPound, undefined, plan, vesselId);
const potBatches = (pounds, vesselId, plan) => planBatches(pounds * gramsPerPound, potRoastPotLimit(vesselId), plan);
const stepAt = (card, start) => {
  const found = card.steps.find((step) => step.startsWith(start));
  assert.ok(found, start);
  return plainStep(found);
};
const potMarkup = (pots) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: recipe(), version: latest(recipe()), canSave: true, onVersion: () => {}, onEdit: () => {}, ...pots ? { pots } : {},
}));

test("Version 9 is the latest card and keeps Version 8 in the dropdown", () => {
  const nine = latest(recipe());
  assert.equal(nine.number, 9);
  assert.equal(nine.publishedOn, "2026-12-24");
  assert.match(nine.entry.change, /^December 24, 2026: Added the pot choice\. .* In the 6-quart the card is unchanged\.$/);
  assert.ok(nine.entry.change.length <= 500);
  assert.equal(version(8).publishedOn, "2026-12-20");
  assert.deepEqual({ ...nine.entry, change: "" }, { ...version(8).entry, change: "" });
  assert.ok(potScaler() && cardPot(potRoastId, 9));
  assert.equal(cardPot(potRoastId, 8), undefined);
  assert.deepEqual(potRoastCookedIn, ["pro-6"]);
});

test("in the 6-quart Version 9 reads exactly as Version 8 at every weight and plan", () => {
  const eight = scaler();
  const nine = potScaler();
  assert.deepEqual(potRoastPotLimit("pro-6"), potRoastBatchLimit);
  assert.deepEqual(nine.batch(undefined, "pro-6"), eight.batch());
  for (const key of ["ingredient", "label", "defaultGrams", "defaultUnit", "fallback", "presets", "choice"]) assert.deepEqual(nine[key], eight[key], key);
  for (let grams = 100; grams <= 12000; grams += 37) {
    for (const plan of ["tested", "adjusted"]) {
      const { equipment, ...card } = nine.scale(grams, undefined, plan, "pro-6");
      assert.equal(equipment, version(8).entry.equipment);
      assert.deepEqual(card, eight.scale(grams, undefined, plan), `${grams} g, ${plan}`);
      assert.deepEqual(nine.scale(grams, undefined, plan), card, `${grams} g, ${plan}, without a pot`);
      assert.equal(nine.help(grams, undefined, plan, "pro-6"), eight.help(grams, undefined, plan));
    }
  }
});

test("each pot's limits come from the same load model with its own fill budget and minimum", () => {
  const six = potRoastPotLimit("pro-6");
  const eight = potRoastPotLimit("pro-8");
  assert.deepEqual([six.maxGrams, six.adjusted.maxGrams], [2412, 2520]);
  assert.deepEqual([eight.maxGrams, eight.adjusted.maxGrams], [3216, 3360]);
  for (const [vesselId, limit] of [["pro-6", six], ["pro-8", eight]]) {
    const budget = vessels[vesselId].pcMaxMl;
    assert.ok(potRoastBeefLoadMl(limit.maxGrams, false, vesselId) <= budget, vesselId);
    assert.ok(potRoastBeefLoadMl(limit.maxGrams + 1, false, vesselId) > budget, vesselId);
    assert.ok(potRoastBeefLoadMl(limit.adjusted.maxGrams, true, vesselId) <= budget, vesselId);
    assert.ok(potRoastBeefLoadMl(limit.adjusted.maxGrams + 1, true, vesselId) > budget, vesselId);
    // The load is the roast, what cooks with it, and the pot's own minimum of stock at the tested weight.
    assert.equal(Math.round(potRoastBeefLoadMl(potRoastReferenceGrams, false, vesselId)),
      Math.round(potRoastReferenceGrams + 590.5 + vessels[vesselId].minimumLiquidMl), vesselId);
    // The as-written limit is rounded down, so a roast of the weight the card names fits one batch.
    const [, pounds, kilos] = limit.reason.match(/^Past about ([\d.]+) lb \(([\d.]+) kg\) of chuck roast/).map(Number);
    assert.equal(planBatches(pounds * gramsPerPound, limit).count, 1, `${vesselId}: ${pounds} lb`);
    assert.equal(planBatches(kilos * 1000, limit).count, 1, `${vesselId}: ${kilos} kg`);
    // The vegetables' own cycle stays under half of PC MAX before the broth, as the 6-quart card plans.
    const vegetables = scalePotRoastByStage(limit.adjusted.maxGrams, "adjusted", vesselId).ingredients
      .filter((line) => /Yukon Gold|carrots/.test(line)).map(leadingGrams);
    assert.ok(vegetables[0] + vegetables[1] < budget / 2, vesselId);
  }
  assert.equal(eight.reason, "Past about 7 lb (3.2 kg) of chuck roast, the beef, aromatics, and stock as written fill the 8-quart pot past PC MAX.");
  assert.match(eight.adjusted.summary, /^The stock is trimmed to the 500 mL \(2⅛ US cups\) minimum instead of the scaled amount, which fits about 7\.4 lb \(3\.4 kg\) of roast in one pot\./);
  assert.match(eight.adjusted.summary, /This plan is an estimate until it has been cooked\.$/);
  // The change note quotes the same figures.
  assert.match(latest(recipe()).entry.change, /The 8-quart needs at least 500 mL of thin liquid for each pressure cook and holds about 7 lb \(3\.2 kg\) of roast as written, or about 7\.4 lb \(3\.4 kg\) with the stock trimmed\./);

  // No adjusted batch has been cooked in either pot, so the card opens on the split as written in both.
  for (const vesselId of vesselIds) assert.equal(openingPlan(potScaler(), vesselId), "tested");
  assert.deepEqual([potBatches(5.4, "pro-6").count, potBatches(5.4, "pro-8").count, potBatches(7, "pro-8").count], [2, 1, 1]);
  assert.deepEqual([potBatches(7.1, "pro-8").count, potBatches(7.1, "pro-8", "adjusted").count, potBatches(7.4, "pro-8", "adjusted").count], [2, 1, 1]);
  // Past about 7.4 lb both plans need two batches, until 14.2 lb, where the adjusted plan saves the third.
  assert.deepEqual([potBatches(7.5, "pro-8").choice, potBatches(14, "pro-8").count, potBatches(14, "pro-8").choice], [false, 2, false]);
  assert.deepEqual([potBatches(14.5, "pro-8").count, potBatches(14.5, "pro-8", "adjusted").count], [3, 2]);
});

test("the 8-quart card keeps at least 500 mL of thin liquid in both pressure cooks", () => {
  const stockOf = (card) => lineFor(card, /beef stock$/);
  // 5 lb calls for 490 mL, 10 mL under the 8-quart's minimum.
  const five = potCardAt(5, "pro-8");
  assert.equal(five.equipment, "8-quart Instant Pot Pro, wire rack, rimmed tray, slotted spoon, and food thermometer");
  assert.equal(stockOf(five), "About 500 g (2⅛ US cups) low-sodium beef stock");
  assert.equal(stockOf(potCardAt(5, "pro-6")), "About 490 g (2⅛ US cups) low-sodium beef stock");
  assert.match(stepAt(five, "Build the braise."), /The pot needs at least 500 mL of thin liquid\. .*split the roast into two batches with at least 500 mL stock each\.$/);
  assert.match(stepAt(five, "Pressure cook the vegetables in the broth."), /Make sure you have at least 500 mL \(about 2\.1 US cups\) of thin broth\./);
  assert.match(five.notes, /never drops below the 500 mL the 8-quart Pro needs\. One pot holds about 7 lb \(3\.2 kg\) of roast as written.*and 500 mL stock minimum\.$/);

  // The roast's own stock reaches 500 mL at 1,742 × 500/375 = 2,323 g (5.12 lb). From there both pots use the same amount.
  for (const pounds of [5.12, 5.3]) assert.equal(stockOf(potCardAt(pounds, "pro-8")), stockOf(potCardAt(pounds, "pro-6")), String(pounds));
  assert.equal(stockOf(potCardAt(7, "pro-8")), "About 685 g (2⅞ US cups) low-sodium beef stock");

  // Below it the card says how much more stock that is and to reduce the gravy longer. Like the
  // 6-quart card, it says so once the minimum is more than 5% over, which starts under 4.87 lb.
  for (const pounds of [4.87, 5, 7]) {
    assert.doesNotMatch(potCardAt(pounds, "pro-8").notes, /more stock than|thinner than tested/, String(pounds));
    assert.doesNotMatch(potHelp(pounds, "pro-8"), /Below/, String(pounds));
  }
  for (const [pounds, extra] of [[4.86, 25], [3.84, 125], [2, 305]]) {
    const card = potCardAt(pounds, "pro-8");
    assert.equal(stockOf(card), "About 500 g (2⅛ US cups) low-sodium beef stock");
    assert.ok(card.notes.includes(`never drops below the 500 mL the 8-quart Pro needs. That is about ${extra} g more stock than a roast of this size calls for, so this batch’s broth is thinner than tested and the gravy needs longer to reduce.`), String(pounds));
    assert.match(stepAt(card, "Reduce and thicken"), /starting with 10–15 minutes and allowing longer because this batch’s broth is thinner than tested/);
    assert.match(potHelp(pounds, "pro-8"), /Below 5\.12 lb per batch the stock stays at the 500 mL minimum, so simmer the gravy longer\. One pot holds about 7 lb \(3\.2 kg\) of roast as written/);
    assert.doesNotMatch(potCardAt(pounds, "pro-6").notes, /more stock than/, String(pounds));
  }

  // Split past 7 lb: each batch has its own minimum.
  const split = potCardAt(8, "pro-8");
  assert.equal(split.yield, "6–8 servings per batch · 2 batches");
  assert.equal(stockOf(split), "About 500 g (2⅛ US cups) low-sodium beef stock");
  assert.match(stepAt(split, "Build the braise."), /Each batch needs at least 500 mL of thin liquid\./);
  assert.match(split.notes, /That is about 110 g more stock than a batch of this size calls for/);

  // Adjusted, the stock is trimmed to the pot's minimum and the broth isn't called thin.
  const adjusted = potCardAt(7.3, "pro-8", "adjusted");
  assert.equal(stockOf(adjusted), "About 500 g (2⅛ US cups) low-sodium beef stock");
  assert.equal(adjusted.release, "Beef: full natural release");
  assert.match(stepAt(adjusted, "Build the braise."), /Add the stock, trimmed to the 500 mL minimum to leave room for the roast, and scrape/);
  assert.match(adjusted.notes, /This adjusted batch is an estimate that hasn’t been cooked yet\. It trims the stock to the 500 mL minimum so up to about 7\.4 lb \(3\.4 kg\) of roast fits one pot/);
  assert.doesNotMatch(adjusted.notes, /more stock than|thinner than tested/);
});

test("for the same roast only the stock, the pot's figures, and the estimates differ between the pots", () => {
  const same = ["title", "description", "yield", "program", "mode", "pressure", "minutes", "release", "keepWarm", "finish"];
  for (const [pounds, alsoThinner] of [[2, false], [4, true], [5, false], [5.3, false]]) {
    const six = potCardAt(pounds, "pro-6");
    const eight = potCardAt(pounds, "pro-8");
    const besidesStock = (card) => card.ingredients.filter((line) => !/beef stock$/.test(line));
    assert.deepEqual(besidesStock(eight), besidesStock(six), String(pounds));
    // The settings are the same. The description only gives the longer day.
    const settled = (card) => ({ ...card, description: card.description.replace(/about [\d¼½¾–]+ hours on cooking day/, "") });
    for (const key of same) assert.deepEqual(settled(eight)[key], settled(six)[key], `${pounds} lb ${key}`);
    const changed = eight.steps.filter((step, index) => plainStep(step) !== plainStep(six.steps[index])).map((step) => step.split(".")[0]);
    assert.deepEqual(changed, ["Build the braise", "Release pressure", "Pressure cook the vegetables in the broth",
      // 4 lb is enough for the 6-quart's stock and short of the 8-quart's, so only there is the gravy thinner.
      ...alsoThinner ? ["Reduce and thicken the gravy"] : []], String(pounds));
  }
});

test("the December 6 vegetable cook is recorded for its pot, and another pot checks the vegetables", () => {
  const cooked = "potatoes and carrots came out perfect after 4 minutes on High in the broth followed by an immediate quick release.";
  const six = potCardAt(5, "pro-6");
  const eight = potCardAt(5, "pro-8");
  assert.equal(paragraphs(six)[0], `The ${cooked}`);
  assert.equal(paragraphs(eight)[0], `Cooked in the 6-quart Pro on December 6, 2026: the ${cooked} In the 8-quart Pro the same 4 minutes are an estimate.`);
  assert.match(paragraphs(eight)[0], cookedInNotePattern);
  // The diary's trial note goes by the main cook, which is 60 minutes, so the step asks for the check.
  assert.match(stepAt(six, "Pressure cook the vegetables"), /When the float valve drops, lift out the vegetables with a slotted spoon\.$/);
  assert.match(stepAt(eight, "Pressure cook the vegetables"),
    /When the float valve drops, check the vegetables with a fork, because the time to reach pressure is part of this short cook\. Simmer them briefly if they need longer, then lift them out with a slotted spoon\.$/);
});

test("time estimates widen at the top in the 8-quart and both check-ins stay", () => {
  const timeline = (pounds, vesselId, plan) => {
    const card = potScale(pounds, vesselId, plan);
    return [paragraphs(card)[2], paragraphs(card)[3], card.description];
  };
  const expected = [
    // [pounds, pot, plan, pressurize, release, beef total, beef check-in, vegetables to pressure, vegetable total, hours]
    [5, "pro-6", "tested", "15–20", "20–40", "95–120", 95, "8–15", "13–22", "3–3¾"],
    [5, "pro-8", "tested", "15–25", "20–45", "95–130", 95, "8–20", "13–27", "3–4"],
    [2, "pro-8", "tested", "10–20", "20–45", "90–125", 90, "8–20", "13–27", "2¾–3¾"],
    // A roast bigger than the 6-quart pot holds has no times of its own, so the top widens again.
    [7, "pro-8", "tested", "15–30", "20–50", "95–140", 95, "8–25", "13–32", "3–4¼"],
    [7.3, "pro-8", "adjusted", "15–35", "25–55", "100–150", 100, "8–25", "13–32", "3–4¼"],
  ];
  for (const [pounds, vesselId, plan, pressurize, release, total, checkIn, broth, vegetables, hours] of expected) {
    const label = `${pounds} lb ${plan} in ${vesselId}`;
    const [beef, greens, description] = timeline(pounds, vesselId, plan);
    assert.ok(beef.includes(`roughly ${pressurize} min to pressurize, 60 min on High, and ${release} min for full natural release, or about ${total} min total. Use the ${checkIn}-minute phone timer to check in`), `${label}: ${beef}`);
    assert.ok(greens.includes(`about ${broth} min to pressurize in hot broth, 4 min on High, and about 1–3 min for a quick release when suitable, or roughly ${vegetables} min total. The 12-minute phone timer is a check-in.`), `${label}: ${greens}`);
    assert.ok(description.includes(`about ${hours} hours on cooking day`), `${label}: ${description}`);
  }
  // 2,520 g is the most the 6-quart holds, so one gram more has no times of its own in the 8-quart.
  const pressurizeAt = (grams) => scalePotRoastByStage(grams, "tested", "pro-8").notes.match(/roughly (\d+–\d+) min to pressurize/)[1];
  assert.deepEqual([pressurizeAt(potRoastBatchLimit.adjusted.maxGrams), pressurizeAt(potRoastBatchLimit.adjusted.maxGrams + 1)], ["15–25", "15–30"]);

  // The steps, the notes, and the description agree in both pots, and the check-ins are the 6-quart's.
  for (const vesselId of vesselIds) {
    for (const pounds of [1, 2, 3.84, 4, 5, 5.3, 5.5, 6, 7, 7.1, 7.3, 8, 11, 14.5]) {
      for (const plan of ["tested", "adjusted"]) {
        const card = potScale(pounds, vesselId, plan);
        const label = `${pounds} lb ${plan} in ${vesselId}`;
        const [, , beef, greens] = paragraphs(card);
        const [, upLow, upHigh, downLow, downHigh, low, high, checkIn] = beef
          .match(/roughly (\d+)–(\d+) min to pressurize, 60 min on High, and (\d+)–(\d+) min for full natural release, or about (\d+)–(\d+) min total\. Use the (\d+)-minute/).map(Number);
        assert.deepEqual([low, high], [upLow + 60 + downLow, upHigh + 60 + downHigh], label);
        assert.match(stepAt(card, "Pressure cook the beef."), new RegExp(`set a ${checkIn}-minute phone check-in\\.$`), label);
        assert.match(stepAt(card, "Release pressure."), new RegExp(`Allow roughly ${downLow}–${downHigh} minutes after the cook cycle`), label);
        assert.equal(checkIn, low, label);
        const [, brothLow, brothHigh, vegetablesLow, vegetablesHigh] = greens
          .match(/about (\d+)–(\d+) min to pressurize in hot broth, 4 min on High.*or roughly (\d+)–(\d+) min total\. The 12-minute phone timer/).map(Number);
        assert.deepEqual([vegetablesLow, vegetablesHigh], [brothLow + 4 + 1, brothHigh + 4 + 3], label);
        assert.match(stepAt(card, "Pressure cook the vegetables"), /Press Start and set a 12-minute phone check-in\./, label);
        // The timed release is the same 30 minutes in every pot.
        assert.equal(/separate 30-minute timer/.test(stepAt(card, "Release pressure.")), !card.release, label);
      }
    }
  }
});

test("every size and plan is a valid staged card in both pots", () => {
  for (const vesselId of vesselIds) {
    for (const plan of ["tested", "adjusted"]) {
      for (const pounds of [0.5, 1, 2, 3.84, 4.86, 5, 5.3, 5.4, 6, 7, 7.1, 7.4, 7.5, 8, 11, 14.5, 20, 30]) {
        const label = `pot roast v9 at ${pounds} lb, ${plan}, ${vesselId}`;
        const card = potCardAt(pounds, vesselId, plan);
        assertStagedCard(card, label);
        assertPotCard(card, vesselId, cardPot(potRoastId, 9), label);
      }
      for (let grams = 100; grams <= 15000; grams += 61) {
        const label = `${grams} g, ${plan}, ${vesselId}`;
        const card = { ...latest(recipe()).entry, ...potScaler().scale(grams, undefined, plan, vesselId) };
        assert.ok(entrySchema.safeParse(card).success, label);
        const limit = potRoastPotLimit(vesselId);
        const held = potFit(potRoastId, 9, vesselId, grams).count;
        assert.ok(leadingGrams(lineFor(card, /boneless chuck roast$/)) <= (plan === "adjusted" ? limit.adjusted.maxGrams : limit.maxGrams) + 1, label);
        if (plan === "tested") assert.equal(card.yield.endsWith(` · ${held} batches`), held > 1, label);
      }
    }
  }
});

test("the card suggests the pot that takes the fewest batches as written", () => {
  const suggest = (pounds, owned = [...vesselIds]) => suggestCardPot(potRoastId, 9, owned, pounds * gramsPerPound);
  const cookedInSix = { id: "pro-6", reason: "Both pots take one batch as written, and this card is written for the 6-quart Pro." };
  // The 5 lb default fits either pot.
  assert.deepEqual(suggestCardPot(potRoastId, 9, [...vesselIds]), cookedInSix);
  for (const pounds of [2, 5, 5.3]) assert.deepEqual(suggest(pounds), cookedInSix, String(pounds));
  // Past the 6-quart's limit the 8-quart saves a batch. The 6-quart's own uncooked adjusted batch never decides it.
  assert.deepEqual(suggest(5.4), { id: "pro-8", reason: "The 8-quart Pro takes this in one batch as written. The 6-quart Pro would take two batches as written, or one batch with the adjusted recipe, which hasn’t been cooked in that pot." });
  assert.deepEqual(suggest(7), { id: "pro-8", reason: "The 8-quart Pro takes this in one batch as written. The 6-quart Pro would take two batches." });
  assert.deepEqual(potFit(potRoastId, 9, "pro-6", 5.4 * gramsPerPound), { count: 2, adjusted: false, cooked: true, stretched: 1 });
  // 7.3 lb splits in both, and the 8-quart's adjusted batch is only mentioned.
  assert.deepEqual(suggest(7.3), { id: "pro-6", reason: "Both pots take two batches as written, and this card is written for the 6-quart Pro. The 8-quart Pro could take it in one batch with the adjusted recipe, which hasn’t been cooked in that pot." });
  // 11 lb: two as written in the 8-quart. The 6-quart's adjusted recipe would match that, and the reason says so.
  assert.deepEqual(suggest(11), { id: "pro-8", reason: "The 8-quart Pro takes this in two batches as written. The 6-quart Pro would take three batches as written, or two batches with the adjusted recipe, which hasn’t been cooked in that pot." });
  assert.equal(suggest(7, ["pro-6"]).id, "pro-6");
  assert.equal(suggest(2, ["pro-8"]).id, "pro-8");
});

test("the diary adds the pot row to Version 9 and works the roast out for the 8-quart alone", () => {
  // One 6-quart pot: the card is Version 8's, apart from the version itself.
  const six = potMarkup();
  const besidesVersion = (html) => html.replace(/<select[\s\S]*?<\/select>/, "").replace(/<div class="version-note">[\s\S]*?<\/div>/, "");
  assert.equal(besidesVersion(six), besidesVersion(markup(8)));
  assert.match(six, /<strong>Version 9<\/strong><time dateTime="2026-12-24">Dec 24, 2026<\/time><p>December 24, 2026: Added the pot choice\./);
  assert.doesNotMatch(six, /id="pot-title"/);

  // Both pots at the 5 lb default: the 6-quart is suggested, and nothing else on the card changes.
  const two = potMarkup([...vesselIds]);
  assert.match(two, /<h4 id="pot-title">Pot<\/h4>/);
  assert.match(two, /aria-pressed="true">6-quart Pro<span class="pot-suggested"> · suggested<\/span><\/button>/);
  assert.match(two, /aria-pressed="false">8-quart Pro<\/button>/);
  assert.ok(two.includes("Both pots take one batch as written, and this card is written for the 6-quart Pro."));
  assert.doesNotMatch(two, /Not yet cooked in|Batch plan/);
  assert.ok(two.includes("About 490 g (2⅛ US cups) low-sodium beef stock"));

  // Only the 8-quart: its amounts, its limit, and the note about estimates.
  const eight = potMarkup(["pro-8"]);
  assert.ok(eight.includes("This card is worked out for the 8-quart Pro, the pot you have."));
  assert.ok(eight.includes("Not yet cooked in the 8-quart Pro. The amounts are worked out from the 6-quart Pro card with the 8-quart’s 500 mL minimum and its fill lines"));
  assert.ok(eight.includes("<strong>Equipment</strong> 8-quart Instant Pot Pro, wire rack, rimmed tray, slotted spoon, and food thermometer"));
  assert.ok(eight.includes("About 500 g (2⅛ US cups) low-sodium beef stock"));
  assert.ok(eight.includes("One pot holds about 7 lb (3.2 kg) of roast as written, and past that the roast splits into batches."));
  assert.ok(eight.includes("Cooked in the 6-quart Pro on December 6, 2026: the potatoes and carrots came out perfect"));
  assert.doesNotMatch(eight, /pot-suggested|Batch plan/);
});
