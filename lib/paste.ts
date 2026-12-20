import { categories } from "./recipes";

const sections = new Map([
  ["ingredients", "ingredients"],
  ["instructions", "steps"], ["directions", "steps"], ["method", "steps"], ["steps", "steps"],
  ["settings", "settings"], ["instant pot settings", "settings"], ["pressure cooker settings", "settings"],
  ["notes", "notes"], ["tips", "notes"], ["recipe notes", "notes"],
]);
const fields = new Map([
  ["title", "title"], ["recipe", "title"], ["recipe name", "title"],
  ["category", "category"], ["description", "description"],
  ["servings", "yield"], ["yield", "yield"], ["makes", "yield"],
  ["program", "program"], ["setting", "program"], ["button", "program"], ["preset", "program"], ["mode", "mode"],
  ["pressure", "pressure"], ["pressure level", "pressure"],
  ["cook time", "minutes"], ["pressure time", "minutes"], ["pressure cook time", "minutes"], ["timer", "minutes"],
  ["release", "release"], ["pressure release", "release"],
  ["keep warm", "keepWarm"], ["finish", "finish"], ["after cooking", "finish"],
  ["equipment", "equipment"], ["model", "equipment"], ["source", "source"], ["changes", "change"],
]);

export function parseDraft(draft: string) {
  const result: Record<string, string> = {};
  let activeSection = "";
  for (const rawLine of draft.split(/\r?\n/)) {
    const isHeading = /^\s*#{1,6}\s/.test(rawLine);
    const line = rawLine.replace(/^\s*(?:#{1,6}\s+|[-*•+]\s+|\d+[.)]\s+)/, "")
      .replace(/\*\*|__/g, "").trim();
    if (!line) continue;
    const [head] = line.split(/[:：]/, 1);
    const label = head.trim().toLowerCase();
    const value = line.slice(head.length + 1).trim();
    const section = sections.get(label);
    if (section) {
      activeSection = section;
      if (value && section !== "settings") result[section] = value;
      continue;
    }
    const field = fields.get(label);
    if (field && value && !["ingredients", "steps"].includes(activeSection)) {
      result[field] = value;
      if (label === "preset") result.mode = "Preset";
    } else if (isHeading && !result.title && !activeSection) {
      result.title = line;
    } else if (activeSection === "ingredients" && !/\d/.test(line) && (isHeading || /[:：]$/.test(line))) {
      // A sub-heading such as "For the sauce:" starts a stage group, written "## Sauce".
      const title = line.replace(/[:：]$/, "").replace(/^for (?:the )?/i, "").trim();
      result.ingredients = [result.ingredients, `## ${title.charAt(0).toUpperCase()}${title.slice(1)}`].filter(Boolean).join("\n");
    } else if (activeSection && activeSection !== "settings") {
      result[activeSection] = [result[activeSection], line].filter(Boolean).join("\n");
    }
  }
  if (result.minutes) {
    const time = result.minutes.match(/^(\d+)\s*(?:m(?:in(?:ute)?s?)?\.?\b)?$/i);
    if (time) result.minutes = time[1];
    else delete result.minutes;
  }
  for (const [field, options] of [
    ["pressure", ["High", "Low", "Not applicable"]],
    ["keepWarm", ["Off", "On", "Not applicable"]],
    ["mode", ["Custom", "Preset"]],
    ["category", [...categories]],
  ] as const) {
    if (!result[field]) continue;
    const value = result[field].toLowerCase().replace(/ pressure$/, "");
    const option = options.find((candidate) => candidate.toLowerCase() === value);
    if (option) result[field] = option;
    else delete result[field];
  }
  return result;
}
