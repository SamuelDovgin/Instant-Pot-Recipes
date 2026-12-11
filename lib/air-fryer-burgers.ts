import type { Entry } from "./recipes";

export const airFryerBurgers: Entry = {
  title: "Crispy & Juicy Air Fryer Burgers",
  category: "Main dish",
  description: "Thin beef patties with crisp edges and a juicy center. Allow about 6 minutes per batch on MAX, flipping halfway through.",
  yield: "12 burgers (about 89 g each)",
  cookingMethod: "Other",
  program: "Air fry",
  temperature: "MAX",
  mode: "Custom",
  pressure: "Not applicable",
  minutes: 6,
  release: "Not applicable",
  keepWarm: "Not applicable",
  finish: "Cook to 160°F, then rest for 2 min.",
  equipment: "Air fryer, kitchen scale, small bowl, spatula, and instant-read thermometer",
  ingredients: [
    "1,066 g (2.35 lb) ground beef, 85/15 or 80/20",
    "10.5 g (1¾ tsp) iodized table salt",
    "2.3 g (1 tsp) ground black pepper",
    "2 g (½ tsp) MSG",
  ],
  steps: [
    "Mix the salt, pepper, and MSG in a small bowl.",
    "Divide the beef into 12 portions of about 89 g each. Gently flatten them into thin patties of even thickness without packing the meat tightly.",
    "Preheat the air fryer on MAX for 3–5 minutes.",
    "Just before cooking each batch, season both sides of the patties. Divide the seasoning evenly across all 12 burgers. Arrange the patties in a single layer without overlapping.",
    "Air fry on MAX for 3 minutes. Flip the patties and cook for 3 minutes more.",
    "Insert an instant-read thermometer from the side into the center of each patty. If any are below 160°F (71°C), cook those patties for another 30 seconds at a time, checking after each interval until they reach 160°F.",
    "Rest the burgers for 2 minutes before serving.",
  ],
  notes: "For the juiciest burgers, choose 80/20 ground beef. If you already have 85/15, try the shorter cooking time with it first.",
  change: "Shortened the cook from 4 to 3 minutes per side (8 to 6 minutes per batch). Kept the seasoning the same.",
  source: "",
  draft: `Crispy & Juicy Air Fryer Burgers

Yield: 12 burgers Patty weight: 89 g Temperature: Air fryer MAX Cooking time: Approximately 6 minutes

Ingredients

Ingredient	Weight	Volume
Ground beef (85/15 or 80/20)	1,066 g	2.35 lb
Iodized table salt	10.5 g	1¾ tsp
Ground black pepper	2.3 g	1 tsp
MSG	2 g	½ tsp

Instructions

* Combine the salt, pepper and MSG in a small bowl.
* Divide the ground beef into 12 equal portions of approximately 89 g.
* Gently flatten into thin, uniform patties without excessively compressing the meat.
* Preheat the air fryer on MAX for 3–5 minutes.
* Season both sides of each patty immediately before cooking.
* Arrange patties in a single layer without overlapping.
* Cook for 3 minutes on the first side.
* Flip and cook for 3 minutes on the second side.
* Check that the internal temperature reaches 160°F. Add 30-second increments if necessary.
* Rest for 2 minutes before serving.

Changes from your previous recipe

	Previous	Revised
First side	4 min	3 min
Second side	4 min	3 min
Total cooking time	8 min	6 min
Seasoning	Same	Same

For maximum juiciness: Use 80/20 ground beef. However, if you already have 85/15, try the shorter cooking time first. That alone should make a noticeable difference.`,
};

export const airFryerBurgersWithCheese: Entry = {
  ...airFryerBurgers,
  description: "Thin, crisp-edged beef patties topped with melted American cheese. Allow about 6 minutes per batch on MAX, flipping halfway through.",
  yield: "12 burgers (about 89 g beef each)",
  finish: "At 160°F, top each patty with ⅔ slice of cheese and rest for 2 min.",
  ingredients: [
    ...airFryerBurgers.ingredients,
    "About 168 g (8 slices at 21 g each) American cheese, ⅔ slice per burger",
  ],
  steps: [
    ...airFryerBurgers.steps.slice(0, -1),
    "Transfer the cooked patties to a plate. Top each with ⅔ slice of American cheese and let it melt during the 2-minute rest.",
  ],
  notes: "Cut each of the 8 cheese slices into 3 equal strips. Use 2 strips per burger. Slice weights vary by brand.\n\n" + airFryerBurgers.notes,
  change: "Added ⅔ slice of American cheese per burger (8 slices for 12 burgers). The cheese melts during the rest, so the cooking time stays the same.",
  draft: `${airFryerBurgers.draft}\n\n2/3 slice of American cheese on each too`,
};

export const airFryerBurgersWithMeasuredSeasoning: Entry = {
  ...airFryerBurgersWithCheese,
  steps: [
    "Mix the salt, pepper, and MSG in a small bowl. This makes about 3¼ tsp of seasoning for 12 patties.",
    ...airFryerBurgersWithCheese.steps.slice(1, 3),
    "Use a little over ¼ tsp of the seasoning mix per patty (about 0.27 tsp total). Just before cooking each batch, sprinkle half on each side. Arrange the patties in a single layer without overlapping.",
    ...airFryerBurgersWithCheese.steps.slice(4),
  ],
  change: "Added the total seasoning yield and the amount per patty, split evenly between both sides.",
};
