export type PhotoCredit = {
  author: string;
  site: "Unsplash" | "Wikimedia Commons";
  url: string;
  license: string;
  licenseUrl: string;
  cropped?: boolean;
};

/** A representative photo of the finished dish. `thumb` is the 160 px square used in the recipe list. */
export type RecipePhoto = { src: string; thumb: string; alt: string; credit?: PhotoCredit };

const unsplash = (author: string, id: string): PhotoCredit => ({
  author, site: "Unsplash", url: `https://unsplash.com/photos/${id}`, license: "Unsplash License", licenseUrl: "https://unsplash.com/license",
});
const commons = (author: string, file: string, license: string, licenseUrl: string): PhotoCredit => ({
  author, site: "Wikimedia Commons", url: `https://commons.wikimedia.org/wiki/File:${file}`, license, licenseUrl, cropped: true,
});
const photo = (name: string, alt: string, credit?: PhotoCredit): RecipePhoto => ({
  src: `./images/${name}.webp`, thumb: `./images/thumbs/${name}.webp`, alt, ...(credit ? { credit } : {}),
});

/** Photos for the built-in cards, keyed by recipe id. Large photos are 960 × 640 WebP files in public/images. */
export const recipePhotos: Record<string, RecipePhoto> = {
  "mexican-pinto-beans": photo("pinto-beans", "Pinto beans simmering in broth in a black clay pot",
    unsplash("P.O.sitive Negative", "6mCyvI55hTY")),
  "hard-boiled-eggs-4-5-5": photo("hard-boiled-eggs", "Halved hard-boiled eggs with dill and black pepper"),
  "ultimate-instant-pot-pot-roast": photo("pot-roast", "Pot roast with rosemary, baby potatoes, and carrots on a platter",
    unsplash("ThermoPro", "KMMEBKqsFR8")),
  "plain-boiled-chicken": photo("plain-chicken", "A bowl of plain shredded chicken",
    unsplash("TeaCora Rooibos", "R7YHZce8Rdc")),
  "garlic-herb-whole-chicken-and-stock": photo("whole-chicken", "A golden whole chicken on a bed of fresh herbs",
    unsplash("Hayley Ryczek", "HQ22vVXhWcc")),
  "classic-instant-pot-butter-chicken": photo("butter-chicken", "Butter chicken with a swirl of cream and cilantro, served with naan",
    unsplash("Mohammad Fahim", "ChM5be5nhis")),
  "korean-sesame-garlic-greens": photo("sesame-garlic-greens", "Soybean sprouts tossed with gochugaru and sesame seeds in a white bowl",
    commons("딸기맘양갱이", "Kongnamul_muchim_(soybean_sprouts).jpg", "CC BY-SA 2.5", "https://creativecommons.org/licenses/by-sa/2.5/")),
  "cajun-blackened-salmon": photo("blackened-salmon", "A spice-crusted salmon fillet on asparagus with lemon",
    unsplash("MealPro", "RoyjhZkxsJA")),
  "ham-broccoli-quiche": photo("ham-broccoli-quiche", "A sliced broccoli and cheese quiche",
    unsplash("Crazy Cake", "YgwXqOdLwOE")),
  "berry-kefir-smoothie": photo("berry-smoothie", "A glass of purple berry smoothie beside a banana and fresh berries",
    unsplash("Denis", "hsTwPUzFegQ")),
  "air-fryer-burgers": photo("air-fryer-burgers", "A double cheeseburger with crisp-edged patties, melted cheese, and pickles",
    unsplash("Eiliv Aceron", "pu6b4yIlQF4")),
  "oyster-mushroom-risotto": photo("mushroom-risotto", "Mushroom risotto topped with fresh herbs on a white plate",
    unsplash("khloe arledge", "gg_PV3EvCaM")),
  "korean-oxtail-soup": photo("oxtail-soup", "Oxtail pieces in a bowl of milky Korean oxtail soup",
    commons("lazy fri13th", "Kkori-gomtang_1.jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/")),
  "thai-red-curry-bolognese": photo("curry-bolognese", "Elbow macaroni tossed with ground beef and tomato",
    commons("Roundhere44", "American_Chop_Suey_on_White_Plate.jpg", "CC0", "https://creativecommons.org/publicdomain/zero/1.0/")),
  "italian-sausage-beef-meatballs": photo("meatballs", "Meatballs in marinara in a white bowl",
    unsplash("Nadja Oertlin", "Excen-koC2s")),
  "rotisserie-chicken-carcass-stock": photo("chicken-stock", "A bowl of golden chicken stock with celery, onion, and carrots",
    commons("TheCulinaryGeek", "Chicken_Stock.jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/")),
  "sourdough-white-bread": photo("sourdough-bread", "A scored sourdough boule with a floured, deep golden crust on dark cloth",
    unsplash("Renee Hughes", "cWrtfbA3uiI")),
  "whole-wheat-blender-pancakes": photo("wheat-pancakes", "A stack of brown pancakes topped with whipped cream, beside blueberries and a jar of syrup",
    unsplash("Gabriel Gurrola", "YpngzEY9ijY")),
  "korean-seafood-pancakes": photo("seafood-pancake", "A garlic chive pancake with pieces of squid on a blue plate",
    commons("Hyeon-Jeong Suk", "Buchu-buchimgae.jpg", "CC BY 2.0", "https://creativecommons.org/licenses/by/2.0/")),
  "garlic-butter-mashed-potatoes": photo("mashed-potatoes", "A mound of buttery mashed potatoes in a cut-glass bowl with a serving spoon",
    unsplash("David Todd McCarty", "ZcJOzhbr5Qk")),
};
