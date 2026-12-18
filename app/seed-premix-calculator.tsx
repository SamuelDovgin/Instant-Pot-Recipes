"use client";

import { berryKefirSmoothieId, scaleSeedPremix, seedPremixReferenceGrams, type SeedPremixRatio } from "../lib/berry-kefir-smoothie";
import { formatGrams } from "../lib/weight";
import { useRecipeSetting } from "./use-recipe-setting";

const presets = [350, seedPremixReferenceGrams, 1000];

export function SeedPremixCalculator() {
  const [ratio, setRatio, resetRatio] = useRecipeSetting<SeedPremixRatio>(
    `${berryKefirSmoothieId}:premix-ratio`, "proposed",
    (value): value is SeedPremixRatio => value === "proposed" || value === "original",
  );
  const [weight, setWeight, resetWeight] = useRecipeSetting(
    `${berryKefirSmoothieId}:premix-weight`, String(seedPremixReferenceGrams),
    (value): value is string => typeof value === "string" && Number.isSafeInteger(Number(value)) && Number(value) > 0,
  );
  const grams = Number(weight);
  const amounts = scaleSeedPremix(grams, ratio);

  return <section className="weight-scaler" aria-labelledby="seed-premix-title">
    <h3 id="seed-premix-title">Seed premix calculator</h3>
    <div className="greens-presets" role="group" aria-label="Seed blend">
      <button type="button" className="button secondary" aria-pressed={ratio === "proposed"} onClick={() => setRatio("proposed")}>New blend</button>
      <button type="button" className="button secondary" aria-pressed={ratio === "original"} onClick={() => setRatio("original")}>Original (July)</button>
    </div>
    {ratio === "original" && <p className="greens-help">The July 13, 2026 scoop used 1 tbsp chia, 1 tbsp hemp hearts, and 1 tsp ground flaxseed.</p>}
    <div className="greens-weight">
      <label htmlFor="seed-premix-weight">Total premix weight</label>
      <div className="greens-weight-input">
        <input id="seed-premix-weight" type="number" inputMode="numeric" min={1} step={1}
          value={weight} aria-describedby="seed-premix-unit" aria-invalid={!amounts}
          onChange={(event) => setWeight(event.target.value)} />
        <span id="seed-premix-unit">grams</span>
      </div>
    </div>
    <div className="greens-presets" role="group" aria-label="Preset premix weights">
      {presets.map((preset) => <button key={preset} type="button" className="button secondary"
        aria-pressed={grams === preset} onClick={() => setWeight(String(preset))}>{formatGrams(preset)}</button>)}
      <button type="button" className="button secondary" onClick={() => {
        resetWeight();
        resetRatio();
      }}>Reset to defaults</button>
    </div>
    <div aria-live="polite" aria-atomic="true">
      {amounts ? <dl className="settings-grid seed-premix-amounts">
        {amounts.map(({ name, grams: amount, percent }) => <div key={name}>
          <dt>{name}</dt>
          <dd>{formatGrams(amount)}<small>{percent}% by weight</small></dd>
        </div>)}
      </dl> : <p className="greens-help">Enter a positive whole number of grams.</p>}
    </div>
    <p className="greens-help">Weigh and stir the seeds together, then refrigerate in an airtight container. Stir again before scooping.</p>
  </section>;
}
