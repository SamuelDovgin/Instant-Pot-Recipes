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

const instantPot = "https://instantpot.com";
const starters: { id: string; image?: string; illustration: Recipe["illustration"]; entry: Entry }[] = [
  {
    id: "hard-boiled-eggs",
    image: "./images/hard-boiled-eggs.webp",
    illustration: "egg",
    entry: {
      title: "Hard-boiled eggs",
      category: "Breakfast",
      description: "Firm golden yolks and easy-to-peel shells. The 5-5-5 method makes a handy batch for breakfast, salads, or snacks.",
      yield: "1–12 eggs",
      program: "Pressure Cook / Manual",
      mode: "Custom",
      pressure: "High",
      minutes: 5,
      release: "5 min natural, then quick",
      keepWarm: "Off",
      finish: "5 min in an ice bath",
      equipment: "Steam rack or trivet",
      ingredients: ["1–12 large eggs, straight from the fridge", "237 g (1 cup) water, or your model’s minimum if higher", "Ice and cold water for the ice bath"],
      steps: [
        "Pour water into the inner pot. Set the steam rack inside and arrange the eggs on it.",
        "Lock the lid, set the vent to Sealing, and choose Pressure Cook or Manual. Set it to High for 5 minutes and turn Keep Warm off.",
        "When the cook timer ends, wait 5 minutes with the lid closed. Then vent the remaining pressure and open the lid once the float valve drops.",
        "Transfer the eggs to an ice bath for 5 minutes, then peel.",
      ],
      notes: "Use a separate timer for the 5-minute natural release when Keep Warm is off. The pressure build happens before the 5-minute cook timer starts.",
      change: "",
      source: `${instantPot}/blogs/recipes/the-perfect-hard-boiled-eggs`,
      draft: "",
    },
  },
  {
    id: "white-basmati-rice",
    illustration: "rice",
    entry: {
      title: "White basmati rice",
      category: "Side dish",
      description: "Fluffy long-grain rice for bowls, curries, and easy weeknight sides.",
      yield: "6 servings",
      program: "Pressure Cook / Manual",
      mode: "Custom",
      pressure: "High",
      minutes: 8,
      release: "Quick release",
      keepWarm: "Off",
      finish: "Fluff with a fork",
      equipment: "",
      ingredients: ["About 360 g (2 cups) dry white basmati rice", "710 g (3 cups) water"],
      steps: [
        "Rinse and drain the rice. Add it to the inner pot with the water.",
        "Lock the lid and set the vent to Sealing. Select Pressure Cook or Manual, High, 8 minutes, with Keep Warm off.",
        "When the timer ends, quick-release the pressure. Open once the float valve drops, then fluff the rice.",
      ],
      notes: "The ingredient ratio is for white basmati rice.",
      change: "",
      source: `${instantPot}/blogs/recipes/white-basmati-rice`,
      draft: "",
    },
  },
  {
    id: "baby-potatoes",
    illustration: "potato",
    entry: {
      title: "Steamed baby potatoes",
      category: "Side dish",
      description: "Tender little potatoes ready for butter and herbs, crushing, or a potato salad.",
      yield: "4 servings",
      program: "Pressure Cook / Manual",
      mode: "Custom",
      pressure: "High",
      minutes: 5,
      release: "Quick release",
      keepWarm: "Off",
      finish: "Season and serve",
      equipment: "Steam rack or steamer basket",
      ingredients: ["454 g (1 lb) small, whole baby potatoes", "Water to your model’s minimum. For a 6-quart model, Instant Pot’s chart lists 355 g (1½ cups).", "Butter, salt, and herbs to taste"],
      steps: [
        "Wash the potatoes. Add water to the inner pot, then set the potatoes on a steam rack or in a steamer basket.",
        "Lock the lid and set the vent to Sealing. Select Pressure Cook or Manual, High, 5 minutes, with Keep Warm off.",
        "Quick-release the pressure when the timer ends. Once the float valve drops, open the lid and check that the potatoes are fork-tender.",
        "Toss with butter, salt, and herbs.",
      ],
      notes: "Pick potatoes of similar size so they finish together.",
      change: "",
      source: `${instantPot}/pages/multi-cookers`,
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
