import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";
import type { Entry } from "../lib/recipes";

export const recipeVersions = sqliteTable("recipe_versions", {
  ownerId: text("owner_id").notNull(),
  recipeId: text("recipe_id").notNull(),
  version: integer("version").notNull(),
  entry: text("entry", { mode: "json" }).$type<Entry>().notNull(),
  savedAt: text("saved_at").notNull(),
}, (table) => [
  primaryKey({ columns: [table.ownerId, table.recipeId, table.version] }),
]);
