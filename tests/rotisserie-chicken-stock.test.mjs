import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard } from "../app/diary.tsx";
import { cardPot, potFit, suggestCardPot } from "../lib/card-pots.ts";
import { cardScaler } from "../lib/card-scalers.ts";
import { headingTitle, mentionedLines, plainStep } from "../lib/recipe-text.ts";
import { entrySchema, latest, searchRecipes, starterRecipes } from "../lib/recipes.ts";
import {
  carcassChoiceHelp, carcassChoiceVersion, isCarcassChoiceVersion, potCarcassVersion, rotisserieChickenStockCookedIn, rotisserieChickenStockId,
  scaleRotisserieChickenStock, stagedCarcassVersion, stockMinutes, stockTimeline, stockWaterGrams,
} from "../lib/rotisserie-chicken-stock.ts";
import { fillRatio, vessels } from "../lib/vessels.ts";
import { assertPotCard, assertPotWording } from "./helpers/pot-card.mjs";
import { assertStagedCard } from "./helpers/staged-card.mjs";
import { withCarcassWeight } from "./helpers/weight-varies.mjs";

const gramWeight = /^(?:About |Under |Up to about |<)?[\d,.]+(?:–[\d,.]+)? g\b/;
const recipe = () => starterRecipes.find(({ id }) => id === rotisserieChickenStockId);
const version = (number) => recipe().versions.find((item) => item.number === number);
/** The card as published at this version, for this many carcasses, in the 6-quart or the pot given. */
const batch = (count, number = carcassChoiceVersion, vesselId) => ({ ...version(number).entry, ...scaleRotisserieChickenStock(count, number, vesselId) });
const markup = (item = latest(recipe()), pots) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe: recipe(), version: item, canSave: true, onVersion: () => {}, onEdit: () => {}, ...pots ? { pots } : {},
}));
const step = (entry, label) => {
  const found = entry.steps.find((line) => line.startsWith(label));
  assert.ok(found, label);
  return found;
};
/** Whether "Load the pot." pours the water on the list: written out in Version 1, behind a tap from Version 2. */
const poursWater = (entry, number) => {
  const text = step(entry, "Load the pot.");
  return number === carcassChoiceVersion
    ? text.includes(`Pour in ${entry.ingredients[1]}.`)
    : plainStep(text).includes("Pour in the cold water.") && mentionedLines(text).includes(entry.ingredients[1]);
};
/** "2 hours 10 minutes" → 130 */
const minutesOf = (text) => {
  const [, hours = "0", minutes = "0"] = text.match(/^(?:(\d+) hours?)?\s*(?:(\d+) minutes?)?$/);
  return Number(hours) * 60 + Number(minutes);
};
const published = [carcassChoiceVersion, stagedCarcassVersion, potCarcassVersion];
/** Every card the diary can show: each version in the 6-quart, and Version 3 in the 8-quart as well. */
const shown = [...published.map((number) => [number]), [potCarcassVersion, "pro-8"]];
const both = ["pro-6", "pro-8"];

test("the stock card is a December 20 card with a second version that opens on one carcass", () => {
  const { versions, illustration } = recipe();
  assert.equal(illustration, "pot");
  assert.deepEqual(versions.slice(0, 2).map(({ number, publishedOn }) => [number, publishedOn]), [[1, "2026-12-20"], [2, "2026-12-20"]]);
  for (const number of published) {
    const { entry } = version(number);
    assert.ok(entry.change, number);
    assert.ok(entrySchema.safeParse(entry).success, number);
    assert.equal(entry.category, "Soup");
    assert.equal(entry.cookingMethod, undefined);
    assert.deepEqual([entry.program, entry.mode, entry.pressure, entry.minutes, entry.maxMinutes, entry.keepWarm],
      ["Pressure Cook", "Custom", "High", stockMinutes, undefined, "Off"]);
    for (const [key, value] of Object.entries(scaleRotisserieChickenStock(1, number))) assert.deepEqual(entry[key], value, `${number} ${key}`);
    assert.match(entry.ingredients[0], /^1 picked Costco rotisserie chicken carcass with its skin.*container juices and jelly/);
    assert.equal(entry.ingredients[1], "1,900 g (about 8 US cups) cold water");
  }
  assert.match(version(stagedCarcassVersion).entry.change, /^December 20, 2026: /);
  assert.ok(version(stagedCarcassVersion).entry.change.length <= 500);
});

test("every ingredient leads with grams except the carcass, which says what to weigh", () => {
  for (const number of published) {
    for (const count of [1, 2]) {
      const entry = batch(count, number);
      const [carcass, ...weighed] = entry.ingredients;
      assert.match(carcass, /\(weight varies; weigh them together to record it\)$/);
      assert.doesNotMatch(carcass, gramWeight);
      for (const ingredient of [...weighed, ...entry.optionalIngredients]) assert.match(ingredient, gramWeight, ingredient);
    }
  }
});

test("two carcasses get more water, a longer wait, and a richer stock", () => {
  for (const number of published) {
    const one = batch(1, number);
    const two = batch(2, number);
    assert.ok(entrySchema.safeParse(two).success);
    assert.match(two.ingredients[0], /^2 picked Costco rotisserie chicken carcasses with their skin/);
    assert.equal(two.ingredients[1], "2,400 g (about 10 US cups) cold water");
    assert.ok(poursWater(two, number), number);
    assert.match(plainStep(step(two, "Load the pot.")), /stop at the line/);
    if (number === carcassChoiceVersion) assert.match(step(two, "Load the pot."), /Pour in 2,400 g \(about 10 US cups\) cold water\..*stop at the line/);
    assert.match(two.yield, /richer/);
    assert.deepEqual(two.optionalIngredients, one.optionalIngredients);
    assert.ok(stockTimeline(2).low > stockTimeline(1).low && stockTimeline(2).high > stockTimeline(1).high);
    assert.equal(two.minutes, one.minutes);
  }
});

test("the settings, directions, and timeline agree for each batch", () => {
  for (const [number, vesselId] of shown) {
    for (const count of [1, 2]) {
      const entry = batch(count, number, vesselId);
      const { low, high, checkIn } = stockTimeline(count, vesselId);
      const cook = step(entry, "Pressure cook.");
      const release = step(entry, "Release naturally.");
      assert.match(cook, new RegExp(`Seal\\..*Pressure Cook · Custom · High for ${entry.minutes} minutes\\. Set Keep Warm and Reminder Off\\.`));
      assert.match(entry.notes, new RegExp(`, ${entry.minutes} minutes on High, `));

      const [, wait] = entry.release.match(/^Full natural release, about (\d+–\d+) min$/);
      assert.match(release, new RegExp(`leave the switch on Seal.*about ${wait} minutes\\. Don’t vent.*float valve drops`));
      assert.match(entry.notes, new RegExp(`about ${wait} minutes for full natural release`));

      const [, pressurize] = entry.notes.match(/about (\d+–\d+) minutes to pressurize/);
      const [pLow, pHigh] = pressurize.split("–").map(Number);
      const [rLow, rHigh] = wait.split("–").map(Number);
      assert.deepEqual([low, high], [pLow + entry.minutes + rLow, pHigh + entry.minutes + rHigh]);
      const [, from, to] = entry.notes.match(/or roughly (.+?) to (.+?)\. /);
      assert.deepEqual([minutesOf(from), minutesOf(to)], [low, high]);
      assert.ok(entry.description.includes(`about ${from} to ${to} from Start`));

      const [, phone] = cook.match(/set a (.+?) phone check-in/);
      assert.equal(minutesOf(phone.replaceAll("-", " ")), checkIn);
      assert.ok(checkIn >= low && checkIn <= high, `${count}: check-in inside the window`);
      assert.ok(entry.notes.includes(`The ${phone} phone timer is a check-in`));

      const water = entry.ingredients[1].replace(/ cold water$/, "");
      assert.ok(poursWater(entry, number), `${number} ${count}`);
      assert.ok(carcassChoiceHelp(count, number, vesselId).includes(water));
      assert.match(plainStep(step(entry, "Load the pot.")), /Don’t add salt/);
      assert.ok(entry.notes.length <= 2000);
    }
  }
});

test("Version 2 opens the carcass, the optional aromatics, and the water from the directions", () => {
  for (const count of [1, 2]) {
    const was = batch(count, carcassChoiceVersion);
    const entry = batch(count, stagedCarcassVersion);
    // Every ingredient goes in the pot together, so there are no stage headings.
    assertStagedCard(withCarcassWeight(entry), `${count} carcass${count === 1 ? "" : "es"}`, { grouped: false });
    assert.ok(!entry.ingredients.some((item) => headingTitle(item)));
    // The carcass line says what to weigh, and the six optional aromatics stay optional.
    assert.match(entry.ingredients[0], /\(weight varies; weigh them together to record it\)$/);
    assert.equal(entry.optionalIngredients.length, 6);

    // Same food, release, timeline, and phone check-in as Version 1.
    for (const key of ["description", "yield", "release", "minutes", "ingredients", "optionalIngredients"]) assert.deepEqual(entry[key], was[key], `${count} ${key}`);
    assert.deepEqual(entry.steps.slice(2), was.steps.slice(2), "the cook, release, strain, and storage steps have no amounts to move");
    const plain = entry.steps.slice(0, 2).map((text) => plainStep(text).replace("Pour in the cold water.", `Pour in ${entry.ingredients[1]}.`));
    assert.deepEqual(plain, was.steps.slice(0, 2), "the first two steps read as Version 1 once a tap shows its label");
    assert.deepEqual(mentionedLines(entry.steps[0]), [entry.ingredients[0]]);
    assert.deepEqual(mentionedLines(entry.steps[1]), [entry.ingredients[0], ...entry.optionalIngredients, entry.ingredients[1]]);
    assert.ok(entry.steps.every((text) => text.length <= 2000));

    // Only the saving-carcasses paragraph of the notes changed, to say what one batch holds.
    const oldNotes = was.notes.split("\n\n");
    const changed = entry.notes.split("\n\n").filter((paragraph, index) => paragraph !== oldNotes[index]);
    assert.equal(changed.length, 1);
    assert.match(changed[0], /^Saving carcasses: .*Two fill the pot and are the most one batch holds, so cook more in batches of 1 or 2 with fresh water in each\. Three may fit one batch/);
    assert.equal(entry.notes.split("\n\n").length, oldNotes.length);
  }
});

test("Version 2 says two carcasses are the most one batch holds, and Version 1's help is unchanged", () => {
  assert.match(carcassChoiceHelp(1, stagedCarcassVersion), /One batch holds up to 2 carcasses\./);
  assert.match(carcassChoiceHelp(2, stagedCarcassVersion), /That is the most one batch holds, so cook three or more carcasses in batches of 1 or 2\./);
  for (const count of [1, 2]) assert.match(carcassChoiceHelp(count, stagedCarcassVersion), /Tap a highlighted ingredient in the directions to see its amount\.$/);
  assert.equal(carcassChoiceHelp(1), "One carcass with 1,900 g (about 8 US cups) water. Ingredients, directions, and timing update.");
  assert.equal(carcassChoiceHelp(2), "Two carcasses with 2,400 g (about 10 US cups) water make a richer stock and fill the pot: stop at PC MAX if the water reaches it first. Cook more in batches of 1 or 2.");
  assert.deepEqual(scaleRotisserieChickenStock(1), scaleRotisserieChickenStock(1, carcassChoiceVersion));
  assert.ok(batch(1, carcassChoiceVersion).steps.every((text) => !text.includes("{{")));
});

test("the carcass choice shows on the built-in card only", () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(isCarcassChoiceVersion), [false, true, true, true, false]);
  for (const number of published) {
    const html = markup(version(number));
    assert.match(html, /<h3 id="carcass-count-title">How many carcasses<\/h3>/);
    assert.match(html, /aria-pressed="true">1 carcass<\/button>/);
    assert.match(html, /aria-pressed="false">2 carcasses<\/button>/);
    assert.ok(html.includes(carcassChoiceHelp(1, number)));
    assert.ok(html.includes("1,900 g (about 8 US cups) cold water"));
    assert.ok(!html.includes('id="recipe-weight"'));
    assert.doesNotMatch(html, /Batch plan/);
    assert.equal(cardScaler(rotisserieChickenStockId, number), undefined);

    const saved = { ...version(number), number: 3, savedAt: "2026-12-21T00:00:00.000Z", publishedOn: undefined };
    assert.ok(!markup(saved).includes("carcass-count-title"));
  }
});

test("the diary shows tappable amounts on Version 2 and plain directions on Version 1", () => {
  const html = markup(version(stagedCarcassVersion));
  assert.match(html, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">the cold water<\/span>/);
  assert.match(html, /<span class="mention" role="button" tabindex="0" aria-expanded="false" aria-controls="mention-\d+-\d+">any of the optional vegetables, scraps, bay leaves, and peppercorns<\/span>/);
  assert.doesNotMatch(html, /\{\{|\}\}|ingredient-group/);
  assert.doesNotMatch(markup(version(carcassChoiceVersion)), /class="mention"/);
});

test("search finds the card by Costco, carcass, and stock", () => {
  for (const query of ["costco", "carcass stock", "rotisserie"]) {
    assert.ok(searchRecipes(starterRecipes, query).some(({ id }) => id === rotisserieChickenStockId), query);
  }
});

// Version 3 (December 24, 2026): the same card, worked out for the pot it cooks in.

test("Version 3 is the latest card and reads exactly as Version 2 in the 6-quart", () => {
  const { number, publishedOn, entry } = latest(recipe());
  assert.deepEqual([number, publishedOn], [potCarcassVersion, "2026-12-24"]);
  assert.match(entry.change, /^December 24, 2026: Added the pot choice\. .*3,200 g \(13½ US cups\).*stay estimates until a cook in it is recorded\. In the 6-quart the card is unchanged\.$/);
  assert.ok(entry.change.length <= 500);
  assert.deepEqual({ ...entry, change: "" }, { ...version(stagedCarcassVersion).entry, change: "" });
  assert.deepEqual(rotisserieChickenStockCookedIn, ["pro-6"]);
  assert.deepEqual([1, 2, 3].map((item) => Boolean(cardPot(rotisserieChickenStockId, item))), [false, false, true]);

  for (const count of [1, 2]) {
    const { equipment, ...card } = scaleRotisserieChickenStock(count, potCarcassVersion, "pro-6");
    assert.equal(equipment, version(stagedCarcassVersion).entry.equipment);
    assert.deepEqual(card, scaleRotisserieChickenStock(count, stagedCarcassVersion));
    assert.equal(carcassChoiceHelp(count, potCarcassVersion, "pro-6"), carcassChoiceHelp(count, stagedCarcassVersion));
    assert.deepEqual(stockTimeline(count, "pro-6"), stockTimeline(count));
    // Without a pot it is the 6-quart card, and no version's result gains an equipment line.
    assert.deepEqual(scaleRotisserieChickenStock(count, potCarcassVersion), card);
    for (const earlier of [carcassChoiceVersion, stagedCarcassVersion]) assert.ok(!("equipment" in scaleRotisserieChickenStock(count, earlier)));
  }
});

test("two carcasses' water follows the pot's PC MAX line, and one carcass's stays what covers it", () => {
  assert.deepEqual(both.map((id) => [stockWaterGrams(1, id), stockWaterGrams(2, id)]), [[1900, 2400], [1900, 3200]]);
  assert.deepEqual([stockWaterGrams(1), stockWaterGrams(2)], [1900, 2400]);
  assert.equal(stockWaterGrams(2, "pro-8"), stockWaterGrams(2, "pro-6") * fillRatio("pro-8"));

  // Why the two differ, from the card's own weights at about 1 mL per gram: 550–800 g a carcass, and
  // 415–515 g of optional vegetables. One carcass never reaches PC MAX in the 6-quart, so the line
  // doesn't set its water. Two at 1,900 g each would pass it, so the line does set theirs.
  const [light, heavy, vegetables] = [550, 800, 150 + 75 + 40 + 250];
  assert.match(batch(1, potCarcassVersion).notes, /roughly 550–800 g/);
  assert.ok(stockWaterGrams(1) + heavy + vegetables < vessels["pro-6"].pcMaxMl);
  assert.ok(2 * stockWaterGrams(1) + 2 * light > vessels["pro-6"].pcMaxMl);
  for (const id of both) {
    // In each pot two carcasses come to about the line, so the directions stop at it.
    assert.ok(stockWaterGrams(2, id) + 2 * light <= vessels[id].pcMaxMl, id);
    assert.ok(stockWaterGrams(2, id) + 2 * heavy + vegetables >= vessels[id].pcMaxMl, id);
    // Less than 1,900 g each, so two always make a richer stock than one, and far past the minimum.
    assert.ok(stockWaterGrams(2, id) < 2 * stockWaterGrams(1, id), id);
    for (const count of [1, 2]) assert.ok(stockWaterGrams(count, id) >= vessels[id].minimumLiquidMl, id);
  }
});

test("the 8-quart card changes the water for two, the yield, and the estimates, and nothing else", () => {
  const [one, two] = [1, 2].map((count) => batch(count, potCarcassVersion, "pro-8"));
  for (const entry of [one, two]) {
    assert.equal(entry.equipment, "8-quart Instant Pot Pro, tongs or a slotted spoon, fine-mesh strainer, large bowl, and shallow containers");
  }
  assert.deepEqual([one.ingredients[1], two.ingredients[1]], ["1,900 g (about 8 US cups) cold water", "3,200 g (about 13½ US cups) cold water"]);
  // The yield is the water less up to 200 g for each carcass, as in the 6-quart.
  assert.deepEqual([1, 2].map((count) => batch(count, potCarcassVersion, "pro-6").yield), ["About 1.7–1.9 L (7–8 US cups) stock", "About 2–2.4 L (8½–10 US cups) richer stock"]);
  assert.deepEqual([one.yield, two.yield], ["About 1.7–1.9 L (7–8 US cups) stock", "About 2.8–3.2 L (12–13½ US cups) richer stock"]);
  assert.deepEqual([one.release, two.release], ["Full natural release, about 30–50 min", "Full natural release, about 35–70 min"]);

  for (const count of [1, 2]) {
    const six = batch(count, potCarcassVersion, "pro-6");
    const eight = batch(count, potCarcassVersion, "pro-8");
    for (const key of ["title", "program", "mode", "pressure", "minutes", "keepWarm", "finish", "optionalIngredients"]) assert.deepEqual(eight[key], six[key], `${count} ${key}`);
    assert.equal(eight.ingredients[0], six.ingredients[0], "the carcass is the same in every pot");
    assert.equal(eight.ingredients.length, six.ingredients.length);
    // The directions read the same but for the release estimate. The water is behind its tap.
    const [, wait] = eight.release.match(/about (\d+–\d+) min$/);
    const [, cardWait] = six.release.match(/about (\d+–\d+) min$/);
    assert.deepEqual(eight.steps.map((text) => plainStep(text).replace(`about ${wait} minutes`, `about ${cardWait} minutes`)), six.steps.map(plainStep));
    // The timing, the two-carcass water, and the saving-carcasses paragraphs are the ones a pot changes.
    const sixNotes = six.notes.split("\n\n");
    assert.deepEqual(eight.notes.split("\n\n").flatMap((paragraph, index) => paragraph === sixNotes[index] ? [] : [index]), [0, 2, 3]);
    assert.ok(eight.notes.includes("Two carcasses get 3,200 g of water instead of 1,900 g, about all that fits below PC MAX, so the stock is a little richer and gels more reliably. The optional vegetables and spices stay the same, so with 5½ more cups of water they taste milder."));
  }
});

test("in the 8-quart two carcasses are the size the card is written for, not what the pot holds", () => {
  const help = (count) => carcassChoiceHelp(count, potCarcassVersion, "pro-8");
  assert.equal(help(1), "One carcass with 1,900 g (about 8 US cups) water. One batch takes up to 2 carcasses, the most this card is written for. Ingredients, directions, and timing update. Tap a highlighted ingredient in the directions to see its amount.");
  assert.equal(help(2), "Two carcasses with 3,200 g (about 13½ US cups) water make a richer stock and fill the pot: stop at PC MAX if the water reaches it first. Two is the most this card is written for, so cook three or more carcasses in batches of 1 or 2. Ingredients, directions, and timing update. Tap a highlighted ingredient in the directions to see its amount.");
  for (const count of [1, 2]) {
    const { notes } = batch(count, potCarcassVersion, "pro-8");
    assert.match(notes, /Two is the most this card is written for, so cook more in batches of 1 or 2 with fresh water in each\. Three may fit one batch/);
    assert.doesNotMatch(`${notes} ${help(count)}`, /one batch holds/);
  }
});

test("time estimates widen at the top in the 8-quart and the check-in stays", () => {
  assert.deepEqual(both.map((id) => stockTimeline(1, id)), [{ low: 140, high: 165, checkIn: 155 }, { low: 140, high: 175, checkIn: 155 }]);
  // 3,200 g is more water than the 6-quart card ever pours, so the top of each range widens twice.
  assert.deepEqual(both.map((id) => stockTimeline(2, id)), [{ low: 150, high: 185, checkIn: 170 }, { low: 150, high: 205, checkIn: 170 }]);
  const timing = (count) => batch(count, potCarcassVersion, "pro-8").notes.split("\n\n")[0];
  assert.match(timing(1), /about 20–35 minutes to pressurize, 90 minutes on High, and about 30–50 minutes for full natural release, or roughly 2 hours 20 minutes to 2 hours 55 minutes\. The 2-hour-35-minute phone timer/);
  assert.match(timing(2), /about 25–45 minutes to pressurize, 90 minutes on High, and about 35–70 minutes for full natural release, or roughly 2 hours 30 minutes to 3 hours 25 minutes\. The 2-hour-50-minute phone timer/);
});

test("Version 3 is a complete card in both pots at both sizes", () => {
  const card = cardPot(rotisserieChickenStockId, potCarcassVersion);
  for (const vesselId of both) {
    const samples = card.samples(vesselId);
    assert.deepEqual(samples.map(({ label }) => label), ["1 carcass", "2 carcasses"]);
    for (const [index, { label, entry, help }] of samples.entries()) {
      // The samples are the cards and the help the diary shows.
      assert.deepEqual(entry, batch(index + 1, potCarcassVersion, vesselId));
      assert.equal(help, carcassChoiceHelp(index + 1, potCarcassVersion, vesselId));
      assertStagedCard(withCarcassWeight(entry), `${label}, ${vesselId}`, { grouped: false });
      assertPotCard(entry, vesselId, card, `${label}, ${vesselId}`);
      assertPotWording(help, vesselId, `${label}, ${vesselId}, help`);
    }
  }
  // The card opens on one carcass, which in the 6-quart is the saved entry.
  assert.deepEqual(card.samples("pro-6")[0].entry, latest(recipe()).entry);
});

test("the card suggests the 6-quart it was cooked in, and the 8-quart when that is the pot the cook has", () => {
  const suggest = (owned, number = potCarcassVersion) => suggestCardPot(rotisserieChickenStockId, number, owned);
  assert.deepEqual(suggest(both), { id: "pro-6", reason: "The pot doesn’t change the batches on this card, and it is written for the 6-quart Pro." });
  assert.equal(suggest(["pro-6"]).id, "pro-6");
  assert.deepEqual(suggest(["pro-8"]), { id: "pro-8", reason: "The 8-quart Pro is the pot you have." });
  assert.deepEqual(both.map((id) => potFit(rotisserieChickenStockId, potCarcassVersion, id)), [
    { count: 1, adjusted: false, cooked: true, fixed: true }, { count: 1, adjusted: false, cooked: false, fixed: true },
  ]);
  assert.equal(suggest(both, stagedCarcassVersion), undefined);
});

test("the diary shows the pot row with both pots and works the card out for the 8-quart alone", () => {
  // One 6-quart pot: Version 3 is Version 2's card with its own version number and note.
  const card = (number) => markup(version(number)).replace(/<select[\s\S]*?<\/select>/, "").replace(/<div class="version-note">[\s\S]*?<\/div>/, "");
  assert.equal(card(potCarcassVersion), card(stagedCarcassVersion));
  assert.doesNotMatch(card(potCarcassVersion), /id="pot-title"/);

  // Both pots: the 6-quart is suggested, and the pot comes after the carcass count.
  const two = markup(latest(recipe()), both);
  assert.match(two, /<h3 id="pot-title">Pot<\/h3>/);
  assert.match(two, /aria-pressed="true">6-quart Pro<span class="pot-suggested"> · suggested<\/span><\/button>/);
  assert.match(two, /aria-pressed="false">8-quart Pro<\/button>/);
  assert.ok(two.includes("The pot doesn’t change the batches on this card, and it is written for the 6-quart Pro."));
  assert.ok(two.includes(carcassChoiceHelp(1, potCarcassVersion, "pro-6")));
  assert.doesNotMatch(two, /Not yet cooked in/);
  assert.ok(two.indexOf('id="carcass-count-title"') < two.indexOf('id="pot-title"'));

  // Only the 8-quart: its equipment, help, and estimates, and the note that it hasn't been cooked there.
  const eight = markup(latest(recipe()), ["pro-8"]);
  assert.ok(eight.includes("<strong>Equipment</strong> 8-quart Instant Pot Pro, tongs or a slotted spoon"));
  assert.ok(eight.includes(carcassChoiceHelp(1, potCarcassVersion, "pro-8")));
  assert.ok(eight.includes("1,900 g (about 8 US cups) cold water"));
  assert.ok(eight.includes("Full natural release, about 30–50 min"));
  assert.ok(eight.includes("This card is worked out for the 8-quart Pro, the pot you have."));
  assert.ok(eight.includes("Not yet cooked in the 8-quart Pro. The amounts are worked out from the 6-quart Pro card with the 8-quart’s 500 mL minimum and its fill lines"));
  // 90 minutes on High is no short cook, so there is no trial note.
  assert.doesNotMatch(eight, /This is a short cook|pot-suggested/);

  // Versions 1 and 2 stay the 6-quart card they were, whatever pots the cook owns.
  for (const number of [carcassChoiceVersion, stagedCarcassVersion]) {
    for (const pots of [both, ["pro-8"]]) assert.equal(markup(version(number), pots), markup(version(number)), `Version ${number}`);
  }
});
