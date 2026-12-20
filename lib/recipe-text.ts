// Stage headings in ingredient lists and tappable ingredient mentions in steps, added on
// December 20, 2026. Both live inside the plain strings of an Entry, so saved versions, the
// editor, backups, and search keep working without a schema change.

const headingPrefix = "## ";
const mentionPattern = /\{\{([^{}|]+)((?:\|[^{}|]+)+)\}\}/g;
const forbidden = /[{}|]/;

/** An ingredient line that starts a stage group, such as `## Sauce`. */
export function ingredientHeading(title: string) {
  if (!title.trim() || /\n/.test(title)) throw new Error(`Invalid ingredient heading: ${title}`);
  return `${headingPrefix}${title.trim()}`;
}

/** The group title when an ingredient line is a heading, otherwise undefined. */
export function headingTitle(line: string) {
  return line.startsWith(headingPrefix) ? line.slice(headingPrefix.length).trim() || undefined : undefined;
}

export type IngredientGroup = { title?: string; lines: string[] };

/** Splits an ingredient list into stage groups. Lines before the first heading form an untitled group. */
export function ingredientGroups(lines: string[]) {
  const groups: IngredientGroup[] = [];
  for (const line of lines) {
    const title = headingTitle(line);
    if (title) groups.push({ title, lines: [] });
    else if (groups.length) groups[groups.length - 1].lines.push(line);
    else groups.push({ lines: [line] });
  }
  return groups.filter((group) => group.lines.length);
}

/** Ingredient lines without the headings, for checks that look only at amounts. */
export const ingredientLines = (lines: string[]) => lines.filter((line) => !headingTitle(line));

/**
 * A step mention: `label` reads as part of the sentence, and tapping it shows `lines`, the exact
 * ingredient lines for that stage.
 */
export function mention(label: string, lines: string[]) {
  const visible = lines.filter(Boolean);
  if (!label.trim() || forbidden.test(label) || !visible.length || visible.some((line) => forbidden.test(line) || !line.trim())) {
    throw new Error(`Invalid step mention: ${label}`);
  }
  return `{{${label}|${visible.join("|")}}}`;
}

export type StepPart = { text: string } | { label: string; lines: string[] };

/** Splits a step into plain text and mentions. */
export function stepParts(step: string): StepPart[] {
  const parts: StepPart[] = [];
  let index = 0;
  for (const match of step.matchAll(mentionPattern)) {
    if (match.index > index) parts.push({ text: step.slice(index, match.index) });
    parts.push({ label: match[1], lines: match[2].slice(1).split("|") });
    index = match.index + match[0].length;
  }
  if (index < step.length) parts.push({ text: step.slice(index) });
  return parts;
}

/** The step as plain text, with each mention reduced to its label. */
export const plainStep = (step: string) => step.replace(mentionPattern, "$1");

/** Every ingredient line a step's mentions point to. */
export const mentionedLines = (step: string) =>
  stepParts(step).flatMap((part) => "lines" in part ? part.lines : []);
