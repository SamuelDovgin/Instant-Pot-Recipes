"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { ClipboardPaste, X } from "lucide-react";
import { saveBrowserRecipe } from "../lib/browser-recipes";
import { parseDraft } from "../lib/paste";
import { categories, cookingMethods, cookingSettingsTitle, entrySchema, modes, pressures, warmOptions, type Entry, type SaveResult } from "../lib/recipes";

export function Modal({ label, onClose, children, className = "" }: {
  label: string; onClose: () => void; children: ReactNode; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return <dialog ref={ref} aria-labelledby="dialog-title" className={`modal ${className}`} onCancel={(event) => { event.preventDefault(); onClose(); }}>
    <header className="modal-heading">
      <h2 id="dialog-title">{label}</h2>
      <button type="button" className="icon-button" onClick={onClose} aria-label="Close"><X size={21} /></button>
    </header>
    {children}
  </dialog>;
}

export type EditorState = { id: string; expectedVersion: number; entry?: Entry };

export function RecipeEditor({ editor, browserStorage, onClose, onSaved }: {
  editor: EditorState; browserStorage: boolean; onClose: () => void; onSaved: (result: SaveResult) => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [pasteStatus, setPasteStatus] = useState("");
  const [openPaste, setOpenPaste] = useState(false);
  const current = editor.entry;
  const [cookingMethod, setCookingMethod] = useState<NonNullable<Entry["cookingMethod"]>>(current?.cookingMethod ?? "Instant Pot");
  const instantPot = cookingMethod === "Instant Pot";
  const title = editor.expectedVersion ? `New version · Version ${editor.expectedVersion + 1}` : "New recipe";

  function fillDraft() {
    const form = formRef.current;
    const paste = form?.elements.namedItem("draft");
    if (!(paste instanceof HTMLTextAreaElement) || !form) return;
    const parsed = parseDraft(paste.value);
    let filled = 0;
    for (const [key, value] of Object.entries(parsed)) {
      const field = form.elements.namedItem(key);
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement) {
        if (!field.value && value.length <= (field instanceof HTMLSelectElement ? Infinity : field.maxLength === -1 ? Infinity : field.maxLength)) {
          field.value = value;
          filled++;
        }
      }
    }
    setPasteStatus(filled ? "Filled the empty fields I could match. Check the settings and ingredient measurements before saving." : "No empty fields matched. Your pasted text will stay with this recipe.");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const form = event.currentTarget;
    const fields = new FormData(form);
    const field = (name: string) => String(fields.get(name) ?? "");
    const lines = (name: string) => field(name).split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    const optionalIngredients = lines("optionalIngredients");
    const temperature = field("temperature").trim();
    const maxMinutes = field("maxMinutes");
    for (const name of ["optionalIngredients", "temperature", "maxMinutes"]) fields.delete(name);
    const checked = entrySchema.safeParse({
      ...Object.fromEntries(fields),
      ...(!instantPot ? { cookingMethod, mode: "Custom", pressure: "Not applicable", release: "Not applicable", keepWarm: "Not applicable" } : {}),
      ...(temperature ? { temperature } : {}),
      ...(maxMinutes ? { maxMinutes: Number(maxMinutes) } : {}),
      ...(optionalIngredients.length ? { optionalIngredients } : {}),
      minutes: Number(field("minutes")),
      ingredients: lines("ingredients"),
      steps: lines("steps"),
    });
    if (!checked.success) {
      const key = String(checked.error.issues[0]?.path[0] ?? "");
      const input = form.elements.namedItem(key);
      if (input instanceof HTMLElement) input.focus();
      setError(key === "maxMinutes" ? "The upper cook time must be greater than the starting cook time."
        : `Check ${key === "yield" ? "the batch size" : key === "source" ? "the source URL" : key || "the recipe fields"}. Each ingredient or step should be on its own line.`);
      return;
    }

    setSaving(true);
    try {
      if (browserStorage) {
        onSaved(await saveBrowserRecipe(editor.id, editor.expectedVersion, checked.data));
        return;
      }
      const response = await fetch("/api/recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editor.id, expectedVersion: editor.expectedVersion, entry: checked.data }),
      });
      if (response.redirected || response.status === 401) throw new Error("Your sign-in expired. Copy your draft before signing in again.");
      if (!response.ok) {
        const result = await response.json().catch(() => ({})) as { error?: string };
        throw new Error(result.error || "The diary could not save this recipe. Try again.");
      }
      onSaved(await response.json() as SaveResult);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The diary could not save this recipe. Try again.");
    } finally {
      setSaving(false);
    }
  }

  return <Modal label={title} onClose={() => { if (!saving) onClose(); }} className="editor-modal">
    <form ref={formRef} onSubmit={save}>
      <div className="modal-body editor-fields">
        <button type="button" className="button secondary paste-toggle" aria-expanded={openPaste} aria-controls="paste-draft" onClick={() => setOpenPaste(!openPaste)}>
          <ClipboardPaste size={17} /> Paste a recipe
        </button>
        <div id="paste-draft" className="paste-panel" hidden={!openPaste}>
          <label>Recipe text
            <textarea name="draft" rows={6} maxLength={20000} defaultValue={current?.draft} placeholder={"Title: Hard-boiled eggs\nCook time: 5 min\nIngredients:\n- 6 large eggs\nInstructions:\n1. Add water and set the trivet inside."} />
          </label>
          <div className="paste-actions">
            <button type="button" className="button secondary" onClick={fillDraft}>Fill empty fields</button>
            <p aria-live="polite">{pasteStatus || "Paste a ChatGPT recipe or your own notes. The original text is saved with the card."}</p>
          </div>
        </div>
        <div className="form-grid">
          <label className="span-two">Recipe name <input name="title" maxLength={100} defaultValue={current?.title} required placeholder="e.g. Hard-boiled eggs" /></label>
          <label>Category <select name="category" defaultValue={current?.category ?? ""} required><option value="" disabled>Select a category</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
          <label>Batch size <input name="yield" maxLength={80} defaultValue={current?.yield} placeholder="e.g. 6 eggs" /></label>
          <label className="span-two">Description <textarea name="description" rows={2} maxLength={500} defaultValue={current?.description} required placeholder="What is it like, and how do you use it?" /></label>
          <label>Cooking method <select value={cookingMethod} onChange={(event) => setCookingMethod(event.target.value as typeof cookingMethod)}>
            {cookingMethods.map((method) => <option key={method}>{method}</option>)}
          </select></label>
        </div>
        <fieldset>
          <legend>{cookingSettingsTitle({ cookingMethod })}</legend>
          <div className="form-grid">
            <label>{instantPot ? "Program or button" : "Program or mode"} <input name="program" maxLength={80} defaultValue={current?.program} required placeholder={instantPot ? "e.g. Pressure Cook / Manual" : "e.g. Convection"} /></label>
            {instantPot ? <>
              <Choice title="Custom or preset" name="mode" options={modes} value={current?.mode} />
              <Choice title="Pressure" name="pressure" options={pressures} value={current?.pressure} />
              <Choice title="Keep Warm" name="keepWarm" options={warmOptions} value={current?.keepWarm} />
            </> : <label>Temperature <input name="temperature" maxLength={40} defaultValue={current?.temperature} placeholder="e.g. 425°F" /></label>}
            <label>Cook time (minutes) <input name="minutes" type="number" inputMode="numeric" min={0} max={1440} step={1} defaultValue={current?.minutes} required placeholder="e.g. 5" /></label>
            <label>Upper cook time (optional) <input name="maxMinutes" type="number" inputMode="numeric" min={1} max={1440} step={1} defaultValue={current?.maxMinutes} placeholder="Minutes, for a range" /></label>
            {instantPot && <label>Release method <input name="release" maxLength={180} defaultValue={current?.release} required placeholder="e.g. 5 min natural, then quick" /></label>}
            <label>After cooking <input name="finish" maxLength={180} defaultValue={current?.finish} placeholder="e.g. 5 min in an ice bath" /></label>
            <label className={instantPot ? "span-two" : undefined}>Equipment or model <input name="equipment" maxLength={180} defaultValue={current?.equipment} placeholder="e.g. Trivet, 6-quart Duo" /></label>
          </div>
        </fieldset>
        <div>
          <label>Ingredients <textarea name="ingredients" rows={4} defaultValue={current?.ingredients.join("\n")} required aria-describedby="ingredient-measurement-hint" placeholder={"## Sauce\n237 g (1 US cup) water\nAbout 2 g (1 tsp) ground cumin\nAbout 0.15 g (1 dried bay leaf)"} /></label>
          <p className="field-hint" id="ingredient-measurement-hint">One ingredient per line, grams first, then cups, spoons, or a count. Butter and spices also get teaspoons or tablespoons. Start a stage group with a line like ## Sauce.</p>
        </div>
        {(!instantPot || current?.optionalIngredients) && <label>Optional ingredients <textarea name="optionalIngredients" rows={2} defaultValue={current?.optionalIngredients?.join("\n")} placeholder="One ingredient per line" /></label>}
        <label>Directions <textarea name="steps" rows={5} defaultValue={current?.steps.join("\n")} required placeholder={"One step per line. {{the butter|28 g (2 tbsp) unsalted butter}} shows its amount when tapped."} /></label>
        <label>Cooking notes <textarea name="notes" maxLength={2000} rows={3} defaultValue={current?.notes} placeholder="What worked, or what to try next?" /></label>
        {editor.expectedVersion ? <label>What changed in this version? <textarea name="change" maxLength={500} rows={2} placeholder="e.g. Reduced the cooking time by one minute" /></label> : <input type="hidden" name="change" value="" />}
        <label>Source URL <input name="source" type="url" maxLength={500} defaultValue={current?.source} placeholder="https://…" /></label>
      </div>
      <footer className="modal-footer">
        {error && <p role="alert" className="form-error">{error}</p>}
        <div>
          <button type="button" className="button secondary" disabled={saving} onClick={onClose}>Cancel</button>
          <button type="submit" className="button primary" disabled={saving}>{saving ? "Saving…" : editor.expectedVersion ? "Save new version" : "Save recipe"}</button>
        </div>
      </footer>
    </form>
  </Modal>;
}

function Choice({ title, name, options, value }: { title: string; name: string; options: readonly string[]; value?: string }) {
  return <label>{title}<select name={name} defaultValue={value ?? ""} required>
    <option value="" disabled>Choose a setting</option>
    {options.map((option) => <option key={option}>{option}</option>)}
  </select></label>;
}
