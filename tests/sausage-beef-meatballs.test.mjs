import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardScaler } from "../lib/card-scalers.ts";
import { cloveRange, eggCount, gramRange } from "../lib/kitchen-measures.ts";
import { entrySchema, latest, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import { sausageBeefMeatballsDraft } from "../lib/sausage-beef-meatballs-draft.ts";
import {
  crispiLoadCount, meatballCount, meatballReferenceGrams, quarterCupMeatballCount, sausageBeefMeatballsId,
  scaleQuarterCupMeatballs, scaleSausageBeefMeatballs,
} from "../lib/sausage-beef-meatballs.ts";
import { gramsPerPound } from "../lib/weight.ts";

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
  assert.deepEqual(versions.map(({ number, publishedOn }) => [number, publishedOn]), [[1, "2026-12-17"], [2, "2026-12-17"]]);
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
  const entry = card();
  assert.equal(latest(recipe()).number, 2);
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
  assert.equal(cardScaler(sausageBeefMeatballsId, 3), undefined);
  const personal = { number: 3, entry: card(), savedAt: "2026-12-17T20:00:00.000Z" };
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

test("search finds the card by meatball, sausage, and Crispi", () => {
  for (const query of ["meatballs", "hot italian sausage", "ninja crispi", "panko"]) {
    assert.ok(searchRecipes(starterRecipes, query).some(({ id }) => id === sausageBeefMeatballsId), query);
  }
});
