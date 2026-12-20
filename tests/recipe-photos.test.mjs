import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeCard, RecipeThumbnail } from "../app/diary.tsx";
import { recipePhotos } from "../lib/recipe-photos.ts";
import { latest, starterRecipes } from "../lib/recipes.ts";

const publicFile = (src) => new URL(`../public/${src.replace(/^\.\//, "")}`, import.meta.url);
const webpSize = (src) => {
  const bytes = readFileSync(publicFile(src));
  assert.equal(bytes.toString("latin1", 0, 4), "RIFF", src);
  assert.equal(bytes.toString("latin1", 8, 12), "WEBP", src);
  const chunk = bytes.toString("latin1", 12, 16);
  if (chunk === "VP8 ") return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
  if (chunk === "VP8X") return [bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1];
  assert.fail(`${src} uses an unexpected WebP format (${chunk})`);
};
const recipe = (id) => starterRecipes.find((item) => item.id === id);
const cardMarkup = (id) => {
  const item = recipe(id);
  return renderToStaticMarkup(createElement(RecipeCard, { recipe: item, version: latest(item), canSave: true, onVersion: () => {}, onEdit: () => {} }));
};

test("every built-in recipe has a photo", () => {
  for (const { id, image } of starterRecipes) {
    assert.ok(image, `${id} has no photo in lib/recipe-photos.ts`);
    assert.equal(image, recipePhotos[id]);
  }
  for (const id of Object.keys(recipePhotos)) {
    assert.ok(recipe(id), `${id} in lib/recipe-photos.ts is not a built-in recipe`);
  }
});

test("each photo has a large WebP, a square thumbnail, and alt text", () => {
  for (const [id, { src, thumb, alt }] of Object.entries(recipePhotos)) {
    assert.match(src, /^\.\/images\/[a-z-]+\.webp$/, id);
    assert.equal(thumb, src.replace("./images/", "./images/thumbs/"), id);
    const [width, height] = webpSize(src);
    assert.ok(width >= 860 && Math.abs(width / height - 1.5) < 0.01, `${src} is ${width}×${height}`);
    assert.deepEqual(webpSize(thumb), [160, 160], thumb);
    assert.match(alt, /^[A-Z].{10,}[a-z]$/, `${id} alt text`);
    assert.doesNotMatch(alt, /^(image|photo|picture) of/i, id);
  }
});

test("photos by other people credit the author, source, and license", () => {
  for (const [id, { credit }] of Object.entries(recipePhotos)) {
    if (id === "hard-boiled-eggs-4-5-5") {
      assert.equal(credit, undefined);
      continue;
    }
    assert.ok(credit, `${id} needs a credit`);
    assert.ok(credit.author.trim(), id);
    assert.match(credit.url, credit.site === "Unsplash" ? /^https:\/\/unsplash\.com\/photos\/[\w-]+$/ : /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, id);
    assert.match(credit.licenseUrl, /^https:\/\/(unsplash\.com\/license|creativecommons\.org\/)/, id);
    if (credit.site === "Wikimedia Commons") assert.match(credit.license, /^(CC0|CC BY(-SA)? \d\.\d)$/, id);
  }
});

test("the card shows the large photo with its alt text and credit", () => {
  const roast = cardMarkup("ultimate-instant-pot-pot-roast");
  assert.match(roast, /<div class="card-intro has-photo">/);
  assert.match(roast, /<figure class="dish-photo"><span class="recipe-art art-large"><img src="\.\/images\/pot-roast\.webp" alt="Pot roast with rosemary, baby potatoes, and carrots on a platter" width="960" height="640"/);
  assert.match(roast, /<figcaption>Photo by <a href="https:\/\/unsplash\.com\/photos\/KMMEBKqsFR8" target="_blank" rel="noreferrer">ThermoPro<\/a> on Unsplash<\/figcaption>/);

  const oxtail = cardMarkup("korean-oxtail-soup");
  assert.match(oxtail, /<a href="https:\/\/creativecommons\.org\/licenses\/by\/2\.0\/" target="_blank" rel="noreferrer">CC BY 2\.0<\/a>, via Wikimedia Commons, cropped<\/figcaption>/);

  const eggs = cardMarkup("hard-boiled-eggs-4-5-5");
  assert.match(eggs, /alt="Halved hard-boiled eggs with dill and black pepper"/);
  assert.doesNotMatch(eggs, /<figcaption>/);
});

test("the recipe list shows the thumbnail, or a category icon for recipes without a photo", () => {
  assert.match(renderToStaticMarkup(createElement(RecipeThumbnail, { recipe: recipe("berry-kefir-smoothie") })),
    /^<span class="recipe-art art-glass"><img src="\.\/images\/thumbs\/berry-smoothie\.webp" alt="" width="160" height="160" loading="lazy" decoding="async"\/><\/span>$/);
  const personal = (category) => renderToStaticMarkup(createElement(RecipeThumbnail, {
    recipe: { id: "my-recipe", illustration: "pot", versions: [{ number: 1, savedAt: "2026-12-20T12:00:00.000Z", entry: { ...latest(recipe("korean-oxtail-soup")).entry, category } }] },
  }));
  assert.match(personal("Soup"), /lucide-soup/);
  assert.match(personal("Dessert"), /lucide-cake-slice/);
  assert.match(personal("Main dish"), /lucide-utensils-crossed/);
  assert.doesNotMatch(personal("Soup"), /<img/);
});
