import { z } from "zod";
import { entrySchema, type Recipe } from "./recipes";

export const recipeIdSchema = z.string().regex(/^[a-z0-9-]{1,100}$/);
const savedVersionSchema = z.object({
  savedAt: z.string().datetime(),
  entry: entrySchema,
});
type SavedVersion = z.infer<typeof savedVersionSchema>;

export const diaryBackupSchema = z.object({
  format: z.literal("pot-notes"),
  version: z.literal(1),
  recipes: z.array(z.object({
    id: recipeIdSchema,
    versions: z.array(savedVersionSchema).min(1),
  })).refine((recipes) => new Set(recipes.map(({ id }) => id)).size === recipes.length),
});
export type DiaryBackup = z.infer<typeof diaryBackupSchema>;
export type RestoreResult = { added: number; recipes: Recipe[] };

export function makeDiaryBackup(recipes: Recipe[]): DiaryBackup {
  return {
    format: "pot-notes",
    version: 1,
    recipes: recipes.flatMap(({ id, versions }) => {
      const personal = versions.flatMap(({ savedAt, entry }) => savedAt ? [{ savedAt, entry }] : []);
      return personal.length ? [{ id, versions: personal }] : [];
    }),
  };
}

export function missingVersions(existing: Recipe["versions"], incoming: SavedVersion[]) {
  const counts = new Map<string, number>();
  const versionKey = ({ savedAt, entry }: Recipe["versions"][number] | SavedVersion) =>
    JSON.stringify([savedAt, Object.entries(entry).sort(([first], [second]) => first.localeCompare(second))]);

  for (const version of existing) {
    if (!version.savedAt) continue;
    const key = versionKey(version);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return incoming.filter((version) => {
    const key = versionKey(version);
    const count = counts.get(key) ?? 0;
    if (count === 0) return true;
    counts.set(key, count - 1);
    return false;
  });
}
