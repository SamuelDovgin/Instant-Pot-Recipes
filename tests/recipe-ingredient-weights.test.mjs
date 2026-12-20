import assert from "node:assert/strict";
import { test } from "node:test";
import { scaleCajunBlackenedSalmon, salmonReferenceGrams } from "../lib/cajun-blackened-salmon.ts";
import { koreanOxtailSoupId, oxtailReferenceGrams, scaleKoreanOxtailSoup } from "../lib/korean-oxtail-soup.ts";
import { scaleMexicanPintoBeans } from "../lib/mexican-pinto-beans.ts";
import { defaultPotRoastGrams, potRoastBrothVersion, potRoastSteamerVersion, scalePotRoast } from "../lib/pot-roast.ts";
import { starterRecipes } from "../lib/recipes.ts";
import { ingredientLines } from "../lib/recipe-text.ts";

const gramWeight = /^(?:About |Under |Up to about |<)?[\d,.]+(?:–[\d,.]+)? g\b/;

const oxtailSpices = /^(?:A pinch of|[\d⅛¼⅜½⅝¾⅞]+ tsp) (?:pure ground or granulated dried ginger|ground black pepper|MSG|gochugaru)/;
const risottoSpices = /^(?:A scant ½ tsp|[\d⅛¼⅜½⅝¾⅞]+ tsp) (?:fine salt|dried thyme|ground black pepper|MSG)\b/;

function assertIngredientWeights(entry, spoonSeasonings) {
  // Stage headings such as "## Sauce" carry no amount.
  for (const ingredient of ingredientLines([...entry.ingredients, ...(entry.optionalIngredients ?? [])])) {
    if (spoonSeasonings?.test(ingredient)) continue;
    assert.match(ingredient, gramWeight, ingredient);
  }
}

test("each built-in card includes gram weights, including optional ingredients", () => {
  for (const recipe of starterRecipes) {
    for (const { number, entry } of recipe.versions) {
      const ingredients = ["garlic-herb-whole-chicken-and-stock", "rotisserie-chicken-carcass-stock"].includes(recipe.id)
        // The stocks use all parts left after carving or picking, so the chicken determines the weight.
        ? entry.ingredients.filter((ingredient) => !/\(weight varies\b/.test(ingredient))
        : entry.ingredients;
      // Butter chicken Versions 5–7 list some seasonings by spoon alone. From Version 8 every line has grams.
      const spoonSeasonings = recipe.id === "classic-instant-pot-butter-chicken" && (number === 5 || number === 6)
        ? /^(?:a pinch|[1⅛¼⅜½⅝¾⅞]+ tsp) (?:ground cumin|ground turmeric|iodized table salt|garam masala|MSG|cayenne)/
        : recipe.id === "classic-instant-pot-butter-chicken" && number === 7
        ? /^(?:a pinch|[\d⅛¼⅜½⅝¾⅞]+ (?:tsp|tbsp)(?: to [\d⅛¼⅜½⅝¾⅞]+ tbsp)?) (?:garam masala|sweet paprika|ground cumin|ground coriander|ground turmeric|iodized table salt|MSG|cayenne|sugar|crushed kasuri methi)/
        : recipe.id === koreanOxtailSoupId && number === 6 ? oxtailSpices
        : recipe.id === "oyster-mushroom-risotto" && (number >= 5 && number <= 11) ? risottoSpices : undefined;
      assertIngredientWeights({ ...entry, ingredients }, spoonSeasonings);
    }
  }
});

test("scaled ingredient lists keep gram weights for seasonings and optional ingredients", () => {
  for (const capacity of [400, 800, 2500]) {
    for (const method of ["storage", "pot-in-pot"]) {
      assertIngredientWeights(scaleMexicanPintoBeans(capacity, method).entry);
    }
  }

  for (const factor of [0.25, 1, 2]) {
    for (const version of [potRoastSteamerVersion, potRoastBrothVersion]) {
      assertIngredientWeights(scalePotRoast(defaultPotRoastGrams * factor, version));
    }
    for (const version of [1, 2, 3]) {
      for (const cremaBatches of [1, 2]) {
        assertIngredientWeights(scaleCajunBlackenedSalmon(salmonReferenceGrams * factor, version, cremaBatches));
      }
    }
    for (const version of [4, 5, 6]) {
      assertIngredientWeights(scaleKoreanOxtailSoup(oxtailReferenceGrams * factor, version), version === 6 ? oxtailSpices : undefined);
    }
  }
});
