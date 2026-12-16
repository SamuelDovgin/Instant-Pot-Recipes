import assert from "node:assert/strict";
import { test } from "node:test";
import { scaleCajunBlackenedSalmon, salmonReferenceGrams } from "../lib/cajun-blackened-salmon.ts";
import { koreanOxtailSoupId, oxtailReferenceGrams, scaleKoreanOxtailSoup } from "../lib/korean-oxtail-soup.ts";
import { scaleMexicanPintoBeans } from "../lib/mexican-pinto-beans.ts";
import { defaultPotRoastGrams, potRoastBrothVersion, potRoastSteamerVersion, scalePotRoast } from "../lib/pot-roast.ts";
import { starterRecipes } from "../lib/recipes.ts";

const gramWeight = /^(?:About |Under |Up to about |<)?[\d,.]+(?:–[\d,.]+)? g\b/;

function assertIngredientWeights(entry, allowOxtailSpices = false) {
  for (const ingredient of [...entry.ingredients, ...(entry.optionalIngredients ?? [])]) {
    if (allowOxtailSpices && /^(?:A pinch of|[\d⅛¼⅜½⅝¾⅞]+ tsp) (?:pure ground or granulated dried ginger|ground black pepper|MSG|gochugaru)/.test(ingredient)) continue;
    assert.match(ingredient, gramWeight, ingredient);
  }
}

test("each built-in card includes gram weights, including optional ingredients", () => {
  for (const recipe of starterRecipes) {
    for (const { number, entry } of recipe.versions) {
      const ingredients = recipe.id === "garlic-herb-whole-chicken-and-stock"
        // The stock uses all parts left after carving, so the batch determines the weight.
        ? entry.ingredients.filter((ingredient) => !ingredient.endsWith("from 1 cooked chicken (weight varies)"))
        : entry.ingredients;
      assertIngredientWeights({ ...entry, ingredients }, recipe.id === koreanOxtailSoupId && number === 6);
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
      assertIngredientWeights(scaleKoreanOxtailSoup(oxtailReferenceGrams * factor, version), version === 6);
    }
  }
});
