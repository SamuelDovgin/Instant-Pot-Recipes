import { planBatches, type BatchLimit } from "./batch-plan";
import { aboutGrams, butterMeasure, cloveCount, cupMeasure, gramNumber, gramsWithSpoons, gramText, kitchenNumber, spoonMeasure } from "./kitchen-measures";
import { ingredientHeading, mention } from "./recipe-text";
import type { Entry } from "./recipes";
import { defaultVesselId, minuteRange, potEquipment, potMinutes, scaleFill, vessels, type MinuteRange, type VesselId } from "./vessels";
import { gramsPerPound } from "./weight";

const oneDecimal = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

export const oysterMushroomRisottoId = "oyster-mushroom-risotto";

const originalDraft = `mushroom risotto recipe with homegrown oyster mushrooms in isntant pot
Instant Pot Oyster Mushroom Risotto
Creamy, buttery Parmesan risotto with golden-brown homegrown oyster mushrooms, garlic and a little white wine. I would cook the mushrooms separately first to maximize their flavor and preserve their texture.

Mushroom risotto · Érynn | Champagne Arnaud Moreau

 Total time: 35 minutes

 Servings: 4

 Instant Pot Pro 6-quart

 High pressure: 6 minutes

Ingredients
Servings

2
4
6
8
Measurements automatically adjust.
Mushrooms


400 g fresh oyster mushrooms

15 g olive oil

15 g unsalted butter
Risotto


300 g Arborio rice

710 mL chicken or vegetable stock

120 mL dry white wine

100 g yellow onion, finely diced

12 g garlic, minced

30 g unsalted butter

60 g freshly grated Parmesan

15 g olive oil

1 g dried thyme

1 g MSG (optional)

1 g ground black pepper

Salt to taste

Fresh parsley (optional)
The base recipe uses approximately 1½ cups of Arborio rice and 3 cups of stock. Use low-sodium stock if possible.

Instructions
Fresh Blue Oyster Mushrooms
 – Sunshine Fungi

1. Prepare the mushrooms

Trim off the tough cluster base and remove any remaining substrate. Tear the mushrooms lengthwise into bite-sized pieces. Pat dry if necessary.

Crispy Sautéed Oyster Mushrooms with Herb Butter - Home Cooking Collective

2. Brown the mushrooms

Set the Instant Pot to Sauté – High. Add the mushroom portion of olive oil and butter. Cook for 7–10 minutes in batches, until deeply golden. Lightly salt and remove from the pot.

Risoton perusohje ja sen muunnelmat – kokeile vuodenaikaan sopivia vaihtoehtoja! | Koti & Keittiö

3. Toast the rice

Reduce Sauté to medium. Add the remaining olive oil and half the risotto butter. Cook the onion for 3 minutes, then garlic for 30 seconds. Add the dry, unrinsed Arborio rice and stir for 2 minutes.

Pfifferling-Risotto – wie beim Italiener | Einfach Kochen

4. Deglaze

Add the white wine and scrape the bottom thoroughly. Cook until most of the wine has evaporated. Add the stock, thyme, MSG, pepper and half the cooked mushrooms.

5. Pressure cook

Pressure
High
Cooking time
6 min
Release method
Quick release

Keep Warm
Off

Unlike most of your Instant Pot recipes, I would avoid a natural release here because the rice can become overcooked.

How to Cook a Risotto: A Step-by-Step Guide

6. Finish the risotto

Stir vigorously for 1–2 minutes. Add the remaining butter and Parmesan. Fold in most of the reserved mushrooms, saving some for topping. Adjust salt and add a splash of warm stock if too thick.

Adjusting the recipe to your mushroom harvest
Fresh mushrooms

Result for 4 servings

200 g

Mild mushroom flavor

300 g

Balanced

400 g

Ideal mushroom-forward risotto

500 g

Extra mushroom-heavy

600 g

Mushrooms in nearly every bite

Tips for the best flavor
Don't rinse the Arborio rice. You want to retain its starch for creaminess.

Brown the oyster mushrooms thoroughly rather than steaming them alongside the rice.

Use freshly grated Parmesan instead of pre-shredded cheese.

Add a little MSG to complement the naturally occurring glutamates in the mushrooms and Parmesan.

No heavy cream is necessary.

If you don't have white wine, replace it with a little additional stock and finish with a squeeze of lemon juice.

For your homegrown blue oyster mushrooms, I would aim for 400–500 g per batch, with some particularly crispy pieces reserved for the topping. This lets the mushrooms be the star of the dish rather than just an additional ingredient.`;

const researchDraft = `and can you research many other instant pot recipes with risotto mushrooms and make sure our recipe is a combination of the best ones
I compared recipes from Serious Eats, Amy + Jacky, Epicurious, Damn Delicious, Good Dinner Mom, DadCooksDinner, Milk Street and Jeffrey Eisner.

Our original recipe was already a good starting point, but I would make several changes to improve the mushroom flavor, maintain an al dente texture, and achieve a more restaurant-quality risotto.

1. Comparing established recipes
I normalized the stock quantities to one cup of uncooked rice so we can compare them directly. Wine is excluded from the stock ratio.

Recipe source

Stock per cup of rice

Pressure cooking

Amy + Jacky

2 cups

High, 5 min

Damn Delicious

2 cups

High, 6 min

DadCooksDinner

2 cups

High, 5 min

Epicurious

2.25 cups

High, 5 min

Jeffrey Eisner

2.25 cups

High, 6 min

Good Dinner Mom

2.67 cups

High, 5 min

Serious Eats

2.67 cups

Different pressure method


Tested by Amy + Jacky
+7
Stock-to-rice ratio comparison

Cups of stock per cup of dry Arborio rice
Amy + Jacky

2.00

Damn Delicious

2.00

DadCooksDinner

2.00

Epicurious

2.25

Jeffrey Eisner

2.25

Good Dinner Mom

2.67

Serious Eats

2.67

Our revised recipe

2.11

The median stock-to-rice ratio among these recipes is 2.25:1 by volume. I would start slightly below that, keeping extra stock available for finishing. It is much easier to loosen a thick risotto than to correct overcooked, watery rice.

2. The best techniques to incorporate
Serious Eats — Best for depth of flavor

4.7/5 · J. Kenji López-Alt
Uses mushroom-infused stock, deeply browned mushrooms, soy sauce and miso to amplify savory flavors. We can borrow the umami-enhancing technique without requiring additional mushroom varieties.

Serious Eats

Amy + Jacky — Best pressure-cooking foundation

4.99/5 · 53 ratings
Uses a five-minute high-pressure cycle followed by immediate release for firmer rice. Their recipe also specifically incorporates oyster mushrooms.

Tested by Amy + Jacky

DadCooksDinner — Best mushroom integration

Reserves half of the browned mushrooms for finishing while cooking the other half with the rice. This strikes a good balance between flavor and texture.

DadCooksDinner

Good Dinner Mom — Best mushroom browning technique

Browns mushrooms separately before incorporating them into the finished dish, preventing their released moisture from interfering with the rice.

Good Dinner Mom

Damn Delicious — Best widely reviewed simple recipe

4.93/5 · 288 ratings
Reinforces the importance of toasting rice, freshly grated Parmesan, deglazing and allowing the risotto to thicken after cooking.

Damn Delicious

Milk Street — Best finishing technique

Incorporates butter gradually, fresh herbs and a little acidity to balance the richness. Their recipe also specifically recommends oyster mushrooms.

Instant Pot
+1

3. Changes I would make to our original recipe
Ingredient or technique

Original

Revised

Oyster mushrooms

400 g

500 g

Arborio rice

300 g

300 g

Chicken stock

710 mL

750 mL

White wine

120 mL

120 mL

Onion

Yellow onion

Shallots preferred

Butter

45 g

55 g

Parmesan

60 g

60 g

Soy sauce

None

10 mL

MSG

1 g

0.5 g, optional

Fresh lemon juice

None

5 mL

Pressure cooking

6 minutes

5 minutes

Release

Quick

Quick

The biggest improvements are the additional mushrooms, more complex umami flavor, shorter cooking time and a touch of acidity at the end.

Ultimate Instant Pot Oyster Mushroom Risotto — V2
Designed specifically for your homegrown blue oyster mushrooms and Instant Pot Pro 6-quart.

Prep time
10 min
Total time
40 min
Difficulty
Easy
Ingredients
Servings

2
4
6
8
Adjust serving size to recalculate ingredient quantities.
Mushrooms


500 g fresh oyster mushrooms

20 g olive oil

15 g unsalted butter
Risotto base


300 g Arborio rice, unrinsed

750 mL low-sodium chicken stock

120 mL dry white wine

80 g shallots or yellow onion

12 g minced garlic

15 g olive oil

15 g unsalted butter

10 mL regular soy sauce

0.5 g dried thyme

0.5 g MSG (optional)

1 g ground black pepper
Finishing ingredients


25 g cold unsalted butter

60 g freshly grated Parmesan

5 mL fresh lemon juice

8 g fresh parsley or chives

100 mL additional warm stock (as needed)

Salt to taste
Optional flavor enhancement


10 g white miso paste
Cooking instructions
Step 1 — Prepare the mushrooms
Remove the tough cluster base and any attached growing substrate. Tear the mushrooms lengthwise rather than chopping them into small pieces.

Separate approximately one-third into smaller pieces and leave the rest in larger strips.

Step 2 — Brown the mushrooms
Set the Instant Pot to Sauté – High.

Add 20 g olive oil.

Brown the mushrooms in two or three batches, allowing their moisture to evaporate.

Divide the 15 g butter between the batches, adding it toward the end of browning.

Lightly season with salt.

Remove the mushrooms once golden brown and fully cooked.

Allow approximately 10–15 minutes for this step. A separate large skillet can make this faster.

Step 3 — Prepare the risotto base
Set Sauté to medium. Add 15 g olive oil and 15 g butter.

Cook the shallots for 3–4 minutes. Add the garlic and cook for another 30 seconds.

Add the Arborio rice and stir for 2–3 minutes, until the edges of the grains begin turning translucent.

Step 4 — Deglaze and season
Add the white wine and thoroughly scrape the bottom of the pot. Let the wine reduce for approximately 2–3 minutes.

Add the chicken stock, soy sauce, thyme, MSG, black pepper and optional miso.

Return approximately one-third of the browned mushrooms to the pot. Stir and ensure all rice is submerged.

Step 5 — Pressure cook
Program
Pressure Cook
Pressure level
High
Cooking time
00:05
Keep Warm
Off
Pressure release: Quick release. If starchy liquid sputters from the valve, stop venting briefly and resume carefully.

I confirmed that Kenji's Serious Eats recipe also uses five minutes, but at approximately 10 PSI, described as low pressure on his cooker. For your Instant Pot, I would follow Amy + Jacky's five-minute high-pressure method instead.

Serious Eats
+1

Step 6 — Create the creamy finish
Immediately after opening the pot:

Stir vigorously for approximately 30–60 seconds.

Gradually incorporate the 25 g cold butter.

Stir in the Parmesan.

Fold in most of the remaining browned mushrooms.

Add the lemon juice and fresh herbs.

Taste and adjust salt and pepper.

If the rice is slightly underdone, finish it on low Sauté for another minute or two. If it is too thick, gradually incorporate the reserved warm stock.

Serve immediately with the remaining golden-brown mushrooms on top.

4. How to maximize flavor even further
Enhancement

Priority

Purpose

Thoroughly browning mushrooms

Essential

Concentrated mushroom flavor

Fresh Parmesan

Essential

Creaminess and umami

White wine

Highly recommended

Acidity and complexity

Soy sauce

Highly recommended

Enhanced savory flavor

Cold butter finish

Highly recommended

Silky consistency

Mushroom-infused stock

Recommended

Stronger mushroom flavor

Fresh lemon juice

Recommended

Balances richness

White miso

Optional

Additional umami

MSG

Optional

Additional savory flavor

Dried porcini

Optional

Earthier mushroom flavor

Heavy cream

Unnecessary

Can mute mushroom flavor

Truffle oil

Skip

Can overpower fresh oyster mushrooms

Using your mushroom trimmings to enhance the stock
Since you're growing your own mushrooms, you have an opportunity to get even more flavor out of each harvest.

Take clean, substrate-free mushroom stem trimmings and simmer them in your chicken stock for 15–20 minutes. Strain and measure out 750 mL of the resulting stock for the recipe.

This is an adaptation of Kenji's mushroom stock infusion technique, and it allows you to extract flavor from tougher pieces you wouldn't otherwise eat.

Serious Eats

5. How many mushrooms should you harvest?
200 g

Light mushroom flavor

300 g

Balanced risotto

400 g

Mushroom-forward

500 g

Recommended

600 g

Extra mushroom-heavy

700 g

Intense mushroom flavor

Serious Eats actually uses 700 g of mushrooms for 300 g of rice, so there's precedent for going even heavier than our recipe.

I would use 500 g for your first batch. I also wouldn't buy dried porcini, truffle oil or other specialty mushrooms for now. The whole point is to showcase the blue oysters you grew yourself.

This revised recipe is a research-backed combination of established recipes rather than a personally kitchen-tested formulation. I'd use it as our V2 baseline and fine-tune the stock quantity and cooking time based on your first batch.`;

const quickRelease = "Quick-release right away. As soon as the display shows End, switch the steam release to Vent, keeping your face and hands clear. The Pro manual advises natural release for high-starch foods and grains, but Instant Pot’s own mushroom risotto recipes quick-release. The rice keeps cooking during a natural release and turns mushy. If it spatters a lot, switch back to Seal, wait a few minutes, and try Vent again. If it still spatters, leave it on Seal until the float valve drops and expect softer rice. Open the lid only after the float valve is down.";

export const oysterMushroomRisottoOriginal: Entry = {
  title: "Instant Pot oyster mushroom risotto",
  category: "Main dish",
  description: "Creamy, buttery Parmesan risotto with golden-brown homegrown oyster mushrooms, garlic, and a little white wine. The mushrooms are browned separately first for flavor and texture. Allow about 50–60 minutes.",
  yield: "4 servings",
  program: "Pressure Cook",
  mode: "Custom",
  pressure: "High",
  minutes: 6,
  release: "Quick release right away. Reseal for a few minutes if it spatters.",
  keepWarm: "Off",
  finish: "Stir in butter, Parmesan, and most of the mushrooms",
  equipment: "6-quart Instant Pot Pro and kitchen scale",
  ingredients: [
    "400 g (about 14 oz) fresh oyster mushrooms, weighed after trimming",
    "15 g (about 1 tbsp) olive oil, for the mushrooms",
    "15 g (1 tbsp) unsalted butter, for the mushrooms",
    "About 1.5 g (¼ tsp) fine salt for the mushrooms, plus more to taste",
    "300 g (about 1½ US cups) Arborio rice, unrinsed",
    "About 710 g (710 mL, 3 US cups) chicken or vegetable stock, low-sodium if possible",
    "About 120 g (½ US cup) dry white wine",
    "100 g (about ⅔ US cup finely diced) yellow onion",
    "About 12 g (4 cloves) garlic, minced",
    "15 g (about 1 tbsp) olive oil, for the risotto",
    "30 g (about 2 tbsp) unsalted butter for the risotto, divided",
    "About 1 g (1 tsp) dried thyme",
    "About 1 g (a scant ½ tsp) ground black pepper",
    "60 g (about 2 oz) Parmesan, freshly grated",
  ],
  optionalIngredients: [
    "About 1 g (¼ tsp) MSG",
    "About 4–8 g (1–2 tbsp chopped) fresh parsley",
    "Up to about 60 g (¼ US cup) extra stock, warmed, to loosen",
  ],
  steps: [
    "Prepare the mushrooms. Trim off the tough cluster base and remove any remaining substrate, then weigh out 400 g. Tear the mushrooms lengthwise into bite-sized pieces and pat dry if needed.",
    "Brown the mushrooms. Select Sauté on High and wait for the display to show Hot. Brown the mushrooms in batches for about 7–10 minutes per batch, until deeply golden, dividing the 15 g olive oil and 15 g butter for the mushrooms between the batches. Season lightly with the 1.5 g salt and lift them out of the pot.",
    "Toast the rice. Set Sauté · Custom to level 3. Add the 15 g olive oil for the risotto and 15 g (1 tbsp) of the risotto butter. Cook the onion for 3 minutes, then the garlic for 30 seconds. Add the dry, unrinsed rice and stir for 2 minutes.",
    "Deglaze. Pour in the wine and scrape the bottom thoroughly. Simmer until most of it has evaporated. Add the 710 g stock, thyme, pepper, MSG if using, and half of the browned mushrooms. Stir, scrape the bottom clean, and check that all the rice is submerged.",
    "Pressure cook. Press Cancel. Lock the lid and set the steam-release switch to Seal. Select Pressure Cook, Custom, High pressure, and 6 minutes. Turn Keep Warm and Reminder off. Press Start and set a 10-minute phone check-in. After the check-in, stay close: the display counts down the 6 minutes once the pot reaches pressure.",
    quickRelease,
    "Finish. Stir vigorously for 1–2 minutes. Stir in the remaining 15 g (1 tbsp) butter and the Parmesan. Fold in most of the reserved mushrooms, saving some for the top. Adjust the salt and loosen with a splash of warm stock if too thick. Serve topped with the remaining mushrooms and the parsley if using.",
  ],
  notes: "Timing from Start (estimates): about 8–12 min to pressurize, 6 min on High, and 1–3 min to quick-release, or roughly 15–21 min. The 10-minute phone timer is a check-in, not the release signal. Vent as soon as the display shows End, and open only after the float valve drops. A full natural release would add an estimated 10–20 min and overcook the rice.\n\nMushroom harvest for 300 g of rice, weighed after trimming: 200 g is mild, 300 g balanced, 400 g ideal and mushroom-forward, 500 g extra mushroom-heavy, and 600 g puts mushrooms in nearly every bite. For homegrown blue oysters, aim for 400–500 g and save some crisp pieces for the top.\n\nDon't rinse the rice, since its starch makes the risotto creamy. Brown the mushrooms thoroughly rather than steaming them with the rice. Use freshly grated Parmesan rather than pre-shredded. MSG complements the glutamates in the mushrooms and Parmesan. Heavy cream isn't needed. Without white wine, deglaze with a little more stock and finish with a squeeze of lemon juice.",
  change: "Added the original recipe: 400 g browned oyster mushrooms with half cooked in the rice, 300 g Arborio rice, 6 minutes on High, and a quick release.",
  source: "",
  draft: originalDraft,
};

export const oysterMushroomRisotto: Entry = {
  ...oysterMushroomRisottoOriginal,
  title: "Ultimate Instant Pot oyster mushroom risotto",
  description: "Creamy Parmesan risotto built around 500 g of homegrown oyster mushrooms. The mushrooms are browned first: one-third cooks with the rice and the rest is folded in or scattered on top. Soy sauce, lemon, and a cold-butter finish round it out. Allow about 50–60 minutes, or about 45 if you brown the mushrooms in a skillet while the base cooks.",
  minutes: 5,
  finish: "Stir in cold butter, Parmesan, mushrooms, lemon, and herbs",
  equipment: "6-quart Instant Pot Pro and kitchen scale. A large skillet is optional for browning the mushrooms.",
  ingredients: [
    "500 g (about 1.1 lb) fresh oyster mushrooms, weighed after trimming",
    "20 g (about 1½ tbsp) olive oil, for the mushrooms",
    "15 g (1 tbsp) unsalted butter, for the mushrooms",
    "About 1.5 g (¼ tsp) fine salt for the mushrooms, plus more to taste",
    "300 g (about 1½ US cups) Arborio rice, unrinsed",
    "About 750 g (750 mL, about 3⅛ US cups) low-sodium chicken stock",
    "About 120 g (½ US cup) dry white wine",
    "80 g (about 2 medium, ½ US cup finely diced) shallots, or the same weight of yellow onion",
    "About 12 g (4 cloves) garlic, minced",
    "15 g (about 1 tbsp) olive oil, for the base",
    "15 g (1 tbsp) unsalted butter, for the base",
    "About 12 g (2 tsp) regular soy sauce",
    "About 0.5 g (½ tsp) dried thyme",
    "About 1 g (a scant ½ tsp) ground black pepper",
    "25 g (about 1¾ tbsp) cold unsalted butter, cubed, for finishing",
    "60 g (about 2 oz) Parmesan, freshly grated",
    "About 5 g (1 tsp) fresh lemon juice",
    "8 g (about 2–3 tbsp chopped) fresh parsley or chives",
    "Up to about 100 g (100 mL, a scant ½ US cup) extra stock, warmed, as needed",
  ],
  optionalIngredients: [
    "About 0.5 g (⅛ tsp) MSG",
    "About 10 g (about 1¾ tsp) white miso paste",
  ],
  steps: [
    "Prepare the mushrooms. Cut off the tough cluster base and any attached growing substrate, then weigh out 500 g. Tear the mushrooms lengthwise into strips rather than chopping them. Tear about one-third (about 165 g) into smaller pieces to cook with the rice and leave the rest in larger strips.",
    "Brown the mushrooms. Select Sauté on High and wait for the display to show Hot. Brown the mushrooms in 2–3 batches, keeping the small pieces together in one batch. Divide the 20 g olive oil between the batches and let the mushrooms’ moisture cook off before they brown. Add a share of the 15 g butter toward the end of each batch and season lightly with the 1.5 g salt. Lift each batch out once golden brown and fully cooked. Allow about 10–15 minutes in total, or brown them in a large skillet while you start the base.",
    "Build the base. Set Sauté · Custom to level 3. Add the 15 g olive oil and 15 g butter for the base. Cook the shallots for 3–4 minutes, then add the garlic for 30 seconds. Add the rice and stir for 2–3 minutes, until the edges of the grains turn translucent.",
    "Deglaze and season. Pour in the wine and scrape the bottom thoroughly. Let it reduce for about 2–3 minutes, until most of it has evaporated. If using miso, whisk it into a ladle of the stock first. Add the 750 g stock, soy sauce, thyme, pepper, and the MSG and miso if using. Return the small browned mushroom pieces, then stir, scrape the bottom clean, and check that all the rice is submerged.",
    "Pressure cook. Press Cancel. Lock the lid and set the steam-release switch to Seal. Select Pressure Cook, Custom, High pressure, and 5 minutes. Turn Keep Warm and Reminder off. Press Start and set a 10-minute phone check-in. After the check-in, stay close: the display counts down the 5 minutes once the pot reaches pressure.",
    quickRelease,
    "Finish. Stir vigorously for 30–60 seconds. Stir in the 25 g cold butter a little at a time, then the Parmesan. Fold in most of the remaining browned mushrooms, keeping the crispiest pieces for the top. Add the lemon juice and herbs, then taste and adjust the salt and pepper.",
    "Adjust and serve. If the rice is still slightly firm, cook it on Sauté Low for 1–2 minutes, stirring. If the risotto is too thick, stir in the warm stock a little at a time. Serve right away with the reserved mushrooms on top.",
  ],
  notes: "Timing from Start (estimates): about 8–12 min to pressurize, 5 min on High, and 1–3 min to quick-release, or roughly 14–20 min. Hot stock, such as the mushroom stock below, comes to pressure sooner. The 10-minute phone timer is a check-in, not the release signal. Vent as soon as the display shows End, and open only after the float valve drops. A full natural release would add an estimated 10–20 min and overcook the rice. Before Start, allow about 30–35 min to prep, brown the mushrooms, and build the base, then about 5 min to finish.\n\nMushrooms: weigh them after trimming. For 300 g of rice, 300 g is balanced, 400 g mushroom-forward, 500 g recommended, 600 g extra mushroom-heavy, and 700 g intense, the ratio Serious Eats uses. Keep everything else the same and brown a bigger harvest in more batches.\n\nMushroom stock (optional): simmer clean, substrate-free stem trimmings in extra stock for 15–20 min, strain, and weigh out 750 g. One 32 oz (946 mL) carton covers the 750 g plus the finishing stock.\n\nScaling: each serving takes 75 g rice, about 190 g stock, 30 g wine, and about 125 g mushrooms. Scale the rest with the rice. Two servings use 375 g of stock, the 6-quart Pro’s 375 mL minimum, so don’t make less. Up to 8 servings (600 g rice) stays below the Half Fill line. Keep 5 min on High. A fuller pot takes longer to come to pressure and vent, so the rice may cook a little softer.\n\nWithout wine, deglaze with a little more stock and add extra lemon at the end. Skip cream and truffle oil, which can mute or overpower the oyster mushrooms.\n\nBased on Amy + Jacky’s tested 5-minute High method (linked below), with soy sauce, miso, and a trimmings stock from Serious Eats and DadCooksDinner’s reserved mushrooms.",
  change: "Revised from published Instant Pot mushroom risottos: 500 g mushrooms with one-third cooked in the rice, shallots, 750 g stock, soy sauce, optional miso, 55 g butter in total with a cold-butter finish, lemon, and herbs. Cooks 5 minutes on High instead of 6, still with a quick release.",
  source: "https://www.pressurecookrecipes.com/instant-pot-mushroom-risotto/",
  draft: `${originalDraft}\n\n${researchDraft}`,
};

export const risottoReferenceMushroomGrams = 500;
/** The 2-serving batch, which keeps the 6-quart Pro's 375 mL of stock. */
export const risottoMinBatchGrams = 250;
/** 600 g of rice, which stays below the Half Fill line. */
export const risottoOnePotGrams = 1000;

// The higher-liquid version splits sooner to leave room below the 6-quart Pro’s Half Fill line.
export const higherLiquidArborioOnePotGrams = 850;
export const higherLiquidJasmineOnePotGrams = 700;

export function risottoBatches(mushroomGrams: number, onePotGrams = risottoOnePotGrams) {
  const count = Math.max(1, Math.ceil(mushroomGrams / onePotGrams - 1e-9));
  return { count, grams: mushroomGrams / count };
}

export type RisottoRice = "arborio" | "jasmine";

/** Version 4's choice. The card opens on the original, which is Version 3's recipe unchanged. */
export const risottoRiceOptions: { id: RisottoRice; label: string }[] = [
  { id: "arborio", label: "Original: Arborio and shallots" },
  { id: "jasmine", label: "Alternative: jasmine rice and onion" },
];

// The jasmine swap follows The Recipe Well's Instant Pot risotto, whose jasmine note raises the
// broth from 2 to 2½ US cups per cup of rice and the time from 6 to 10 minutes on High, still with
// a quick release, and uses half again as much lemon because the extra broth dilutes the flavor.
// Twosleevers' shrimp risotto goes the other way (less water, 5 minutes) for firmer, less creamy
// rice; this card wants it creamy. Dry jasmine is about 180 g per US cup (jasmine bags list a ¼ cup serving as
// about 45 g), so 2½ cups of stock per cup is about 3.3 g of stock per gram of rice, and a level
// 180 mL rice-cooker cup holds about 137 g.
const jasmineGramsPerUsCup = 180;
const jasmineGramsPerCookerCup = (jasmineGramsPerUsCup * 180) / 236.588;
const jasmineStockPerRiceGram = 3.3;
export const jasmineMinutes = 10;
/** About 480 g of jasmine in 1.6 kg of stock, which keeps the pot well below the Half Fill line. */
export const jasmineOnePotGrams = 800;

function riceCookerCups(grams: number) {
  const cups = Math.max(0.25, grams / jasmineGramsPerCookerCup);
  return `${kitchenNumber(cups, 4)} rice-cooker ${Math.round(cups * 4) > 4 ? "cups" : "cup"}`;
}

// Version 3 scales by the trimmed oyster mushrooms. At 500 g it reproduces Version 2's amounts.
// Version 4 adds the rice choice: "arborio" is Version 3 as published, and "jasmine" swaps in
// jasmine rice and yellow onion, with more stock and a longer cook.
export function scaleOysterMushroomRisotto(mushroomGrams: number, riceType: RisottoRice = "arborio", version?: 5 | 6 | 7 | 8 | 9 | 10 | 11) {
  const jasmine = riceType === "jasmine";
  const butterType = (version ?? 0) >= 7 ? "salted" : "unsalted";
  const wineSubstitute = (version ?? 0) >= 9;
  const revisedFinish = version !== undefined;
  const higherLiquid = version === 11;
  const onePotGrams = higherLiquid
    ? (jasmine ? higherLiquidJasmineOnePotGrams : higherLiquidArborioOnePotGrams)
    : (jasmine ? jasmineOnePotGrams : risottoOnePotGrams);
  const { count, grams } = risottoBatches(mushroomGrams, onePotGrams);
  // The mushrooms and their browning follow the harvest. Rice, stock and the rest stop at the
  // 2-serving batch, so a small harvest makes a milder risotto instead of a soupy one.
  const harvest = grams / risottoReferenceMushroomGrams;
  const factor = Math.max(harvest, risottoMinBatchGrams / risottoReferenceMushroomGrams);
  const reference = factor === 1 && harvest === 1;
  const load = factor < 0.7 ? "small" : factor > 1.4 ? "large" : "standard";

  const mushrooms = gramText(grams);
  const smallPieces = Math.round(grams / 3 / 5) * 5 || 1;
  const fewest = Math.max(1, Math.floor(grams / 225));
  const most = Math.max(fewest, Math.ceil(grams / 200));
  const browningBatches = fewest === most ? `${most} batch${most === 1 ? "" : "es"}` : `${fewest}–${most} batches`;
  const browningLow = Math.max(5, Math.round((10 * harvest) / 5) * 5);
  const browningHigh = Math.max(browningLow + 5, Math.round((15 * harvest) / 5) * 5);

  const browningOil = Math.max(10, 20 * harvest);
  const browningButter = 15 * harvest;
  const mushroomSalt = 1.5 * harvest;
  const rice = 300 * factor;
  const stock = (jasmine ? 300 * jasmineStockPerRiceGram : 750) * factor;
  const wine = 120 * factor;
  const shallotsOrOnion = 80 * factor;
  const useYellowOnion = (version ?? 0) >= 8;
  const garlic = 12 * factor;
  const baseOil = 15 * factor;
  const baseButter = 15 * factor;
  const soy = 12 * factor;
  const thyme = 0.5 * factor;
  const pepper = factor;
  const coldButter = 25 * factor;
  const parmesan = 60 * factor;
  const lemon = (jasmine ? 7.5 : 5) * factor;
  const herbs = 8 * factor;
  const extraStock = 100 * factor;
  // The 200 g harvest used the minimum rice batch, so scale its finishing amounts with the rice.
  const finishFactor = (version ?? 0) >= 6 ? factor / (risottoMinBatchGrams / risottoReferenceMushroomGrams) : factor;
  const pressureWater = `${aboutGrams(118 * finishFactor)} (${cupMeasure(factor)})`;
  const onionCount = finishFactor;
  const yellowOnionGrams = 110 * onionCount;
  const finishingSalt = spoonMeasure(0.5 * finishFactor);
  // One-third US cup is about 79 g of water. Stock is close enough for this estimate.
  const finishingCups = finishFactor === 1 ? "⅓ US cup"
    : finishFactor === 2 ? "⅔ US cup" : cupMeasure(finishFactor / 3);
  const finishingLiquid = `${aboutGrams(79 * finishFactor)} (${finishingCups})`;
  const msg = 0.5 * factor;
  const miso = 10 * factor;

  const millilitres = (amount: number) => gramNumber(amount);
  const oil = (amount: number) => `${gramText(amount)} (about ${spoonMeasure(amount / 4.5)}) olive oil`;
  const butterSpoons = (amount: number) => spoonMeasure(amount / 4.7);
  const butterInStep = (amount: number) => {
    if ((version ?? 0) < 10) return gramText(amount);
    const tablespoons = kitchenNumber(amount / 14.2, 8);
    return `${gramText(amount)} (${tablespoons ? `about ${tablespoons}` : "less than ⅛"} tbsp)`;
  };
  const servings = `${kitchenNumber(4 * factor, 2)} serving${Math.round(8 * factor) > 2 ? "s" : ""}`;
  const minutes = jasmine ? jasmineMinutes : 5;
  // Estimates. Jasmine's extra stock takes a little longer to come to pressure.
  const [basePressurizeLow, basePressurizeHigh] = (jasmine
    ? { small: [8, 12], standard: [10, 14], large: [14, 20] }
    : { small: [6, 10], standard: [8, 12], large: [12, 18] })[load];
  const pressurizeLow = basePressurizeLow + (higherLiquid ? 1 : 0);
  const pressurizeHigh = basePressurizeHigh + (higherLiquid ? 2 : 0);
  const pressurize = `${pressurizeLow}–${pressurizeHigh}`;
  const total = `${pressurizeLow + minutes + 1}–${pressurizeHigh + minutes + 3}`;
  const prep = { small: "25–30", standard: "30–35", large: "40–50" }[load];
  const checkIn = (jasmine ? 5 : 0) + (load === "large" ? 15 : 10);
  const stockForAll = (stock + extraStock) * count;
  const cartons = Math.ceil(stockForAll / 946 - 1e-9);
  const forBatches = count === 1 ? "this batch" : `all ${count} batches`;
  const cartonNote = count === 1 && cartons === 1
    ? `One 32 oz (946 mL) carton covers the ${gramText(stock)} plus the finishing stock.`
    : jasmine
      ? `${cartons} cartons of 32 oz (946 mL) cover the stock and finishing stock for ${forBatches}.`
      : `${cartons} 32 oz (946 mL) carton${cartons === 1 ? " covers" : "s cover"} the stock and finishing stock for ${forBatches}.`;
  const allow = jasmine
    ? load === "large" ? "Allow about 70–90 minutes, mostly for browning in batches." : "Allow about 55–70 minutes, or about 50 if you brown the mushrooms in a skillet while the base cooks."
    : load === "large" ? "Allow about 65–80 minutes, mostly for browning in batches." : "Allow about 50–60 minutes, or about 45 if you brown the mushrooms in a skillet while the base cooks.";
  const mushroomStockNote = `Mushroom stock (optional): simmer clean, substrate-free stem trimmings in extra stock for 15–20 min, strain, and weigh out ${gramText(stock)}. ${cartonNote}`;
  const wineVinegar = spoonMeasure(factor);
  const deglazingStock = `about ${gramText(wine)} (${cupMeasure(wine / 240)}) extra low-sodium stock`;
  const wineNote = wineSubstitute
    ? "Wine substitute: use 1 tsp unseasoned rice vinegar per ½ US cup stock (1:24 by volume). This adapts America’s Test Kitchen’s broth-and-wine-vinegar ratio. Use the stock to loosen the browned bits, then add the vinegar to taste at the finish. Skip cream and truffle oil, which can mute or overpower the oyster mushrooms."
    : "Without wine, deglaze with a little more stock and add extra lemon at the end. Skip cream and truffle oil, which can mute or overpower the oyster mushrooms.";
  const deglaze = wineSubstitute
    ? `Pour in the wine or ${deglazingStock} and scrape up all the browned bits. ${higherLiquid ? "Let it bubble briefly, then press Cancel." : "Simmer until most of the liquid has evaporated."} If using stock in place of wine, add up to ${wineVinegar} unseasoned rice vinegar to taste at the finish, in place of the lemon juice.`
    : "Pour in the wine and scrape the bottom thoroughly. Let it reduce for about 2–3 minutes, until most of it has evaporated.";

  const browningSalt = revisedFinish ? spoonMeasure(mushroomSalt / 6) : gramText(mushroomSalt);
  const pepperMeasure = reference ? "a scant ½ tsp" : `about ${spoonMeasure(pepper / 2.3)}`;
  const adjustSeasoning = jasmine && !wineSubstitute ? "pepper and lemon" : "pepper";
  const season = revisedFinish
    ? `stir in ${finishingSalt} fine salt. Taste and adjust ${adjustSeasoning}.`
    : `taste and adjust the salt${jasmine ? ", pepper, and lemon" : " and pepper"}.`;
  const loosen = revisedFinish
    ? `Once the rice is cooked, gradually stir in the warm water or stock (${finishingLiquid}) ${higherLiquid ? "only if needed " : ""}until creamy and loose.`
    : "If the risotto is too thick, stir in the warm stock a little at a time.";

  const prepForPressure = higherLiquid
    ? "Return the small browned mushroom pieces. Stir once, run a flat wooden spoon across the base and around the edges to make sure nothing is stuck, and push any rice on the sides into the liquid. Keep the contents below the Half Fill line."
    : "Return the small browned mushroom pieces, then stir, scrape the bottom clean, and check that all the rice is submerged.";
  const higherLiquidNotes = higherLiquid ? [
    `Scaling: below 250 g mushrooms, use the 2-serving rice and liquid amounts. Above ${onePotGrams} g mushrooms, split into batches to leave room for the extra water. The extra water goes in before pressure cooking. Keep the finishing liquid on hand for adjusting the texture after cooking.`,
  ] : [];

  return {
    description: `Creamy Parmesan risotto built around ${gramText(grams * count)} of homegrown oyster mushrooms${count > 1 ? `, cooked in ${count} batches` : ""}${jasmine ? ", made with jasmine rice and yellow onion" : ""}. The mushrooms are browned first: one-third cooks with the rice and the rest is folded in or scattered on top. Soy sauce, lemon, and a cold-butter finish round it out.${jasmine ? " Jasmine cooks up softer and less creamy than Arborio." : ""} ${allow}`,
    yield: count === 1 ? servings : `${servings} per batch · ${count} batches`,
    ingredients: [
      `${mushrooms} (about ${oneDecimal.format(grams / gramsPerPound)} lb) fresh oyster mushrooms, weighed after trimming`,
      `${oil(browningOil)}, for the mushrooms`,
      `${(version ?? 0) >= 10 ? butterInStep(browningButter) : `${gramText(browningButter)} (${butterSpoons(browningButter)})`} ${butterType} butter, for the mushrooms`,
      `${revisedFinish ? browningSalt : `${aboutGrams(mushroomSalt)} (${spoonMeasure(mushroomSalt / 6)})`} fine salt for the mushrooms${revisedFinish ? "" : ", plus more to taste"}`,
      jasmine
        ? `${gramText(rice)} (about ${cupMeasure(rice / jasmineGramsPerUsCup)} or ${riceCookerCups(rice)}) jasmine rice, unrinsed`
        : `${gramText(rice)} (about ${cupMeasure(rice / 200)}) Arborio rice, unrinsed`,
      `${aboutGrams(stock)} (${millilitres(stock)} mL, about ${cupMeasure(stock / 236.588)}) low-sodium chicken stock`,
      ...(higherLiquid ? [`${pressureWater} water or low-sodium stock, for pressure cooking`] : []),
      `${aboutGrams(wine)} (${cupMeasure(wine / 240)}) dry white wine${wineSubstitute ? `, or ${deglazingStock} plus ${wineVinegar} unseasoned rice vinegar` : ""}`,
      useYellowOnion
        ? `${aboutGrams(yellowOnionGrams)} (${kitchenNumber(onionCount, 4)} medium) yellow onion, finely diced`
        : jasmine
        ? `${gramText(shallotsOrOnion)} (about ${kitchenNumber(Math.max(0.25, shallotsOrOnion / 110), 4)} medium, ${cupMeasure(shallotsOrOnion / 160)} finely diced) yellow onion`
        : `${gramText(shallotsOrOnion)} (about ${kitchenNumber(Math.max(0.5, 2 * factor), 2)} medium, ${cupMeasure(shallotsOrOnion / 160)} finely diced) shallots, or the same weight of yellow onion`,
      `${aboutGrams(garlic)} (${cloveCount(4 * factor)}) garlic, minced`,
      `${gramText(baseOil)} (about ${spoonMeasure(baseOil / 4.5)}) olive oil, for the base`,
      `${(version ?? 0) >= 10 ? butterInStep(baseButter) : `${gramText(baseButter)} (${butterSpoons(baseButter)})`} ${butterType} butter, for the base`,
      `${aboutGrams(soy)} (${spoonMeasure(soy / 6)}) regular soy sauce`,
      `${revisedFinish ? spoonMeasure(thyme) : `${aboutGrams(thyme)} (${spoonMeasure(thyme)})`} dried thyme`,
      `${revisedFinish ? (reference ? "A scant ½ tsp" : spoonMeasure(pepper / 2.3)) : `${aboutGrams(pepper)} (${pepperMeasure})`} ground black pepper`,
      `${(version ?? 0) >= 10 ? butterInStep(coldButter) : `${gramText(coldButter)} (about ${butterSpoons(coldButter)})`} cold ${butterType} butter, cubed, for finishing`,
      `${gramText(parmesan)} (about ${kitchenNumber(parmesan / 28.35, 4) || "¼"} oz) Parmesan, freshly grated`,
      `${aboutGrams(lemon)} (${spoonMeasure(lemon / 5)}) fresh lemon juice`,
      `${gramText(herbs)} (about ${reference ? "2–3 tbsp" : spoonMeasure(herbs / 1.1)} chopped) fresh parsley or chives`,
      ...(revisedFinish ? [
        `${finishingLiquid} warm water or low-sodium stock, for finishing`,
        `${finishingSalt} fine salt, for finishing`,
      ] : [
        `Up to about ${gramText(extraStock)} (${millilitres(extraStock)} mL, ${reference ? "a scant ½ US cup" : cupMeasure(extraStock / 236.588)}) extra stock, warmed, as needed`,
      ]),
    ],
    optionalIngredients: [
      `${revisedFinish ? spoonMeasure(msg / 4) : `${aboutGrams(msg)} (${spoonMeasure(msg / 4)})`} MSG`,
      `${aboutGrams(miso)} (about ${spoonMeasure(miso / 5.7)}) white miso paste`,
    ],
    steps: [
      `Prepare the mushrooms. Cut off the tough cluster base and any attached growing substrate, then weigh out ${mushrooms}. Tear the mushrooms lengthwise into strips rather than chopping them. Tear about one-third (about ${smallPieces} g) into smaller pieces to cook with the rice and leave the rest in larger strips.`,
      most === 1
        ? `Brown the mushrooms. Select Sauté on High and wait for the display to show Hot. Brown them in one batch: add the ${gramText(browningOil)} olive oil and let the mushrooms’ moisture cook off before they brown. Add the ${butterInStep(browningButter)} butter toward the end and season lightly with the ${browningSalt} salt. Lift them out once golden brown and fully cooked. Allow about ${browningLow}–${browningHigh} minutes, or brown them in a skillet while you start the base.`
        : `Brown the mushrooms. Select Sauté on High and wait for the display to show Hot. Brown the mushrooms in ${browningBatches}, keeping the small pieces together in one batch. Divide the ${gramText(browningOil)} olive oil between the batches and let the mushrooms’ moisture cook off before they brown. Add a share of the ${butterInStep(browningButter)} butter toward the end of each batch and season lightly with the ${browningSalt} salt. Lift each batch out once golden brown and fully cooked. Allow about ${browningLow}–${browningHigh} minutes in total, or brown them in a large skillet while you start the base.`,
      `Build the base. Set Sauté · Custom to level 3. Add the ${gramText(baseOil)} olive oil and ${butterInStep(baseButter)} butter for the base. Cook the ${useYellowOnion ? "yellow onion for about 4–5 minutes, until soft," : jasmine ? "onion for 4–5 minutes, until soft," : "shallots for 3–4 minutes,"} then add the garlic for 30 seconds. ${jasmine ? "Add the rice without rinsing it, even if you usually rinse rice, since its surface starch helps make the risotto creamy. Stir" : "Add the rice and stir"} for 2–3 minutes, until the edges of the grains turn translucent.`,
      `Deglaze and season. ${deglaze} If using miso, whisk it into a ladle of the stock first. Add the ${gramText(stock)} stock, soy sauce, thyme, pepper, and the MSG and miso if using. ${higherLiquid ? `Pour in the additional water or low-sodium stock (${pressureWater}). ` : ""}${prepForPressure}`,
      `Pressure cook. ${higherLiquid ? "" : "Press Cancel. "}Lock the lid and set the steam-release switch to Seal. Select Pressure Cook, Custom, High pressure, and ${minutes} minutes. Turn Keep Warm and Reminder off. Press Start and set a ${checkIn}-minute phone check-in. After the check-in, stay close: the display counts down the ${minutes} minutes once the pot reaches pressure.`,
      quickRelease,
      jasmine
        ? `Finish. Stir hard for 1–2 minutes. It looks soupy at first and thickens as you stir and as it stands. Stir in the ${butterInStep(coldButter)} cold butter a little at a time, then the Parmesan. Fold in most of the remaining browned mushrooms, keeping the crispiest pieces for the top. ${wineSubstitute ? "Add the herbs and the lemon juice or rice vinegar, then" : "Add the lemon juice and herbs, then"} ${season}`
        : `Finish. Stir vigorously for 30–60 seconds. Stir in the ${butterInStep(coldButter)} cold butter a little at a time, then the Parmesan. Fold in most of the remaining browned mushrooms, keeping the crispiest pieces for the top. ${wineSubstitute ? "Add the herbs and the lemon juice or rice vinegar, then" : "Add the lemon juice and herbs, then"} ${season}`,
      jasmine
        ? `Adjust and serve. If it is still loose after a few minutes, simmer it on Sauté Low for 2–3 minutes, stirring, until it thickens. ${revisedFinish ? loosen : "If it gets too thick, stir in the warm stock a little at a time."} Cornstarch isn’t needed, and risotto recipes don’t use it. If you want it anyway, mix ${spoonMeasure(factor)} with ${spoonMeasure(3 * factor)} of cold stock and simmer it in on Sauté for about 1 minute. Never add it before pressure cooking, since starch under pressure can scorch and set off the burn warning. Serve right away with the reserved mushrooms on top.`
        : `Adjust and serve. If the rice is still slightly firm, cook it on Sauté Low for 1–2 minutes, stirring. ${higherLiquid ? "If the rice is cooked but too loose after stirring, simmer on Sauté Low for 1–3 minutes, stirring, until creamy. " : ""}${loosen} Serve right away with the reserved mushrooms on top.`,
    ],
    notes: (jasmine ? [
      `Timing from Start (estimates): about ${pressurize} min to pressurize, ${minutes} min on High, and 1–3 min to quick-release, or roughly ${total} min. Hot stock comes to pressure sooner. The ${checkIn}-minute phone timer is a check-in, not the release signal. Vent as soon as the display shows End, and open only after the float valve drops. A full natural release would add an estimated 15–25 min and overcook the rice. Before Start, allow about ${prep} min to prep, brown the mushrooms, and build the base.`,
      ...(higherLiquid ? [] : ["Jasmine rice: this follows the jasmine version of The Recipe Well’s Instant Pot risotto, which its author has made: 2½ US cups of broth per cup of rice instead of 2, 10 minutes on High instead of 6, a quick release, and half again as much lemon, because the extra broth dilutes the flavor. One reader made it with jasmine and said it turned out perfect. Twosleevers’ Instant Pot shrimp risotto goes the other way for jasmine, with 1 cup of water per cup of rice and 5 minutes, which should give firmer but less creamy rice. A level 180 mL rice-cooker cup holds about 137 g."]),
      ...(higherLiquid ? higherLiquidNotes : [`Scaling: enter your trimmed harvest. Rice, stock, and the rest follow at 500 g mushrooms to 300 g rice (4 servings), and ${minutes} min on High stays. Under 250 g, the rice and stock stay at 2 servings, so the risotto is milder. With jasmine’s extra stock, more than 800 g (1.8 lb) of mushrooms would pass the Half Fill line, so it cooks as two or more batches.`]),
      mushroomStockNote,
      wineNote,
      "The rest follows Amy + Jacky’s tested Arborio method (linked below), with soy sauce, miso, and a trimmings stock from Serious Eats and DadCooksDinner’s reserved mushrooms.",
    ] : [
      `Timing from Start (estimates): about ${pressurize} min to pressurize, ${minutes} min on High, and 1–3 min to quick-release, or roughly ${total} min. Hot stock, such as the mushroom stock below, comes to pressure sooner. The ${checkIn}-minute phone timer is a check-in, not the release signal. Vent as soon as the display shows End, and open only after the float valve drops. A full natural release would add an estimated 10–20 min and overcook the rice. Before Start, allow about ${prep} min to prep, brown the mushrooms, and build the base, then about 5 min to finish.`,
      ...(higherLiquid ? higherLiquidNotes : ["Scaling: enter your trimmed harvest. Rice, stock, and the rest follow at 500 g mushrooms to 300 g rice (4 servings), and 5 min on High stays. Under 250 g, the rice and stock stay at the 2-serving batch, which keeps the 6-quart Pro’s 375 mL minimum, so the risotto is milder. Over 1 kg (2.2 lb) would pass the Half Fill line, so it cooks as two or more batches. A fuller pot takes longer to pressurize and vent, so the rice may cook a little softer. To keep 300 g of rice whatever the harvest, use Version 2."]),
      mushroomStockNote,
      wineNote,
      "Based on Amy + Jacky’s tested 5-minute High method (linked below), with soy sauce, miso, and a trimmings stock from Serious Eats and DadCooksDinner’s reserved mushrooms.",
    ]).join("\n\n"),
    ...(jasmine ? { minutes, finish: "Stir hard, then add cold butter, Parmesan, mushrooms, lemon, and herbs" } : {}),
  };
}

export function risottoRiceHelp(rice: string) {
  return rice === "jasmine"
    ? `The alternative: jasmine rice and yellow onion, with more stock and ${jasmineMinutes} minutes on High. The ingredients, directions, and timing below have switched.`
    : "The original recipe with Arborio rice and shallots. Choose the alternative to use jasmine rice and yellow onion.";
}

export const oysterMushroomRisottoByWeight: Entry = {
  ...oysterMushroomRisotto,
  ...scaleOysterMushroomRisotto(risottoReferenceMushroomGrams),
  change: "Added a trimmed oyster mushroom weight input in grams or pounds, starting at 500 g. Rice, stock, and the rest follow it, with a 2-serving minimum for them and two or more batches above 1 kg.",
};

// Opens on the original, so its saved text is Version 3's. The alternative comes from the card's
// rice choice (lib/card-scalers.ts).
export const oysterMushroomRisottoRiceChoice: Entry = {
  ...oysterMushroomRisottoByWeight,
  change: "Added a Which rice choice that opens on the original, Version 3’s Arborio and shallots. The alternative swaps in jasmine rice and yellow onion, with 2½ cups of stock per cup of rice, 10 minutes on High, a quick release, and half again as much lemon, following The Recipe Well’s tested jasmine swap. Jasmine batches split above 800 g of mushrooms.",
};

export const oysterMushroomRisottoSeasoned: Entry = {
  ...oysterMushroomRisottoRiceChoice,
  ...scaleOysterMushroomRisotto(risottoReferenceMushroomGrams, "arborio", 5),
  change: "Added ½ tsp fine salt at the finish and about 79 g (⅓ US cup) warm water or stock after the rice is cooked, per 4 servings.",
};

export const oysterMushroomRisottoFinishByBatch: Entry = {
  ...oysterMushroomRisottoSeasoned,
  ...scaleOysterMushroomRisotto(risottoReferenceMushroomGrams, "arborio", 6),
  change: "Based the finishing amounts on the 200 g mushroom batch: ½ tsp fine salt and about 79 g (⅓ US cup) warm water or stock. The additions scale with the rice from the 2-serving minimum.",
};

export const oysterMushroomRisottoSaltedButter: Entry = {
  ...oysterMushroomRisottoFinishByBatch,
  ...scaleOysterMushroomRisotto(risottoReferenceMushroomGrams, "arborio", 7),
  change: "Used salted butter for browning the mushrooms, cooking the base, and finishing. Kept the finishing salt and liquid from the 200 g mushroom batch.",
};

export const oysterMushroomRisottoYellowOnion: Entry = {
  ...oysterMushroomRisottoSaltedButter,
  ...scaleOysterMushroomRisotto(risottoReferenceMushroomGrams, "arborio", 8),
  change: "Switched both rice choices to diced yellow onion, using one medium onion (about 110 g) for the 200 g mushroom batch and scaling with the rice.",
};

export const oysterMushroomRisottoWineSubstitute: Entry = {
  ...oysterMushroomRisottoYellowOnion,
  ...scaleOysterMushroomRisotto(risottoReferenceMushroomGrams, "arborio", 9),
  change: "Added a wine substitute that scales with the batch: extra stock for deglazing and unseasoned rice vinegar for finishing.",
};

export const oysterMushroomRisottoButterMeasures: Entry = {
  ...oysterMushroomRisottoWineSubstitute,
  ...scaleOysterMushroomRisotto(risottoReferenceMushroomGrams, "arborio", 10),
  change: "Added approximate tablespoon equivalents alongside butter weights in the browning, base, and finishing steps.",
};

export const oysterMushroomRisottoHigherLiquid: Entry = {
  ...oysterMushroomRisottoButterMeasures,
  ...scaleOysterMushroomRisotto(risottoReferenceMushroomGrams, "arborio", 11),
  change: "After a Food Burn warning, added 118 g (½ US cup) water or stock before pressure cooking the 200 g mushroom batch. Scrape the base and edges clean, split large batches sooner, and use the finishing liquid only as needed.",
};

// Version 12 (December 20, 2026) groups the ingredients by stage, gives every seasoning its grams,
// and moves the amounts out of the directions into tappable mentions. The food, settings, and
// timing are Version 11's. Rice has no adjusted plan, because the Half Fill line is a hard limit,
// so past one pot the card only splits into equal batches as written.

// Version 14 (December 24, 2026) works Version 13's card out for the pot it is cooked in. Two weights
// come from the pot: the largest batch, at its Half Fill line, and the smallest one, where the stock
// reaches its minimum thin liquid. A weight between them that fits both pots has the same food and
// directions in each, and only the time estimates differ.

/** The pots whose figures are this card's own: the 6-quart it is written for, plus any pot a version records a cook in. */
export const risottoCookedIn: readonly VesselId[] = ["pro-6"];

/**
 * The single-batch limit as Version 11 wrote the recipe, with its extra pressure water: 850 g of
 * mushrooms with Arborio, or 700 g with jasmine's extra stock, before the contents reach the
 * 6-quart Pro's Half Fill line, which rice and other foods that expand must stay below. The whole
 * load follows the mushrooms at that size, so another pot's limit is as much more as its line holds.
 */
export function risottoPotLimit(vesselId: VesselId = defaultVesselId, rice: RisottoRice = "arborio"): BatchLimit {
  const jasmine = rice === "jasmine";
  const maxGrams = Math.floor(scaleFill(jasmine ? higherLiquidJasmineOnePotGrams : higherLiquidArborioOnePotGrams, vesselId, "halfFill"));
  return {
    maxGrams,
    reason: `Past ${gramText(maxGrams)} (${oneDecimal.format(maxGrams / gramsPerPound)} lb) of mushrooms, the ${jasmine ? "jasmine rice, its extra stock, " : "rice, stock, "}and water as written rise past the ${vessels[vesselId].pot}’s Half Fill line, the limit for rice and other foods that expand.`,
  };
}

/** The 6-quart pot's limit, which Versions 12 and 13 use. */
export const risottoBatchLimit = (rice: RisottoRice = "arborio"): BatchLimit => risottoPotLimit(defaultVesselId, rice);

/** The stock for the 500 g reference batch. */
const referenceStockGrams = (rice: RisottoRice) => rice === "jasmine" ? 300 * jasmineStockPerRiceGram : 750;

/**
 * The smallest batch in this pot, in grams of mushrooms: the 2-serving batch, or the one whose stock
 * just reaches the pot's minimum thin liquid when that is bigger. Only the chicken stock counts
 * toward the minimum, as it did when 375 g of it set the 2-serving batch. The extra pressure water
 * is there against scorching and follows the rice.
 */
export const risottoSmallestBatch = (vesselId: VesselId = defaultVesselId, rice: RisottoRice = "arborio") =>
  Math.max(risottoMinBatchGrams, vessels[vesselId].minimumLiquidMl * risottoReferenceMushroomGrams / referenceStockGrams(rice));

/** The smallest batch as the card writes it: the first whole gram that reaches it, and its servings. */
const smallestBatchText = (smallestGrams: number) => ({
  weight: gramText(Math.ceil(smallestGrams)),
  servings: kitchenNumber(4 * smallestGrams / risottoReferenceMushroomGrams, 2),
});

/** The help for a harvest below the pot's smallest batch, with a leading space, and "" from there up. */
export function risottoSmallBatchHelp(mushroomGrams: number, rice: RisottoRice = "arborio", vesselId: VesselId = defaultVesselId) {
  const smallestGrams = risottoSmallestBatch(vesselId, rice);
  if (mushroomGrams >= smallestGrams) return "";
  const { weight, servings } = smallestBatchText(smallestGrams);
  const { short, minimumLiquidMl } = vessels[vesselId];
  return ` Under ${weight}, the rice and stock stay at ${servings} servings${vesselId === defaultVesselId ? "" : ` to keep the ${minimumLiquidMl} mL of stock the ${short} needs`}, so the risotto is milder.`;
}

const batchWords = ["", "one", "two", "three", "four", "five", "six"];

/** The fewest and most browning rounds for this many grams of mushrooms, at about 200–225 g each. */
function browningSplit(grams: number) {
  const fewest = Math.max(1, Math.floor(grams / 225));
  return { fewest, most: Math.max(fewest, Math.ceil(grams / 200)) };
}

/** Version 12 counts the stock cartons as Version 3 did. Version 13 counts every line that can be stock. */
export type StagedRisottoVersion = 12 | 13;

/**
 * Versions 12–14. Versions 12 and 13 never pass a pot, so they stay the 6-quart cards they were,
 * without an equipment line of their own. Version 14 is Version 13's card with the pot the cook
 * chose, and in the 6-quart it reads the same as Version 13.
 */
export function scaleOysterMushroomRisottoByStage(mushroomGrams: number, riceType: RisottoRice = "arborio", version: StagedRisottoVersion = 12, chosenVessel?: VesselId) {
  const vesselId = chosenVessel ?? defaultVesselId;
  const pot = vessels[vesselId];
  const jasmine = riceType === "jasmine";
  const limit = risottoPotLimit(vesselId, riceType);
  const { count, grams } = planBatches(mushroomGrams, limit);
  const several = count > 1;
  // The mushrooms and their browning follow the harvest. Rice, stock and the rest stop at the pot's
  // smallest batch, so a small harvest makes a milder risotto instead of a soupy one.
  const harvest = grams / risottoReferenceMushroomGrams;
  const smallestGrams = risottoSmallestBatch(vesselId, riceType);
  const factor = Math.max(harvest, smallestGrams / risottoReferenceMushroomGrams);
  const reference = factor === 1 && harvest === 1;
  const load = factor < 0.7 ? "small" : factor > 1.4 ? "large" : "standard";
  // Only a bigger pot takes a batch past the 6-quart's limit, and the card has no times for one yet.
  const biggerLoad = grams > risottoBatchLimit(riceType).maxGrams;
  // The onion, pressure water, and finishing amounts were set for the 200 g batch, which uses
  // the minimum rice, so they scale with the rice from there.
  const finishFactor = factor / (risottoMinBatchGrams / risottoReferenceMushroomGrams);

  const smallPieces = Math.round(grams / 3 / 5) * 5 || 1;
  const { fewest, most } = browningSplit(grams);
  // With several batches of the whole recipe, the browning passes inside each one are "rounds",
  // so they aren't mistaken for the batch plan.
  const round = several ? "round" : "batch";
  const rounds = several ? "rounds" : "batches";
  const browningRounds = fewest === most ? `${most} ${most === 1 ? round : rounds}` : `${fewest}–${most} ${rounds}`;
  // In those bigger batches the small pieces alone can be more than one round of browning.
  const smallSplit = browningSplit(smallPieces);
  const smallPieceRounds = biggerLoad && smallSplit.most > 1 ? `${smallSplit.fewest}–${smallSplit.most} of them` : `one ${round}`;
  const browningLow = Math.max(5, Math.round((10 * harvest) / 5) * 5);
  const browningHigh = Math.max(browningLow + 5, Math.round((15 * harvest) / 5) * 5);

  const browningOil = Math.max(10, 20 * harvest);
  const browningButter = 15 * harvest;
  const mushroomSalt = 1.5 * harvest;
  const rice = 300 * factor;
  const stock = referenceStockGrams(riceType) * factor;
  const wine = 120 * factor;
  const garlic = 12 * factor;
  const baseOil = 15 * factor;
  const baseButter = 15 * factor;
  const soy = 12 * factor;
  const thymeTeaspoons = 0.5 * factor;
  const pepper = factor;
  const coldButter = 25 * factor;
  const parmesan = 60 * factor;
  const lemon = (jasmine ? 7.5 : 5) * factor;
  const herbs = 8 * factor;
  const extraStock = 100 * factor;
  const msg = 0.5 * factor;
  const miso = 10 * factor;
  const finishingSaltTeaspoons = 0.5 * finishFactor;
  // One-third US cup is about 79 g of water. Stock is close enough for this estimate.
  const finishingCups = finishFactor === 1 ? "⅓ US cup"
    : finishFactor === 2 ? "⅔ US cup" : cupMeasure(finishFactor / 3);

  const servings = `${kitchenNumber(4 * factor, 2)} serving${Math.round(8 * factor) > 2 ? "s" : ""}`;
  const minutes = jasmine ? jasmineMinutes : 5;
  // Estimates. Jasmine's extra stock takes a little longer to come to pressure, and so does the extra water.
  const [basePressurizeLow, basePressurizeHigh] = (jasmine
    ? { small: [8, 12], standard: [10, 14], large: [14, 20] }
    : { small: [6, 10], standard: [8, 12], large: [12, 18] })[load];
  // In a pot the card hasn't been cooked in, each range keeps its low end and widens at the top.
  const inPot = (range: MinuteRange) => potMinutes(range, vesselId, risottoCookedIn, biggerLoad);
  const [pressurizeLow, pressurizeHigh] = inPot([basePressurizeLow + 1, basePressurizeHigh + 2]);
  const pressurize = minuteRange([pressurizeLow, pressurizeHigh]);
  const total = minuteRange([pressurizeLow + minutes + 1, pressurizeHigh + minutes + 3]);
  const fullRelease = minuteRange(inPot(jasmine ? [15, 25] : [10, 20]));
  const prep = { small: "25–30", standard: "30–35", large: "40–50" }[load];
  const checkIn = (jasmine ? 5 : 0) + (load === "large" ? 15 : 10);

  const oilSpoons = (amount: number) => spoonMeasure(amount / 4.5);

  // Each line is declared once, so the list and the step mentions can't disagree.
  const mushroomsLine = `${gramText(grams)} (about ${oneDecimal.format(grams / gramsPerPound)} lb) fresh oyster mushrooms, weighed after trimming`;
  const smallPiecesLine = `${aboutGrams(smallPieces)} (one-third) of the trimmed mushrooms, torn into small pieces to cook with the rice`;
  const browningOilLine = `${gramText(browningOil)} (${oilSpoons(browningOil)}) olive oil, for browning`;
  const browningButterLine = `${gramText(browningButter)} (${butterMeasure(browningButter)}) salted butter, for browning`;
  const browningSaltLine = `${gramsWithSpoons(mushroomSalt, mushroomSalt / 6)} fine salt, for browning`;
  const mushroomLines = [mushroomsLine, smallPiecesLine, browningOilLine, browningButterLine, browningSaltLine];

  const baseOilLine = `${gramText(baseOil)} (${oilSpoons(baseOil)}) olive oil`;
  const baseButterLine = `${gramText(baseButter)} (${butterMeasure(baseButter)}) salted butter`;
  const onionLine = `${aboutGrams(110 * finishFactor)} (${kitchenNumber(finishFactor, 4)} medium) yellow onion, finely diced`;
  const garlicLine = `${aboutGrams(garlic)} (${cloveCount(4 * factor)}) garlic, minced`;
  const riceLine = jasmine
    ? `${gramText(rice)} (about ${cupMeasure(rice / jasmineGramsPerUsCup)} or ${riceCookerCups(rice)}) jasmine rice, unrinsed`
    : `${gramText(rice)} (about ${cupMeasure(rice / 200)}) Arborio rice, unrinsed`;
  const baseLines = [baseOilLine, baseButterLine, onionLine, garlicLine, riceLine];

  const wineLine = `${aboutGrams(wine)} (${cupMeasure(wine / 240)}) dry white wine, or about ${gramText(wine)} (${cupMeasure(wine / 240)}) extra low-sodium stock`;
  const stockLine = `${aboutGrams(stock)} (${cupMeasure(stock / 236.588)}) low-sodium chicken stock`;
  const soyLine = `${gramsWithSpoons(soy, soy / 6)} regular soy sauce`;
  const thymeLine = `${gramsWithSpoons(thymeTeaspoons, thymeTeaspoons)} dried thyme`;
  const pepperLine = `${aboutGrams(pepper)} (${reference ? "a scant ½ tsp" : spoonMeasure(pepper / 2.3)}) ground black pepper`;
  const msgLine = `${gramsWithSpoons(msg, msg / 4)} MSG (optional)`;
  const misoLine = `${gramsWithSpoons(miso, miso / 5.7)} white miso paste (optional)`;
  const pressureWaterLine = `${aboutGrams(118 * finishFactor)} (${cupMeasure(factor)}) water or low-sodium stock, for pressure cooking`;
  const seasonings = [stockLine, soyLine, thymeLine, pepperLine, msgLine, misoLine];
  const liquidLines = [wineLine, ...seasonings, pressureWaterLine];

  const coldButterLine = `${gramText(coldButter)} (${butterMeasure(coldButter)}) cold salted butter, cubed`;
  const parmesanLine = `${gramText(parmesan)} (about ${cupMeasure(parmesan / 100)}) Parmesan, freshly and finely grated`;
  const herbsLine = `${gramText(herbs)} (about ${reference ? "2–3 tbsp" : spoonMeasure(herbs / 1.1)} chopped) fresh parsley or chives`;
  const lemonLine = `${gramsWithSpoons(lemon, lemon / 5)} fresh lemon juice`;
  const vinegarLine = `Up to about ${gramText(5 * factor)} (${spoonMeasure(factor)}) unseasoned rice vinegar, to taste in place of the lemon juice, only if you deglazed with stock`;
  const finishingSaltLine = `${gramsWithSpoons(6 * finishingSaltTeaspoons, finishingSaltTeaspoons)} fine salt`;
  const finishingLiquidLine = `${aboutGrams(79 * finishFactor)} (${finishingCups}) warm water or low-sodium stock, to loosen if needed`;
  const cornstarchLine = `${gramsWithSpoons(8 / 3 * factor, factor)} cornstarch (optional)`;
  const coldStockLine = `${aboutGrams(14.8 * factor)} (${spoonMeasure(3 * factor)}) cold low-sodium stock, to mix with the cornstarch (optional)`;
  const finishLines = [coldButterLine, parmesanLine, herbsLine, lemonLine, vinegarLine, finishingSaltLine, finishingLiquidLine, ...jasmine ? [cornstarchLine, coldStockLine] : []];

  const steps = [
    ...several ? [`Plan ${batchWords[count] ?? count} batches. Every amount on this card is for ${mention("one batch of mushrooms", [mushroomsLine])}, so cook the whole recipe once per batch, from browning through the finish, and wash the inner pot before the next batch. Keep the trimmed mushrooms for the later batches covered in the refrigerator until their turn. Serve each batch as soon as it is finished, or hold it covered in a warm dish and loosen it with a splash of warm water or stock before serving.`] : [],
    `Prepare the mushrooms. Cut off the tough cluster base and any attached growing substrate, then weigh ${mention("the trimmed mushrooms", [mushroomsLine])}. Tear the mushrooms lengthwise into strips rather than chopping them. Tear ${mention("about one-third", [smallPiecesLine])} into smaller pieces to cook with the rice and leave the rest in larger strips.`,
    most === 1
      ? `Brown the mushrooms. Select Sauté on High and wait for the display to show Hot. Brown them in one batch: add ${mention("the olive oil", [browningOilLine])} and let the mushrooms’ moisture cook off before they brown. Add ${mention("the butter", [browningButterLine])} toward the end and season lightly with ${mention("the salt", [browningSaltLine])}. Lift them out once golden brown and fully cooked. Allow about ${browningLow}–${browningHigh} minutes, or brown them in a skillet while you start the base.`
      : `Brown the mushrooms. Select Sauté on High and wait for the display to show Hot. Brown the mushrooms in ${browningRounds}, keeping the small pieces together in ${smallPieceRounds}. Divide ${mention("the olive oil", [browningOilLine])} between the ${rounds} and let the mushrooms’ moisture cook off before they brown. Add a share of ${mention("the butter", [browningButterLine])} toward the end of each ${round} and season lightly with ${mention("the salt", [browningSaltLine])}. Lift each ${round} out once golden brown and fully cooked. Allow about ${browningLow}–${browningHigh} minutes in total, or brown them in a large skillet while you start the base.`,
    `Build the base. Set Sauté · Custom to level 3. Add ${mention("the olive oil and butter", [baseOilLine, baseButterLine])}. Cook ${mention("the yellow onion", [onionLine])} for about 4–5 minutes, until soft, then add ${mention("the garlic", [garlicLine])} for 30 seconds. ${jasmine
      ? `Add ${mention("the rice", [riceLine])} without rinsing it, even if you usually rinse rice, since its surface starch helps make the risotto creamy. Stir`
      : `Add ${mention("the rice", [riceLine])} and stir`} for 2–3 minutes, until the edges of the grains turn translucent.`,
    `Deglaze. Pour in ${mention("the wine or extra stock", [wineLine])} and scrape up all the browned bits. Let it bubble briefly, then press Cancel. If using stock in place of wine, add ${mention("the rice vinegar", [vinegarLine])} to taste at the finish, in place of the lemon juice.`,
    `Add the liquid and seasoning. If using ${mention("miso", [misoLine])}, whisk it into a ladle of the stock first. Add ${mention("the stock, soy sauce, thyme, pepper, and optional MSG and miso", seasonings)}. Pour in ${mention("the additional water or low-sodium stock", [pressureWaterLine])}. Return ${mention("the small browned mushroom pieces", [smallPiecesLine])}. Stir once, run a flat wooden spoon across the base and around the edges to make sure nothing is stuck, and push any rice on the sides into the liquid. Keep the contents below the Half Fill line.`,
    `Pressure cook. Lock the lid and set the steam-release switch to Seal. Select Pressure Cook, Custom, High pressure, and ${minutes} minutes. Turn Keep Warm and Reminder off. Press Start and set a ${checkIn}-minute phone check-in. After the check-in, stay close: the display counts down the ${minutes} minutes once the pot reaches pressure.`,
    quickRelease,
    `Finish. ${jasmine
      ? "Stir hard for 1–2 minutes. It looks soupy at first and thickens as you stir and as it stands."
      : "Stir vigorously for 30–60 seconds."} Stir in ${mention("the cold butter", [coldButterLine])} a little at a time, then ${mention("the Parmesan", [parmesanLine])}. Fold in most of the remaining browned mushrooms, keeping the crispiest pieces for the top. Add ${mention("the herbs and the lemon juice or rice vinegar", [herbsLine, lemonLine, vinegarLine])}, then stir in ${mention("the fine salt", [finishingSaltLine])}. Taste and adjust pepper.`,
    jasmine
      ? `Adjust and serve. If it is still loose after a few minutes, simmer it on Sauté Low for 2–3 minutes, stirring, until it thickens. Once the rice is cooked, gradually stir in ${mention("the warm water or stock", [finishingLiquidLine])} only if needed until creamy and loose. Cornstarch isn’t needed, and risotto recipes don’t use it. If you want it anyway, mix ${mention("the cornstarch with the cold stock", [cornstarchLine, coldStockLine])} and simmer it in on Sauté for about 1 minute. Never add it before pressure cooking, since starch under pressure can scorch and set off the burn warning. Serve right away with the reserved mushrooms on top.`
      : `Adjust and serve. If the rice is still slightly firm, cook it on Sauté Low for 1–2 minutes, stirring. If the rice is cooked but too loose after stirring, simmer on Sauté Low for 1–3 minutes, stirring, until creamy. Once the rice is cooked, gradually stir in ${mention("the warm water or stock", [finishingLiquidLine])} only if needed until creamy and loose. Serve right away with the reserved mushrooms on top.`,
  ];

  const stockForAll = (stock + extraStock) * count;
  const cartons = Math.ceil(stockForAll / 946 - 1e-9);
  const cartonNote = count === 1 && cartons === 1
    ? `One 32 oz (946 mL) carton covers the ${gramText(stock)} plus the finishing stock.`
    : `${cartons} cartons of 32 oz (946 mL) cover the stock and finishing stock for ${several ? count === 2 ? "both batches" : `all ${count} batches` : "this batch"}.`;
  const each = several ? " for each batch" : "";
  // Version 13's shopping note: the stock line always, and, when stock replaces them, the wine,
  // the water for pressure cooking, the finishing water, and jasmine's stock for the cornstarch.
  const stockOnly = Math.round(stock * count);
  const allStock = Math.round((stock + wine + 118 * finishFactor + 79 * finishFactor + (jasmine ? 14.8 * factor : 0)) * count);
  const cartonsFor = (amount: number) => Math.ceil(amount / 946 - 1e-9);
  const cover = (cartonCount: number) => cartonCount === 1 ? "one 32 oz (946 mL) carton covers" : `${cartonCount} cartons of 32 oz (946 mL) cover`;
  const forBatches = several ? count === 2 ? " for both batches" : ` for all ${count} batches` : "";
  const stockToBuy = cartonsFor(allStock) === cartonsFor(stockOnly)
    ? `Stock to buy: ${cover(cartonsFor(stockOnly))} the ${gramText(stockOnly)} of stock${forBatches}, even if stock also replaces the wine, pressure water, and finishing water (about ${gramText(allStock)}).`
    : `Stock to buy: ${cover(cartonsFor(stockOnly))} the ${gramText(stockOnly)} of stock${forBatches}. Using stock for the wine, pressure water, and finishing water too takes about ${gramText(allStock)}, or ${cartonsFor(allStock)} cartons.`;
  // The whole cook includes the time to reach pressure, so it widens with it.
  const wholeCook = (range: MinuteRange) => minuteRange(inPot(range));
  const allow = load === "large"
    ? `Allow about ${wholeCook(jasmine ? [70, 90] : [65, 80])} minutes${each}, mostly for browning in batches.`
    : `Allow about ${wholeCook(jasmine ? [55, 70] : [50, 60])} minutes${each}, or about ${wholeCook(jasmine ? [50, 50] : [45, 45])} if you brown the mushrooms in a skillet while the base cooks.`;
  const eachBatch = several ? " Times are for one batch. Each further batch repeats browning, the base, the pressure cycle, and the finish, plus a few minutes to wash the inner pot." : "";
  // In another pot the card says what sets its smallest batch and, for a smaller harvest, how much
  // more rice and stock that is. A split batch is never that small, and the 6-quart card reads as
  // Version 13 did.
  const smallest = smallestBatchText(smallestGrams);
  const potMinimum = several || vesselId === defaultVesselId ? ""
    : `, so the stock reaches the ${pot.minimumLiquidMl} mL the ${pot.short} needs${harvest < 0.95 * factor
      ? `. At this weight that is about ${gramText(Math.round(rice - 300 * harvest))} more rice and ${gramText(Math.round(stock - referenceStockGrams(riceType) * harvest))} more stock than the mushrooms call for, so the risotto is milder`
      : ""}`;

  return {
    ...chosenVessel ? { equipment: potEquipment(oysterMushroomRisotto.equipment!, chosenVessel) } : {},
    description: `Creamy Parmesan risotto built around ${gramText(grams * count)} of homegrown oyster mushrooms${several ? `, cooked in ${count} batches` : ""}${jasmine ? ", made with jasmine rice and yellow onion" : ""}. The mushrooms are browned first: one-third cooks with the rice and the rest is folded in or scattered on top. Soy sauce, lemon, and a cold-butter finish round it out.${jasmine ? " Jasmine cooks up softer and less creamy than Arborio." : ""} ${allow}`,
    yield: several ? `${servings} per batch · ${count} batches` : servings,
    ingredients: [
      ingredientHeading("Mushrooms"), ...mushroomLines,
      ingredientHeading("Base"), ...baseLines,
      ingredientHeading("Seasoned liquid"), ...liquidLines,
      ingredientHeading("Finish"), ...finishLines,
    ],
    // MSG and miso sit in their stage with "(optional)", so no separate optional list is left.
    optionalIngredients: undefined,
    steps,
    notes: [
      jasmine
        ? `Timing from Start (estimates): about ${pressurize} min to pressurize, ${minutes} min on High, and 1–3 min to quick-release, or roughly ${total} min. Hot stock comes to pressure sooner. The ${checkIn}-minute phone timer is a check-in, not the release signal. Vent as soon as the display shows End, and open only after the float valve drops. A full natural release would add an estimated ${fullRelease} min and overcook the rice. Before Start, allow about ${prep} min to prep, brown the mushrooms, and build the base.${eachBatch}`
        : `Timing from Start (estimates): about ${pressurize} min to pressurize, ${minutes} min on High, and 1–3 min to quick-release, or roughly ${total} min. Hot stock, such as the mushroom stock below, comes to pressure sooner. The ${checkIn}-minute phone timer is a check-in, not the release signal. Vent as soon as the display shows End, and open only after the float valve drops. A full natural release would add an estimated ${fullRelease} min and overcook the rice. Before Start, allow about ${prep} min to prep, brown the mushrooms, and build the base, then about 5 min to finish.${eachBatch}`,
      `Scaling: below ${smallest.weight} mushrooms, use the ${smallest.servings}-serving rice and liquid amounts${potMinimum}. Above ${gramText(limit.maxGrams)} mushrooms, split into equal batches, each made as written, so the rice stays below the ${pot.short}’s Half Fill line with the extra water. The extra water goes in before pressure cooking. Keep the finishing liquid on hand for adjusting the texture after cooking.${several ? ` Every amount on this card is for one batch, so shop for ${count} batches, ${gramText(grams * count)} of trimmed mushrooms in all.` : ""}`,
      ...version === 13 ? [stockToBuy] : [],
      `Mushroom stock (optional): simmer clean, substrate-free stem trimmings in extra stock for 15–20 min, strain, and weigh out ${gramText(stock)}${each}.${version === 13 ? "" : ` ${cartonNote}`}`,
      "Wine substitute: use 1 tsp unseasoned rice vinegar per ½ US cup stock (1:24 by volume). This adapts America’s Test Kitchen’s broth-and-wine-vinegar ratio. Use the stock to loosen the browned bits, then add the vinegar to taste at the finish. Skip cream and truffle oil, which can mute or overpower the oyster mushrooms.",
      jasmine
        ? "The rest follows Amy + Jacky’s tested Arborio method (linked below), with soy sauce, miso, and a trimmings stock from Serious Eats and DadCooksDinner’s reserved mushrooms."
        : "Based on Amy + Jacky’s tested 5-minute High method (linked below), with soy sauce, miso, and a trimmings stock from Serious Eats and DadCooksDinner’s reserved mushrooms.",
    ].join("\n\n"),
    ...(jasmine ? { minutes, finish: "Stir hard, then add cold butter, Parmesan, mushrooms, lemon, and herbs" } : {}),
  };
}

export const stagedOysterMushroomRisotto: Entry = {
  ...oysterMushroomRisottoHigherLiquid,
  ...scaleOysterMushroomRisottoByStage(risottoReferenceMushroomGrams),
  change: "December 20, 2026: Grouped the ingredients by stage (Mushrooms, Base, Seasoned liquid, Finish), gave the mushroom salt, thyme, pepper, finishing salt, and MSG gram weights, and moved the amounts out of the directions: tap a highlighted ingredient to see its amounts. Above 850 g of mushrooms (700 g with jasmine), where the rice reaches the pot’s Half Fill line, the card now shows a batch plan. The food, settings, and timing are the same.",
};

export const oysterMushroomRisottoStockToBuy: Entry = {
  ...stagedOysterMushroomRisotto,
  ...scaleOysterMushroomRisottoByStage(risottoReferenceMushroomGrams, "arborio", 13),
  change: "December 20, 2026: The stock carton count now includes every line that can be stock. The 750 g of stock still fits one 32 oz carton, but using stock for the wine, the water for pressure cooking, and the finishing water too takes about 1,264 g, or 2 cartons. The food and the method are unchanged.",
};

/** Version 14: the same card in the 6-quart, and worked out for the 8-quart when the cook picks it. */
export const potAwareOysterMushroomRisotto: Entry = {
  ...oysterMushroomRisottoStockToBuy,
  ...scaleOysterMushroomRisottoByStage(risottoReferenceMushroomGrams, "arborio", 13, defaultVesselId),
  change: "December 24, 2026: Added the pot choice. The card works out its smallest batch, one-pot limit, batches, and time estimates for the 6-quart or the 8-quart Instant Pot Pro. Browning batches keep their size. The 8-quart needs at least 500 mL of stock, so the rice and stock stop shrinking below 334 g of mushrooms (253 g with jasmine), and one batch holds 1,133 g (933 g with jasmine). Its figures are calculated and stay estimates until a cook in it is recorded. In the 6-quart the card is unchanged.",
};
