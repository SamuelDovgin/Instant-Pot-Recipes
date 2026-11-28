import { z } from "zod";

export const categories = ["Breakfast", "Side dish", "Main dish", "Soup", "Snack", "Dessert", "Other"] as const;
export const pressures = ["High", "Low", "Not applicable"] as const;
export const warmOptions = ["Off", "On", "Not applicable"] as const;
export const modes = ["Custom", "Preset"] as const;

const optionalText = (max: number) => z.string().trim().max(max);
const requiredText = (max: number) => optionalText(max).min(1);

export const entrySchema = z.object({
  title: requiredText(100),
  category: z.enum(categories),
  description: requiredText(500),
  yield: optionalText(80),
  program: requiredText(80),
  mode: z.enum(modes),
  pressure: z.enum(pressures),
  minutes: z.number().int().min(0).max(1440),
  release: requiredText(180),
  keepWarm: z.enum(warmOptions),
  finish: optionalText(180),
  equipment: optionalText(180),
  ingredients: z.array(requiredText(300)).min(1).max(60),
  steps: z.array(requiredText(1000)).min(1).max(60),
  notes: optionalText(2000),
  change: optionalText(500),
  source: optionalText(500).refine((url) => {
    if (!url) return true;
    try { return ["https:", "http:"].includes(new URL(url).protocol); }
    catch { return false; }
  }),
  draft: optionalText(15000),
});

export type Entry = z.infer<typeof entrySchema>;
export type Version = { number: number; entry: Entry; savedAt?: string };
export type Recipe = { id: string; image?: string; illustration: "egg" | "rice" | "potato" | "pot"; versions: Version[] };
export type SaveResult = { recipe: Recipe; version: number };

const starters: { id: string; image?: string; illustration: Recipe["illustration"]; entry: Entry }[] = [
  {
    id: "mexican-pinto-beans",
    illustration: "pot",
    entry: {
      title: "Mexican pinto beans",
      category: "Side dish",
      description: "No-soak pinto beans with a mild cumin and oregano seasoning, chicken bouillon, and enough broth to serve with the beans.",
      yield: "",
      program: "Pressure Cook · Beans",
      mode: "Preset",
      pressure: "High",
      minutes: 45,
      release: "Full natural release",
      keepWarm: "Off",
      finish: "Remove the bay leaf, stir, and keep the broth",
      equipment: "Instant Pot Pro",
      ingredients: [
        "454 g (1 lb) dry pinto beans",
        "1,185 g (about 5 US cups) water",
        "About 150 g (1 medium) white onion, diced",
        "About 10 g (3 cloves) garlic, minced",
        "14 g (1 tbsp) olive oil",
        "1 tsp chicken bouillon powder",
        "¾ tsp salt",
        "1 tsp ground cumin",
        "½ tsp Mexican oregano",
        "½ tsp chili powder",
        "¼ tsp MSG (optional)",
        "1 bay leaf",
      ],
      steps: [
        "Sort and rinse the dry pinto beans. Dice the onion and mince the garlic.",
        "Add all the ingredients to the inner pot. Keep the contents at or below the pressure-cooking half-full mark.",
        "Lock the lid and set the steam-release switch to Seal. Select Pressure Cook and the Beans preset. Set High pressure and 45 minutes, with Reminder, Keep Warm, and Delay Start off. Press Start.",
        "Let pressure release fully on its own. This takes about 15–30 minutes. Wait for the float valve to drop before opening.",
        "Remove the bay leaf, check that the beans are tender, and stir. Keep the cooking liquid and adjust the salt to taste.",
      ],
      notes: "If your model has no Beans preset, use custom Pressure Cook on High for the same 45 minutes.",
      change: "",
      source: "",
      draft: "",
    },
  },
  {
    id: "hard-boiled-eggs-4-5-5",
    image: "./images/hard-boiled-eggs.webp",
    illustration: "egg",
    entry: {
      title: "Hard-boiled eggs (4-5-5)",
      category: "Breakfast",
      description: "Fully set whites and golden, slightly creamy yolks. Allow 2 minutes to prep and about 20–25 minutes total.",
      yield: "6–12 eggs",
      program: "Pressure Cook",
      mode: "Custom",
      pressure: "High",
      minutes: 4,
      release: "5 min natural, then quick",
      keepWarm: "Off",
      finish: "5 min in an ice bath",
      equipment: "6-quart Instant Pot Pro and stainless steel trivet",
      ingredients: [
        "6–12 large refrigerated eggs",
        "375 g (about 1.6 US cups) cold tap water for the pot",
        "300 g (about 2 cups) ice",
        "1,000 g (about 4¼ US cups) water for the ice bath, or enough to submerge the eggs",
      ],
      steps: [
        "Pour the 375 g of cold tap water into the inner pot without preheating. Insert the trivet and put the eggs straight from the refrigerator onto it with their shells intact.",
        "Lock the lid and set the steam-release switch to Seal. Choose Pressure Cook, set High for 4 minutes, and turn Keep Warm and Reminder off. Press Start.",
        "While the eggs cook, prepare the ice bath. When cooking ends, use a separate timer and wait 5 minutes with the switch still set to Seal.",
        "Vent any remaining pressure. Once the float valve drops, open the lid and move the eggs straight into the ice bath.",
        "Chill in the ice bath for 5 minutes, then peel or refrigerate.",
      ],
      notes: "Use the same water and timing for 6 or 12 eggs. Refrigerate at 40°F (4°C) or below and use within 7 days, peeled or unpeeled.",
      change: "",
      source: "",
      draft: "",
    },
  },
];

export const starterRecipes: Recipe[] = starters.map(({ entry, ...recipe }) => ({
  ...recipe,
  versions: [{ number: 1, entry }],
}));

export const latest = (recipe: Recipe) => recipe.versions[recipe.versions.length - 1];

export function searchRecipes(recipes: Recipe[], query: string) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return recipes.filter((recipe) => words.every((word) => recipe.versions.some(({ entry }) => {
    const { title, category, description, ingredients, program, notes } = entry;
    return [title, category, description, ...ingredients, program, notes].join(" ").toLowerCase().includes(word);
  })));
}
