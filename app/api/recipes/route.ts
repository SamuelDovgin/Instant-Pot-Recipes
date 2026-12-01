import { and, asc, eq } from "drizzle-orm";
import { z } from "zod";
import { getChatGPTUser } from "../../chatgpt-auth";
import { getDb } from "../../../db";
import { recipeVersions } from "../../../db/schema";
import { entrySchema, latest, starterRecipes, withPersonalVersions, type Recipe } from "../../../lib/recipes";
import { diaryBackupSchema, missingVersions, recipeIdSchema } from "../../../lib/diary-backup";

export const dynamic = "force-dynamic";

const saveSchema = z.object({
  id: recipeIdSchema,
  expectedVersion: z.number().int().min(0),
  entry: entrySchema,
});

const reply = (body: unknown, status = 200) => Response.json(body, {
  status,
  headers: { "Cache-Control": "private, no-store" },
});

function buildRecipes(rows: (typeof recipeVersions.$inferSelect)[]) {
  const byId = new Map<string, Recipe>();
  for (const starter of starterRecipes) {
    byId.set(starter.id, { ...starter, versions: [...starter.versions] });
  }
  for (const row of rows) {
    const recipe = byId.get(row.recipeId);
    const version = { number: row.version, entry: row.entry, savedAt: row.savedAt };
    if (recipe) recipe.versions.push(version);
    else byId.set(row.recipeId, { id: row.recipeId, illustration: "pot", versions: [version] });
  }
  return [...byId.values()].map((recipe) => {
    const starter = starterRecipes.find(({ id }) => id === recipe.id);
    return starter ? withPersonalVersions(starter, recipe.versions) : recipe;
  }).sort((first, second) => (
    (latest(second).savedAt ?? "").localeCompare(latest(first).savedAt ?? "")
  ));
}

export async function GET() {
  const user = await getChatGPTUser();
  if (!user) return reply({ error: "Sign in to load your saved recipes." }, 401);
  const rows = await getDb().select().from(recipeVersions)
    .where(eq(recipeVersions.ownerId, user.userId)).orderBy(asc(recipeVersions.version));
  return reply({ recipes: buildRecipes(rows) });
}

export async function POST(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return reply({ error: "Sign in to save your recipes." }, 401);
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return reply({ error: "Open Pot Notes directly to save a recipe." }, 403);
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return reply({ error: "Send a recipe as JSON." }, 415);
  }
  const raw = await request.text();
  if (raw.length > 120000) return reply({ error: "This recipe is too large to save." }, 413);
  let body: unknown;
  try { body = JSON.parse(raw); }
  catch { return reply({ error: "This recipe could not be read." }, 400); }
  const parsed = saveSchema.safeParse(body);
  if (!parsed.success) return reply({ error: "Check the recipe fields and try again." }, 400);

  const { id, expectedVersion, entry } = parsed.data;
  const db = getDb();
  const match = and(eq(recipeVersions.ownerId, user.userId), eq(recipeVersions.recipeId, id));
  const readRecipe = async () => buildRecipes(
    await db.select().from(recipeVersions).where(match).orderBy(asc(recipeVersions.version)),
  ).find((recipe) => recipe.id === id);
  const conflict = () => reply({ error: "This recipe already has a newer version. Copy your changes, reload the diary, and start a new version." }, 409);
  const existing = await readRecipe();
  const previouslySaved = existing?.versions.find((version) => version.number === expectedVersion + 1);
  if (previouslySaved && JSON.stringify(previouslySaved.entry) === JSON.stringify(entry)) {
    return reply({ recipe: existing, version: previouslySaved.number });
  }
  if ((existing ? latest(existing).number : 0) !== expectedVersion) return conflict();

  const version = expectedVersion + 1;
  const [created] = await db.insert(recipeVersions)
    .values({ ownerId: user.userId, recipeId: id, version, entry, savedAt: new Date().toISOString() })
    .onConflictDoNothing().returning({ savedAt: recipeVersions.savedAt });
  if (!created) return conflict();
  const recipe = existing ?? { id, illustration: "pot", versions: [] };
  recipe.versions.push({ number: version, entry, savedAt: created.savedAt });
  return reply({ recipe, version }, 201);
}

export async function PUT(request: Request) {
  const user = await getChatGPTUser();
  if (!user) return reply({ error: "Sign in to import a backup." }, 401);
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return reply({ error: "Open Pot Notes directly to import a backup." }, 403);
  }
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return reply({ error: "Choose a Pot Notes JSON backup file." }, 415);
  }

  let body: unknown;
  try { body = await request.json(); }
  catch { return reply({ error: "This backup file could not be read." }, 400); }
  const parsed = diaryBackupSchema.safeParse(body);
  if (!parsed.success) return reply({ error: "Choose a valid Pot Notes backup file." }, 400);

  const db = getDb();
  const rows = await db.select().from(recipeVersions)
    .where(eq(recipeVersions.ownerId, user.userId)).orderBy(asc(recipeVersions.version));
  const existing = new Map(buildRecipes(rows).map((recipe) => [recipe.id, recipe]));
  const storedNumbers = new Map(rows.map((row) => [row.recipeId, row.version]));
  const added = parsed.data.recipes.flatMap(({ id, versions }) => {
    const recipe = existing.get(id);
    let number = Math.max(recipe ? latest(recipe).number : 0, storedNumbers.get(id) ?? 0);
    return missingVersions(recipe?.versions ?? [], versions).map(({ entry, savedAt }) => ({
      ownerId: user.userId, recipeId: id, version: ++number, entry, savedAt,
    }));
  });

  // Each row uses five bindings. D1 allows up to 100 per statement.
  const statements = [];
  for (let start = 0; start < added.length; start += 20) {
    statements.push(db.insert(recipeVersions).values(added.slice(start, start + 20)));
  }
  const [first, ...rest] = statements;
  try {
    if (first) await db.batch([first, ...rest]);
  } catch {
    return reply({ error: "The backup could not be imported. Please try again." }, 409);
  }

  const updated = [...rows, ...added].sort((a, b) => a.version - b.version);
  return reply({ added: added.length, recipes: buildRecipes(updated) });
}
