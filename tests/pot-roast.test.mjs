import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { batchPlanLabel, planBatches } from "../lib/batch-plan.ts";
import { cardScaler } from "../lib/card-scalers.ts";
import {
  defaultPotRoastGrams, defaultPotRoastPounds, latestPotRoastBrothVersion, potRoastBatchLimit, potRoastBeefLoadMl,
  potRoastBrothVersion, potRoastId, potRoastReferenceGrams, potRoastSteamerVersion, scalePotRoast, scalePotRoastByStage,
} from "../lib/pot-roast.ts";
import { ingredientGroups, ingredientLines, mentionedLines, plainStep, stepParts } from "../lib/recipe-text.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { gramsPerPound, weightInputValue } from "../lib/weight.ts";
import { assertStagedCard, gramWeight } from "./helpers/staged-card.mjs";

const recipe = () => starterRecipes.find(({ id }) => id === potRoastId);
const version = (number) => recipe().versions.find((item) => item.number === number);
const scaler = () => cardScaler(potRoastId, 8);
const scaleAt = (pounds, plan = "tested") => scaler().scale(pounds * gramsPerPound, undefined, plan);
const cardAt = (pounds, plan) => ({ ...latest(recipe()).entry, ...scaleAt(pounds, plan) });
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
  assert.equal(versions.length, 8);
  assert.deepEqual(versions.slice(0, 7).map(({ publishedOn }) => publishedOn),
    ["2026-11-29", "2026-11-29", "2026-11-29", "2026-12-05", "2026-12-06", "2026-12-06", "2026-12-06"]);
  const v8 = latest(recipe());
  assert.equal(v8.number, 8);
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
      const card = { ...latest(recipe()).entry, ...input.scale(grams, undefined, plan) };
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

test("the diary shows the staged list, tappable amounts, and the weight input on Version 8 only", () => {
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
  assert.equal(cardScaler(potRoastId, 9), undefined);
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
