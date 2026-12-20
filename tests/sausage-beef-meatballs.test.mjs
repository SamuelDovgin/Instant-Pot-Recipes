import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardScaler } from "../lib/card-scalers.ts";
import { cloveRange, eggCount, gramRange } from "../lib/kitchen-measures.ts";
import { ingredientGroups, ingredientLines, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import { sausageBeefMeatballsDraft } from "../lib/sausage-beef-meatballs-draft.ts";
import {
  crispiLoadCount, meatballCount, meatballReferenceGrams, meatballServings, quarterCupMeatballCount, sausageBeefMeatballsId,
  scaleQuarterCupMeatballs, scaleSausageBeefMeatballs, scaleSausageBeefMeatballsByStage, scaleSausageBeefMeatballsWithPasta,
} from "../lib/sausage-beef-meatballs.ts";
import { gramsPerPound } from "../lib/weight.ts";
import { assertStagedCard } from "./helpers/staged-card.mjs";

const recipe = () => starterRecipes.find(({ id }) => id === sausageBeefMeatballsId);
const version = (number) => recipe().versions.find((item) => item.number === number);
const first = () => version(1).entry;
const card = () => latest(recipe()).entry;
const scaler = (number = 2) => cardScaler(sausageBeefMeatballsId, number);
const markup = (shown = latest(recipe())) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: recipe(), version: shown, canSave: true, onVersion: () => {}, onEdit: () => {},
}));
const step = (entry, label) => {
  const found = entry.steps.find((line) => line.startsWith(label));
  assert.ok(found, label);
  return found;
};
const ending = (lines, text) => {
  const found = lines.find((line) => line.endsWith(text));
  assert.ok(found, text);
  return found;
};
const leadingGrams = (line) => Number(line.match(/^(?:About )?([\d,.]+)/)[1].replace(/,/g, ""));
const pounds = (amount) => amount * gramsPerPound;

test("Version 1 is the April 28 recipe, grams first, for the Ninja Crispi", () => {
  const { versions } = recipe();
  assert.deepEqual(versions.map(({ number, publishedOn }) => [number, publishedOn]), [[1, "2026-12-17"], [2, "2026-12-17"], [3, "2026-12-20"], [4, "2026-12-20"]]);
  const entry = first();
  assert.ok(entrySchema.safeParse(entry).success);
  assert.equal(entry.title, "Italian Sausage & Beef Meatballs — Ninja Crispi");
  assert.deepEqual([entry.cookingMethod, entry.program, entry.temperature, entry.pressure, entry.release, entry.keepWarm],
    ["Other", "Air Fry", undefined, "Not applicable", "Not applicable", "Not applicable"]);
  assert.deepEqual([entry.minutes, entry.maxMinutes], [16, 18]);
  assert.equal(entry.yield, "About 70–75 meatballs (2 tbsp, about 30 g each)");
  assert.deepEqual(entry.ingredients, [
    "454 g (1 lb) hot Italian sausage, casings removed",
    "1,021 g (2.25 lb) ground beef",
    "About 150 g (3 large eggs, without shells)",
    "About 162 g (1½ US cups) dry breadcrumbs, or about 90 g (1½ US cups) panko",
    "183 g (¾ US cup) milk",
    "About 100 g (1 US cup) grated Parmesan",
    "About 15–18 g (5–6 cloves) garlic, minced",
    "About 110 g (¾ medium) onion, finely minced",
    "About 11 g (3 tbsp) fresh parsley, chopped",
    "About 1.8 g (1½ tsp) Italian seasoning",
    "About 1.7 g (¾ tsp) ground black pepper",
    "3–4.5 g (½–¾ tsp) iodized table salt",
    "About 125 g (½ US cup) marinara sauce per serving, or as needed",
    "About 56 g (2 oz) dry pasta per serving, or as needed",
  ]);
  assert.match(step(entry, "Soak the breadcrumbs."), /the breadcrumbs and 183 g \(¾ US cup\) milk/);
  assert.match(step(entry, "Shape."), /about 70–75 meatballs of about 1½ inches, using roughly 2 tbsp \(about 30 g\)/);
  assert.match(step(entry, "Make ahead (optional)."), /the night before\. Cover it tightly and refrigerate at 40°F \(4°C\) or below/);
  assert.match(entry.change, /^Added the April 28, 2026 Ninja Crispi recipe/);
  assert.equal(entry.draft, sausageBeefMeatballsDraft);
  assert.match(entry.draft, /^I found your latest meatball recipe from April 28, 2026/);
  assert.match(entry.draft, /consistently portion them into two-tablespoon meatballs\.$/);
  assert.doesNotMatch(entry.draft, /\n\n\n/);
});

test("Version 2 rolls 55–70 g meatballs, 16–20 to a Crispi load, from the same amounts", () => {
  const entry = version(2).entry;
  assert.ok(entrySchema.safeParse(entry).success);
  for (const key of ["title", "category", "cookingMethod", "program", "mode", "minutes", "maxMinutes", "finish", "equipment", "ingredients", "draft"]) {
    assert.deepEqual(entry[key], first()[key], key);
  }
  assert.equal(entry.yield, "About 32–40 meatballs (55–70 g, about ¼ cup each)");
  assert.match(entry.description, /^Hot Italian sausage and ground beef meatballs, about 2 inches across,.*air-fried in the Ninja Crispi 16–20 at a time/);
  assert.equal(step(entry, "Shape."), "Shape. Roll about 32–40 meatballs of about 2 inches, using 55–70 g (about ¼ cup) of the mixture for each.");
  assert.match(step(entry, "Air fry."), /single layer on the crisper plate in the glass container, 16–20 to a load\. This batch takes 2 loads, so keep the meatballs that are waiting in the refrigerator\./);
  assert.match(step(entry, "Flip and finish."), /they’re done at 160°F \(71°C\)\. If they aren’t there yet, Air Fry 2 minutes more and check again\.$/);
  assert.match(step(entry, "Between loads."), /let the container cool before the next load of chilled meatballs goes in\.$/);
  assert.match(entry.notes, /Size: 55–70 g \(about ¼ cup\) of the mixture rolls into a meatball about 2 inches across, and a Crispi load holds 16–20 of them, so this batch makes about 32–40 meatballs in 2 loads\./);
  assert.match(entry.notes, /The meatballs stay at 55–70 g and each load still takes 16–18 minutes/);
  assert.match(entry.notes, /The pasted recipe called for 1½-inch meatballs of about 2 tbsp, which would make about twice as many/);
  assert.doesNotMatch([entry.yield, ...entry.steps, entry.notes].join("\n"), /2 tbsp \(about 30 g\)|70–75/);
  assert.match(entry.change, /^Changed to the size you roll: 55–70 g \(about ¼ cup\) per meatball, about 2 inches across, with 16–20 in each Crispi load\. The 3\.25 lb batch makes 32–40 in 2 loads/);
});

test("the settings, directions, and notes agree on 12 + 4–6 minutes on Air Fry and 160°F", () => {
  const timing = {
    1: /16–18 minutes per Crispi load plus time for the glass to cool between loads/,
    2: /then 2 loads of 16–18 minutes each in the Crispi, with time for the glass to cool between them/,
  };
  for (const number of [1, 2]) {
    const entry = version(number).entry;
    assert.equal(entry.finish, "Flip at 12 min, then 4–6 min more. Done at 160°F (71°C).");
    assert.match(entry.description, /16–18 minutes per Crispi load/);
    assert.match(step(entry, "Air fry."), /single layer on the crisper plate.*press MODE to select Air Fry, set 12 minutes, and press START\/POWER\.$/);
    const flip = step(entry, "Flip and finish.");
    assert.match(flip, /lift off the PowerPod and flip the meatballs/);
    assert.match(flip, /Air Fry 4–6 minutes more, for 16–18 minutes in all/);
    assert.match(flip, /they’re done at 160°F \(71°C\)/);
    assert.match(step(entry, "Between loads."), /says not to add cool or cold food to hot glassware, so let the container cool/);
    assert.match(step(entry, "Simmer and serve."), /simmer gently for 5–10 minutes\. Serve over pasta with extra Parmesan\.$/);
    assert.match(entry.notes, timing[number]);
    // The Crispi's Air Fry has no temperature setting, so the card names none.
    const text = [entry.description, entry.finish, ...entry.steps, entry.notes].join("\n");
    assert.deepEqual([...new Set(text.match(/\d+°F/g))].sort(), ["160°F", "40°F"], `Version ${number}`);
    const html = markup(version(number));
    assert.ok(html.includes("Cooking settings"));
    assert.ok(!html.includes(">Temperature<"));
  }
});

test("each version's weight input starts at 3.25 lb and reproduces its card", () => {
  for (const number of [1, 2]) {
    const input = scaler(number);
    assert.equal(input.defaultGrams, pounds(3.25));
    assert.equal(input.defaultUnit, "lb");
    assert.deepEqual(input.presets, { g: [907, 1361, 1475, 1814], lb: [2, 3, 3.25, 4] });
    for (const [key, value] of Object.entries(input.scale(input.defaultGrams))) assert.deepEqual(version(number).entry[key], value, `Version ${number} ${key}`);
    // The gram preset is the card's 454 g of sausage plus 1,021 g of beef.
    assert.deepEqual(input.scale(1475), input.scale(meatballReferenceGrams), `Version ${number} at 1,475 g`);
    const html = markup(version(number));
    assert.ok(html.includes('id="recipe-weight"'));
    assert.ok(html.includes('value="3.25"'));
    assert.match(html, /Scale by (?:<!-- -->)?meat(?:<!-- -->)? weight/);
    assert.match(html, /aria-pressed="true">3\.25(?:<!-- -->)? (?:<!-- -->)?lb</);
  }
  assert.equal(scaler(1).help(meatballReferenceGrams),
    "About 70–75 meatballs at 2 tbsp each. Every Crispi load takes the same 16–18 minutes, so more meat means more loads. Spoon and cup measures are approximate.");
  assert.equal(scaler(2).help(meatballReferenceGrams),
    "About 32–40 meatballs at 55–70 g (about ¼ cup) each. A Crispi load holds 16–20, so plan on 2 loads of 16–18 minutes. Spoon and cup measures are approximate.");
  assert.equal(scaler(2).help(pounds(1)),
    "About 10–12 meatballs at 55–70 g (about ¼ cup) each. A Crispi load holds 16–20, so plan on 1 load of 16–18 minutes. Spoon and cup measures are approximate.");
});

test("personal versions keep their saved text without the weight input", () => {
  assert.equal(cardScaler(sausageBeefMeatballsId, 5), undefined);
  const personal = { number: 5, entry: card(), savedAt: "2026-12-20T20:00:00.000Z" };
  assert.ok(!markup(personal).includes('id="recipe-weight"'));
});

test("every amount follows the total meat in the card's split, and the meatballs stay at about 30 g", () => {
  const two = scaleSausageBeefMeatballs(pounds(2));
  assert.equal(two.yield, "About 45 meatballs (2 tbsp, about 30 g each)");
  assert.equal(ending(two.ingredients, "hot Italian sausage, casings removed"), "279 g (0.62 lb) hot Italian sausage, casings removed");
  assert.equal(ending(two.ingredients, "ground beef"), "628 g (1.38 lb) ground beef");
  assert.equal(two.ingredients[2], "About 92 g (2 large eggs, without shells)");
  assert.equal(ending(two.ingredients, " milk"), "113 g (½ US cup) milk");
  assert.equal(ending(two.ingredients, "iodized table salt"), "1.8–2.8 g (¼–½ tsp) iodized table salt");
  assert.match(step(two, "Shape."), /Roll about 45 meatballs of about 1½ inches/);

  const four = scaleSausageBeefMeatballs(pounds(4));
  assert.equal(four.yield, "About 90 meatballs (2 tbsp, about 30 g each)");
  assert.equal(four.ingredients[2], "About 185 g (3½ large eggs, beaten, then weighed)");
  assert.equal(ending(four.ingredients, "garlic, minced"), "About 18.5–22 g (6–7½ cloves) garlic, minced");
  assert.equal(ending(four.ingredients, "onion, finely minced"), "About 135 g (1 medium) onion, finely minced");
  assert.match(four.notes, /about 111 g \(3¾ US cups\) torn fresh bread, 1⅞ US cups crushed crackers, about 98 g \(1¼ US cups\) quick oats/);

  // Double the meat doubles every measured line except the per-serving marinara and pasta.
  const reference = scaleSausageBeefMeatballs(meatballReferenceGrams);
  const double = scaleSausageBeefMeatballs(2 * meatballReferenceGrams);
  reference.ingredients.forEach((line, index) => {
    if (line.includes("per serving")) {
      assert.equal(double.ingredients[index], line);
    } else {
      assert.ok(Math.abs(leadingGrams(double.ingredients[index]) - 2 * leadingGrams(line)) <= 1, line);
    }
  });
  assert.equal(double.yield, "About 145–150 meatballs (2 tbsp, about 30 g each)");
  assert.equal(meatballCount(pounds(1)), "20–25 meatballs");
  assert.equal(meatballCount(1), "1 meatball");
});

test("Version 2 counts meatballs and Crispi loads from the meat weight", () => {
  assert.deepEqual([1, 1.625, 2, 3, 3.25, 4, 6.5].map((amount) => quarterCupMeatballCount(pounds(amount))), [
    "10–12 meatballs", "16–20 meatballs", "20–25 meatballs", "30–37 meatballs", "32–40 meatballs", "39–49 meatballs", "64–80 meatballs",
  ]);
  assert.equal(quarterCupMeatballCount(1), "1 meatball");
  // One load per 1.625 lb, with about one extra meatball squeezed into the last load.
  assert.deepEqual([1, 1.625, 1.7, 1.75, 2, 3.25, 3.3, 3.4, 4, 6.5].map((amount) => crispiLoadCount(pounds(amount))),
    [1, 1, 1, 2, 2, 2, 2, 3, 3, 4]);
  assert.equal(crispiLoadCount(1475), 2);
  assert.equal(crispiLoadCount(1), 1);

  const one = scaleQuarterCupMeatballs(pounds(1));
  assert.equal(one.yield, "About 10–12 meatballs (55–70 g, about ¼ cup each)");
  assert.match(step(one, "Air fry."), /16–20 to a load\. This batch fits in one load\. Put the PowerPod on/);
  assert.equal(step(one, "After cooking."), "After cooking. Set the hot container on a dry rack, pot holder, or cloth, never on a wet or cold surface. Ninja’s Crispi guide warns that sudden temperature changes can break the glass.");
  assert.ok(!one.steps.some((line) => line.startsWith("Between loads.")));
  assert.match(one.notes, /then one Crispi load of 16–18 minutes, and 5–10 minutes in the sauce/);
  assert.match(one.notes, /so this batch makes about 10–12 meatballs in 1 load\./);

  const four = scaleQuarterCupMeatballs(pounds(4));
  assert.match(step(four, "Air fry."), /This batch takes 3 loads, so keep the meatballs that are waiting in the refrigerator/);
  assert.match(four.notes, /then 3 loads of 16–18 minutes each in the Crispi/);
  // Both versions use the same amounts at any weight.
  for (const amount of [1, 2, 4, 6.5]) {
    assert.deepEqual(scaleQuarterCupMeatballs(pounds(amount)).ingredients, scaleSausageBeefMeatballs(pounds(amount)).ingredients, `${amount} lb`);
  }
});

test("the shared egg, garlic, and weight-range formatters", () => {
  assert.deepEqual([3, 2, 1, 1.5, 0.4, 0.2].map(eggCount), [
    "3 large eggs, without shells", "2 large eggs, without shells", "1 large egg, without the shell",
    "1½ large eggs, beaten, then weighed", "½ large egg, beaten, then weighed", "a little beaten egg",
  ]);
  assert.equal(cloveRange(5, 6), "5–6 cloves");
  assert.equal(cloveRange(1.6, 1.9), "1½–2 cloves");
  assert.equal(cloveRange(0.4, 0.45), "½ clove");
  assert.equal(cloveRange(0.1, 0.2), "under ½ clove");
  assert.equal(gramRange(15, 18), "15–18 g");
  assert.equal(gramRange(3, 3.02), "3 g");
  assert.equal(gramRange(0.05, 0.2), "0.2 g");
  assert.equal(gramRange(0.01, 0.02), "Under 0.1 g");
});

test("every weight from 1 g to 8 kg gives cards that can be saved", () => {
  for (const number of [1, 2]) {
    const input = scaler(number);
    for (let grams = 1; grams <= 8000; grams += 13) {
      const scaled = { ...version(number).entry, ...input.scale(grams) };
      assert.ok(entrySchema.safeParse(scaled).success, `Version ${number}, ${grams} g`);
      for (const line of [...scaled.ingredients, ...scaled.steps, scaled.notes, scaled.yield, input.help(grams)]) {
        assert.doesNotMatch(line, /NaN|undefined|Infinity|about Under|About Under|\(\s*\)|\b0 g\b|\(0 |\b0 loads?\b/, `Version ${number}, ${grams} g: ${line}`);
      }
      for (const line of scaled.ingredients) {
        assert.match(line, /^(?:About |Under )?[\d,.]+(?:–[\d,.]+)? g\b/, `Version ${number}, ${grams} g: ${line}`);
      }
    }
  }
});

const plainSteps = (entry) => entry.steps.map(plainStep);
const stagedStep = (entry, label) => {
  const found = plainSteps(entry).find((line) => line.startsWith(label));
  assert.ok(found, label);
  return found;
};

test("Version 3 groups the list by stage and points to amounts from the steps", () => {
  const shown = version(3);
  assert.equal(shown.number, 3);
  assert.equal(shown.publishedOn, "2026-12-20");
  const entry = shown.entry;
  assert.match(entry.change, /^December 20, 2026: Grouped the ingredients by stage/);
  assert.ok(entrySchema.safeParse(entry).success);
  const groups = ingredientGroups(entry.ingredients);
  assert.deepEqual(groups.map(({ title }) => title), ["Meat", "Soak", "Mix-ins", "To serve"]);
  assert.deepEqual(groups.map(({ lines }) => lines.length), [2, 2, 8, 2]);
  // The anchor, the meat, leads the first group.
  assert.deepEqual(entry.ingredients.slice(0, 3), ["## Meat", "454 g (1 lb) hot Italian sausage, casings removed", "1,021 g (2.25 lb) ground beef"]);
  assert.ok(!entry.ingredients.some((line) => /for the (?:marinade|sauce)|per batch/.test(line)));

  // From half a pound (one load) through the 3.25 lb default (2 loads) to a 10 lb batch of 7 loads.
  for (const amount of [0.5, 1, 2, 3, 3.25, 4, 6.5, 10]) {
    assertStagedCard({ ...entry, ...scaler(3).scale(pounds(amount)) }, `meatballs v3 at ${amount} lb`);
  }
  const pointers = entry.steps.map(mentionedLines);
  assert.deepEqual(pointers[0], groups[1].lines);
  assert.deepEqual(pointers[1], groups[2].lines);
  assert.deepEqual(pointers[2], groups[0].lines);
  assert.deepEqual(pointers[8], [groups[3].lines[0]]);
  assert.deepEqual(pointers[9], [groups[3].lines[1]]);
  for (const index of [3, 4, 5, 6, 7]) assert.deepEqual(pointers[index], [], `step ${index + 1} adds no ingredient`);
});

test("Version 3 cooks the same food as Version 2 at its default", () => {
  const before = version(2).entry;
  const after = version(3).entry;
  for (const key of ["title", "category", "description", "yield", "cookingMethod", "program", "mode", "pressure", "minutes", "maxMinutes", "release", "keepWarm", "finish", "equipment", "notes", "source", "draft"]) {
    assert.deepEqual(after[key], before[key], key);
  }
  // The same 14 lines, regrouped: the soak lines and the mix-ins now follow the meat.
  assert.deepEqual([...ingredientLines(after.ingredients)].sort(), [...before.ingredients].sort());
  const plain = plainSteps(after);
  assert.equal(plain.length, before.steps.length);
  plain.forEach((line, index) => {
    if (index !== 0 && index !== 3) assert.equal(line, before.steps[index], `step ${index + 1}`);
  });
  assert.equal(plain[0], "Soak the breadcrumbs. Combine the breadcrumbs and milk in a large mixing bowl. Let them soak for 3–5 minutes.");
  assert.equal(plain[3], "Shape. Roll about 32–40 meatballs of about 2 inches, using about ¼ cup of the mixture for each.");
  assert.ok(after.steps[0].includes("183 g (¾ US cup) milk"));
  assert.ok(mentionedLines(after.steps[0]).includes(before.ingredients[4]));
  // The 55–70 g meatball weight stays in the yield and the notes, not the directions.
  assert.match(after.yield, /55–70 g, about ¼ cup each/);
  assert.match(after.notes, /Size: 55–70 g \(about ¼ cup\) of the mixture rolls into a meatball about 2 inches across/);
  assert.doesNotMatch(plain.join("\n"), /\d g\b/);
  for (const key of ["cookingMethod", "program", "minutes", "maxMinutes", "finish"]) assert.deepEqual(after[key], first()[key], key);
});

test("Version 3's weight input starts at 3.25 lb, reproduces the card, and counts loads instead of batches", () => {
  const input = scaler(3);
  assert.equal(input.defaultGrams, pounds(3.25));
  assert.equal(input.defaultUnit, "lb");
  assert.equal(input.fallback, "3.25 lb");
  assert.deepEqual(input.presets, { g: [907, 1361, 1475, 1814], lb: [2, 3, 3.25, 4] });
  for (const [key, value] of Object.entries(input.scale(input.defaultGrams))) assert.deepEqual(version(3).entry[key], value, key);
  // The gram preset is the card's 454 g of sausage plus 1,021 g of beef.
  assert.deepEqual(input.scale(1475), input.scale(meatballReferenceGrams));
  assert.equal(input.batch, undefined);
  assert.equal(input.defaultPlan, undefined);
  assert.equal(input.choice, undefined);
  assert.deepEqual(scaleSausageBeefMeatballsByStage(1475), scaleSausageBeefMeatballsByStage(meatballReferenceGrams));
  assert.equal(input.help(meatballReferenceGrams),
    "About 32–40 meatballs at 55–70 g (about ¼ cup) each. A Crispi load holds 16–20, so plan on 2 loads of 16–18 minutes from the one mix. More meat just adds loads. Tap a highlighted ingredient in the directions to see its amounts. Spoon and cup measures are approximate.");
  assert.match(input.help(pounds(1)), /^About 10–12 meatballs at 55–70 g \(about ¼ cup\) each\. A Crispi load holds 16–20, so plan on 1 load of 16–18 minutes from the one mix\./);

  const html = markup(version(3));
  assert.ok(html.includes('id="recipe-weight"'));
  assert.ok(html.includes('value="3.25"'));
  assert.doesNotMatch(html, /Batch plan/);
  for (const title of ["Meat", "Soak", "Mix-ins", "To serve"]) assert.ok(html.includes(`<div class="ingredient-group"><h4>${title}</h4>`), title);
  assert.match(html, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the breadcrumbs and milk<\/span>/);
  assert.doesNotMatch(html, /\{\{|\}\}/);
  assert.ok(html.includes("Cooking settings"));
  assert.ok(!html.includes(">Temperature<"));
  // Version 2 keeps its plain list, and its own input.
  assert.doesNotMatch(markup(version(2)), /ingredient-group|class="mention"/);
  assert.equal(cardScaler(sausageBeefMeatballsId, 5), undefined);
});

test("Version 3 counts the Crispi loads in the directions, 16–20 meatballs to a load", () => {
  for (const [amount, loads] of [[1, 1], [1.625, 1], [1.75, 2], [3.25, 2], [3.4, 3], [4, 3], [6.5, 4], [10, 7]]) {
    const card = scaler(3).scale(pounds(amount));
    assert.equal(crispiLoadCount(pounds(amount)), loads, `${amount} lb`);
    const airFry = stagedStep(card, "Air fry.");
    assert.match(airFry, /single layer on the crisper plate in the glass container, 16–20 to a load\./);
    assert.match(airFry, /set 12 minutes, and press START\/POWER\.$/);
    if (loads === 1) {
      assert.match(airFry, /This batch fits in one load\. Put the PowerPod on/);
      assert.ok(card.steps.some((line) => line.startsWith("After cooking.")));
      assert.ok(!card.steps.some((line) => line.startsWith("Between loads.")));
      assert.match(card.notes, /then one Crispi load of 16–18 minutes, and 5–10 minutes in the sauce/);
    } else {
      assert.match(airFry, new RegExp(`This batch takes ${loads} loads, so keep the meatballs that are waiting in the refrigerator\\.`));
      assert.match(stagedStep(card, "Between loads."), /let the container cool before the next load of chilled meatballs goes in\.$/);
      assert.match(card.notes, new RegExp(`then ${loads} loads of 16–18 minutes each in the Crispi, with time for the glass to cool between them`));
    }
    assert.match(stagedStep(card, "Flip and finish."), /Air Fry 4–6 minutes more, for 16–18 minutes in all\./);
    assert.match(stagedStep(card, "Flip and finish."), /they’re done at 160°F \(71°C\)\. If they aren’t there yet, Air Fry 2 minutes more and check again\.$/);
  }
  // The same amounts and the same cooking at every weight.
  for (const amount of [1, 2, 3.25, 4, 6.5]) {
    const staged = scaler(3).scale(pounds(amount));
    const before = scaler(2).scale(pounds(amount));
    assert.equal(staged.yield, before.yield, `${amount} lb`);
    assert.equal(staged.notes, before.notes, `${amount} lb`);
    assert.deepEqual(ingredientLines(staged.ingredients).filter((line) => !/fresh parsley/.test(line)).sort(),
      before.ingredients.filter((line) => !/fresh parsley/.test(line)).sort(), `${amount} lb`);
  }
});

test("Version 3 writes chopped parsley in cups from ¼ cup, as the shared formatters do", () => {
  const parsley = (amount) => scaler(3).scale(pounds(amount)).ingredients.find((line) => line.endsWith("fresh parsley, chopped"));
  assert.equal(parsley(3.25), "About 11 g (3 tbsp) fresh parsley, chopped");
  assert.equal(parsley(1), "About 3.4 g (2¾ tsp) fresh parsley, chopped");
  assert.equal(parsley(6.5), "About 22 g (⅜ US cup) fresh parsley, chopped");
  assert.equal(scaler(2).scale(pounds(6.5)).ingredients.find((line) => line.endsWith("fresh parsley, chopped")), "About 22 g (6 tbsp) fresh parsley, chopped");
});

test("every weight from 1 g to 8 kg gives a Version 3 card that can be saved", () => {
  const input = scaler(3);
  for (let grams = 1; grams <= 8000; grams += 13) {
    const scaled = { ...version(3).entry, ...input.scale(grams) };
    assertStagedCard(scaled, `meatballs v3 at ${grams} g`);
    for (const line of [...scaled.ingredients, ...scaled.steps, scaled.notes, scaled.yield, input.help(grams)]) {
      assert.doesNotMatch(line, /NaN|undefined|Infinity|about Under|About Under|\(\s*\)|\b0 g\b|\(0 |\b0 loads?\b/, `${grams} g: ${line}`);
    }
  }
});

test("Version 4 adds the servings, the pasta step, and the serving amounts, and keeps Version 3's meatballs", () => {
  const shown = latest(recipe());
  assert.equal(shown.number, 4);
  assert.equal(shown.publishedOn, "2026-12-20");
  const entry = shown.entry;
  const three = version(3).entry;
  assert.match(entry.change, /^December 20, 2026: Added what serving it takes/);
  assert.ok(entry.change.length <= 500);
  assert.ok(entrySchema.safeParse(entry).success);
  for (const key of Object.keys(three)) {
    if (["yield", "ingredients", "steps", "notes", "change"].includes(key)) continue;
    assert.deepEqual(entry[key], three[key], key);
  }
  assert.equal(entry.yield, `${three.yield} · 8–10 servings`);
  assert.equal(entry.notes, `${three.notes}\n\nServings: about 4 meatballs over 2 oz (56 g) of dry pasta with ½ US cup of marinara each, an estimate, so this batch serves about 8–10. The pasta water is about 4 US quarts per pound of pasta, at least 2 quarts, with about 1 tbsp of iodized table salt per 4 quarts.`);

  // The meat, soak, and mix-ins are Version 3's, and To serve has what the new steps call for.
  const groups = ingredientGroups(entry.ingredients);
  assert.deepEqual(groups.map(({ title }) => title), ["Meat", "Soak", "Mix-ins", "To serve"]);
  assert.deepEqual(entry.ingredients.slice(0, entry.ingredients.indexOf("## To serve")), three.ingredients.slice(0, three.ingredients.indexOf("## To serve")));
  assert.deepEqual(groups[3].lines, [
    "About 1,000–1,250 g (4–5 US cups) marinara sauce, ½ US cup per serving",
    "About 448–560 g (1–1¼ lb) dry pasta, 2 oz per serving",
    "About 3,700–4,700 g (4–5 US quarts) water, for boiling the pasta",
    "About 18–22 g (1–1¼ tbsp) iodized table salt, for the pasta water",
    "About 48–60 g (½ US cup) grated Parmesan, for serving",
  ]);
  const [marinara, pasta, water, salt, parmesan] = groups[3].lines;

  // Version 3's steps up to the sauce, then the sauce, the pasta, and serving.
  assert.deepEqual(entry.steps.slice(0, 8), three.steps.slice(0, 8));
  assert.deepEqual(plainSteps(entry).slice(8), [
    "Warm the sauce. Meanwhile, warm the marinara separately on the stovetop.",
    "Cook the pasta. During the last Crispi load, bring the water to a boil in a large pot and stir in the salt. Cook the pasta until al dente, following the package time, then drain it.",
    "Simmer and serve. Transfer the cooked meatballs into the sauce and simmer gently for 5–10 minutes. Serve about 4 meatballs a serving over the pasta, with the grated Parmesan on top.",
  ]);
  assert.deepEqual(entry.steps.slice(8).map(mentionedLines), [[marinara], [water, salt, pasta], [parmesan]]);
  assertStagedCard(entry, "meatballs v4");

  const input = scaler(4);
  for (const key of ["ingredient", "label", "defaultGrams", "defaultUnit", "fallback", "presets"]) assert.deepEqual(input[key], scaler(3)[key], key);
  for (const [key, value] of Object.entries(input.scale(input.defaultGrams))) assert.deepEqual(entry[key], value, key);
  assert.equal(input.batch, undefined);
  assert.equal(input.help(meatballReferenceGrams),
    "About 32–40 meatballs at 55–70 g (about ¼ cup) each, or 8–10 servings of 4. A Crispi load holds 16–20, so plan on 2 loads of 16–18 minutes from the one mix. More meat just adds loads. Tap a highlighted ingredient in the directions to see its amounts. Spoon and cup measures are approximate.");
  const html = markup();
  assert.ok(html.includes('id="recipe-weight"'));
  assert.match(html, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the pasta<\/span>/);
});

test("Version 4's servings and serving amounts follow the meat, with one pot of water up to about 5 quarts", () => {
  const toServe = (amount) => {
    const lines = ingredientGroups(scaleSausageBeefMeatballsWithPasta(pounds(amount)).ingredients).find(({ title }) => title === "To serve").lines;
    return Object.fromEntries(["marinara", "pasta", "water", "salt", "parmesan"].map((name, index) => [name, lines[index]]));
  };
  assert.deepEqual([0.5, 1, 2, 3.25, 5].map((amount) => meatballServings(pounds(amount))), [[1, 2], [3, 3], [5, 6], [8, 10], [12, 16]]);
  const one = toServe(1);
  assert.equal(one.pasta, "About 168 g (6 oz) dry pasta, 2 oz per serving");
  assert.equal(one.water, "About 2,000 g (2 US quarts) water, for boiling the pasta");
  assert.equal(one.salt, "About 9.5 g (1½ tsp) iodized table salt, for the pasta water");
  assert.equal(one.parmesan, "About 18 g (3 tbsp) grated Parmesan, for serving");
  assert.equal(toServe(5).pasta, "About 672–896 g (1½–2 lb) dry pasta, 2 oz per serving");
  for (const amount of [0.5, 1, 2, 3.25, 5, 8]) {
    const card = scaleSausageBeefMeatballsWithPasta(pounds(amount));
    const [low, high] = meatballServings(pounds(amount));
    assert.match(card.yield, new RegExp(` · ${low === high ? high : `${low}–${high}`} servings?$`), `${amount} lb`);
    const lines = toServe(amount);
    // About 4 US quarts of water per pound of pasta, at least 2, and 1 tbsp (18 g) of table salt per 4 quarts.
    const pastaHigh = Number(lines.pasta.match(/[\d,]+(?= g)/)[0].replace(",", ""));
    const waterHigh = Number(lines.water.match(/[\d,]+(?= g)/)[0].replace(",", ""));
    assert.ok(Math.abs(waterHigh - Math.max(2000, pastaHigh * 8.345)) <= 50, `${amount} lb water`);
    const saltHigh = Number(lines.salt.match(/[\d.]+(?= g)/)[0]);
    assert.ok(Math.abs(saltHigh - waterHigh * 18 / 3785.4) <= 0.5, `${amount} lb salt`);
    const twoPots = /split the water, salt, and pasta evenly between two pots/.test(plainStep(card.steps.at(-2)));
    assert.equal(twoPots, waterHigh > 5000, `${amount} lb`);
  }
  for (let grams = 1; grams <= 8000; grams += 13) {
    const scaled = { ...version(4).entry, ...scaler(4).scale(grams) };
    assertStagedCard(scaled, `meatballs v4 at ${grams} g`);
    assert.ok(entrySchema.safeParse(scaled).success, `${grams} g`);
    for (const line of [...scaled.ingredients, ...scaled.steps, scaled.notes, scaled.yield, scaler(4).help(grams)]) {
      assert.doesNotMatch(line, /NaN|undefined|Infinity|about Under|About Under|\(\s*\)|\b0 g\b|\(0 |\b0 loads?\b|\b0 servings?\b/, `${grams} g: ${line}`);
    }
  }
});

test("search finds the card by meatball, sausage, and Crispi", () => {
  for (const query of ["meatballs", "hot italian sausage", "ninja crispi", "panko"]) {
    assert.ok(searchRecipes(starterRecipes, query).some(({ id }) => id === sausageBeefMeatballsId), query);
  }
});
