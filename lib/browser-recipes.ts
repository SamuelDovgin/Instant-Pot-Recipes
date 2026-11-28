import { latest, starterRecipes, type Entry, type Recipe, type SaveResult } from "./recipes";

const storageKey = "pot-notes:instant-pot-recipes:v1";

function savedRecipes(): Recipe[] {
  const stored = localStorage.getItem(storageKey);
  return stored ? JSON.parse(stored) : [];
}

export function readBrowserRecipes() {
  const saved = savedRecipes();
  return [...saved, ...starterRecipes.filter((starter) => !saved.some((recipe) => recipe.id === starter.id))];
}

export async function saveBrowserRecipe(id: string, expectedVersion: number, entry: Entry): Promise<SaveResult> {
  function save() {
    const saved = savedRecipes();
    const existing = saved.find((recipe) => recipe.id === id) ?? starterRecipes.find((recipe) => recipe.id === id);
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
