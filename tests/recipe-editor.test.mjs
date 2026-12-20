import assert from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeEditor } from "../app/recipe-editor.tsx";
import { hamBroccoliQuiche } from "../lib/ham-broccoli-quiche.ts";
import { koreanOxtailSoup } from "../lib/korean-oxtail-soup.ts";
import { parseDraft } from "../lib/paste.ts";

const editorMarkup = (entry, expectedVersion) => renderToStaticMarkup(createElement(RecipeEditor, {
  editor: { id: "recipe", expectedVersion, entry },
  browserStorage: true,
  onClose: () => {},
  onSaved: () => {},
}));
const fieldTags = (markup, name) => markup.match(new RegExp(`<(?:input|select|textarea)\\b[^>]*\\bname="${name}"[^>]*>`, "g")) ?? [];
const fieldValue = (markup, name) => fieldTags(markup, name)[0]?.match(/\bvalue="([^"]*)"/)?.[1];

test("a new version of an Instant Pot recipe keeps its upper cook time", () => {
  const markup = editorMarkup(koreanOxtailSoup, 3);
  for (const name of ["mode", "pressure", "release", "keepWarm"]) assert.equal(fieldTags(markup, name).length, 1, `${name} field`);
  assert.equal(fieldTags(markup, "maxMinutes").length, 1);
  assert.equal(fieldValue(markup, "minutes"), "60");
  assert.equal(fieldValue(markup, "maxMinutes"), "70");
});

test("oven recipes still offer the upper cook time", () => {
  const markup = editorMarkup(hamBroccoliQuiche, 1);
  assert.equal(fieldTags(markup, "release").length, 0);
  assert.equal(fieldTags(markup, "maxMinutes").length, 1);
  assert.equal(fieldValue(markup, "maxMinutes"), String(hamBroccoliQuiche.maxMinutes));
});

test("a new Instant Pot recipe starts with an empty upper cook time", () => {
  const markup = editorMarkup(undefined, 0);
  assert.equal(fieldTags(markup, "release").length, 1);
  assert.equal(fieldTags(markup, "maxMinutes").length, 1);
  assert.equal(fieldValue(markup, "maxMinutes"), undefined);
});

test("pasted sub-headings in the ingredients become stage groups", () => {
  const parsed = parseDraft("Ingredients:\nFor the marinade:\n- 120 g yogurt\n## Sauce\n- About 2 g (1 tsp) ground cumin\nInstructions:\n1. Mix.");
  assert.equal(parsed.ingredients, "## Marinade\n120 g yogurt\n## Sauce\nAbout 2 g (1 tsp) ground cumin");
  assert.equal(parsed.steps, "Mix.");
});
