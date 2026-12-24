"use client";

import { useState } from "react";
import { Copy } from "lucide-react";
import { gramText } from "../lib/kitchen-measures";
import { formatGrams } from "../lib/weight";
import { formatScaledGreensRecipe, greensOptions, greensRoundsSummary, scaleGreensSeasoning, soybeanCleaning, soybeanCooking, type Greens, type GreensRecipeVersion } from "../lib/sesame-garlic-greens";
import type { VesselId } from "../lib/vessels";
import { ResetButton } from "./reset-button";

const presets = [100, 150, 200, 250, 300, 500, 1000];
const options = Object.keys(greensOptions) as Greens[];

export function GreensCalculator({ version, vessel, greens, setGreens, weight, setWeight, onReset }: {
  version: GreensRecipeVersion;
  /** The pot the card is worked out for, so the copied recipe is the card on screen. */
  vessel?: VesselId;
  greens: Greens;
  setGreens: (greens: Greens) => void;
  weight: string;
  setWeight: (weight: string) => void;
  onReset: () => void;
}) {
  const [copyStatus, setCopyStatus] = useState<"copied" | "manual">();
  const grams = Number(weight);
  const valid = grams > 0 && Number.isSafeInteger(Math.ceil(grams));
  const seasoning = valid ? scaleGreensSeasoning(greens, grams, version) : [];

  function changeWeight(value: string) {
    setWeight(value);
    setCopyStatus(undefined);
  }

  async function copyRecipe() {
    try {
      await navigator.clipboard.writeText(formatScaledGreensRecipe(greens, grams, version, vessel));
      setCopyStatus("copied");
    } catch {
      setCopyStatus("manual");
    }
  }

  return <section className="greens-calculator" aria-labelledby="greens-calculator-title">
    <h3 id="greens-calculator-title">Greens calculator</h3>
    <fieldset className="greens-options">
      <legend>Type of greens</legend>
      {options.filter((option) => version >= 5 || option !== "soybean").map((option) => <label key={option}>
        <input type="radio" name="greens-type" value={option} checked={greens === option}
          onChange={() => { setGreens(option); setCopyStatus(undefined); }} />
        {greensOptions[option].name}
      </label>)}
    </fieldset>
    {greens === "soybean" && <details className="greens-rounding">
      <summary>How to clean soybean sprouts</summary>
      <ol>{soybeanCleaning.map((step) => <li key={step}>{step}</li>)}</ol>
    </details>}
    <div className="greens-weight">
      <div>
        <label htmlFor="greens-weight">Weight of greens</label>
        <p id="greens-weight-help">{greens === "soybean"
          ? "For your 150 g dry seed batch, enter the weight of the harvested sprouts after rinsing and draining, before cooking."
          : "Raw, before blanching"}</p>
      </div>
      <div className="greens-weight-input">
        <input type="number" id="greens-weight" inputMode="decimal" step="any" value={weight}
          aria-describedby="greens-weight-help greens-weight-unit" aria-invalid={!valid}
          onChange={(event) => changeWeight(event.target.value)} />
        <span id="greens-weight-unit">grams</span>
      </div>
    </div>
    <div className="greens-presets" role="group" aria-label="Preset weights">
      {presets.map((preset) => <button key={preset} type="button" className="button secondary"
        aria-pressed={grams === preset} onClick={() => changeWeight(String(preset))}>{preset} g</button>)}
      <ResetButton onClick={() => {
        onReset();
        setCopyStatus(undefined);
      }} />
    </div>
    {valid ? <>
      <dl className="greens-summary" aria-live="polite">
        <div><dt>Raw greens</dt><dd>{formatGrams(grams)}</dd></div>
        <div><dt>Suggested boiling time</dt><dd>{greensOptions[greens].boil}</dd></div>
        {version >= 6 && <div><dt>Blanching</dt><dd>{greensRoundsSummary(grams)}</dd></div>}
      </dl>
      <p className="greens-help">{greens === "soybean" ? soybeanCooking
        : "Time the blanch once the water returns to a rolling boil. Start with 3 minutes and cook until thoroughly tender."}</p>
      <table>
        <caption className="sr-only">Seasonings for {formatGrams(grams)} of {greensOptions[greens].name.toLowerCase()}</caption>
        <thead><tr><th scope="col">Ingredient</th><th scope="col">Grams</th><th scope="col">Rounded measure</th></tr></thead>
        <tbody>{seasoning.map(({ name, grams: amount, measure }) => <tr key={name}>
          <th scope="row">{name}</th><td>{version >= 6 ? gramText(amount) : formatGrams(amount)}</td><td>{measure}</td>
        </tr>)}</tbody>
      </table>
      <p className="greens-help">{version >= 2
        ? "Liquid weights and kitchen measures are approximate. Weigh salt and MSG for accuracy and adjust to taste after mixing."
        : "Spoon and clove measures are approximate. Weigh the seasonings for accuracy, especially the salt and MSG."}
        {version >= 4 && " Taste the dressed greens before adding the optional rice vinegar."}
      </p>
      <div className="greens-actions">
        <button type="button" className="button secondary" onClick={() => void copyRecipe()}><Copy size={17} aria-hidden="true" /> Copy scaled recipe</button>
        <span role="status">{copyStatus === "copied" ? "Copied to clipboard." : copyStatus === "manual" ? "Select and copy the recipe below." : ""}</span>
      </div>
      {copyStatus === "manual" && <textarea aria-label="Scaled recipe to copy" readOnly rows={8}
        value={formatScaledGreensRecipe(greens, grams, version, vessel)} onFocus={(event) => event.currentTarget.select()} />}
      <details className="greens-rounding">
        <summary>Automatic rounding rules</summary>
        <dl>
          <div><dt>Less than 1 tsp</dt><dd>Nearest ⅛ tsp</dd></div>
          <div><dt>1 tsp or more</dt><dd>Nearest ¼ tsp</dd></div>
          <div><dt>Tablespoons</dt><dd>Nearest ¼ tbsp</dd></div>
          <div><dt>Garlic cloves</dt><dd>Nearest ½ clove</dd></div>
          <div><dt>Very small amounts</dt><dd>Small pinch</dd></div>
          <div><dt>Grams</dt><dd>{version >= 6 ? "Nearest 0.1 g below 20 g, whole grams from 20 g" : "Nearest 0.01 g"}</dd></div>
        </dl>
      </details>
    </> : <p className="greens-help" role="status">Enter a positive weight in grams.</p>}
  </section>;
}
