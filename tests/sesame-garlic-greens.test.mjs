import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GreensCalculator } from "../app/greens-calculator.tsx";
import { RecipeCard } from "../app/diary.tsx";
import { cardPot, potFit, suggestCardPot } from "../lib/card-pots.ts";
import { headingTitle, ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { cookTimeLabel, entrySchema, latest, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import { formatGrams } from "../lib/weight.ts";
import { blanchingWaterGrams, formatScaledGreensRecipe, greensCookedIn, greensPotSamples, greensRoundGrams, greensRounds, greensRoundsSummary, scaleGreensCard, sesameGarlicGreensId, greensOptions, scaleGreensSeasoning, sesameGarlicGreensRecipe, sesameGarlicGreensStandard, sesameGarlicGreensWithGochugaru, sesameGarlicGreensWithSugarAndVinegar } from "../lib/sesame-garlic-greens.ts";
import { assertPotCard, assertPotWording } from "./helpers/pot-card.mjs";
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
  assert.deepEqual(recipe.versions.slice(0, 6).map(({ number }) => number), [1, 2, 3, 4, 5, 6]);
  assert.equal(recipe.versions[3].entry, sesameGarlicGreensStandard);
  const { entry, publishedOn } = recipe.versions[4];
  assert.equal(publishedOn, "2026-12-11");
  assert.deepEqual(entry, scaleGreensCard("soybean", 250));
  assert.equal(cookTimeLabel(entry), "4–5 min");
  assert.equal(entry.pressure, "Not applicable");
  assert.match(entry.change, /soybean sprouts/);
  assert.deepEqual(scaleGreensSeasoning("soybean", 250, 5), scaleGreensSeasoning("sprouts", 250, 4));

  const staged = recipe.versions[5];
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
    recipe, version: recipe.versions[5], canSave: true, onVersion: () => {}, onEdit: () => {},
  }));
  assert.ok(markup.includes('id="greens-weight"'), "the greens calculator");
  for (const title of ["Blanch", "Dressing", "Finish"]) assert.ok(markup.includes(`<div class="ingredient-group"><h4>${title}</h4>`), title);
  assert.match(markup, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the sesame oil, soy sauce, fish sauce, garlic, scallions, gochugaru, salt, and MSG<\/span>/);
  assert.doesNotMatch(markup, /Batch plan|batch-badge/);
});

// Version 7 (December 24, 2026) is Version 6 in the pot the cook picks. The lid stays off, so there is
// no liquid minimum or fill line to work out, and the 8-quart keeps the tested water and round.
const both = ["pro-6", "pro-8"];
const greensRecipe = () => starterRecipes.find(({ id }) => id === sesameGarlicGreensId);
const versionOf = (number) => greensRecipe().versions.find((version) => version.number === number);
const cardMarkup = (version, pots) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: greensRecipe(), version, canSave: true, onVersion: () => {}, onEdit: () => {}, ...pots ? { pots } : {},
}));
const calculator = (version, greens, grams, vessel) => renderToStaticMarkup(createElement(GreensCalculator, {
  version, vessel, greens, setGreens() {}, weight: String(grams), setWeight() {}, onReset() {},
}));
const testedRound = " The 250 g round is what the card was developed with, not the most the 8-quart pot holds.";

test("Version 7 is the latest card, keeps Version 6 in the dropdown, and changes only the version note", () => {
  const seven = latest(greensRecipe());
  assert.equal(seven.number, 7);
  assert.equal(seven.publishedOn, "2026-12-24");
  assert.equal(seven.entry.change, "December 24, 2026: Added the pot choice. The card now covers the 6-quart and the 8-quart Instant Pot Pro. The lid stays off, so no liquid minimum or fill line applies, and the 8-quart keeps the same seasonings, boiling times, 1,420 g of water, and 250 g blanching round. Those figures are carried over from the 6-quart and stay estimates until an 8-quart cook is recorded. In the 6-quart the card is unchanged.");
  assert.equal(versionOf(6).publishedOn, "2026-12-20");
  assert.deepEqual({ ...seven.entry, change: "" }, { ...versionOf(6).entry, change: "" });
  assert.deepEqual(seven.entry, scaleGreensCard("soybean", 250, 7, "pro-6"));
  // Nothing is sealed, so there is no thin liquid to check, and rounds share one prep, so no pot limit.
  const { cooked, thinLiquid, limit } = cardPot(sesameGarlicGreensId, 7);
  assert.deepEqual([cooked, thinLiquid, limit], [greensCookedIn, undefined, undefined]);
  assert.deepEqual(greensCookedIn, ["pro-6"]);
  assert.equal(cardPot(sesameGarlicGreensId, 6), undefined);
});

test("in the 6-quart Version 7 reads exactly as Version 6 for every type and weight", () => {
  const weights = [...stagedWeights];
  for (let grams = 5; grams <= 3000; grams += 37) weights.push(grams);
  for (const greens of Object.keys(greensOptions)) {
    for (const grams of weights) {
      const label = `${greens} ${grams} g`;
      const six = { ...scaleGreensCard(greens, grams, 6), change: "" };
      assert.deepEqual({ ...scaleGreensCard(greens, grams, 7), change: "" }, six, label);
      assert.deepEqual({ ...scaleGreensCard(greens, grams, 7, "pro-6"), change: "" }, six, label);
      assert.equal(formatScaledGreensRecipe(greens, grams, 7, "pro-6"), formatScaledGreensRecipe(greens, grams, 6), label);
      assert.equal(calculator(7, greens, grams, "pro-6"), calculator(6, greens, grams), label);
    }
  }
  // So does the whole page, apart from the version menu and the version note.
  const page = (version) => cardMarkup(version).replace(/<select[\s\S]*?<\/select>/, "").replace(/<div class="version-note">[\s\S]*?<\/div>/, "");
  assert.equal(page(versionOf(7)), page(versionOf(6)));
  // Versions 5 and 6 don't take a pot.
  for (const version of [5, 6]) assert.deepEqual(scaleGreensCard("soybean", 500, version, "pro-8"), scaleGreensCard("soybean", 500, version));
});

test("the 8-quart card changes only where it names the pot, and keeps the tested water and round", () => {
  for (const greens of Object.keys(greensOptions)) {
    for (const grams of stagedWeights) {
      const label = `Version 7 ${greens} at ${grams} g`;
      const six = scaleGreensCard(greens, grams, 7, "pro-6");
      const eight = scaleGreensCard(greens, grams, 7, "pro-8");
      for (const [vesselId, card] of [["pro-6", six], ["pro-8", eight]]) {
        assertStagedCard(card, `${label}, ${vesselId}`);
        assertPotCard(card, vesselId, cardPot(sesameGarlicGreensId, 7), `${label}, ${vesselId}`);
      }
      assert.equal(eight.equipment, "8-quart Instant Pot Pro, large bowl, colander, kitchen scale and slotted spoon or tongs");
      assert.ok(eight.notes.includes(testedRound), label);
      // Everything else is the 6-quart card: amounts, program, boiling time, directions, and rounds.
      assert.deepEqual({ ...eight, equipment: six.equipment, notes: eight.notes.replace(testedRound, "") }, six, label);
      // The copied recipe and the calculator never name a pot, so they read the same in both.
      assert.equal(formatScaledGreensRecipe(greens, grams, 7, "pro-8"), formatScaledGreensRecipe(greens, grams, 7, "pro-6"), label);
      const help = calculator(7, greens, grams, "pro-8");
      assert.equal(help, calculator(7, greens, grams, "pro-6"), label);
      for (const vesselId of both) assertPotWording(help.replace(/<[^>]+>/g, " "), vesselId, `${label}, calculator`);
    }
  }
  const kilo = scaleGreensCard("soybean", 1000, 7, "pro-8");
  assert.ok(kilo.ingredients.includes("1,420 g (6 US cups) water to start, or enough to cover the greens comfortably"));
  assert.match(plainStep(kilo.steps[4]), /^Divide the sprouts into four equal rounds/);
  assert.match(kilo.notes, /One round is up to 250 g \(8\.8 oz\) of greens, the amount this card was developed with in that water\./);
  assert.match(kilo.notes, /The 250 g round is what the card was developed with, not the most the 8-quart pot holds\. This amount takes four rounds of about 250 g/);
  assert.deepEqual([kilo.program, kilo.pressure, cookTimeLabel(kilo)], ["Sauté · High", "Not applicable", "4–5 min"]);
});

test("the pot samples cover every type at a small, the default, and a large weight, with the calculator's rounds", () => {
  for (const vesselId of both) {
    const samples = greensPotSamples(vesselId);
    assert.deepEqual(samples.map(({ entry }) => entry.yield), Object.values(greensOptions).flatMap(({ name }) =>
      ["100 g", "250 g", "300 g", "1,000 g"].map((grams) => `${grams} raw ${name.toLowerCase()}`)));
    assert.deepEqual(samples.slice(0, 4).map(({ help }) => help), [100, 250, 300, 1000].map(greensRoundsSummary));
    assert.deepEqual(samples.find(({ label }) => label === "250 g of soybean sprouts").entry, scaleGreensCard("soybean", 250, 7, vesselId));
  }
  assert.deepEqual(greensPotSamples("pro-6").find(({ label }) => label === "250 g of soybean sprouts").entry, versionOf(7).entry);
});

test("Version 7 suggests the 6-quart it was cooked in at any weight, because rounds share one dressing", () => {
  for (const grams of [undefined, 100, 250, 1000]) {
    assert.deepEqual(suggestCardPot(sesameGarlicGreensId, 7, both, grams), {
      id: "pro-6", reason: "The pot doesn’t change the batches on this card, and it is written for the 6-quart Pro.",
    });
    assert.deepEqual(potFit(sesameGarlicGreensId, 7, "pro-8", grams), { count: 1, adjusted: false, cooked: false, fixed: true });
  }
  assert.equal(suggestCardPot(sesameGarlicGreensId, 7, ["pro-8"], 1000).id, "pro-8");
  assert.equal(suggestCardPot(sesameGarlicGreensId, 6, both), undefined);
});

test("the diary shows the pot row with both pots and names the 8-quart when it is the only one", () => {
  // One 6-quart pot: the card opens as Version 6 did, with no pot row.
  const six = cardMarkup(versionOf(7));
  assert.doesNotMatch(six, /id="pot-title"/);
  assert.ok(six.includes("<strong>Equipment</strong> 6-quart Instant Pot Pro, large bowl"));

  // Both pots: the 6-quart is suggested, above the settings and the calculator.
  const two = cardMarkup(versionOf(7), both);
  assert.match(two, /<h3 id="pot-title">Pot<\/h3>/);
  assert.match(two, /aria-pressed="true">6-quart Pro<span class="pot-suggested"> · suggested<\/span><\/button>/);
  assert.match(two, /aria-pressed="false">8-quart Pro<\/button>/);
  assert.ok(two.includes("<strong>Equipment</strong> 6-quart Instant Pot Pro, large bowl"));
  assert.doesNotMatch(two, /Not yet cooked in|not the most the \d-quart pot holds/);
  assert.ok(two.indexOf('id="pot-title"') < two.indexOf('id="settings-title"'));
  assert.ok(two.indexOf('id="settings-title"') < two.indexOf('id="greens-calculator-title"'));

  // Only the 8-quart: the same recipe, its name, and the note for a card that never seals the lid.
  const eight = cardMarkup(versionOf(7), ["pro-8"]);
  assert.ok(eight.includes("This card is worked out for the 8-quart Pro, the pot you have."));
  assert.ok(eight.includes("Not yet cooked in the 8-quart Pro. The recipe is the same as in the 6-quart Pro, and the times are estimates. Record the first cook in a new version."));
  assert.ok(eight.includes("<strong>Equipment</strong> 8-quart Instant Pot Pro, large bowl"));
  assert.ok(eight.includes("1,420 g (6 US cups) water to start"));
  assert.ok(eight.includes(testedRound));
  assert.ok(eight.includes("<dd>One round, up to 250 g (8.8 oz)</dd>"));
  assert.doesNotMatch(eight, /This is a short cook|before sealing|\b(?:375|500) mL\b/);
});
