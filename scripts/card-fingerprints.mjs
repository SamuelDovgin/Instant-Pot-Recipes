// Proves that a change to a card left every earlier version exactly as it was.
//
//   node --import tsx scripts/card-fingerprints.mjs write /tmp/cards-before.json    before the change
//   node --import tsx scripts/card-fingerprints.mjs check /tmp/cards-before.json    after it
//
// `write` saves a short hash of everything a version can show. `check` works the same things out
// again and lists each one that differs. A version that is new since `write` has nothing to compare
// with, so only the new version may differ. Run both from the repository root.
//
// What is covered, for every version of every card:
// - the saved entry, and the card as the diary renders it with the 6-quart alone, with both pots,
//   and with the 8-quart alone;
// - its weight scaler across weights, choices, and batch plans: called without a pot, as earlier
//   versions call it, and in each pot;
// - a pot-aware card's own entry, samples, and limit in each pot (lib/card-pots.ts);
// - the scaling functions that app/diary.tsx calls directly for the cards with their own controls.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Everything loads from the folder this is run in, so the same file can check any checkout.
const require = createRequire(resolve("package.json"));
const { createElement } = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const load = (path) => import(pathToFileURL(resolve(path)).href);
const loadIfThere = (path) => load(path).catch(() => ({}));

const [mode, file] = process.argv.slice(2);
if ((mode !== "write" && mode !== "check") || !file) {
  console.error("Usage: node --import tsx scripts/card-fingerprints.mjs write|check <file.json>");
  process.exit(2);
}

const { starterRecipes } = await load("lib/recipes.ts");
const { cardScaler } = await load("lib/card-scalers.ts");
const { RecipeCard } = await load("app/diary.tsx");
const { cardPot } = await loadIfThere("lib/card-pots.ts");
const { vesselIds = [] } = await loadIfThere("lib/vessels.ts");

const out = {};
const hash = (value) => createHash("sha256").update(JSON.stringify(value) ?? "undefined").digest("hex").slice(0, 16);
// A function that throws, or that isn't there, is recorded as that, so it still compares. The message
// is left out: a call the diary never makes, such as a version a function doesn't know, may word it differently.
const put = (key, work) => {
  let value;
  try { value = work(); } catch { value = "THROWS"; }
  out[key] = hash(value);
};

const weights = [];
for (let grams = 50; grams <= 9000; grams += grams < 3000 ? 25 : 100) weights.push(grams);
const potWeights = weights.filter((_, index) => index % 3 === 0);
const plans = [undefined, "tested", "adjusted"];
// The version dropdown lists every version, so it is left out: a new version would change it everywhere.
const markup = (recipe, version, pots) => renderToStaticMarkup(createElement(RecipeCard, {
  recipe, version, canSave: true, onVersion() {}, onEdit() {}, ...pots ? { pots } : {},
})).replace(/<select[\s\S]*?<\/select>/g, "");
const potSets = vesselIds.length > 1 ? [[...vesselIds], ...vesselIds.slice(1).map((id) => [id])] : [];

for (const recipe of starterRecipes) {
  for (const version of recipe.versions) {
    const id = `${recipe.id}:${version.number}`;
    put(`${id} entry`, () => version);
    put(`${id} markup`, () => markup(recipe, version));
    for (const pots of potSets) put(`${id} markup ${pots.join("+")}`, () => markup(recipe, version, pots));

    const scaler = cardScaler(recipe.id, version.number);
    const potCard = cardPot?.(recipe.id, version.number);
    const choices = scaler?.choice ? scaler.choice.options.map((option) => option.id) : [undefined];
    if (scaler) {
      put(`${id} scaler`, () => ({
        ...scaler,
        choice: scaler.choice && { ...scaler.choice, help: scaler.choice.options.map((option) => scaler.choice.help(option.id)) },
        defaultPlan: typeof scaler.defaultPlan === "function" ? vesselIds.map((vessel) => scaler.defaultPlan(vessel)) : scaler.defaultPlan,
      }));
      for (const choice of choices) {
        put(`${id} limit ${choice ?? ""}`, () => scaler.batch?.(choice));
        for (const plan of plans) {
          for (const grams of weights) put(`${id} ${grams} g ${choice ?? ""} ${plan ?? ""}`, () => [scaler.scale(grams, choice, plan), scaler.help(grams, choice, plan)]);
        }
      }
    }
    if (!potCard) continue;
    for (const vessel of vesselIds) {
      put(`${id} ${vessel} cooked`, () => [potCard.cooked, String(potCard.thinLiquid)]);
      put(`${id} ${vessel} entry`, () => potCard.entry?.(vessel));
      put(`${id} ${vessel} samples`, () => potCard.samples?.(vessel));
      for (const choice of choices) {
        put(`${id} ${vessel} limit ${choice ?? ""}`, () => [scaler?.batch?.(choice, vessel), potCard.limit?.(vessel, choice)]);
        if (!scaler) continue;
        for (const plan of plans) {
          for (const grams of potWeights) put(`${id} ${vessel} ${grams} g ${choice ?? ""} ${plan ?? ""}`, () => [scaler.scale(grams, choice, plan, vessel), scaler.help(grams, choice, plan, vessel)]);
        }
      }
    }
  }
}

// The cards whose controls are wired in app/diary.tsx. Each function is called for every version
// number its card has, without a pot, as the diary calls it for the versions before the pot choice.
const versionsOf = (recipeId) => starterRecipes.find((recipe) => recipe.id === recipeId)?.versions.map((version) => version.number) ?? [];
const beans = await loadIfThere("lib/mexican-pinto-beans.ts");
const greens = await loadIfThere("lib/sesame-garlic-greens.ts");
const stock = await loadIfThere("lib/rotisserie-chicken-stock.ts");
const roast = await loadIfThere("lib/pot-roast.ts");
const oxtail = await loadIfThere("lib/korean-oxtail-soup.ts");
const salmon = await loadIfThere("lib/cajun-blackened-salmon.ts");
const quiche = await loadIfThere("lib/ham-broccoli-quiche.ts");
const smoothie = await loadIfThere("lib/berry-kefir-smoothie.ts");
const sourdough = await loadIfThere("lib/sourdough-white-bread.ts");

for (const version of versionsOf("mexican-pinto-beans")) {
  for (let grams = 100; grams <= 2400; grams += 20) put(`beans weight ${version} ${grams}`, () => beans.scaleBeansByWeight(String(grams), version));
  for (const method of ["storage", "pot-in-pot"]) {
    for (let ml = 400; ml <= 5000; ml += 100) put(`beans bowl ${version} ${method} ${ml}`, () => beans.scaleMexicanPintoBeans(ml, method, version));
  }
}
for (const kind of Object.keys(greens.greensOptions ?? {})) {
  for (let grams = 50; grams <= 1500; grams += 25) {
    for (const version of versionsOf("korean-sesame-garlic-greens")) {
      put(`greens seasoning ${kind} ${version} ${grams}`, () => greens.scaleGreensSeasoning(kind, grams, version));
      put(`greens text ${kind} ${version} ${grams}`, () => greens.formatScaledGreensRecipe(kind, grams, version));
      put(`greens card ${kind} ${version} ${grams}`, () => greens.scaleGreensCard(kind, grams, version));
    }
    put(`greens staged ${kind} ${grams}`, () => greens.scaleGreensCardByStage(kind, grams));
  }
  for (const version of versionsOf("korean-sesame-garlic-greens")) put(`greens directions ${kind} ${version}`, () => greens.greensDirections(kind, version));
}
for (const version of versionsOf("rotisserie-chicken-carcass-stock")) {
  for (const count of [1, 2]) {
    put(`stock ${count} ${version}`, () => stock.scaleRotisserieChickenStock(count, version));
    put(`stock help ${count} ${version}`, () => stock.carcassChoiceHelp(count, version));
  }
}
for (const version of versionsOf("ultimate-instant-pot-pot-roast")) {
  for (const grams of weights) put(`pot roast ${version} ${grams}`, () => roast.scalePotRoast(grams, version));
}
for (const version of versionsOf("korean-oxtail-soup")) {
  for (const grams of weights) put(`oxtail ${version} ${grams}`, () => [oxtail.scaleKoreanOxtailSoup(grams, version), oxtail.oxtailBatches(grams)]);
}
for (const version of versionsOf("cajun-blackened-salmon")) {
  for (const crema of [1, 2]) {
    for (const grams of weights) put(`salmon ${version} ${crema} ${grams}`, () => [salmon.scaleCajunBlackenedSalmon(grams, version, crema), salmon.salmonWeightHelp?.(grams, version)]);
  }
}
for (const version of versionsOf("ham-broccoli-quiche")) {
  for (const count of [1, 2]) put(`quiche ${version} ${count}`, () => [quiche.scaleQuiche(count, version), quiche.quicheChoiceHelp(version)]);
}
for (const glasses of smoothie.smoothieGlassOptions ?? []) put(`smoothie ${glasses}`, () => [smoothie.scaleBerryKefirSmoothie(glasses), smoothie.smoothieGlassesHelp(glasses)]);
for (const version of versionsOf("sourdough-white-bread")) {
  for (const loaves of sourdough.loafOptions ?? []) put(`sourdough ${version} ${loaves}`, () => [sourdough.scaleSourdoughWhiteBread(loaves, version), sourdough.loafChoiceHelp(loaves, version)]);
}

if (mode === "write") {
  writeFileSync(file, JSON.stringify(out));
  console.log(`Saved ${Object.keys(out).length} fingerprints to ${file}`);
} else {
  const before = JSON.parse(readFileSync(file, "utf8"));
  const changed = Object.keys(before).filter((key) => before[key] !== out[key]);
  for (const key of changed.slice(0, 40)) console.log(`CHANGED ${key}`);
  if (changed.length > 40) console.log(`… and ${changed.length - 40} more`);
  const added = Object.keys(out).length - Object.keys(before).filter((key) => key in out).length;
  console.log(changed.length
    ? `${changed.length} of ${Object.keys(before).length} existing outputs changed.`
    : `All ${Object.keys(before).length} existing outputs are unchanged${added ? `, and ${added} are new` : ""}.`);
  process.exit(changed.length ? 1 : 0);
}
