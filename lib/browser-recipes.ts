import { latest, starterRecipes, withPersonalVersions, type Entry, type Recipe, type SaveResult } from "./recipes";
import { missingVersions, type DiaryBackup } from "./diary-backup";

const storageKey = "pot-notes:instant-pot-recipes:v1";

function savedRecipes(): Recipe[] {
  const stored = localStorage.getItem(storageKey);
  return stored ? JSON.parse(stored) : [];
}

function withStarterRecipes(saved: Recipe[]) {
  const merged = saved.map((recipe) => {
    const starter = starterRecipes.find(({ id }) => id === recipe.id);
    return starter ? withPersonalVersions(starter, recipe.versions) : recipe;
  });
  return [...merged, ...starterRecipes.filter((starter) => !saved.some((recipe) => recipe.id === starter.id))];
}

export function readBrowserRecipes() {
  return withStarterRecipes(savedRecipes());
}

export async function restoreBrowserRecipes(backup: DiaryBackup) {
  function restore() {
    const saved = savedRecipes();
    const byId = new Map(saved.map((recipe) => [recipe.id, recipe]));
    let added = 0;
    for (const { id, versions } of backup.recipes) {
      const stored = byId.get(id);
      const starter = starterRecipes.find((recipe) => recipe.id === id);
      const existing = starter ? withPersonalVersions(starter, stored?.versions ?? []) : stored;
      const missing = missingVersions(existing?.versions ?? [], versions);
      if (!missing.length) continue;
      let number = existing ? latest(existing).number : 0;
      byId.set(id, {
        ...(existing ?? { id, illustration: "pot" }),
        versions: [...(existing?.versions ?? []), ...missing.map((version) => ({ ...version, number: ++number }))],
      });
      added += missing.length;
    }
    const updated = [...byId.values()];
    if (added) localStorage.setItem(storageKey, JSON.stringify(updated));
    return { added, recipes: withStarterRecipes(updated) };
  }

  return navigator.locks ? navigator.locks.request(storageKey, restore) : restore();
}

export async function saveBrowserRecipe(id: string, expectedVersion: number, entry: Entry): Promise<SaveResult> {
  function save() {
    const saved = savedRecipes();
    const stored = saved.find((recipe) => recipe.id === id);
    const starter = starterRecipes.find((recipe) => recipe.id === id);
    const existing = starter ? withPersonalVersions(starter, stored?.versions ?? []) : stored;
    if ((existing ? latest(existing).number : 0) !== expectedVersion) {
      throw new Error("This recipe already has a newer version. Copy your changes, reload the diary, and start a new version.");
    }
    const version = expectedVersion + 1;
    const recipe: Recipe = {
      ...(existing ?? { id, illustration: "pot" }),
      versions: [...(existing?.versions ?? []), { number: version, entry, savedAt: new Date().toISOString() }],
    };
    localStorage.setItem(storageKey, JSON.stringify([recipe, ...saved.filter((item) => item.id !== id)]));
    return { recipe, version };
  }

  return navigator.locks ? navigator.locks.request(storageKey, save) : save();
}
