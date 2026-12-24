import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { planBatches } from "../lib/batch-plan.ts";
import { cardPot, potFit, suggestCardPot } from "../lib/card-pots.ts";
import { cardScaler, openingPlan } from "../lib/card-scalers.ts";
import {
  higherLiquidArborioOnePotGrams, higherLiquidJasmineOnePotGrams, oysterMushroomRisottoId, risottoBatchLimit, risottoCookedIn,
  risottoMinBatchGrams, risottoPotLimit, risottoReferenceMushroomGrams, risottoSmallestBatch, scaleOysterMushroomRisotto, scaleOysterMushroomRisottoByStage,
} from "../lib/oyster-mushroom-risotto.ts";
import { ingredientGroups, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, starterRecipes } from "../lib/recipes.ts";
import { fillRatio, vessels } from "../lib/vessels.ts";
import { assertPotCard, leadingGrams as weightOf } from "./helpers/pot-card.mjs";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const id = oysterMushroomRisottoId;
const recipe = () => starterRecipes.find((item) => item.id === id);
const version = (number) => recipe().versions.find((item) => item.number === number);
const scaler = () => cardScaler(id, 12);
const rices = ["arborio", "jasmine"];
const limits = { arborio: 850, jasmine: 700 };
const card = (grams, rice = "arborio") => ({ ...version(12).entry, ...scaler().scale(grams, rice) });
const group = (entry, title) => ingredientGroups(entry.ingredients).find((item) => item.title === title).lines;
const only = (lines, pattern) => {
  const found = lines.filter((line) => pattern.test(line));
  assert.equal(found.length, 1, `${pattern}: ${JSON.stringify(found)}`);
  return found[0];
};
const leadingGrams = (line) => line.match(/^(?:About |Up to about )?[\d,.]+ g/)?.[0];

// The smallest practical batch is the 2-serving minimum, and the largest is one pot at the Half
// Fill limit. The rest are in between, just past the limit, and several batches.
const sizes = [100, 150, 250, 300, 400, 500, 600, 700, 701, 850, 851, 1000, 1700, 2550, 5000];

test("Version 12 is the staged card dated December 20, with Version 11's food and settings", () => {
  const twelve = version(12);
  assert.equal(twelve.number, 12);
  assert.equal(twelve.publishedOn, "2026-12-20");
  assert.match(twelve.entry.change, /^December 20, 2026: /);
  assert.ok(entrySchema.safeParse(twelve.entry).success);
  assert.deepEqual(ingredientGroups(twelve.entry.ingredients).map(({ title }) => title), ["Mushrooms", "Base", "Seasoned liquid", "Finish"]);
  // MSG and miso sit in their stage as optional lines, so there is no separate optional list.
  assert.equal(twelve.entry.optionalIngredients, undefined);
  assert.ok(twelve.entry.ingredients.some((line) => /MSG \(optional\)$/.test(line)));
  assert.ok(twelve.entry.ingredients.some((line) => /white miso paste \(optional\)$/.test(line)));

  const eleven = version(11).entry;
  for (const key of ["title", "category", "description", "yield", "program", "mode", "pressure", "minutes", "release", "keepWarm", "finish", "equipment", "source", "draft"]) {
    assert.deepEqual(twelve.entry[key], eleven[key], key);
  }
  // The pressure and release directions have no amounts, so they carry over word for word.
  for (const start of ["Pressure cook.", "Quick-release right away."]) {
    assert.equal(twelve.entry.steps.find((step) => step.startsWith(start)), eleven.steps.find((step) => step.startsWith(start)), start);
  }
  // Version 11's wine-and-stock step is now two: the deglaze, then the liquid and seasoning.
  assert.equal(twelve.entry.steps.length, eleven.steps.length + 1);
});

test("the Version 12 scaler opens on the card at its default and keeps the weight input and rice choice", () => {
  const twelve = scaler();
  const eleven = cardScaler(id, 11);
  assert.equal(twelve.defaultGrams, risottoReferenceMushroomGrams);
  assert.equal(twelve.defaultUnit, "g");
  assert.equal(twelve.fallback, "500 g (1.1 lb)");
  assert.equal(twelve.ingredient, eleven.ingredient);
  assert.equal(twelve.label, "Trimmed oyster mushroom weight");
  assert.deepEqual(twelve.presets, eleven.presets);
  assert.deepEqual(twelve.choice, eleven.choice);
  assert.equal(twelve.choice.defaultId, "arborio");
  assert.deepEqual(twelve.choice.options.map(({ id: option }) => option), ["arborio", "jasmine"]);
  // Rice has no adjusted plan, so the card never opens on one.
  assert.equal(twelve.defaultPlan, undefined);

  const entry = version(12).entry;
  for (const [key, value] of Object.entries(twelve.scale(twelve.defaultGrams, "arborio", "tested"))) assert.deepEqual(entry[key], value, key);
  assert.deepEqual(twelve.scale(twelve.defaultGrams, "arborio", "adjusted"), twelve.scale(twelve.defaultGrams, "arborio", "tested"));
  assert.deepEqual(twelve.scale(twelve.defaultGrams), twelve.scale(twelve.defaultGrams, "arborio"));
  assert.deepEqual(twelve.scale(500, "something else"), twelve.scale(500, "arborio"));
});

test("Version 12 groups the list and points to every amount from the steps, at every size and for both rices", () => {
  for (const rice of rices) {
    for (const grams of sizes) assertStagedCard(card(grams, rice), `risotto v12 ${rice} at ${grams} g`);
  }
  assertStagedCard(version(12).entry, "risotto v12 default");
});

test("every weight from 100 g to 8 kg gives a card that can be saved, with no amounts left in the steps", () => {
  for (const rice of rices) {
    for (let grams = 100; grams <= 8000; grams += 37) {
      const entry = card(grams, rice);
      const label = `${rice} at ${grams} g`;
      assert.ok(entrySchema.safeParse(entry).success, label);
      assertStagedCard(entry, label);
      for (const text of [...entry.ingredients, ...entry.steps, entry.notes, entry.yield, entry.description, scaler().help(grams, rice)]) {
        assert.doesNotMatch(text, /NaN|undefined|Infinity/, label);
      }
      for (const step of entry.steps) {
        // Times, temperatures, and Sauté levels stay inline. Spoon, cup, and weight amounts don't.
        assert.doesNotMatch(plainStep(step), /\d g\b|\b(?:tsp|tbsp|oz)\b|\bUS cups?\b|\bclove/, `${label}: ${plainStep(step)}`);
      }
      assert.ok(entry.steps.every((step) => step.length <= 2000), label);
      assert.ok(entry.notes.length <= 2000, label);
    }
  }
});

test("the five lines without grams now lead with them, keeping Version 11's spoon measures", () => {
  // Fine salt is 6 g per tsp, dried thyme 1 g, ground pepper 2.3 g, and MSG 4 g, as on the other cards.
  const five = /fine salt|dried thyme|ground black pepper|MSG/;
  const lines = (grams, rice) => card(grams, rice).ingredients.filter((line) => five.test(line));
  assert.deepEqual(lines(500), [
    "About 1.5 g (¼ tsp) fine salt, for browning",
    "About 0.5 g (½ tsp) dried thyme",
    "About 1 g (a scant ½ tsp) ground black pepper",
    "About 0.5 g (⅛ tsp) MSG (optional)",
    "About 6 g (1 tsp) fine salt",
  ]);
  assert.deepEqual(lines(250), [
    "About 0.8 g (⅛ tsp) fine salt, for browning",
    "About 0.3 g (¼ tsp) dried thyme",
    "About 0.5 g (¼ tsp) ground black pepper",
    "About 0.3 g (⅛ tsp) MSG (optional)",
    "About 3 g (½ tsp) fine salt",
  ]);
  assert.deepEqual(lines(850), [
    "About 2.6 g (⅜ tsp) fine salt, for browning",
    "About 0.9 g (⅞ tsp) dried thyme",
    "About 1.7 g (¾ tsp) ground black pepper",
    "About 0.9 g (¼ tsp) MSG (optional)",
    "About 10.2 g (1¾ tsp) fine salt",
  ]);
  // The rice doesn't change them.
  assert.deepEqual(lines(500, "jasmine"), lines(500));
  // Version 11 gave the same spoon measures with no grams.
  const old = scaleOysterMushroomRisotto(500, "arborio", 11);
  assert.deepEqual([...old.ingredients, ...old.optionalIngredients].filter((line) => five.test(line)), [
    "¼ tsp fine salt for the mushrooms", "½ tsp dried thyme", "A scant ½ tsp ground black pepper", "1 tsp fine salt, for finishing", "⅛ tsp MSG",
  ]);
});

test("Version 12 keeps Version 11's amounts at every size and for both rices", () => {
  // Version 11 line, Version 12 group, Version 12 line: the grams in front must match.
  const pairs = [
    [/fresh oyster mushrooms/, "Mushrooms", /fresh oyster mushrooms/],
    [/olive oil, for the mushrooms/, "Mushrooms", /olive oil/],
    [/salted butter, for the mushrooms/, "Mushrooms", /salted butter/],
    [/(?:Arborio|jasmine) rice/, "Base", /rice, unrinsed/],
    [/olive oil, for the base/, "Base", /olive oil/],
    [/salted butter, for the base/, "Base", /salted butter/],
    [/yellow onion/, "Base", /yellow onion/],
    [/garlic, minced/, "Base", /garlic/],
    [/dry white wine/, "Seasoned liquid", /dry white wine/],
    [/low-sodium chicken stock/, "Seasoned liquid", /chicken stock/],
    [/for pressure cooking/, "Seasoned liquid", /for pressure cooking/],
    [/regular soy sauce/, "Seasoned liquid", /soy sauce/],
    [/cold salted butter/, "Finish", /cold salted butter/],
    [/Parmesan/, "Finish", /Parmesan/],
    [/fresh lemon juice/, "Finish", /fresh lemon juice/],
    [/fresh parsley or chives/, "Finish", /fresh parsley or chives/],
    [/warm water or low-sodium stock, for finishing/, "Finish", /warm water or low-sodium stock/],
  ];
  // Version 11 gave these by spoon alone, so Version 12 keeps the spoon and adds the grams.
  const spoonOnly = [
    [/ fine salt for the mushrooms$/, "Mushrooms", /fine salt/],
    [/ dried thyme$/, "Seasoned liquid", /dried thyme/],
    [/ ground black pepper$/, "Seasoned liquid", /ground black pepper/],
    [/ fine salt, for finishing$/, "Finish", /fine salt$/],
    [/ MSG$/, "Seasoned liquid", /MSG/],
  ];
  for (const rice of rices) {
    for (const grams of [150, 200, 250, 300, 400, 500, 600, 700, 800, 850, 1000, 1200, 2500]) {
      const label = `${rice} at ${grams} g`;
      const old = scaleOysterMushroomRisotto(grams, rice, 11);
      const staged = scaleOysterMushroomRisottoByStage(grams, rice);
      const oldLines = [...old.ingredients, ...old.optionalIngredients];
      for (const [oldPattern, title, newPattern] of pairs) {
        const before = only(oldLines, oldPattern);
        const after = only(group(staged, title), newPattern);
        assert.equal(leadingGrams(after), leadingGrams(before), `${label}: ${before} | ${after}`);
      }
      // Miso was optional in its own list and is optional in its stage now.
      assert.equal(leadingGrams(only(group(staged, "Seasoned liquid"), /white miso paste/)), leadingGrams(only(oldLines, /white miso paste/)), label);
      for (const [oldPattern, title, newPattern] of spoonOnly) {
        const before = only(oldLines, oldPattern);
        const spoon = before.replace(oldPattern, "");
        const after = only(group(staged, title), newPattern);
        assert.ok(after.includes(`(${spoon.toLowerCase()})`), `${label}: ${before} | ${after}`);
        assert.match(after, /^(?:About |Under )/, label);
      }
      // Version 11 added the rice vinegar to the wine line. It is its own Finish line now, with the same spoon.
      const oldVinegar = only(oldLines, /dry white wine/).match(/plus (.+?) unseasoned rice vinegar/)[1];
      assert.ok(only(group(staged, "Finish"), /rice vinegar/).includes(`(${oldVinegar})`), label);
      assert.doesNotMatch(only(group(staged, "Seasoned liquid"), /dry white wine/), /vinegar/, label);
      // The rest of the card cooks the same: servings, batches, settings, and timing.
      assert.equal(staged.yield, old.yield, label);
      assert.equal(staged.minutes, old.minutes, label);
      assert.equal(staged.finish, old.finish, label);
      const count = Number(old.yield.match(/(\d+) batches/)?.[1] ?? "1");
      if (count === 1) assert.equal(staged.description, old.description, label);
      const [timing, , stockNote, wine, source] = old.notes.split("\n\n");
      const noted = staged.notes.split("\n\n");
      if (count === 1) assert.equal(noted[0], timing, label);
      assert.equal(noted[3], wine, label);
      assert.equal(noted[4], source, label);
      // The stock note keeps its weight and carton count. Version 12 fixes the carton grammar
      // ("5 32 oz (946 mL) cartons") and says the weight is for each batch when there are several.
      const stockFacts = (note) => ({ weighed: note.match(/weigh out ([\d,]+ g)/)[1], cartons: note.match(/\. (One|\d+) (?:cartons of )?32 oz/)[1] });
      assert.deepEqual(stockFacts(noted[2]), stockFacts(stockNote), label);
      if (count === 1) {
        assert.doesNotMatch(noted[2], /for each batch|both batches|all \d+ batches/, label);
      } else {
        assert.match(noted[2], new RegExp(`weigh out [\\d,]+ g for each batch\\. \\d+ cartons of 32 oz \\(946 mL\\) cover the stock and finishing stock for ${count === 2 ? "both batches" : `all ${count} batches`}\\.$`), label);
      }
    }
  }
});

test("Version 12 puts the Half Fill batch limit in the batch plan, with no adjusted plan", () => {
  assert.equal(higherLiquidArborioOnePotGrams, limits.arborio);
  assert.equal(higherLiquidJasmineOnePotGrams, limits.jasmine);
  assert.ok(risottoMinBatchGrams < limits.jasmine);
  for (const rice of rices) {
    const limit = limits[rice];
    const batch = scaler().batch(rice);
    assert.deepEqual(batch, risottoBatchLimit(rice));
    assert.equal(batch.maxGrams, limit);
    assert.equal(batch.adjusted, undefined);
    assert.match(batch.reason, new RegExp(`^Past ${limit} g \\(\\d\\.\\d lb\\) of mushrooms, `));
    assert.match(batch.reason, /6-quart pot’s Half Fill line/);
    assert.equal(/jasmine/.test(batch.reason), rice === "jasmine");

    const at = (grams, plan) => planBatches(grams, batch, plan);
    assert.deepEqual([at(limit, "adjusted").count, at(limit, "adjusted").choice], [1, false]);
    assert.deepEqual([at(limit + 1, "adjusted").count, at(limit + 1, "adjusted").plan, at(limit + 1, "adjusted").choice], [2, "tested", false]);
    assert.equal(at(2 * limit).count, 2);
    assert.equal(at(2 * limit + 1).count, 3);
    assert.equal(at(100).count, 1);

    // The scaler splits where the plan does, and every amount after that is per batch.
    assert.doesNotMatch(scaler().scale(limit, rice).yield, /batches/);
    assert.match(scaler().scale(limit + 1, rice).yield, /per batch · 2 batches$/);
    assert.match(scaler().scale(2 * limit + 1, rice).yield, /per batch · 3 batches$/);
    const one = scaler().scale(limit, rice);
    assert.ok(!one.steps.some((step) => /^Plan \w+ batches\./.test(step)));
    assert.doesNotMatch(one.notes, /shop for/);
    const two = scaler().scale(2 * limit - 100, rice);
    const perBatch = (2 * limit - 100) / 2;
    assert.match(plainStep(two.steps[0]), /^Plan two batches\. Every amount on this card is for one batch of mushrooms,/);
    assert.deepEqual(mentionedLines(two.steps[0]), [two.ingredients[1]]);
    assert.ok(two.ingredients[1].startsWith(`${perBatch} g (about `), two.ingredients[1]);
    assert.match(two.notes, /Every amount on this card is for one batch, so shop for 2 batches, /);
    assert.match(two.notes, /Times are for one batch\. Each further batch repeats browning, the base, the pressure cycle, and the finish/);
    assert.match(two.description, /cooked in 2 batches/);
    assert.match(two.description, /for each batch/);
    // Inside each batch, the browning passes are rounds, so they aren't mistaken for the batch plan.
    const brownTwo = plainStep(two.steps[2]);
    assert.match(brownTwo, /^Brown the mushrooms\. .*Brown the mushrooms in \d(?:–\d)? rounds, keeping the small pieces together in one round\./);
    assert.doesNotMatch(brownTwo, /batch/);
    // At one batch, Version 11's wording stays.
    assert.match(plainStep(one.steps[1]), /^Brown the mushrooms\. .*Brown the mushrooms in \d(?:–\d)? batches, keeping the small pieces together in one batch\./);
  }
  // Jasmine's extra stock reaches the Half Fill line sooner than Arborio does.
  assert.equal(scaler().scale(800, "arborio").yield.includes("batches"), false);
  assert.match(scaler().scale(800, "jasmine").yield, /2 batches/);
  assert.match(scaler().scale(900, "jasmine").notes, /Above 700 g mushrooms, split into equal batches/);
  assert.match(scaler().scale(900, "arborio").notes, /Above 850 g mushrooms, split into equal batches/);
});

test("Version 12's help keeps the under-250 g note and leaves the batch split to the diary", () => {
  const help = scaler().help;
  assert.match(help(500, "arborio"), /^Ingredients, servings, and directions update as you type\. Tap a highlighted ingredient in the directions to see its amounts\. Spoon and cup measures are approximate\.$/);
  assert.match(help(249, "arborio"), /Under 250 g, the rice and stock stay at 2 servings, so the risotto is milder\.$/);
  assert.doesNotMatch(help(250, "arborio"), /Under 250 g/);
  for (const rice of rices) {
    for (const grams of [500, 1000, 1700, 5000]) assert.doesNotMatch(help(grams, rice), /batch|Half Fill|passes/i, `${rice} at ${grams} g`);
  }
  // Earlier versions keep their own help, which still describes the split.
  assert.match(cardScaler(id, 11).help(900, "arborio"), /2 batches of about 450 g/);
  assert.match(cardScaler(id, 11).help(900, "jasmine"), /2 batches of about 450 g/);
});

test("earlier risotto versions keep their scalers and have no batch plan", () => {
  for (let number = 3; number <= 11; number++) {
    const earlier = cardScaler(id, number);
    assert.ok(earlier, `Version ${number}`);
    assert.equal(earlier.batch, undefined, `Version ${number}`);
    assert.equal(earlier.defaultPlan, undefined, `Version ${number}`);
  }
  assert.equal(cardScaler(id, 2), undefined);
  assert.equal(cardScaler(id, 15), undefined);
  // Version 11 still gives its own text, with the amounts in the steps.
  const eleven = cardScaler(id, 11).scale(500, "arborio");
  assert.ok(eleven.steps.some((step) => step.includes("Divide the 20 g olive oil")));
  assert.deepEqual(eleven.ingredients, version(11).entry.ingredients);
  assert.deepEqual(eleven.optionalIngredients, version(11).entry.optionalIngredients);
});

test("the diary shows the stage groups and tappable amounts for Version 12 only", () => {
  const markup = (number) => renderToStaticMarkup(createElement(RecipeCard, {
    recipe: recipe(), version: version(number), canSave: true, onVersion: () => {}, onEdit: () => {},
  }));
  const twelve = markup(12);
  for (const title of ["Mushrooms", "Base", "Seasoned liquid", "Finish"]) assert.match(twelve, new RegExp(`<div class="ingredient-group"><h4>${title}</h4>`));
  assert.match(twelve, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the stock, soy sauce, thyme, pepper, and optional MSG and miso<\/span>/);
  assert.doesNotMatch(twelve, /\{\{|\}\}/);
  assert.doesNotMatch(twelve, /Optional ingredients/);
  // The default weight is one batch, so there is no batch plan to show yet.
  assert.doesNotMatch(twelve, /Batch plan/);
  assert.match(twelve, /aria-pressed="true">Arborio rice<\/button>/);
  assert.match(twelve, /aria-pressed="false">Jasmine rice<\/button>/);
  assert.ok(twelve.includes('id="recipe-weight"'));
  assert.ok(twelve.includes("Tap a highlighted ingredient in the directions to see its amounts."));

  const eleven = markup(11);
  assert.doesNotMatch(eleven, /class="mention"|ingredient-group|Batch plan/);
  assert.match(eleven, /Optional ingredients/);
  assert.ok(eleven.includes("Divide the 20 g olive oil"));
});

test("Version 13 counts every line that can be stock when it says how many cartons to buy", () => {
  const thirteen = version(13);
  assert.equal(thirteen.number, 13);
  assert.equal(thirteen.publishedOn, "2026-12-20");
  assert.match(thirteen.entry.change, /^December 20, 2026: The stock carton count now includes every line that can be stock\./);
  assert.ok(thirteen.entry.change.length <= 500);
  assert.ok(entrySchema.safeParse(thirteen.entry).success);
  const twelve = version(12).entry;
  for (const key of Object.keys(twelve)) {
    if (["notes", "change"].includes(key)) continue;
    assert.deepEqual(thirteen.entry[key], twelve[key], key);
  }

  // At the default, 750 g of stock fits one carton, and stock in place of the wine, the pressure
  // water, and the finishing water brings it to 750 + 120 + 236 + 158 = 1,264 g, or two cartons.
  const paragraphs = thirteen.entry.notes.split("\n\n");
  assert.ok(paragraphs.includes("Stock to buy: one 32 oz (946 mL) carton covers the 750 g of stock. Using stock for the wine, pressure water, and finishing water too takes about 1,264 g, or 2 cartons."));
  assert.ok(paragraphs.includes("Mushroom stock (optional): simmer clean, substrate-free stem trimmings in extra stock for 15–20 min, strain, and weigh out 750 g."));
  assert.doesNotMatch(thirteen.entry.notes, /finishing stock/);
  assert.equal(paragraphs.filter((text) => !text.startsWith("Stock to buy:")).join("\n\n"),
    twelve.notes.replace(" One 32 oz (946 mL) carton covers the 750 g plus the finishing stock.", ""));

  const scaler13 = cardScaler(id, 13);
  for (const [key, value] of Object.entries(scaler13.scale(scaler13.defaultGrams, "arborio"))) assert.deepEqual(thirteen.entry[key], value, key);
  for (const key of ["ingredient", "label", "defaultGrams", "defaultUnit", "fallback", "presets", "choice"]) assert.deepEqual(scaler13[key], scaler()[key], key);
  for (const rice of rices) {
    for (const grams of sizes) {
      const next = { ...thirteen.entry, ...scaler13.scale(grams, rice) };
      const old = card(grams, rice);
      const label = `${rice} at ${grams} g`;
      for (const key of ["ingredients", "steps", "yield", "description", "minutes", "finish"]) assert.deepEqual(next[key], old[key], `${label}: ${key}`);
      assert.deepEqual(scaler13.batch(rice), scaler().batch(rice), label);
      assert.ok(entrySchema.safeParse(next).success, `${label}: ${next.notes.length} characters of notes`);
      assertStagedCard(next, label);

      // The note adds up the lines the card lists, for every batch.
      const lines = next.ingredients;
      const lead = (pattern) => {
        const found = lines.filter((line) => pattern.test(line));
        assert.equal(found.length, 1, `${label}: ${pattern}`);
        return Number(found[0].match(/^(?:About |Up to about )?([\d,.]+) g/)[1].replace(/,/g, ""));
      };
      const count = planBatches(grams, scaler13.batch(rice)).count;
      const stock = lead(/low-sodium chicken stock$/);
      const others = lead(/dry white wine/) + lead(/for pressure cooking$/) + lead(/to loosen if needed$/) + (rice === "jasmine" ? lead(/to mix with the cornstarch \(optional\)$/) : 0);
      const note = next.notes.split("\n\n").find((text) => text.startsWith("Stock to buy:"));
      const [stockOnly, allStock] = note.match(/[\d,]+ g/g).map((text) => Number(text.replace(/[, g]/g, "")));
      // The list rounds each line, so the totals may differ from the sum of the rounded lines by a few grams.
      assert.ok(Math.abs(stockOnly - stock * count) <= count, `${label}: ${note}`);
      assert.ok(Math.abs(allStock - (stock + others) * count) <= 2 * count, `${label}: ${note}`);
      const cartons = (amount) => Math.ceil(amount / 946 - 1e-9);
      const [first, second] = [stockOnly, allStock].map(cartons);
      if (first === second) assert.match(note, /, even if stock also replaces the wine, pressure water, and finishing water \(about [\d,]+ g\)\.$/, label);
      else assert.match(note, new RegExp(`Using stock for the wine, pressure water, and finishing water too takes about [\\d,]+ g, or ${second} cartons\\.$`), label);
      assert.match(note, new RegExp(`^Stock to buy: ${first === 1 ? "one 32 oz \\(946 mL\\) carton covers" : `${first} cartons of 32 oz \\(946 mL\\) cover`} the `), label);
      if (count > 1) assert.match(note, count === 2 ? / for both batches/ : new RegExp(` for all ${count} batches`), label);
    }
  }
});

// Version 14 (December 24, 2026) makes the card pot-aware. It is Version 13's card in the 6-quart, and
// it is worked out for the 8-quart when the cook picks that pot.
const both = ["pro-6", "pro-8"];
const potLimits = { "pro-6": limits, "pro-8": { arborio: 1133, jasmine: 933 } };
const inPot = (vesselId, grams, rice = "arborio", plan = "tested") => ({ ...version(14).entry, ...cardScaler(id, 14).scale(grams, rice, plan, vesselId) });
const stockOf = (entry) => weightOf(only(entry.ingredients, /low-sodium chicken stock$/));
const riceOf = (entry) => weightOf(only(entry.ingredients, /rice, unrinsed$/));
const stepOf = (entry, start) => plainStep(only(entry.steps, new RegExp(`^${start}\\.`)));

test("Version 14 is the latest card and keeps Version 13 in the dropdown", () => {
  const fourteen = latest(recipe());
  assert.equal(fourteen.number, 14);
  assert.equal(fourteen.publishedOn, "2026-12-24");
  assert.equal(version(13).publishedOn, "2026-12-20");
  assert.ok(entrySchema.safeParse(fourteen.entry).success);
  assert.deepEqual({ ...fourteen.entry, change: "" }, { ...version(13).entry, change: "" });
  assert.deepEqual(risottoCookedIn, ["pro-6"]);
  assert.ok(cardPot(id, 14));
  assert.equal(cardPot(id, 13), undefined);

  const [thirteen, scaler14] = [cardScaler(id, 13), cardScaler(id, 14)];
  for (const key of ["ingredient", "label", "defaultGrams", "defaultUnit", "fallback", "presets", "choice"]) assert.deepEqual(scaler14[key], thirteen[key], key);
  // Rice has no adjusted plan in any pot, so the card always opens on batches as written.
  assert.equal(scaler14.defaultPlan, undefined);
  for (const vesselId of both) assert.equal(openingPlan(scaler14, vesselId), "tested");

  // The version note gives the 8-quart figures the card works out.
  const { change } = fourteen.entry;
  const eight = vessels["pro-8"];
  const written = (grams) => `${grams.toLocaleString("en-US")} g`;
  const smallest = rices.map((rice) => Math.ceil(risottoSmallestBatch("pro-8", rice)));
  const largest = rices.map((rice) => risottoPotLimit("pro-8", rice).maxGrams);
  assert.match(change, /^December 24, 2026: Added the pot choice\. /);
  assert.ok(change.length <= 500, `${change.length} characters`);
  assert.ok(change.includes(`The ${eight.quarts}-quart needs at least ${eight.minimumLiquidMl} mL of stock, so the rice and stock stop shrinking below ${written(smallest[0])} of mushrooms (${written(smallest[1])} with jasmine)`), change);
  assert.ok(change.includes(`one batch holds ${written(largest[0])} (${written(largest[1])} with jasmine)`), change);
  assert.ok(change.endsWith("In the 6-quart the card is unchanged."), change);
});

test("in the 6-quart Version 14 reads exactly as Version 13 at every weight, for both rices", () => {
  const [thirteen, fourteen] = [cardScaler(id, 13), cardScaler(id, 14)];
  for (const rice of rices) {
    assert.deepEqual(risottoPotLimit("pro-6", rice), risottoBatchLimit(rice));
    assert.deepEqual(fourteen.batch(rice, "pro-6"), thirteen.batch(rice));
    for (let grams = 100; grams <= 9000; grams += 37) {
      for (const plan of ["tested", "adjusted"]) {
        const label = `${rice} at ${grams} g, ${plan}`;
        const { equipment, ...card6 } = fourteen.scale(grams, rice, plan, "pro-6");
        assert.equal(equipment, version(13).entry.equipment, label);
        assert.deepEqual(card6, thirteen.scale(grams, rice, plan), label);
        assert.equal(fourteen.help(grams, rice, plan, "pro-6"), thirteen.help(grams, rice, plan), label);
      }
    }
  }
  // Without a pot the card is the 6-quart one, and it names no equipment of its own.
  assert.deepEqual(fourteen.scale(500, "arborio"), thirteen.scale(500, "arborio"));
  assert.ok(!("equipment" in fourteen.scale(500, "arborio")));
  assert.deepEqual(risottoPotLimit(), risottoBatchLimit());
});

test("each pot's largest batch is the 6-quart limit scaled to its own Half Fill line", () => {
  // Everything in the pot when the lid goes on: the small mushroom pieces, the base, and the liquid.
  const sealed = (entry) => [only(group(entry, "Mushrooms"), /torn into small pieces/), ...group(entry, "Base"), ...group(entry, "Seasoned liquid")]
    .reduce((sum, line) => sum + weightOf(line), 0);
  for (const rice of rices) {
    const [six, eight] = both.map((vesselId) => risottoPotLimit(vesselId, rice));
    assert.deepEqual([six.maxGrams, eight.maxGrams], both.map((vesselId) => potLimits[vesselId][rice]));
    const room = limits[rice] * fillRatio("pro-8", "halfFill");
    assert.ok(eight.maxGrams <= room && eight.maxGrams + 1 > room, `${eight.maxGrams} g against ${room} g`);
    // The whole load follows the mushrooms, so at its limit the 8-quart is as full against its line
    // as the 6-quart is at its own (within the rounding of the lines).
    const [fullSix, fullEight] = both.map((vesselId) => sealed(inPot(vesselId, potLimits[vesselId][rice], rice)) / vessels[vesselId].halfFillMl);
    assert.ok(Math.abs(fullEight / fullSix - 1) < 0.002, `${rice}: ${fullEight} against ${fullSix}`);

    assert.equal(eight.adjusted, undefined);
    assert.equal(eight.reason, rice === "jasmine"
      ? "Past 933 g (2.1 lb) of mushrooms, the jasmine rice, its extra stock, and water as written rise past the 8-quart pot’s Half Fill line, the limit for rice and other foods that expand."
      : "Past 1,133 g (2.5 lb) of mushrooms, the rice, stock, and water as written rise past the 8-quart pot’s Half Fill line, the limit for rice and other foods that expand.");
    assert.deepEqual(cardScaler(id, 14).batch(rice, "pro-8"), eight);

    // The card splits where the plan does, into batches as written.
    const at = (grams) => planBatches(grams, eight, "adjusted");
    assert.deepEqual([at(eight.maxGrams).count, at(eight.maxGrams + 1).count, at(eight.maxGrams + 1).plan], [1, 2, "tested"]);
    assert.doesNotMatch(inPot("pro-8", eight.maxGrams, rice).yield, /batches/);
    const split = inPot("pro-8", eight.maxGrams + 1, rice);
    assert.match(split.yield, /per batch · 2 batches$/);
    assert.match(stepOf(split, "Plan two batches"), /cook the whole recipe once per batch/);
    assert.match(split.notes, new RegExp(`Above ${eight.maxGrams.toLocaleString("en-US")} g mushrooms, split into equal batches, each made as written, so the rice stays below the 8-quart Pro’s Half Fill line with the extra water\\.`));
  }
  assert.equal(inPot("pro-8", 1133).yield, "9 servings");
  assert.equal(inPot("pro-8", 933, "jasmine").yield, "7½ servings");
});

test("the 8-quart's smallest batch is the one whose stock reaches its 500 mL minimum", () => {
  const minimum = vessels["pro-8"].minimumLiquidMl;
  // The 6-quart's is the 2-serving batch for both rices. Its Arborio stock is exactly that pot's minimum.
  for (const rice of rices) assert.equal(risottoSmallestBatch("pro-6", rice), risottoMinBatchGrams);
  assert.equal(stockOf(inPot("pro-6", 250)), vessels["pro-6"].minimumLiquidMl);
  // The stock is 750 g per 500 g of mushrooms with Arborio and 990 g with jasmine.
  assert.deepEqual([stockOf(inPot("pro-8", 500)), stockOf(inPot("pro-8", 500, "jasmine"))], [750, 990]);
  assert.ok(Math.abs(risottoSmallestBatch("pro-8", "arborio") - minimum * 500 / 750) < 1e-9);
  assert.ok(Math.abs(risottoSmallestBatch("pro-8", "jasmine") - minimum * 500 / 990) < 1e-9);

  const cases = { arborio: { smallest: 334, servings: "2½", rice: 200 }, jasmine: { smallest: 253, servings: "2", rice: 152 } };
  for (const rice of rices) {
    const { smallest, servings, rice: smallestRice } = cases[rice];
    assert.equal(Math.ceil(risottoSmallestBatch("pro-8", rice)), smallest);
    const perGram = stockOf(inPot("pro-8", 500, rice)) / 500;
    assert.ok(smallest * perGram >= minimum && (smallest - 1) * perGram < minimum, rice);
    for (const grams of [100, 150, 200, 230, smallest - 1]) {
      const label = `${rice} at ${grams} g`;
      const entry = inPot("pro-8", grams, rice);
      // The rice and liquid stop shrinking, and the mushrooms and their browning still follow the harvest.
      assert.equal(stockOf(entry), minimum, label);
      assert.equal(riceOf(entry), smallestRice, label);
      assert.equal(entry.yield, `${servings} servings`, label);
      assert.deepEqual(group(entry, "Mushrooms"), group(inPot("pro-6", grams, rice), "Mushrooms"), label);
      assert.ok(cardScaler(id, 14).help(grams, rice, "tested", "pro-8").endsWith(` Under ${smallest} g, the rice and stock stay at ${servings} servings to keep the 500 mL of stock the 8-quart Pro needs, so the risotto is milder.`), label);
      assert.ok(entry.notes.includes(`Scaling: below ${smallest} g mushrooms, use the ${servings}-serving rice and liquid amounts, so the stock reaches the 500 mL the 8-quart Pro needs. `), label);
    }
    for (const grams of [smallest, 400, 500, limits[rice]]) {
      const entry = inPot("pro-8", grams, rice);
      assert.ok(Math.abs(stockOf(entry) - grams * perGram) <= 0.5, `${rice} at ${grams} g`);
      assert.doesNotMatch(cardScaler(id, 14).help(grams, rice, "tested", "pro-8"), /Under \d+ g/);
      assert.doesNotMatch(entry.notes, /than the mushrooms call for/);
    }
  }
  // A small harvest hears how much more rice and stock that is: 200 g calls for 120 g and 300 g.
  assert.match(inPot("pro-8", 200).notes, / At this weight that is about 80 g more rice and 200 g more stock than the mushrooms call for, so the risotto is milder\. Above 1,133 g/);
  assert.match(inPot("pro-8", 200, "jasmine").notes, / At this weight that is about 32 g more rice and 104 g more stock than the mushrooms call for, so the risotto is milder\. Above 933 g/);
  assert.doesNotMatch(inPot("pro-6", 150).notes, /than the mushrooms call for|the stock reaches/);
});

test("a batch that fits both pots has the same food and directions in each", () => {
  for (const rice of rices) {
    for (let grams = Math.ceil(risottoSmallestBatch("pro-8", rice)); grams <= limits[rice]; grams += 13) {
      const [six, eight] = both.map((vesselId) => inPot(vesselId, grams, rice));
      for (const key of ["ingredients", "steps", "yield", "minutes", "program", "pressure", "release", "finish"]) assert.deepEqual(eight[key], six[key], `${rice} at ${grams} g: ${key}`);
    }
  }
  // Browning batches stay at about 200–225 g each. In a batch no 6-quart holds, the small pieces
  // alone can be more than one of them.
  assert.match(stepOf(inPot("pro-8", 850), "Brown the mushrooms"), /Brown the mushrooms in 3–5 batches, keeping the small pieces together in one batch\./);
  assert.match(stepOf(inPot("pro-8", 1133), "Brown the mushrooms"), /Brown the mushrooms in 5–6 batches, keeping the small pieces together in 1–2 of them\./);
  assert.match(stepOf(inPot("pro-8", 1800), "Brown the mushrooms"), /Brown the mushrooms in 4–5 rounds, keeping the small pieces together in 1–2 of them\./);
  assert.equal(weightOf(only(inPot("pro-8", 1133).ingredients, /torn into small pieces/)), 380);
});

test("time estimates widen at the top in the 8-quart and the check-in stays", () => {
  const timing = (vesselId, grams, rice) => inPot(vesselId, grams, rice).notes.split("\n\n")[0];
  const facts = (vesselId, grams, rice) => {
    const [, pressurize, total, checkIn, fullRelease] = timing(vesselId, grams, rice)
      .match(/about (\d+–\d+) min to pressurize, \d+ min on High, and 1–3 min to quick-release, or roughly (\d+–\d+) min\..*The (\d+)-minute phone timer.*would add an estimated (\d+–\d+) min/);
    assert.ok(stepOf(inPot(vesselId, grams, rice), "Pressure cook").includes(`set a ${checkIn}-minute phone check-in`), `${rice} at ${grams} g`);
    return [pressurize, total, fullRelease, checkIn];
  };
  assert.deepEqual(facts("pro-6", 500, "arborio"), ["9–14", "15–22", "10–20", "10"]);
  assert.deepEqual(facts("pro-8", 500, "arborio"), ["9–19", "15–27", "10–25", "10"]);
  assert.deepEqual(facts("pro-6", 850, "arborio"), ["13–20", "19–28", "10–20", "15"]);
  assert.deepEqual(facts("pro-8", 850, "arborio"), ["13–25", "19–33", "10–25", "15"]);
  // A batch bigger than the 6-quart holds has no times of its own yet, so the top widens again.
  assert.deepEqual(facts("pro-8", 851, "arborio"), ["13–30", "19–38", "10–30", "15"]);
  assert.deepEqual(facts("pro-6", 500, "jasmine"), ["11–16", "22–29", "15–25", "15"]);
  assert.deepEqual(facts("pro-8", 500, "jasmine"), ["11–21", "22–34", "15–30", "15"]);
  assert.deepEqual(facts("pro-8", 701, "jasmine"), ["15–32", "26–45", "15–35", "20"]);
  // A 200 g harvest cooks the 2½-serving batch, which is still a small load.
  assert.deepEqual(facts("pro-8", 200, "arborio"), ["7–17", "13–25", "10–25", "10"]);

  // The whole cook widens with the time to pressure.
  const allow = (vesselId, grams, rice) => inPot(vesselId, grams, rice).description.match(/Allow about .*$/)[0];
  assert.equal(allow("pro-6", 500, "arborio"), "Allow about 50–60 minutes, or about 45 if you brown the mushrooms in a skillet while the base cooks.");
  assert.equal(allow("pro-8", 500, "arborio"), "Allow about 50–65 minutes, or about 45–50 if you brown the mushrooms in a skillet while the base cooks.");
  assert.equal(allow("pro-8", 500, "jasmine"), "Allow about 55–75 minutes, or about 50–55 if you brown the mushrooms in a skillet while the base cooks.");
  assert.equal(allow("pro-8", 850, "arborio"), "Allow about 65–85 minutes, mostly for browning in batches.");
  assert.equal(allow("pro-8", 1133, "arborio"), "Allow about 65–90 minutes, mostly for browning in batches.");
  assert.equal(allow("pro-8", 933, "jasmine"), "Allow about 70–100 minutes, mostly for browning in batches.");
});

test("Version 14 is a complete card in both pots, at every size and for both rices", () => {
  const scaler14 = cardScaler(id, 14);
  for (const vesselId of both) {
    for (const rice of rices) {
      const listed = [...sizes, 200, 333, 334, 1100, 1133, 1134, 933, 934];
      for (const plan of ["tested", "adjusted"]) {
        for (const grams of listed) {
          const label = `risotto v14 ${rice} at ${grams} g, ${plan}, ${vesselId}`;
          const entry = inPot(vesselId, grams, rice, plan);
          assertStagedCard(entry, label);
          assertPotCard(entry, vesselId, cardPot(id, 14), label);
          assert.equal(entry.equipment, `${vessels[vesselId].name} and kitchen scale. A large skillet is optional for browning the mushrooms.`, label);
        }
      }
      for (let grams = 100; grams <= 12000; grams += 41) {
        const label = `risotto v14 ${rice} at ${grams} g, ${vesselId}`;
        const entry = inPot(vesselId, grams, rice);
        assertPotCard(entry, vesselId, cardPot(id, 14), label);
        for (const words of [...entry.ingredients, ...entry.steps, entry.notes, entry.yield, entry.description, scaler14.help(grams, rice, "tested", vesselId)]) {
          assert.doesNotMatch(words, /NaN|undefined|Infinity/, label);
        }
        for (const step of entry.steps) assert.doesNotMatch(plainStep(step), /\d g\b|\b(?:tsp|tbsp|oz)\b|\bUS cups?\b|\bclove/, `${label}: ${plainStep(step)}`);
        // Inside a pot's limit the pot is never past its own largest batch.
        const { count, grams: perBatch } = planBatches(grams, scaler14.batch(rice, vesselId));
        assert.ok(perBatch <= potLimits[vesselId][rice] && perBatch * count > (count - 1) * potLimits[vesselId][rice], label);
        assert.ok(entry.yield.includes("batches") === count > 1, label);
      }
    }
  }
});

test("the card suggests the pot that takes the fewest batches", () => {
  const suggest = (grams, rice = "arborio", owned = both) => suggestCardPot(id, 14, owned, grams, rice);
  const cookedIn6 = (batches) => ({ id: "pro-6", reason: `Both pots take ${batches} as written, and this card has been cooked in the 6-quart Pro.` });
  assert.deepEqual(suggestCardPot(id, 14, both), cookedIn6("one batch"));
  assert.deepEqual(suggest(500), cookedIn6("one batch"));
  assert.deepEqual(suggest(850), cookedIn6("one batch"));
  assert.deepEqual(suggest(900), { id: "pro-8", reason: "The 8-quart Pro takes this in one batch as written. The 6-quart Pro would take two batches." });
  // Jasmine fills the pot sooner, so the 8-quart helps from a smaller harvest.
  assert.deepEqual(suggest(700, "jasmine"), cookedIn6("one batch"));
  assert.equal(suggest(800).id, "pro-6");
  assert.equal(suggest(800, "jasmine").id, "pro-8");
  assert.deepEqual(suggest(1200), cookedIn6("two batches"));
  assert.equal(suggest(1800).id, "pro-8");
  assert.equal(suggest(900, "arborio", ["pro-6"]).id, "pro-6");
  assert.equal(suggest(500, "arborio", ["pro-8"]).id, "pro-8");
  assert.deepEqual(potFit(id, 14, "pro-6", 1800, "arborio"), { count: 3, adjusted: false, cooked: true });
  assert.deepEqual(potFit(id, 14, "pro-8", 1800, "arborio"), { count: 2, adjusted: false, cooked: false });
});

test("the diary shows the pot row with both pots and works the card out for the 8-quart alone", () => {
  const markup = (number, pots) => renderToStaticMarkup(createElement(RecipeCard, {
    recipe: recipe(), version: version(number), canSave: true, onVersion: () => {}, onEdit: () => {}, ...pots ? { pots } : {},
  }));
  // One 6-quart pot: the card opens as Version 13 did, with no pot row.
  const six = markup(14);
  assert.doesNotMatch(six, /id="pot-title"/);
  assert.ok(six.includes("<strong>Equipment</strong> 6-quart Instant Pot Pro and kitchen scale."));

  // Both pots at the 500 g default: the 6-quart is suggested, because the card has been cooked there.
  const two = markup(14, both);
  assert.match(two, /aria-pressed="true">6-quart Pro<span class="pot-suggested"> · suggested<\/span><\/button>/);
  assert.match(two, /aria-pressed="false">8-quart Pro<\/button>/);
  assert.ok(two.includes("Both pots take one batch as written, and this card has been cooked in the 6-quart Pro."));
  assert.doesNotMatch(two, /Not yet cooked in/);
  assert.match(two, /aria-pressed="true">Arborio rice<\/button>/);

  // Only the 8-quart: the same amounts at this size, its own limits, and the notes about estimates.
  const eight = markup(14, ["pro-8"]);
  assert.ok(eight.includes("About 750 g (3⅛ US cups) low-sodium chicken stock"));
  assert.ok(eight.includes("<strong>Equipment</strong> 8-quart Instant Pot Pro and kitchen scale."));
  assert.ok(eight.includes("Above 1,133 g mushrooms, split into equal batches"));
  assert.ok(eight.includes("This card is worked out for the 8-quart Pro, the pot you have."));
  assert.ok(eight.includes("Not yet cooked in the 8-quart Pro. The amounts are worked out from the 6-quart Pro card with the 8-quart’s 500 mL minimum and its fill lines"));
  assert.ok(eight.includes("This is a short cook, so treat the first one in the 8-quart Pro as a trial"));
  assert.doesNotMatch(eight, /pot-suggested/);

  // Earlier versions never show the row.
  assert.doesNotMatch(markup(13, both), /id="pot-title"/);
});
