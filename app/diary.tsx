"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import {
  BookOpen, CakeSlice, ChefHat, ChevronDown, CircleHelp, Clock3, Cookie, CookingPot, Download, Egg, EggFried, ExternalLink, Fish, Flame, Gauge, GlassWater,
  History, Info, ListChecks, ListOrdered, NotebookPen, Plus, Salad, Scale, Search, Smartphone, Soup, Sprout, Thermometer, Timer, TriangleAlert, Upload,
  UsersRound, Utensils, UtensilsCrossed, Wind, X, type LucideIcon,
} from "lucide-react";
import { cookTimeLabel, cookingSettingsTitle, latest, searchRecipes, starterRecipes, type Entry, type Recipe, type SaveResult, type Version } from "../lib/recipes";
import type { PhotoCredit, RecipePhoto } from "../lib/recipe-photos";
import { readBrowserRecipes, restoreBrowserRecipes } from "../lib/browser-recipes";
import { diaryBackupSchema, makeDiaryBackup, type RestoreResult } from "../lib/diary-backup";
import { downloadFile } from "../lib/download-file";
import { berryKefirSmoothieId, defaultSmoothieGlasses, isSmoothieGlasses, scaleBerryKefirSmoothie, smoothieGlassOptions, smoothieGlassesHelp, smoothieGlassesVersion, type SmoothieGlasses } from "../lib/berry-kefir-smoothie";
import { batchPlanHelp, batchPlanLabel, isBatchPlanId, planBatches, type BatchPlanId } from "../lib/batch-plan";
import { cardPot, suggestCardPot } from "../lib/card-pots";
import { cardScaler, openingPlan } from "../lib/card-scalers";
import { ingredientGroups, stepParts } from "../lib/recipe-text";
import { oysterMushroomRisottoId } from "../lib/oyster-mushroom-risotto";
import { cajunBlackenedSalmonId, defaultCremaBatches, salmonCremaVersion, salmonReferenceGrams, salmonScalerVersion, salmonWeightHelp, scaleCajunBlackenedSalmon, type CremaBatches } from "../lib/cajun-blackened-salmon";
import { hamBroccoliQuicheId, isQuicheChoiceVersion, quicheChoiceHelp, scaleQuiche, type QuicheCount } from "../lib/ham-broccoli-quiche";
import { koreanOxtailSoupId, oxtailBatches, oxtailReferenceGrams, oxtailScalerVersion, scaleKoreanOxtailSoup } from "../lib/korean-oxtail-soup";
import { beanBowlCapacity, beanBowlDefaultMl, beanStorageBowlMl, beanWaterPlans, defaultBeanGrams, maxBeanGrams, mexicanPintoBeansId, scaleBeansByWeight, scaleMexicanPintoBeans } from "../lib/mexican-pinto-beans";
import { defaultPotRoastGrams, defaultPotRoastPounds, latestPotRoastBrothVersion, potRoastBrothVersion, potRoastId, potRoastReferenceGrams, potRoastSteamerVersion, scalePotRoast } from "../lib/pot-roast";
import { carcassChoiceHelp, isCarcassChoiceVersion, rotisserieChickenStockId, scaleRotisserieChickenStock, type CarcassCount } from "../lib/rotisserie-chicken-stock";
import { defaultGreens, greensOptions, referenceWeight, scaleGreensCard, sesameGarlicGreensId, type Greens } from "../lib/sesame-garlic-greens";
import { defaultLoaves, isLoafChoiceVersion, isLoafCount, loafChoiceHelp, loafOptions, scaleSourdoughWhiteBread, sourdoughWhiteBreadId, type LoafCount } from "../lib/sourdough-white-bread";
import { defaultVesselId, isVesselId, ownedVessels, trialCookNote, untestedPotNote, vesselIds, vessels, type VesselId } from "../lib/vessels";
import { weightInGrams, weightInputValue, type WeightUnit } from "../lib/weight";
import { GreensCalculator } from "./greens-calculator";
import { BeanBowlControls } from "./bean-bowl-controls";
import { Modal, RecipeEditor, type EditorState } from "./recipe-editor";
import { ResetButton } from "./reset-button";
import { SeedPremixCalculator } from "./seed-premix-calculator";
import { useRecipeSetting } from "./use-recipe-setting";

const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/Chicago" });
const weightFormat = new Intl.NumberFormat("en-US");
const weightUnits = ["g", "lb"] as const;
const salmonPresets = { g: [454, 680, 907, salmonReferenceGrams], lb: [1, 1.5, 2, 2.5] };
const roastPresets = { g: [potRoastReferenceGrams, Math.round(defaultPotRoastGrams)], lb: [3.84, defaultPotRoastPounds] };
const oxtailPresets = { g: [454, 907, 1361, oxtailReferenceGrams], lb: [1, 2, 3, 4.31] };
// The pots the cook owns (My pots in the header). One 6-quart Pro until they say otherwise.
const defaultPots: VesselId[] = [defaultVesselId];
const isPotList = (value: unknown): value is VesselId[] => Array.isArray(value) && value.length > 0 && value.every(isVesselId);
type PotChoice = VesselId | "suggested";
const isPotChoice = (value: unknown): value is PotChoice => value === "suggested" || isVesselId(value);
// The batch plan chosen in each pot other than the 6-quart, which keeps its earlier setting.
type PotPlans = Partial<Record<VesselId, BatchPlanId>>;
const noPotPlans: PotPlans = {};
const isPotPlans = (value: unknown): value is PotPlans => typeof value === "object" && value !== null && !Array.isArray(value) &&
  Object.entries(value).every(([id, plan]) => isVesselId(id) && isBatchPlanId(plan));
const recipeSections = [
  { id: "pressure-cooking", title: "Instant Pot · Pressure cooking", Icon: Gauge },
  { id: "without-pressure", title: "Instant Pot · Cooking without pressure", Icon: CookingPot },
  { id: "other-recipes", title: "Other recipes", Icon: Utensils },
] as const;

function recipeSection({ cookingMethod = "Instant Pot", pressure }: Entry) {
  if (cookingMethod !== "Instant Pot") return "other-recipes";
  return pressure === "Not applicable" ? "without-pressure" : "pressure-cooking";
}

function isNoCookBlend(entry: Entry) {
  return entry.cookingMethod === "Other" && entry.program === "Blend" && entry.minutes === 0 && entry.maxMinutes === undefined;
}

function versionDateLabel({ publishedOn, savedAt }: Version) {
  if (publishedOn) return dateFormat.format(new Date(`${publishedOn}T12:00:00Z`));
  return savedAt ? dateFormat.format(new Date(savedAt)) : "";
}

type RecipeSelection = { id: string; number?: number };
const selectionStorageKey = "pot-notes:last-opened-recipe:v1";

function readLastSelection(): RecipeSelection | undefined {
  try {
    const stored = localStorage.getItem(selectionStorageKey);
    const selection = stored ? JSON.parse(stored) : null;
    if (typeof selection?.id === "string" && selection.id) {
      return { id: selection.id, number: Number.isSafeInteger(selection.number) ? selection.number : undefined };
    }
  } catch {
    // The diary can open without a saved selection.
  }
}

const scrollToCard = (behavior: ScrollBehavior = "smooth") => {
  if (matchMedia("(max-width: 760px)").matches) {
    requestAnimationFrame(() => document.querySelector("#recipe-card")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : behavior }));
  }
};

const illustrationIcons: Record<Recipe["illustration"], LucideIcon> = { egg: Egg, fish: Fish, rice: Soup, potato: Sprout, pot: CookingPot, glass: GlassWater };
const categoryIcons: Record<Entry["category"], LucideIcon> = {
  Breakfast: EggFried, "Side dish": Salad, "Main dish": UtensilsCrossed, Soup, Snack: Cookie, Dessert: CakeSlice, Other: ChefHat,
};

/** The recipe list thumbnail: the dish photo, or for recipes without one, an icon for the dish category. */
export function RecipeThumbnail({ recipe }: { recipe: Recipe }) {
  const Icon = recipe.illustration === "pot" ? categoryIcons[latest(recipe).entry.category] : illustrationIcons[recipe.illustration];
  return <span className={`recipe-art art-${recipe.illustration}`}>{recipe.image
    ? <img src={recipe.image.thumb} alt="" width={160} height={160} loading="lazy" decoding="async" />
    : <Icon aria-hidden="true" strokeWidth={1.45} />}</span>;
}

function PhotoCreditLine({ credit }: { credit: PhotoCredit }) {
  const author = <a href={credit.url} target="_blank" rel="noreferrer">{credit.author}</a>;
  return credit.site === "Unsplash"
    ? <>Photo by {author} on Unsplash</>
    : <>Photo by {author}, <a href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license}</a>, via Wikimedia Commons{credit.cropped && ", cropped"}</>;
}

function DishPhoto({ photo }: { photo: RecipePhoto }) {
  return <figure className="dish-photo">
    <span className="recipe-art art-large"><img src={photo.src} alt={photo.alt} width={960} height={640} decoding="async" /></span>
    {photo.credit && <figcaption><PhotoCreditLine credit={photo.credit} /></figcaption>}
  </figure>;
}

export function Diary({ signInUrl, browserStorage = false }: { signInUrl?: string; browserStorage?: boolean }) {
  const [recipes, setRecipes] = useState(starterRecipes);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [query, setQuery] = useState("");
  const [selection, setSelection] = useState<RecipeSelection>();
  const [guide, setGuide] = useState(false);
  const [potsOpen, setPotsOpen] = useState(false);
  const [savedPots, setSavedPots] = useRecipeSetting<VesselId[]>("my-pots", defaultPots, isPotList);
  const pots = ownedVessels(savedPots);
  const [editor, setEditor] = useState<EditorState>();
  const [notice, setNotice] = useState("");
  const [backupStatus, setBackupStatus] = useState("");
  const [backupBusy, setBackupBusy] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const backupInput = useRef<HTMLInputElement>(null);
  const pendingRestore = useRef<string>(undefined);

  const refresh = useCallback(async (signal?: AbortSignal) => {
    try {
      if (browserStorage) {
        setRecipes(readBrowserRecipes());
        setLoadError("");
        return;
      }
      const response = await fetch("/api/recipes", { signal, cache: "no-store" });
      if (response.status === 401 || response.redirected) {
        setNeedsSignIn(true);
        setLoadError("Sign in to open your saved diary.");
        return;
      }
      if (!response.ok) throw new Error("The diary could not load your saved recipes.");
      const data = await response.json() as { recipes: Recipe[] };
      setRecipes(data.recipes);
      setLoadError("");
      setNeedsSignIn(false);
    } catch {
      if (!signal?.aborted) setLoadError("Saved recipes could not load.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [browserStorage]);

  useEffect(() => {
    const controller = new AbortController();
    queueMicrotask(() => {
      if (controller.signal.aborted) return;
      const lastSelection = readLastSelection();
      pendingRestore.current = lastSelection?.id;
      setSelection(lastSelection);
      void refresh(controller.signal);
    });
    return () => controller.abort();
  }, [refresh]);

  const filtered = searchRecipes(recipes, query);
  const selected = filtered.find((recipe) => recipe.id === selection?.id) ?? filtered[0];
  const version = selected?.versions.find((item) => selected.id === selection?.id && item.number === selection.number) ?? (selected && latest(selected));
  const canSave = !loading && !loadError;

  useEffect(() => {
    const id = pendingRestore.current;
    if (!canSave || !id) return;
    pendingRestore.current = undefined;
    if (selected?.id === id && !query && !window.location.hash) scrollToCard("instant");
  }, [canSave, selected?.id, query]);

  function openRecipe(nextSelection: RecipeSelection) {
    pendingRestore.current = undefined;
    setSelection(nextSelection);
    try {
      localStorage.setItem(selectionStorageKey, JSON.stringify(nextSelection));
    } catch {
      // Selecting a recipe still works when storage is unavailable.
    }
  }

  function openNew() {
    setEditor({ id: crypto.randomUUID(), expectedVersion: 0 });
  }

  function onSaved({ recipe, version: number }: SaveResult) {
    setRecipes((list) => [recipe, ...list.filter((item) => item.id !== recipe.id)]);
    setQuery("");
    openRecipe({ id: recipe.id, number });
    setEditor(undefined);
    setNotice(`Saved ${latest(recipe).entry.title}, Version ${number}.`);
    scrollToCard();
  }

  async function exportDiary() {
    setBackupBusy(true);
    setBackupStatus("Preparing backup…");
    try {
      let saved: Recipe[];
      if (browserStorage) {
        saved = readBrowserRecipes();
      } else {
        const response = await fetch("/api/recipes", { cache: "no-store" });
        if (!response.ok || response.redirected) throw new Error("The diary could not be read.");
        ({ recipes: saved } = await response.json() as { recipes: Recipe[] });
      }
      const backup = makeDiaryBackup(saved);
      const date = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Chicago" });
      downloadFile(new File([JSON.stringify(backup, null, 2)], `pot-notes-backup-${date}.json`, { type: "application/json" }));
      setBackupStatus(backup.recipes.length
        ? "Backup ready. Keep the JSON file to restore your recipes and version history."
        : "Backup ready. Your diary has no personal recipes or versions yet.");
    } catch {
      setBackupStatus("The diary could not be exported. Please try again.");
    } finally {
      setBackupBusy(false);
    }
  }

  async function importDiary(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;
    setBackupBusy(true);
    setBackupStatus("Reading backup…");
    try {
      let body: unknown;
      try { body = JSON.parse(await file.text()); }
      catch { throw new Error("Choose a valid Pot Notes JSON backup file."); }
      const parsed = diaryBackupSchema.safeParse(body);
      if (!parsed.success) throw new Error("Choose a valid Pot Notes JSON backup file.");

      let restored: RestoreResult;
      if (browserStorage) {
        try { restored = await restoreBrowserRecipes(parsed.data); }
        catch { throw new Error("The backup could not be saved in this browser. Check available storage and try again."); }
      } else {
        const response = await fetch("/api/recipes", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        });
        if (response.redirected) throw new Error("Sign in to import a backup.");
        if (!response.ok) {
          const result = await response.json() as { error?: string };
          throw new Error(result.error || "The backup could not be imported. Please try again.");
        }
        restored = await response.json() as RestoreResult;
      }
      setRecipes(restored.recipes);
      const count = restored.added;
      setBackupStatus(count
        ? `Restored ${count} recipe ${count === 1 ? "version" : "versions"}.`
        : "This backup has no new recipe versions to restore.");
    } catch (error) {
      setBackupStatus(error instanceof Error && error.name !== "SyntaxError" && error.message
        ? error.message : "The backup could not be imported. Please try again.");
    } finally {
      setBackupBusy(false);
    }
  }

  return <>
    <a className="skip-link" href="#recipes">Skip to recipes</a>
    <header className="site-header">
      <div className="shell header-inner">
        <a className="brand" href="#top" aria-label="Pot Notes home"><img src="./pot-notes.svg" width={42} height={42} alt="" /><span>pot notes<span className="brand-period">.</span><small>THE RECIPE DIARY</small></span></a>
        <nav aria-label="Main navigation" className="header-nav">
          <a className="nav-recipe" href="#recipes"><BookOpen size={17} /> Recipes</a>
          <button type="button" className="nav-guide" aria-label="Open guide" onClick={() => setGuide(true)}><CircleHelp size={18} /><span>Guide</span></button>
          <button type="button" className="nav-guide nav-pots" aria-label="Choose my pots" onClick={() => setPotsOpen(true)}><CookingPot size={18} /><span>My pots</span></button>
        </nav>
        <button type="button" className="button primary new-button" aria-label="New recipe" onClick={openNew} disabled={!canSave || backupBusy}><Plus size={19} /><span>New<span className="new-button-word"> recipe</span></span></button>
      </div>
    </header>

    <main className="shell" id="top">
      <section id="recipes" aria-labelledby="shelf-title" className="shelf">
        <div className="shelf-heading">
          <div>
            <h1 id="shelf-title">Instant Pot and Other Recipes</h1>
            <p aria-live="polite">{query.trim() ? `${filtered.length} of ` : ""}{recipes.length} {recipes.length === 1 ? "recipe" : "recipes"} in your diary</p>
          </div>
          <label className="search">
            <Search size={20} aria-hidden="true" />
            <span className="sr-only">Search recipes</span>
            <input ref={searchRef} type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search recipes or ingredients…" />
            {query && <button type="button" onClick={() => { setQuery(""); searchRef.current?.focus(); }} aria-label="Clear search"><X size={18} /></button>}
          </label>
        </div>
        {loadError && <div className="load-error" role="status"><TriangleAlert size={18} aria-hidden="true" /><span>{loadError}</span> {needsSignIn
          ? <a className="button secondary" href={signInUrl} target="_top">Sign in</a>
          : <button type="button" className="button secondary" onClick={() => { setLoading(true); void refresh(); }} disabled={loading}>Try again</button>}</div>}
        {browserStorage && <p className="storage-note"><Info size={16} aria-hidden="true" />Recipes you add here are saved in this browser. <a href="https://pot-notes-recipe-diary.s3dovgin.chatgpt.site">Open the synced diary</a></p>}
        <div className="shelf-layout">
          <aside className="recipe-list" aria-label="Recipe list">
            {recipeSections.map((section) => {
              const matches = filtered.filter((recipe) => recipeSection(latest(recipe).entry) === section.id);
              return matches.length > 0 && <section className="recipe-group" key={section.id} aria-labelledby={section.id}>
                <h2 id={section.id}><section.Icon size={16} aria-hidden="true" />{section.title}</h2>
                {matches.map((recipe) => {
                  const item = latest(recipe);
                  const active = selected?.id === recipe.id;
                  return <button type="button" key={recipe.id} aria-current={active ? "true" : undefined} className={`recipe-row${active ? " recipe-row-active" : ""}`} onClick={() => { openRecipe({ id: recipe.id, number: active ? version?.number : undefined }); scrollToCard(); }}>
                    <RecipeThumbnail recipe={recipe} />
                    <span className="row-copy"><strong>{item.entry.title}</strong><span>{item.entry.category} <i aria-hidden="true">·</i> {isNoCookBlend(item.entry) ? "No cooking" : `${cookTimeLabel(item.entry)} cook`}</span></span>
                    {recipe.versions.length > 1 && <span className="row-version" aria-label={`Version ${item.number}`}>v{item.number}</span>}
                  </button>;
                })}
              </section>;
            })}
          </aside>
          {selected && version
            ? <RecipeCard key={`${selected.id}-${version.number}`} recipe={selected} version={version} canSave={canSave && !backupBusy} pots={pots}
                onVersion={(number) => openRecipe({ id: selected.id, number })}
                onEdit={() => setEditor({ id: selected.id, expectedVersion: latest(selected).number, entry: version.entry })} />
            : <div className="empty"><Search size={25} /><h3>No recipes found</h3><p>Try a different recipe name or ingredient.</p><button type="button" className="button secondary" onClick={() => { setQuery(""); searchRef.current?.focus(); }}>Clear search</button></div>}
        </div>
      </section>
    </main>

    <footer className="shell site-footer">
      <span>Pot Notes</span>
      <div className="footer-actions">
        <button type="button" onClick={() => void exportDiary()} disabled={!canSave || backupBusy}><Download size={16} /> Export</button>
        <button type="button" onClick={() => backupInput.current?.click()} disabled={!canSave || backupBusy}><Upload size={16} /> Import</button>
        <button type="button" onClick={() => setGuide(true)}><CircleHelp size={16} /> Diary guide</button>
      </div>
      <input ref={backupInput} type="file" accept=".json,application/json" onChange={(event) => void importDiary(event)} hidden />
      <p className="backup-status" role="status">{backupStatus}</p>
    </footer>
    <div className="sr-only" role="status">{notice}</div>
    {editor && <RecipeEditor editor={editor} browserStorage={browserStorage} onClose={() => setEditor(undefined)} onSaved={onSaved} />}
    {guide && <Modal label="Diary guide" onClose={() => setGuide(false)}>
      <div className="modal-body guide-content">
        <section><h3><Plus size={20} aria-hidden="true" />Make a recipe card</h3><p>Choose <strong>New recipe</strong> to write a card or paste in a recipe. Set the cooking method and review the settings before saving. Use headings like Ingredients, Instructions, and Settings so the editor can fill matching fields.</p></section>
        <section><h3><Scale size={20} aria-hidden="true" />Measure ingredients</h3><p>Put grams first, followed by a practical cup, spoon, or count equivalent, and give butter and spices teaspoons or tablespoons too. Mark estimated weights with “about”. Group the list by stage with lines like <code>## Sauce</code>, and in the directions write <code>{"{{the butter|28 g (2 tbsp) unsalted butter}}"}</code> so tapping the words shows the amount.</p></section>
        <section><h3><Wind size={20} aria-hidden="true" />Plan your pressure release</h3><p>Look for a timed natural-release option when the recipe and cooker allow it. Start a separate timer when cooking ends. For recipes that need a full natural release, wait for the float valve to drop.</p></section>
        <section><h3><CookingPot size={20} aria-hidden="true" />Choose your pot</h3><p>Open <strong>My pots</strong> and tick the pots you cook with. With more than one, each Instant Pot card suggests a pot for the amount you enter: the fewest batches first, then the recipe as written, then the pot the card is written for, then the smaller pot. Pick the other pot on the card and the stock or water minimum, the one-pot limit, the batches, and the time estimates follow it.</p></section>
        <section><h3><History size={20} aria-hidden="true" />Keep a cooking history</h3><p>Open a recipe, select a starting version, and choose <strong>New version</strong>. Record what changed, then save. The version dropdown shows the date of each version and lets you return to any earlier card.</p></section>
        <section><h3><Smartphone size={20} aria-hidden="true" />Add Pot Notes to your iPhone</h3><p>Open this site in Safari, tap <strong>Share</strong>, then <strong>Add to Home Screen</strong>. Turn on <strong>Open as Web App</strong> if the option appears, then tap <strong>Add</strong>. {browserStorage ? "Recipes you save on GitHub Pages stay in the browser or web app where you added them." : "Use the same ChatGPT account on your devices to see your saved diary."}</p></section>
      </div>
    </Modal>}
    {potsOpen && <Modal label="My pots" onClose={() => setPotsOpen(false)}>
      <div className="modal-body my-pots">
        <p>Tick the pots you cook with. With more than one, each Instant Pot card suggests a pot for the amount you enter, and you can pick the other one on the card.</p>
        <ul>
          {vesselIds.map((id) => {
            const pot = vessels[id];
            const owned = pots.includes(id);
            return <li key={id}><label>
              <input type="checkbox" checked={owned} disabled={owned && pots.length === 1}
                onChange={() => setSavedPots(owned ? pots.filter((item) => item !== id) : ownedVessels([...pots, id]))} />
              <span><strong>{pot.name}</strong><small>Needs at least {pot.minimumLiquidMl} mL of thin liquid to pressure cook.{pot.fillIsEstimate
                ? " Its fill volumes are worked out from the 6-quart’s until they are measured."
                : " Every card was written for this pot."}</small></span>
            </label></li>;
          })}
        </ul>
        <p>In a pot a card wasn’t written for, its figures stay estimates until a cook there is recorded in a new version.</p>
      </div>
    </Modal>}
  </>;
}

export function RecipeCard({ recipe, version, canSave, onVersion, onEdit, pots = defaultPots }: {
  recipe: Recipe; version: Version; canSave: boolean; onVersion: (number: number) => void; onEdit: () => void;
  /** The pots the cook owns, smallest first. */
  pots?: VesselId[];
}) {
  const potRoastVersion = version.number >= potRoastBrothVersion && version.number <= latestPotRoastBrothVersion
    ? potRoastBrothVersion : version.number;
  const roastVersion = recipe.id === potRoastId && !version.savedAt &&
    (potRoastVersion === potRoastSteamerVersion || potRoastVersion === potRoastBrothVersion) ? potRoastVersion : undefined;
  const roastScaler = roastVersion !== undefined;
  const salmonVersion = recipe.id === cajunBlackenedSalmonId && !version.savedAt ? salmonScalerVersion(version.number) : undefined;
  const cremaBadge = salmonVersion !== undefined && salmonVersion >= salmonCremaVersion;
  const [cremaBatches, setCremaBatches, resetCremaBatches] = useRecipeSetting(
    cremaBadge ? `${recipe.id}:crema-batches` : undefined, defaultCremaBatches,
    (value): value is CremaBatches => value === 1 || value === 2,
  );
  const oxtailVersion = recipe.id === koreanOxtailSoupId && !version.savedAt ? oxtailScalerVersion(version.number) : undefined;
  const oxtailScaler = oxtailVersion !== undefined;
  const scaler = version.savedAt ? undefined : cardScaler(recipe.id, version.number);
  const [scalerChoice, setScalerChoice] = useState(scaler?.choice?.defaultId);
  const quicheChoice = recipe.id === hamBroccoliQuicheId && !version.savedAt && isQuicheChoiceVersion(version.number);
  const [quiches, setQuiches, resetQuiches] = useRecipeSetting<QuicheCount>(
    quicheChoice ? `${recipe.id}:quiche-count` : undefined, 2,
    (value): value is QuicheCount => value === 1 || value === 2,
  );
  const carcassChoice = recipe.id === rotisserieChickenStockId && !version.savedAt && isCarcassChoiceVersion(version.number);
  const [carcasses, setCarcasses, resetCarcasses] = useRecipeSetting<CarcassCount>(
    carcassChoice ? `${recipe.id}:carcass-count` : undefined, 1,
    (value): value is CarcassCount => value === 1 || value === 2,
  );
  const glassesChoice = recipe.id === berryKefirSmoothieId && !version.savedAt && version.number === smoothieGlassesVersion;
  const [glasses, setGlasses, resetGlasses] = useRecipeSetting<SmoothieGlasses>(
    glassesChoice ? `${recipe.id}:glasses` : undefined, defaultSmoothieGlasses, isSmoothieGlasses,
  );
  const loavesChoice = recipe.id === sourdoughWhiteBreadId && !version.savedAt && isLoafChoiceVersion(version.number);
  const [loaves, setLoaves, resetLoaves] = useRecipeSetting<LoafCount>(
    loavesChoice ? `${recipe.id}:loaves` : undefined, defaultLoaves, isLoafCount,
  );
  const defaultUnit = scaler?.defaultUnit ?? (roastScaler ? "lb" : "g");
  const defaultWeight = scaler ? weightInputValue(scaler.defaultGrams, scaler.defaultUnit)
    : roastScaler ? defaultPotRoastPounds : oxtailScaler ? oxtailReferenceGrams : salmonReferenceGrams;
  const [unit, setUnit] = useState<WeightUnit>(defaultUnit);
  const [weight, setWeight] = useState({ input: String(defaultWeight), unit: defaultUnit });
  const canScaleWeight = Boolean(scaler || roastScaler || salmonVersion || oxtailScaler);
  const weightStorageKey = canScaleWeight
    ? recipe.id === oysterMushroomRisottoId ? "pot-notes:risotto-mushroom-weight:v1" : `pot-notes:recipe-weight:${recipe.id}:v1`
    : undefined;
  const choiceStorageKey = scaler ? `pot-notes:recipe-choice:${recipe.id}:v1` : undefined;
  const choice = scaler?.choice;
  const [batchPlan, setBatchPlan, resetBatchPlan] = useRecipeSetting<BatchPlanId>(
    scaler?.batch ? `${recipe.id}:batch-plan` : undefined, openingPlan(scaler), isBatchPlanId,
  );
  useEffect(() => {
    if (!weightStorageKey) return;
    try {
      const saved = JSON.parse(localStorage.getItem(weightStorageKey) ?? "null");
      if (typeof saved?.input !== "string" || (saved.unit !== "g" && saved.unit !== "lb") ||
          (saved.displayUnit !== "g" && saved.displayUnit !== "lb") ||
          weightInGrams(saved.input, saved.unit) === undefined) return;
      setWeight({ input: saved.input, unit: saved.unit });
      setUnit(saved.displayUnit);
    } catch {
      // The scaler can open at its default without browser storage.
    }
  }, [weightStorageKey]);

  useEffect(() => {
    if (!choiceStorageKey || !choice) return;
    try {
      const saved = localStorage.getItem(choiceStorageKey);
      if (saved && choice.options.some(({ id }) => id === saved)) setScalerChoice(saved);
    } catch {
      // The default option is available without browser storage.
    }
  }, [choiceStorageKey, choice]);

  function saveWeight(nextWeight: typeof weight, displayUnit: WeightUnit) {
    if (!weightStorageKey || weightInGrams(nextWeight.input, nextWeight.unit) === undefined) return;
    try {
      localStorage.setItem(weightStorageKey, JSON.stringify({ ...nextWeight, displayUnit }));
    } catch {
      // Weight changes still work when browser storage is unavailable.
    }
  }

  function changeScalerChoice(id: string) {
    setScalerChoice(id);
    if (!choiceStorageKey) return;
    try {
      localStorage.setItem(choiceStorageKey, id);
    } catch {
      // The choice still works when browser storage is unavailable.
    }
  }

  function resetScaler() {
    setWeight({ input: String(defaultWeight), unit: defaultUnit });
    setUnit(defaultUnit);
    setScalerChoice(choice?.defaultId);
    resetCremaBatches();
    resetBatchPlan();
    resetPotPlans();
    resetPotChoice();
    try {
      if (weightStorageKey) localStorage.removeItem(weightStorageKey);
      if (choiceStorageKey) localStorage.removeItem(choiceStorageKey);
    } catch {
      // The visible settings can still reset without browser storage.
    }
  }

  function changeWeight(input: string) {
    const nextWeight = { input, unit };
    setWeight(nextWeight);
    saveWeight(nextWeight, unit);
  }
  const grams = weightInGrams(weight.input, weight.unit);
  const weightInput = grams !== undefined && weight.unit !== unit ? weightInputValue(grams, unit) : weight.input;
  const beanVersion = recipe.id === mexicanPintoBeansId && !version.savedAt &&
    (version.number === 2 || version.number === 3 || version.number === 4 || version.number === 5 || version.number === 6) ? version.number : undefined;
  const weightVersion = beanVersion === 2 ? undefined : beanVersion;
  const beanKey = beanVersion ? `${recipe.id}:${beanVersion}` : undefined;
  const [beanMethod, setBeanMethod, resetBeanMethod] = useRecipeSetting<"inner-pot" | "pot-in-pot">(
    beanKey && `${beanKey}:method`, "inner-pot",
    (value): value is "inner-pot" | "pot-in-pot" => value === "inner-pot" || value === "pot-in-pot",
  );
  const [scaleBeansForStorage, setScaleBeansForStorage, resetBeanStorage] = useRecipeSetting(
    beanKey && `${beanKey}:scale-for-storage`, false, (value): value is boolean => typeof value === "boolean",
  );
  const [beanCapacity, setBeanCapacity, resetBeanCapacity] = useRecipeSetting(
    beanKey && `${beanKey}:pot-in-pot-capacity`, String(beanBowlDefaultMl),
    (value): value is string => typeof value === "string" && beanBowlCapacity(value) !== undefined,
  );
  // Left unset until the cook enters a bowl, because the size it opens at depends on the pot.
  const [storageCapacity, setStorageCapacity, resetStorageCapacity] = useRecipeSetting<string | undefined>(
    beanKey && `${beanKey}:storage-capacity`, undefined,
    (value): value is string => {
      const capacity = typeof value === "string" ? beanBowlCapacity(value) : undefined;
      return capacity !== undefined && (!weightVersion || capacity >= beanWaterPlans[weightVersion].minStorageBowlMl);
    },
  );
  const [beanWeight, setBeanWeight, resetBeanWeight] = useRecipeSetting(
    weightVersion ? `${beanKey}:weight` : undefined, String(defaultBeanGrams),
    (value): value is string => {
      const grams = typeof value === "string" ? Number(value) : NaN;
      return Boolean(weightVersion && Number.isInteger(grams) &&
        grams >= beanWaterPlans[weightVersion].minBeanGrams && (weightVersion >= 5 || grams <= maxBeanGrams));
    },
  );
  const useBowl = beanMethod === "pot-in-pot" || scaleBeansForStorage;

  function resetBeans() {
    resetBeanMethod();
    resetBeanStorage();
    resetBeanCapacity();
    resetStorageCapacity();
    resetBeanWeight();
    resetPotChoice();
  }

  // The pot. A pot-aware card (lib/card-pots.ts) suggests one from the amount and the pots the
  // cook owns, and the cook can pick another. Every other card stays in the 6-quart it was written for.
  const potCard = version.savedAt ? undefined : cardPot(recipe.id, version.number);
  const [potChoice, setPotChoice, resetPotChoice] = useRecipeSetting<PotChoice>(
    potCard ? `${recipe.id}:pot` : undefined, "suggested", isPotChoice,
  );
  const [potPlans, setPotPlans, resetPotPlans] = useRecipeSetting<PotPlans>(
    potCard && scaler?.batch ? `${recipe.id}:pot-batch-plans` : undefined, noPotPlans, isPotPlans,
  );
  // The amount the suggestion goes by: the scaler's weight. A card with its own controls adds its amount here.
  const potAmount = scaler ? grams ?? scaler.defaultGrams : weightVersion && !useBowl ? weightInGrams(beanWeight, "g") : undefined;
  const suggestion = potCard ? suggestCardPot(recipe.id, version.number, pots, potAmount, scalerChoice) : undefined;
  const vessel: VesselId = !suggestion ? defaultVesselId
    : potChoice !== "suggested" && pots.includes(potChoice) ? potChoice : suggestion.id;
  const plan = vessel === defaultVesselId ? batchPlan : potPlans[vessel] ?? openingPlan(scaler, vessel);
  const setPlan = (next: BatchPlanId) => vessel === defaultVesselId ? setBatchPlan(next) : setPotPlans({ ...potPlans, [vessel]: next });

  const storageBowl = weightVersion && beanMethod === "inner-pot";
  const capacity = storageBowl ? storageCapacity ?? String(beanStorageBowlMl(weightVersion, vessel)) : beanCapacity;
  const capacityMl = beanBowlCapacity(capacity);
  const bowlBatch = beanVersion && useBowl && capacityMl !== undefined
    ? scaleMexicanPintoBeans(capacityMl, beanMethod === "pot-in-pot" ? beanMethod : "storage", beanVersion, vessel)
    : undefined;
  const beanBatch = weightVersion && !useBowl ? scaleBeansByWeight(beanWeight, weightVersion, vessel) : bowlBatch;
  const recipeReady = !beanVersion || (beanVersion === 2 && !useBowl) || beanBatch !== undefined;
  const greensVersion = recipe.id === sesameGarlicGreensId && !version.savedAt &&
    (version.number === 1 || version.number === 2 || version.number === 3 || version.number === 4 || version.number === 5 || version.number === 6 || version.number === 7)
    ? version.number : undefined;
  const soybeanGreens = greensVersion === 5 || greensVersion === 6 || greensVersion === 7;
  // Version 7 has Version 6's controls, so it opens on the type and weight saved there.
  const greensKey = greensVersion ? `${recipe.id}:${greensVersion === 7 ? 6 : greensVersion}` : undefined;
  const [greens, setGreens, resetGreens] = useRecipeSetting<Greens>(
    greensKey && `${greensKey}:type`, soybeanGreens ? "soybean" : defaultGreens,
    (value): value is Greens => typeof value === "string" && Object.hasOwn(greensOptions, value) &&
      (soybeanGreens || value !== "soybean"),
  );
  const [greensWeight, setGreensWeight, resetGreensWeight] = useRecipeSetting(
    greensKey && `${greensKey}:weight`, String(referenceWeight),
    (value): value is string => typeof value === "string" && weightInGrams(value, "g") !== undefined,
  );
  const greensGrams = Number(greensWeight);
  const greensReady = !soybeanGreens || (greensGrams > 0 && Number.isSafeInteger(Math.ceil(greensGrams)));
  const greensEntry = soybeanGreens ? scaleGreensCard(greens, greensReady ? greensGrams : referenceWeight, greensVersion, vessel) : undefined;
  const batchLimit = scaler?.batch?.(scalerChoice, vessel);
  const batches = batchLimit && planBatches(grams ?? scaler!.defaultGrams, batchLimit, plan);
  const entry = scaler ? { ...version.entry, ...scaler.scale(grams ?? scaler.defaultGrams, scalerChoice, plan, vessel) }
    : potCard?.entry ? potCard.entry(vessel)
    : quicheChoice ? { ...version.entry, ...scaleQuiche(quiches, version.number) }
    : carcassChoice ? { ...version.entry, ...scaleRotisserieChickenStock(carcasses, version.number, vessel) }
    : glassesChoice ? { ...version.entry, ...scaleBerryKefirSmoothie(glasses) }
    : loavesChoice ? { ...version.entry, ...scaleSourdoughWhiteBread(loaves, version.number) }
    : greensEntry ?? beanBatch?.entry ?? (roastScaler && grams !== undefined && grams !== defaultPotRoastGrams
    ? { ...version.entry, ...scalePotRoast(grams, roastVersion) }
    : salmonVersion
    ? { ...version.entry, ...scaleCajunBlackenedSalmon(grams ?? salmonReferenceGrams, salmonVersion, cremaBadge ? cremaBatches : 1) }
    : oxtailScaler && grams !== undefined && grams !== oxtailReferenceGrams
    ? { ...version.entry, ...scaleKoreanOxtailSoup(grams, oxtailVersion) }
    : version.entry);
  const oxtailBatch = oxtailScaler ? oxtailBatches(grams ?? oxtailReferenceGrams) : undefined;
  const versionDate = version.publishedOn ?? version.savedAt;
  const instantPot = !entry.cookingMethod || entry.cookingMethod === "Instant Pot";
  const noPressure = entry.pressure === "Not applicable";
  const openSaute = noPressure && /^saut[eé](?:\s|$)/i.test(entry.program);
  const cookTime = cookTimeLabel(entry);
  const noCookBlend = isNoCookBlend(entry);
  // The pot row shows with more than one pot to choose from, or when the one pot is one the card
  // hasn't been cooked in. With only the 6-quart nothing is added to the card.
  const potUntested = Boolean(potCard && !potCard.cooked.includes(vessel));
  const potRow = suggestion && potCard && (pots.length > 1 || potUntested) && <>
    {pots.length > 1 && <div className="greens-presets" role="group" aria-labelledby="pot-title">
      {pots.map((id) => <button key={id} type="button" className="button secondary" aria-pressed={vessel === id}
        onClick={() => id === suggestion.id ? resetPotChoice() : setPotChoice(id)}>
        {vessels[id].short}{id === suggestion.id && <span className="pot-suggested"> · suggested</span>}
      </button>)}
    </div>}
    <p className="greens-help" role="status">{pots.length === 1
      ? `This card is worked out for the ${vessels[vessel].short}, the pot you have.`
      : vessel === suggestion.id ? suggestion.reason
      : `You picked the ${vessels[vessel].short}, and the card is worked out for it. ${suggestion.reason}`}</p>
    {potUntested && <p className="greens-help pot-untested">{[
      untestedPotNote(vessel, potCard.cooked, { pressure: !noPressure }),
      !noPressure && (entry.maxMinutes ?? entry.minutes) <= 10 ? trialCookNote(vessel, potCard.cooked) : "",
    ].filter(Boolean).join(" ")}</p>}
  </>;
  const settings: { Icon: typeof Gauge; label: string; value: string; detail?: string }[] = instantPot ? [
    { Icon: Gauge, label: "Program", value: entry.program, detail: openSaute ? "Lid off" : `${entry.mode} · ${noPressure ? "No pressure" : `${entry.pressure} pressure`}` },
    { Icon: Timer, label: "Cook time", value: cookTime, detail: openSaute ? "Start a separate timer" : "Set on the cooker" },
    ...(!noPressure || entry.release !== "Not applicable" ? [{ Icon: Wind, label: "Pressure release", value: entry.release }] : []),
    ...(entry.keepWarm !== "Not applicable" || !noPressure ? [{ Icon: Flame, label: "Keep Warm", value: entry.keepWarm, detail: entry.finish }] :
      entry.finish ? [{ Icon: Flame, label: "Finish", value: entry.finish }] : []),
  ] : [
    { Icon: Gauge, label: "Mode", value: entry.program },
    ...(entry.temperature ? [{ Icon: Thermometer, label: "Temperature", value: entry.temperature }] : []),
    { Icon: Timer, label: "Cook time", value: cookTime, detail: salmonVersion !== undefined && salmonVersion >= 3 ? "Or longer, until 145°F" : salmonVersion === 2 ? "Sheet-pan roast before broiling" : salmonVersion === 1 ? "For roughly 1-inch fillets" : undefined },
    ...(entry.finish ? [{ Icon: Clock3, label: "Finish", value: entry.finish }] : []),
  ];

  const weightIngredient = scaler?.ingredient ?? (roastScaler ? "chuck roast" : oxtailScaler ? "oxtail" : "salmon");
  const weightPresets = scaler?.presets ?? (roastScaler ? roastPresets : oxtailScaler ? oxtailPresets : salmonPresets);
  const weightFallback = scaler?.fallback ?? (roastScaler ? "5 lb" : oxtailScaler ? "original 1,955 g (4.31 lb)" : "original 1,134 g (2.5 lb)");
  const weightScaler = canScaleWeight && <section className="weight-scaler" aria-labelledby="weight-scaler-title">
    <h3 id="weight-scaler-title">Scale by {roastScaler ? "meat" : weightIngredient} weight</h3>
    <div className="greens-weight">
      <label htmlFor="recipe-weight">{scaler?.label ?? `${oxtailScaler ? "Frozen" : "Raw"} ${weightIngredient} weight`}</label>
      <div className="greens-weight-input">
        <input id="recipe-weight" type="number" inputMode="decimal" step="any" value={weightInput}
          aria-describedby="weight-unit weight-help" aria-invalid={grams === undefined}
          onChange={(event) => changeWeight(event.target.value)} />
        <span className="sr-only" id="weight-unit">{unit === "lb" ? "Weight in pounds" : "Weight in grams"}</span>
        <div className="weight-units" role="group" aria-label={`${weightIngredient} weight units`}>
          {weightUnits.map((option) => <button key={option} type="button" className="button secondary"
            aria-pressed={unit === option} onClick={() => {
              setUnit(option);
              saveWeight(weight, option);
            }}>{option}</button>)}
        </div>
      </div>
    </div>
    <div className="greens-presets" role="group" aria-label={`Preset ${weightIngredient} weights`}>
      {weightPresets[unit].map((preset) => <button key={preset} type="button" className="button secondary"
        aria-pressed={Number(weightInput) === preset} onClick={() => changeWeight(String(preset))}>
        {weightFormat.format(preset)} {unit}
      </button>)}
      <ResetButton onClick={resetScaler} />
    </div>
    <p className="greens-help" id="weight-help" role="status">{grams === undefined
      ? `Enter a weight greater than zero. Showing the ${weightFallback} batch.`
      : scaler
        ? scaler.help(grams, scalerChoice, plan, vessel)
        : roastScaler
        ? "Ingredients, servings, and directions update as you type. Spoon and cup measures are approximate."
        : oxtailScaler
          ? `Ingredients, servings, directions, and timing update as you type. Spoon and cup measures are approximate.${oxtailBatch && oxtailBatch.count > 1
            ? ` More than about 2 kg (4.4 lb) doesn’t fit in one pot, so this cooks in ${oxtailBatch.count} batches of about ${weightFormat.format(Math.round(oxtailBatch.grams))} g and the amounts below are per batch.`
            : ""}`
          : salmonVersion !== undefined && salmonVersion >= 4
            ? salmonWeightHelp(grams)
            : "Ingredient amounts below update automatically. Spoon and cup measures are approximate."}</p>
    {scaler && potRow && <div className="batch-plan">
      <h4 id="pot-title">Pot</h4>
      {potRow}
    </div>}
    {batchLimit && batches && (batches.choice || batches.count > 1) && <div className="batch-plan">
      <h4 id="batch-plan-title">Batch plan</h4>
      {batches.choice && batches.adjusted && <div className="greens-presets" role="group" aria-labelledby="batch-plan-title">
        <button type="button" className="button secondary" aria-pressed={batches.plan === "tested"}
          onClick={() => setPlan("tested")}>{batchPlanLabel("tested", batches.tested)}</button>
        <button type="button" className="button secondary" aria-pressed={batches.plan === "adjusted"}
          onClick={() => setPlan("adjusted")}>{batchPlanLabel("adjusted", batches.adjusted)}</button>
      </div>}
      <p className="greens-help" role="status">{batchPlanHelp(batchLimit, batches)}</p>
    </div>}
  </section>;

  return <article className="recipe-card" id="recipe-card" aria-labelledby="recipe-title">
    <div className="card-toolbar">
      <label className="version-select">
        <History className="version-icon" size={16} aria-hidden="true" />
        <span className="sr-only">Recipe version</span>
        <select value={version.number} onChange={(event) => onVersion(Number(event.target.value))}>
          {[...recipe.versions].reverse().map((item) => {
            const date = versionDateLabel(item);
            return <option value={item.number} key={item.number}>Version {item.number}{date && ` · ${date}`}</option>;
          })}
        </select>
        <ChevronDown className="version-chevron" size={16} aria-hidden="true" />
      </label>
      <button type="button" className="button secondary version-button" onClick={onEdit} disabled={!canSave}><Plus size={16} /> New version</button>
    </div>
    <div className={`card-intro${recipe.image ? " has-photo" : ""}`}>
      <div className="card-summary">
        <span className="category">{entry.category}</span>
        <h2 id="recipe-title">{entry.title}</h2>
        <p>{entry.description}</p>
        <div className="recipe-meta">
          <span><Clock3 size={17} /> {noCookBlend ? "No cooking" : `${cookTime} cook`}</span>
          {recipeReady && greensReady && entry.yield && <span><UsersRound size={17} /> {entry.yield}</span>}
        </div>
      </div>
      {recipe.image && <DishPhoto photo={recipe.image} />}
    </div>
    <div className="card-body">
      {glassesChoice && <section className="weight-scaler" aria-labelledby="smoothie-glasses-title">
        <h3 id="smoothie-glasses-title">How many glasses</h3>
        <div className="greens-presets" role="group" aria-label="Number of glasses">
          {smoothieGlassOptions.map((count) => <button key={count} type="button" className="button secondary"
            aria-pressed={glasses === count} onClick={() => setGlasses(count)}>{count} {count === 1 ? "glass" : "glasses"}</button>)}
          <ResetButton onClick={resetGlasses} />
        </div>
        <p className="greens-help" role="status">{smoothieGlassesHelp(glasses)}</p>
      </section>}
      {recipe.id === berryKefirSmoothieId && <SeedPremixCalculator />}
      {beanVersion && <BeanBowlControls method={beanMethod} onMethod={setBeanMethod} scaleForStorage={scaleBeansForStorage}
        onScaleForStorage={setScaleBeansForStorage} capacity={capacity} onCapacity={storageBowl ? setStorageCapacity : setBeanCapacity}
        batch={bowlBatch} weightVersion={weightVersion} vessel={vessel} weight={beanWeight} onWeight={setBeanWeight} waterGrams={beanBatch?.cookingWater}
        batches={beanBatch && !useBowl ? { count: beanBatch.count, grams: beanBatch.beansGrams } : undefined} onReset={resetBeans} />}
      {scaler?.choice && scalerChoice && <section className="weight-scaler recipe-choice" aria-labelledby="scaler-choice-title">
        <h3 id="scaler-choice-title">{scaler.choice.title}</h3>
        <div className="greens-presets" role="group" aria-labelledby="scaler-choice-title">
          {scaler.choice.options.map(({ id, label }) => <button key={id} type="button" className="button secondary"
            aria-pressed={scalerChoice === id} onClick={() => changeScalerChoice(id)}>{label}</button>)}
        </div>
        <p className="greens-help" role="status">{scaler.choice.help(scalerChoice)}</p>
      </section>}
      {(scaler || roastScaler || oxtailScaler) && weightScaler}
      {quicheChoice && <section className="weight-scaler" aria-labelledby="quiche-count-title">
        <h3 id="quiche-count-title">How many quiches</h3>
        <div className="greens-presets" role="group" aria-label="Number of quiches">
          {([1, 2] as const).map((count) => <button key={count} type="button" className="button secondary"
            aria-pressed={quiches === count} onClick={() => setQuiches(count)}>{count} {count === 1 ? "quiche" : "quiches"}</button>)}
          <ResetButton onClick={resetQuiches} />
        </div>
        <p className="greens-help" role="status">{quicheChoiceHelp(version.number)}</p>
      </section>}
      {carcassChoice && <section className="weight-scaler" aria-labelledby="carcass-count-title">
        <h3 id="carcass-count-title">How many carcasses</h3>
        <div className="greens-presets" role="group" aria-label="Number of carcasses">
          {([1, 2] as const).map((count) => <button key={count} type="button" className="button secondary"
            aria-pressed={carcasses === count} onClick={() => setCarcasses(count)}>{count} {count === 1 ? "carcass" : "carcasses"}</button>)}
          <ResetButton onClick={() => {
            resetCarcasses();
            resetPotChoice();
          }} />
        </div>
        <p className="greens-help" role="status">{carcassChoiceHelp(carcasses, version.number, vessel)}</p>
      </section>}
      {loavesChoice && <section className="weight-scaler" aria-labelledby="loaf-count-title">
        <h3 id="loaf-count-title">How many loaves</h3>
        <div className="greens-presets" role="group" aria-label="Number of loaves">
          {loafOptions.map((count) => <button key={count} type="button" className="button secondary"
            aria-pressed={loaves === count} onClick={() => setLoaves(count)}>{count} {count === 1 ? "loaf" : "loaves"}</button>)}
          <ResetButton onClick={resetLoaves} />
        </div>
        <p className="greens-help" role="status">{loafChoiceHelp(loaves, version.number)}</p>
      </section>}
      {!scaler && potRow && <section className="weight-scaler pot-only" aria-labelledby="pot-title">
        <h3 id="pot-title">Pot</h3>
        {potRow}
      </section>}
      {recipeReady && <>
      {noCookBlend ? (entry.equipment && <p className="equipment"><strong>Equipment</strong> {entry.equipment}</p>) : <section className="settings" aria-labelledby="settings-title">
        <h3 id="settings-title">{instantPot ? <CookingPot size={20} /> : <Flame size={20} />} {cookingSettingsTitle(entry)}</h3>
        <dl className={`settings-grid${openSaute ? " settings-grid-open" : ""}`}>
          {settings.map(({ Icon, label, value, detail }) => <div key={label}>
            <dt><Icon size={17} aria-hidden="true" />{label}</dt>
            <dd>{value}{detail && <small>{detail}</small>}</dd>
          </div>)}
        </dl>
        {entry.equipment && <p className="equipment"><strong>Equipment</strong> {entry.equipment}</p>}
      </section>}
      {greensVersion && <GreensCalculator version={greensVersion} vessel={vessel} greens={greens} setGreens={setGreens}
        weight={greensWeight} setWeight={setGreensWeight} onReset={() => {
          resetGreens();
          resetGreensWeight();
          resetPotChoice();
        }} />}
      {salmonVersion && weightScaler}
      {greensReady && <div className="recipe-instructions">
        <section>
          <h3 className="section-title"><ListChecks size={20} aria-hidden="true" />Ingredients</h3>
          <IngredientChecklist key={`${potCard && vessel !== defaultVesselId ? `${vessel}-` : ""}${
            greensEntry ? entry.yield : beanBatch ? `${beanMethod}-${beanBatch.beansGrams}`
            : batches ? `batch-${batches.plan}-${batches.count}-${scalerChoice ?? ""}`
            : scalerChoice ? `choice-${scalerChoice}`
            : carcassChoice ? `carcasses-${carcasses}`
            : glassesChoice ? `glasses-${glasses}`
            : loavesChoice ? `loaves-${loaves}`
            : oxtailBatch ? `oxtail-${oxtailBatch.count}-${entry.ingredients.length}` : ""}`} ingredients={entry.ingredients} />
          {entry.optionalIngredients && <>
            {cremaBadge
              ? <div className="optional-heading">
                  <h4 className="optional-ingredients" id="crema-title">Optional Cajun lime crema</h4>
                  <div className="batch-badge" role="group" aria-labelledby="crema-title">
                    {([1, 2] as const).map((batches) => <button key={batches} type="button" aria-pressed={cremaBatches === batches}
                      onClick={() => setCremaBatches(batches)}>{batches}×<span className="sr-only"> batch</span></button>)}
                  </div>
                </div>
              : <h4 className="optional-ingredients">{salmonVersion ? "Optional Cajun lime crema" : "Optional ingredients"}</h4>}
            <IngredientChecklist ingredients={entry.optionalIngredients} />
          </>}
        </section>
        <section><h3 className="section-title"><ListOrdered size={20} aria-hidden="true" />Directions</h3>
          <Directions steps={entry.steps} />
        </section>
      </div>}
      {(entry.notes || entry.change || versionDate) && <section className="cook-notes">
        <h3 className="section-title"><NotebookPen size={20} aria-hidden="true" />{noCookBlend ? "Recipe notes" : "Cooking notes"}</h3>
        {entry.notes && <p>{entry.notes}</p>}
        {(entry.change || versionDate) && <div className="version-note"><strong>Version {version.number}</strong>{versionDate && <time dateTime={versionDate}>{versionDateLabel(version)}</time>}{entry.change && <p>{entry.change}</p>}</div>}
      </section>}
      {entry.draft && <details className="source-draft"><summary>Original pasted recipe</summary><p>{entry.draft}</p></details>}
      {entry.source && <a className="recipe-source" href={entry.source} target="_blank" rel="noreferrer">
        Recipe source<ExternalLink size={15} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
      </a>}
      </>}
    </div>
  </article>;
}

function IngredientChecklist({ ingredients }: { ingredients: string[] }) {
  const groups = ingredientGroups(ingredients);
  const checklist = (lines: string[]) => <ul className="ingredients">
    {lines.map((ingredient, index) => <li key={index}><label><input type="checkbox" /><span>{ingredient}</span></label></li>)}
  </ul>;
  if (groups.every(({ title }) => !title)) return checklist(ingredients);
  return <div className="ingredient-groups">
    {groups.map(({ title, lines }, index) => <div className="ingredient-group" key={`${index}-${title}`}>
      {title && <h4>{title}</h4>}
      {checklist(lines)}
    </div>)}
  </div>;
}

/**
 * Steps with tappable ingredient mentions. Tapping one shows that stage's amounts in a small
 * popover under it, and one popover is open at a time.
 */
function Directions({ steps }: { steps: string[] }) {
  const [open, setOpen] = useState<string>();
  const list = useRef<HTMLOListElement>(null);

  useLayoutEffect(() => {
    if (!open) return;
    const place = () => {
      const trigger = list.current?.querySelector<HTMLElement>(`[aria-controls="${open}"]`);
      const popover = document.getElementById(open);
      const item = trigger?.closest("li");
      if (!trigger || !popover || !item) return;
      const fragments = trigger.getClientRects();
      const anchor = fragments[fragments.length - 1] ?? trigger.getBoundingClientRect();
      const box = item.getBoundingClientRect();
      const left = Math.min(Math.max(0, anchor.left - box.left), Math.max(0, box.width - popover.offsetWidth));
      popover.style.left = `${left}px`;
      popover.style.top = `${anchor.bottom - box.top + 4}px`;
    };
    place();
    const close = (event: PointerEvent) => {
      if (!(event.target instanceof Element) || !event.target.closest(".mention, .mention-popover")) setOpen(undefined);
    };
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      list.current?.querySelector<HTMLElement>(`[aria-controls="${open}"]`)?.focus();
      setOpen(undefined);
    };
    addEventListener("resize", place);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      removeEventListener("resize", place);
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return <ol className="steps" role="list" ref={list}>{steps.map((step, index) => {
    const parts = stepParts(step);
    return <li key={index}><span className="step-number" aria-hidden="true">{index + 1}</span><span>{parts.every((part) => "text" in part) ? step
      : parts.map((part, partIndex) => {
        if ("text" in part) return <span key={partIndex}>{part.text}</span>;
        const id = `mention-${index}-${partIndex}`;
        const toggle = () => setOpen((current) => current === id ? undefined : id);
        return <span key={partIndex}>
          <span className="mention" role="button" tabIndex={0} aria-expanded={open === id} aria-controls={id}
            onClick={toggle} onKeyDown={(event: KeyboardEvent) => {
              if (event.key !== "Enter" && event.key !== " ") return;
              event.preventDefault();
              toggle();
            }}>{part.label}</span>
          {open === id && <span className="mention-popover" id={id} role="note">
            {part.lines.map((line, lineIndex) => <span key={lineIndex}>{line}</span>)}
          </span>}
        </span>;
      })}</span></li>;
  })}</ol>;
}
