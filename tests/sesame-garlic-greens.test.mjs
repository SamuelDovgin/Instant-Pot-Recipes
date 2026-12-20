import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GreensCalculator } from "../app/greens-calculator.tsx";
import { RecipeCard } from "../app/diary.tsx";
import { headingTitle, ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { cookTimeLabel, entrySchema, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import { formatGrams } from "../lib/weight.ts";
import { blanchingWaterGrams, formatScaledGreensRecipe, greensRoundGrams, greensRounds, greensRoundsSummary, scaleGreensCard, sesameGarlicGreensId, greensOptions, scaleGreensSeasoning, sesameGarlicGreensRecipe, sesameGarlicGreensStandard, sesameGarlicGreensWithGochugaru, sesameGarlicGreensWithSugarAndVinegar } from "../lib/sesame-garlic-greens.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";

test("250 g matches the supplied seasoning weights and rounded measures", () => {
  const sharedMeasures = ["1¼ tsp", "1 clove", "1¾ tbsp", "1¾ tsp", "⅛ tsp", "⅛ tsp"];
  const references = {
    microgreens: [[7.67, 7.19, 2.5, 10, 5, 1, 0.4], "1¾ tsp", "3–4 min"],
    sprouts: [[7.67, 7.19, 2.5, 10, 5, 0.75, 0.4], "1¾ tsp", "2–3 min"],
    pea: [[9.2, 7.19, 3, 10, 5, 1, 0.4], "2 tsp", "2–3 min"],
  };
  for (const [greens, [weights, oil, boil]] of Object.entries(references)) {
    const seasoning = scaleGreensSeasoning(greens, 250);
    assert.deepEqual(seasoning.map(({ grams }) => grams), weights);
    assert.deepEqual(seasoning.map(({ measure }) => measure), [oil, ...sharedMeasures]);
    assert.equal(greensOptions[greens].boil, boil);
  }
});

test("scales from unrounded grams and uses practical units for small and large batches", () => {
  const [oil, , garlic] = scaleGreensSeasoning("microgreens", 100);
  assert.equal(formatGrams(oil.grams), "3.07 g");
  assert.equal(oil.measure, "⅝ tsp");
  assert.equal(garlic.measure, "½ clove");
  assert.equal(scaleGreensSeasoning("sprouts", 200)[5].measure, "⅛ tsp");
  assert.equal(scaleGreensSeasoning("sprouts", 100)[6].measure, "Small pinch");
  assert.equal(formatGrams(scaleGreensSeasoning("sprouts", 1)[6].grams), "<0.01 g");
  const doubleBatch = scaleGreensSeasoning("pea", 500);
  assert.equal(doubleBatch[0].grams, 18.4);
  assert.equal(doubleBatch[0].measure, "1¼ tbsp");
  assert.equal(doubleBatch[2].measure, "2 cloves");
});

test("copy includes the selected greens, scaled seasonings and open-pot directions", () => {
  const copied = formatScaledGreensRecipe("sprouts", 500);
  assert.match(copied, /500 g raw traditional mung bean sprouts/);
  assert.match(copied, /1\.5 g \(¼ tsp\) fine salt/);
  assert.match(copied, /0\.8 g \(¼ tsp\) MSG/);
  assert.match(copied, /lid off, select Sauté on High/);
  assert.match(copied, /return to a rolling boil\. Start a separate 3-minute timer/);
  assert.match(copied, /thoroughly cooked and tender/);
});

test("Version 2 scales the new seasonings and lighter salt for each type of greens", () => {
  for (const greens of Object.keys(greensOptions)) {
    const reference = scaleGreensSeasoning(greens, 250, 2);
    assert.deepEqual(reference.filter(({ name }) => ["Viet Huong fish sauce", "Gochugaru", "Fine salt"].includes(name)), [
      { name: "Viet Huong fish sauce", grams: 1.5, measure: "¼ tsp" },
      { name: "Gochugaru", grams: 1, measure: "½ tsp" },
      { name: "Fine salt", grams: 0.5, measure: "⅛ tsp" },
    ]);
  }
  const copied = formatScaledGreensRecipe("sprouts", 500, 2);
  assert.match(copied, /3 g \(½ tsp\) Viet Huong fish sauce/);
  assert.match(copied, /2 g \(1 tsp\) gochugaru/);
  assert.match(copied, /1 g \(⅛ tsp\) fine salt/);
});

test("Version 2 card and copy use the same cool rinse and draining directions", () => {
  const copied = formatScaledGreensRecipe("microgreens", 250, 2);
  for (const step of sesameGarlicGreensWithGochugaru.steps) assert.ok(copied.includes(step));
  assert.match(copied, /cool running water for 15–30 seconds.*\n.*Drain for 2–3 minutes.*lightly press out any remaining water/);
  assert.match(copied, /finish with toasted sesame seeds/);
  assert.doesNotMatch(formatScaledGreensRecipe("microgreens", 250, 1), /gochugaru|fish sauce|cool running water/);
});

test("Version 3 restores optional sugar and rice vinegar while preserving Version 2's seasoning", () => {
  for (const greens of Object.keys(greensOptions)) {
    const seasoning = scaleGreensSeasoning(greens, 250, 3);
    const [optional, base] = [
      seasoning.filter(({ name }) => name.endsWith("(optional)")),
      seasoning.filter(({ name }) => !name.endsWith("(optional)")),
    ];
    assert.deepEqual(base, scaleGreensSeasoning(greens, 250, 2));
    assert.deepEqual(optional, [
      { name: "Sugar (optional)", grams: 0.8, measure: "¼ tsp" },
      { name: "Unseasoned rice vinegar (optional)", grams: 2.1, measure: "⅜ tsp" },
    ]);
  }
  const copied = formatScaledGreensRecipe("sprouts", 500, 3);
  assert.match(copied, /1\.6 g \(⅜ tsp\) sugar \(optional\)/);
  assert.match(copied, /4\.2 g \(⅞ tsp\) unseasoned rice vinegar \(optional\)/);
  assert.match(copied, /Stir in the sugar and unseasoned rice vinegar if using/);
  assert.match(copied, /cool running water for 15–30 seconds/);
});

test("Version 4 scales the preferred salt and MSG totals and reserves vinegar for after tasting", () => {
  for (const greens of Object.keys(greensOptions)) {
    const amounts = Object.fromEntries(scaleGreensSeasoning(greens, 250, 4).map(({ name, grams }) => [name, grams]));
    assert.equal(amounts["Fine salt"], 1);
    assert.equal(amounts.MSG, 0.9);
    assert.equal(amounts[greens === "microgreens" ? "Sugar" : "Sugar (optional)"], 0.8);
    assert.equal(amounts["Unseasoned rice vinegar (optional)"], 2.1);
    assert.equal(amounts["Viet Huong fish sauce"], 1.5);
    assert.equal(amounts.Gochugaru, 1);
  }
  const copied = formatScaledGreensRecipe("microgreens", 500, 4);
  assert.match(copied, /2 g \(⅜ tsp\) fine salt/);
  assert.match(copied, /1\.8 g \(½ tsp\) MSG/);
  assert.match(copied, /Stir in the sugar\. Toss .*Taste .*after tasting, toss again with the unseasoned rice vinegar/);
  assert.match(formatScaledGreensRecipe("sprouts", 250, 4), /Stir in the sugar if using/);
  assert.ok(sesameGarlicGreensStandard.ingredients.includes("1 g (about ⅛ tsp) fine salt"));
  assert.ok(sesameGarlicGreensStandard.ingredients.includes("0.9 g (about ¼ tsp) MSG"));
});

test("ingredient checklists include the calculator's seasoning weights for each saved formula", () => {
  const entries = [
    sesameGarlicGreensRecipe,
    sesameGarlicGreensWithGochugaru,
    sesameGarlicGreensWithSugarAndVinegar,
    sesameGarlicGreensStandard,
  ];
  for (const [index, entry] of entries.entries()) {
    const weights = scaleGreensSeasoning("microgreens", 250, index + 1);
    assert.deepEqual(
      entry.ingredients.slice(2).map((row) => row.match(/^(?:About )?([\d.]+ g)/)?.[1]),
      weights.map(({ grams }) => formatGrams(grams)),
    );
  }
  assert.ok(sesameGarlicGreensStandard.ingredients.includes("About 1 g (½ tsp) gochugaru"));
  assert.ok(sesameGarlicGreensStandard.ingredients.includes("0.8 g (about ¼ tsp) sugar"));
});

test("Version 6 opens on staged soybean sprouts and keeps Version 5 and the earlier versions available", () => {
  const recipe = searchRecipes(starterRecipes, "soybean sprouts").find(({ id }) => id === sesameGarlicGreensId);
  assert.deepEqual(recipe.versions.map(({ number }) => number), [1, 2, 3, 4, 5, 6]);
  assert.equal(recipe.versions[3].entry, sesameGarlicGreensStandard);
  const { entry, publishedOn } = recipe.versions[4];
  assert.equal(publishedOn, "2026-12-11");
  assert.deepEqual(entry, scaleGreensCard("soybean", 250));
  assert.equal(cookTimeLabel(entry), "4–5 min");
  assert.equal(entry.pressure, "Not applicable");
  assert.match(entry.change, /soybean sprouts/);
  assert.deepEqual(scaleGreensSeasoning("soybean", 250, 5), scaleGreensSeasoning("sprouts", 250, 4));

  const staged = recipe.versions.at(-1);
  assert.equal(staged.publishedOn, "2026-12-20");
  assert.deepEqual(staged.entry, scaleGreensCard("soybean", 250, 6));
  assert.equal(cookTimeLabel(staged.entry), "4–5 min");
  assert.match(staged.entry.change, /^December 20, 2026: /);
  assert.ok(staged.entry.change.length <= 500);
});

test("soybean sprout cleaning, timing and seasoning travel with the scaled copy", () => {
  const copy = formatScaledGreensRecipe("soybean", 500, 5);
  assert.match(copy, /500 g .*raw soybean sprouts, weighed after rinsing and draining/);
  assert.match(copy, /20 g .*scallions.*2 small stalks/);
  assert.match(copy, /1\.8 g .*MSG/);
  assert.match(copy, /loose skins.*yellow heads.*thin roots/);
  assert.match(copy, /cool running water without soap.*weigh the raw sprouts/);
  assert.match(copy, /rolling boil.*4–5 minutes.*thoroughly cooked.*heads are tender/);
  assert.doesNotMatch(copy, /3-minute timer|mung bean microgreens/);
});

test("the Version 5 settings, checklist, directions and copy agree for every option", () => {
  for (const [greens, { boil }] of Object.entries(greensOptions)) {
    const card = scaleGreensCard(greens, 375);
    entrySchema.parse(card);
    assert.equal(cookTimeLabel(card), boil);
    const copy = formatScaledGreensRecipe(greens, 375, 5);
    for (const line of [...card.ingredients, ...card.steps]) assert.ok(copy.includes(line), line);
    if (greens !== "soybean") {
      assert.doesNotMatch(copy, /yellow heads/);
      assert.deepEqual(scaleGreensSeasoning(greens, 375, 5), scaleGreensSeasoning(greens, 375, 4));
    }
  }
});

// Version 6 (December 20, 2026) groups the list by stage and opens every amount from the directions.
const stagedWeights = [20, 100, 150, 250, 300, 500, 1000, 5000];
const gramsOf = (line) => line.startsWith("Under ") ? 0 : Number(line.match(/^(?:About )?([\d,.]+) g\b/)[1].replace(/,/g, ""));
const lineFor = (lines, keyword) => lines.find((line) => line.toLowerCase().includes(keyword));
const keywords = ["raw ", "water to start", "sesame oil", "soy sauce", "fish sauce", "garlic", "scallions", "sesame seeds", "gochugaru", "sugar", "rice vinegar", "fine salt", "msg"];

test("Version 6 cooks Version 5's soybean sprouts and changes only the layout and the round limit", () => {
  const v5 = scaleGreensCard("soybean", 250, 5);
  const v6 = scaleGreensCard("soybean", 250, 6);
  for (const key of Object.keys(v5)) {
    if (["ingredients", "steps", "notes", "change"].includes(key)) continue;
    assert.deepEqual(v6[key], v5[key], key);
  }
  assert.equal(v6.steps.length, v5.steps.length);
  v6.steps.forEach((step, index) => {
    if (index === 4) return;
    assert.equal(plainStep(step), v5.steps[index], `step ${index + 1}`);
  });
  assert.equal(plainStep(v6.steps[4]), "Add the sprouts, and work in smaller rounds if they don’t stay submerged. Start a separate timer when the water returns to a rolling boil. Boil uncovered for about 4–5 minutes, longer if needed, until the sprouts are thoroughly cooked and the yellow heads are tender. Rinsing alone cannot make raw sprouts safe. Time each round separately.");
  assert.ok(v6.notes.startsWith(v5.notes));
  assert.deepEqual(ingredientGroups(v6.ingredients).map(({ title, lines }) => [title, lines.length]), [["Blanch", 2], ["Dressing", 9], ["Finish", 2]]);
});

test("Version 6 keeps Version 5's gram weights for every type and weight", () => {
  for (const greens of Object.keys(greensOptions)) {
    for (const grams of stagedWeights) {
      const label = `${greens} ${grams} g`;
      const old = scaleGreensCard(greens, grams, 5).ingredients;
      const next = ingredientLines(scaleGreensCard(greens, grams, 6).ingredients);
      assert.equal(next.length, old.length, label);
      for (const keyword of keywords) {
        const [before, after] = [lineFor(old, keyword), lineFor(next, keyword)];
        assert.ok(before && after, `${label}: ${keyword}`);
        const [a, b] = [gramsOf(before), gramsOf(after)];
        assert.ok(Math.abs(a - b) <= (Math.max(a, b) < 20 ? 0.11 : 0.51), `${label}: ${before} vs ${after}`);
      }
    }
  }
  // The 250 g measures are Version 5's, apart from the dropped "about" and the grams.
  const measureOf = (line) => line.replace(/^About /, "").replace(/ \(about /, " (").replace(/^[\d,.]+ g/, "");
  for (const greens of Object.keys(greensOptions)) {
    const old = scaleGreensCard(greens, 250, 5).ingredients;
    const next = ingredientLines(scaleGreensCard(greens, 250, 6).ingredients);
    for (const keyword of keywords.slice(2)) assert.equal(measureOf(lineFor(next, keyword)), measureOf(lineFor(old, keyword)), `${greens} ${keyword}`);
  }
});

test("Version 6 lists the stages and every ingredient is a tap away for every type and weight", () => {
  for (const greens of Object.keys(greensOptions)) {
    for (const grams of stagedWeights) {
      const card = scaleGreensCard(greens, grams, 6);
      assertStagedCard(card, `Version 6 ${greens} at ${grams} g`);
      assert.deepEqual(ingredientGroups(card.ingredients).map(({ title }) => title), ["Blanch", "Dressing", "Finish"]);
      assert.equal(mentionedLines(card.steps.find((step) => step.startsWith("Mix "))).length, 11, `${greens} ${grams} g dressing, sugar, seeds, and vinegar`);
      assert.equal(cookTimeLabel(card), greensOptions[greens].boil);
    }
  }
  const card = scaleGreensCard("soybean", 250, 6);
  const groups = Object.fromEntries(ingredientGroups(card.ingredients).map(({ title, lines }) => [title, lines]));
  // The cleaning and draining steps open nothing. The blanching and dressing steps open what the cook adds.
  assert.deepEqual(card.steps.map((step) => mentionedLines(step)), [
    [], [], [groups.Blanch[0]], [groups.Blanch[1]], [groups.Blanch[0]], [], [], [...groups.Dressing, ...groups.Finish], [],
  ]);
  assert.deepEqual(ingredientLines(card.ingredients).slice(0, 2), [
    "250 g (about 8.8 oz) raw soybean sprouts, weighed after rinsing and draining",
    "1,420 g (6 US cups) water to start, or enough to cover the greens comfortably",
  ]);
  assert.ok(card.ingredients.includes("7.7 g (1¾ tsp) toasted sesame oil"));
  assert.ok(card.ingredients.includes("About 1.5 g (¼ tsp) Viet Huong fish sauce"));
  assert.ok(card.ingredients.includes("1 g (⅛ tsp) fine salt"));
  assert.ok(card.ingredients.includes("About 2.1 g (⅜ tsp) unseasoned rice vinegar (optional)"));
  assert.ok(scaleGreensCard("microgreens", 250, 6).ingredients.includes("0.8 g (¼ tsp) sugar"), "mung bean microgreens always take the sugar");
});

test("Version 6 counts the blanching rounds in the directions, keeps the water fixed, and gives round sizes in grams", () => {
  assert.equal(greensRoundGrams, 250);
  assert.equal(blanchingWaterGrams, 1420);
  assert.deepEqual([20, 100, 250].map((grams) => greensRounds(grams).count), [1, 1, 1]);
  assert.deepEqual([251, 300, 500, 501, 1000, 5000].map((grams) => greensRounds(grams).count), [2, 2, 2, 3, 4, 20]);
  assert.equal(greensRounds(300).grams, 150);

  for (const greens of Object.keys(greensOptions)) {
    const blanch = (grams) => plainStep(scaleGreensCard(greens, grams, 6).steps.find((step) => /rounds?\b/.test(plainStep(step)) && /boil/.test(step)));
    for (const grams of [20, 100, 250]) {
      assert.match(blanch(grams), /smaller rounds/, `${greens} ${grams} g`);
      assert.doesNotMatch(blanch(grams), /equal rounds/, `${greens} ${grams} g stays one round`);
    }
    assert.match(blanch(300), /^Divide the (?:sprouts|greens) into two equal rounds and keep the rounds that are waiting in the refrigerator\. Add the first round/, greens);
    assert.match(blanch(1000), /^Divide the (?:sprouts|greens) into four equal rounds/, greens);
    assert.match(blanch(1000), /Lift each finished round into the colander\. Add the next round and start its own timer when the water returns to a rolling boil\.$/, greens);
    for (const grams of [20, 250, 300, 1000, 5000]) {
      const card = scaleGreensCard(greens, grams, 6);
      assert.ok(card.ingredients.includes(`1,420 g (6 US cups) water to start, or enough to cover the greens comfortably`), `${greens} ${grams} g water stays fixed`);
      assert.doesNotMatch(card.steps.map(plainStep).join("\n"), /\d\s*(?:g|oz|lb)\b/, `${greens} ${grams} g leaves the round sizes to the calculator and notes`);
      assert.equal("batch" in card, false, "blanching rounds share one prep");
      assert.match(card.notes, /The water stays at 1,420 g \(6 US cups\) at any weight\. One round is up to 250 g \(8\.8 oz\)/);
      assert.equal(/This amount takes \w+ rounds of about/.test(card.notes), grams > 250, `${greens} ${grams} g`);
    }
  }
  assert.match(scaleGreensCard("soybean", 1000, 6).notes, /This amount takes four rounds of about 250 g \(8\.8 oz\) each, so allow the return to a boil and the 4–5 min boil for every round\./);
  assert.deepEqual([100, 250, 300, 1000].map(greensRoundsSummary), ["One round, up to 250 g (8.8 oz)", "One round, up to 250 g (8.8 oz)", "2 rounds of about 150 g (5.3 oz)", "4 rounds of about 250 g (8.8 oz)"]);
  assert.match(plainStep(scaleGreensCard("soybean", 1000, 6).steps[5]), /^Press Cancel after the last round\. Rinse each round under cool running water for 15–30 seconds/);
});

test("the Version 6 copy lists the stages, every ingredient line, and every plain step for each type", () => {
  for (const greens of Object.keys(greensOptions)) {
    for (const grams of [250, 300, 1000]) {
      const card = scaleGreensCard(greens, grams, 6);
      const copy = formatScaledGreensRecipe(greens, grams, 6);
      for (const line of ingredientLines(card.ingredients)) assert.ok(copy.includes(line), line);
      card.steps.forEach((step, index) => assert.ok(copy.includes(`${index + 1}. ${plainStep(step)}`), step));
      for (const title of ["Blanch", "Dressing", "Finish"]) assert.match(copy, new RegExp(`^${title}$`, "m"));
      assert.doesNotMatch(copy, /\{\{|\}\}|## /);
      assert.equal(headingTitle(copy.split("\n")[2]), undefined);
    }
  }
  assert.match(formatScaledGreensRecipe("microgreens", 250, 6), /Stir in the sugar\./);
  assert.match(formatScaledGreensRecipe("soybean", 250, 6), /Stir in the sugar if using\./);
});

test("the Version 6 calculator and card show the table, the stages, and the tappable ingredients", () => {
  const recipe = starterRecipes.find(({ id }) => id === sesameGarlicGreensId);
  const calculator = renderToStaticMarkup(createElement(GreensCalculator, {
    version: 6, greens: "soybean", setGreens() {}, weight: "300", setWeight() {}, onReset() {},
  }));
  assert.match(calculator, /Soybean sprouts/);
  assert.match(calculator, /<th scope="row">Toasted sesame oil<\/th><td>9\.2 g<\/td><td>2 tsp<\/td>/);
  assert.match(calculator, /<th scope="row">Minced garlic<\/th><td>3 g<\/td><td>1 clove<\/td>/);
  assert.match(calculator, /Nearest 0\.1 g below 20 g, whole grams from 20 g/);
  assert.match(calculator, /<div><dt>Blanching<\/dt><dd>2 rounds of about 150 g \(5\.3 oz\)<\/dd><\/div>/);
  const old = renderToStaticMarkup(createElement(GreensCalculator, {
    version: 5, greens: "soybean", setGreens() {}, weight: "300", setWeight() {}, onReset() {},
  }));
  assert.match(old, /<th scope="row">Toasted sesame oil<\/th><td>9\.2 g<\/td><td>2 tsp<\/td>/);
  assert.match(old, /Nearest 0\.01 g/);
  assert.doesNotMatch(old, /<dt>Blanching<\/dt>/, "Version 5's calculator is unchanged");

  const markup = renderToStaticMarkup(createElement(RecipeCard, {
    recipe, version: recipe.versions.at(-1), canSave: true, onVersion: () => {}, onEdit: () => {},
  }));
  assert.ok(markup.includes('id="greens-weight"'), "the greens calculator");
  for (const title of ["Blanch", "Dressing", "Finish"]) assert.ok(markup.includes(`<div class="ingredient-group"><h4>${title}</h4>`), title);
  assert.match(markup, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the sesame oil, soy sauce, fish sauce, garlic, scallions, gochugaru, salt, and MSG<\/span>/);
  assert.doesNotMatch(markup, /Batch plan|batch-badge/);
});
