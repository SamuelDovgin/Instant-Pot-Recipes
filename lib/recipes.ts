import { z } from "zod";
import { potRoastDraft } from "./pot-roast-draft";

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

const potRoast: Entry = {
  title: "Ultimate Instant Pot pot roast",
  category: "Main dish",
  description: "A 3.84 lb chuck roast with an overnight dry brine, Yukon Gold potatoes, carrots, and concentrated beef gravy. Allow 12–24 hours to brine and about 2½–3 hours on cooking day, plus extra time if the beef needs it.",
  yield: "6–8 servings",
  program: "Pressure Cook",
  mode: "Custom",
  pressure: "High",
  minutes: 60,
  release: "Full natural release for the beef",
  keepWarm: "Off",
  finish: "Vegetables: High for 4 min, then quick release",
  equipment: "6-quart Instant Pot Pro, wire rack, rimmed tray, and food thermometer",
  ingredients: [
    "1,742 g (3.84 lb) boneless chuck roast",
    "12.2 g (about 2 tsp) fine iodized salt for the overnight dry brine",
    "680 g (1½ lb) Yukon Gold potatoes",
    "500 g (about 6–7 medium) carrots",
    "250 g (about 1 large) yellow onion",
    "120 g (about 3 stalks) celery",
    "About 18 g (6 cloves) garlic",
    "28 g (2 tbsp) avocado oil",
    "About 360 g (1½ US cups) low-sodium beef stock, plus water or stock as needed to reach 375 mL",
    "34 g (2 tbsp) Worcestershire sauce",
    "32 g (2 tbsp) tomato paste",
    "1 tsp Better Than Bouillon beef base",
    "1½ tsp black pepper",
    "½ tsp MSG",
    "1 tsp garlic powder",
    "1 tsp onion powder",
    "1 tsp dried thyme",
    "½ tsp dried rosemary",
    "2 bay leaves",
    "28 g (2 tbsp) unsalted butter",
    "16 g (2 tbsp) cornstarch",
    "45 g (3 tbsp) cold water for the slurry",
    "10 g (2 tsp) red wine vinegar",
  ],
  steps: [
    "Day 1 · Divide and trim. Pat the chuck dry without rinsing. Divide it along the natural seams into 2–3 large pieces, ideally 2–2½ inches thick. Trim excess hard exterior fat and leave the internal marbling and connective tissue.",
    "Day 1 · Salt. Rub 12.2 g fine iodized salt (0.7% of the original roast weight) over all exposed surfaces. Save the pepper, MSG, and other seasonings for cooking day.",
    "Day 1 · Refrigerate. Put the beef on a wire rack over a rimmed tray. Refrigerate uncovered on the bottom shelf for 12–24 hours at or below 40°F (4°C). Cook without rinsing or salting it again.",
    "Day 2 · Prep. Cut the potatoes into roughly 2-inch chunks and the carrots into 1½–2-inch pieces. Roughly dice the onion and celery and mince the garlic. Set the potatoes and carrots aside until the beef is done.",
    "Sear. Preheat Sauté on High and add 28 g (2 tbsp) avocado oil. Blot the beef dry if needed. Working in batches, sear for 4–5 minutes per broad side and 1–2 minutes on the edges. Transfer the beef to a dish.",
    "Build the braise. Sauté the onion and celery in the drippings for 4–5 minutes. Add garlic and tomato paste and cook 1 minute. Measure the stock and top up with water or stock to 375 mL of thin liquid, then pour it in and scrape the bottom clean. Stir in the Worcestershire, beef base, pepper, MSG, garlic powder, onion powder, thyme, rosemary, and bay leaves. Return the beef and its juices. The liquid can sit below the top of the meat.",
    "Pressure cook the beef. Cancel Sauté. Lock the lid, set the switch to Seal, and select custom Pressure Cook on High for 60 minutes. Turn Keep Warm and Reminder off. Press Start.",
    "Release pressure naturally. Leave the cooker sealed until the pressure pin drops on its own. Allow roughly 20–40 minutes, or longer if needed.",
    "Check tenderness. The beef should reach at least 145°F (63°C) with a 3-minute rest and should pull apart readily when you twist a fork in the thickest piece. If almost tender, gently braise for 20–40 minutes on Slow Cook High with the lid vented, or on low Sauté with the lid off, aiming for 190–200°F (88–93°C) in the liquid. If still tough, pressure cook on High for another 10 minutes and release naturally. If already tender, stop cooking even if it seems a little dry.",
    "Pressure cook the vegetables. Transfer the beef to a covered dish with a splash of broth. Add the potatoes and carrots to the pot, checking the liquid minimum and pressure-cooking fill line. Cook on High for 4 minutes and quick-release. Lift the vegetables out once tender, or simmer them briefly if needed.",
    "Reduce and thicken the gravy. Remove bay leaves and skim excess fat. Simmer uncovered on Sauté for 10–15 minutes. Mix 16 g (2 tbsp) cornstarch with 45 g (3 tbsp) cold water and stir in enough slurry to thicken. Simmer 1–2 minutes. Stir in the butter and vinegar, then adjust salt and pepper to taste.",
    "Rest and serve. Cancel Sauté. Spoon the hot gravy over the beef and rest it in the pot for 10–15 minutes without boiling. Serve in large chunks with the potatoes and carrots.",
  ],
  notes: "Cooking-day timing: Prep and searing 25–35 min, braising liquid 5–10 min, come to pressure 10–15 min, beef 60 min, natural release 20–40 min, vegetables 10–15 min including pressure build, gravy 10–15 min plus thickening, and rest 10–15 min. Optional extra braising adds 20–40 min. Start checking the beef after the first natural release. The cut thickness and tenderness determine whether it needs more time.",
  change: "",
  source: "",
  draft: potRoastDraft,
};

const vegetablePotRoast: Entry = {
  ...potRoast,
  description: "The same overnight-brined chuck roast with more potatoes, carrots, and celery, plus extra beef stock for a brothy, stew-style bowl.",
  ingredients: [
    "1,742 g (3.84 lb) boneless chuck roast",
    "12.2 g (about 2 tsp) fine iodized salt for the overnight dry brine",
    "900 g (about 2 lb) Yukon Gold potatoes",
    "750 g (about 9–10 medium) carrots",
    "250 g (about 1 large) yellow onion",
    "240 g (about 6 stalks) celery, divided evenly",
    "About 18 g (6 cloves) garlic",
    "28 g (2 tbsp) avocado oil",
    "About 720 g (3 US cups) low-sodium beef stock",
    "34 g (2 tbsp) Worcestershire sauce",
    "32 g (2 tbsp) tomato paste",
    "1 tsp Better Than Bouillon beef base",
    "1½ tsp black pepper",
    "½ tsp MSG",
    "1 tsp garlic powder",
    "1 tsp onion powder",
    "1 tsp dried thyme",
    "½ tsp dried rosemary",
    "2 bay leaves",
    "28 g (2 tbsp) unsalted butter",
    "Up to 16 g (2 tbsp) cornstarch, optional",
    "45 g (3 tbsp) cold water for the optional slurry",
    "10 g (2 tsp) red wine vinegar",
  ],
  steps: [
    ...potRoast.steps.slice(0, 3),
    "Day 2 · Prep. Cut potatoes into 2-inch chunks and carrots into 1½–2-inch pieces. Dice the onion and mince the garlic. Dice half the celery for the braise and slice the remaining 120 g (about 3 stalks) into 1-inch pieces for the finish.",
    potRoast.steps[4],
    "Build the braise. Sauté the onion and the diced half of the celery in the drippings for 4–5 minutes. Add garlic and tomato paste and cook 1 minute. Pour in 3 US cups of stock and scrape the bottom clean. Stir in the Worcestershire, beef base, pepper, MSG, garlic powder, onion powder, thyme, rosemary, and bay leaves. Return the beef and its juices. Stay below the pressure-cooking fill line.",
    ...potRoast.steps.slice(6, 9),
    "Pressure cook the vegetables. Transfer the beef to a covered dish with a splash of broth. Add the potatoes and carrots to the pot. Keep at least 375 mL of thin liquid and stay below the pressure-cooking fill line. If needed, cook in two batches. Cook on High for 4 minutes, then quick-release. Lift the vegetables out once fork-tender.",
    "Finish the broth. Remove the bay leaves and skim excess fat. Simmer the remaining celery in the broth until tender, about 5–8 minutes. For a soup-style bowl, skip the cornstarch. For a lightly thickened stew, mix 16 g (2 tbsp) cornstarch with 45 g (3 tbsp) cold water and stir in a little at a time, simmering for 1–2 minutes. Stir in the butter and vinegar and adjust the seasoning to taste.",
    "Rest and serve. Cancel Sauté and rest the beef in the hot broth for 10–15 minutes without boiling. Divide the beef and vegetables among bowls and ladle broth over each serving.",
  ],
  notes: "The 60-minute pressure cook and full natural release are for the beef. The potatoes and carrots cook separately for 4 minutes on High with a quick release. If the vegetables need two batches, allow extra time.",
  change: "Increased potatoes to 900 g, carrots to 750 g, and celery to 240 g. Increased stock to 3 cups and made thickening optional for a brothier bowl.",
  draft: "",
};

const starters: { id: string; image?: string; illustration: Recipe["illustration"]; entry: Entry; revisions?: Entry[] }[] = [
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
  {
    id: "ultimate-instant-pot-pot-roast",
    illustration: "pot",
    entry: potRoast,
    revisions: [vegetablePotRoast],
  },
];

export const starterRecipes: Recipe[] = starters.map(({ entry, revisions = [], ...recipe }) => ({
  ...recipe,
  versions: [entry, ...revisions].map((versionEntry, index) => ({ number: index + 1, entry: versionEntry })),
}));

export function withPersonalVersions(starter: Recipe, versions: Version[]): Recipe {
  const personal = versions.filter(({ savedAt }) => savedAt);
  return {
    ...starter,
    versions: [
      ...starter.versions,
      ...personal.map((version, index) => ({ ...version, number: starter.versions.length + index + 1 })),
    ],
  };
}

export const latest = (recipe: Recipe) => recipe.versions[recipe.versions.length - 1];

export function searchRecipes(recipes: Recipe[], query: string) {
  const words = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return recipes.filter((recipe) => words.every((word) => recipe.versions.some(({ entry }) => {
    const { title, category, description, ingredients, program, notes } = entry;
    return [title, category, description, ...ingredients, program, notes].join(" ").toLowerCase().includes(word);
  })));
}
