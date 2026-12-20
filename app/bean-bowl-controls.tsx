import {
  beanBatchLimit,
  beanBowlMaxMl,
  beanBowlMinMl,
  beanOnePot,
  creamyBeanMinutes,
  defaultBeanGrams,
  leftoverCare,
  maxBeanGrams,
  beanWaterPlans,
  pyrexCare,
  type scaleMexicanPintoBeans,
} from "../lib/mexican-pinto-beans";
import { ResetButton } from "./reset-button";

type Method = "inner-pot" | "pot-in-pot";

const presets = [
  { grams: defaultBeanGrams / 2, label: "½ lb" },
  { grams: 340, label: "¾ lb" },
  { grams: defaultBeanGrams, label: "1 lb" },
  { grams: 567, label: "1¼ lb" },
];

export function BeanBowlControls({ method, onMethod, scaleForStorage, onScaleForStorage, capacity, onCapacity, batch, weightVersion, weight, onWeight, waterGrams, batches, onReset }: {
  method: Method;
  onMethod: (method: Method) => void;
  scaleForStorage: boolean;
  onScaleForStorage: (checked: boolean) => void;
  capacity: string;
  onCapacity: (capacity: string) => void;
  batch?: ReturnType<typeof scaleMexicanPintoBeans>;
  weightVersion?: keyof typeof beanWaterPlans;
  weight: string;
  onWeight: (weight: string) => void;
  waterGrams?: number;
  /** Version 5 only: the equal batches a weight past the Half Fill limit splits into, with the dry beans in each. */
  batches?: { count: number; grams: number };
  onReset: () => void;
}) {
  const potInPot = method === "pot-in-pot";
  const plan = weightVersion && beanWaterPlans[weightVersion];
  const storageMinimum = plan && !potInPot;
  const minMl = storageMinimum ? plan.minStorageBowlMl : beanBowlMinMl;
  return <section className="bean-bowl-controls" aria-labelledby="bean-bowl-title">
    <h3 id="bean-bowl-title">Cooking vessel</h3>
    <div className="greens-presets" role="group" aria-label="Cooking vessel">
      <button type="button" className="button secondary" aria-pressed={!potInPot} onClick={() => onMethod("inner-pot")}>Stainless steel pot</button>
      <button type="button" className="button secondary" aria-pressed={potInPot} onClick={() => onMethod("pot-in-pot")}>Pot-in-pot</button>
      <ResetButton onClick={onReset} />
    </div>
    {potInPot
      ? <p>Use a solid stainless steel bowl approved for pressure cooking that fits your Instant Pot and trivet. Use Pyrex for serving or storage. <a href={pyrexCare} target="_blank" rel="noreferrer">Pyrex use and care</a></p>
      : <div className="greens-options">
        <label><input type="checkbox" checked={scaleForStorage} onChange={(event) => onScaleForStorage(event.target.checked)} /> Scale for a serving and storage bowl</label>
      </div>}
    {plan && !potInPot && !scaleForStorage && <>
      <div className="greens-weight">
        <label htmlFor="bean-weight">Dry pinto beans</label>
        <div className="greens-weight-input">
          <input id="bean-weight" type="number" inputMode="numeric" min={plan.minBeanGrams} max={weightVersion === 5 ? undefined : maxBeanGrams} step={1}
            value={weight} aria-describedby="bean-weight-unit bean-weight-help bean-weight-result" aria-invalid={waterGrams === undefined}
            onChange={(event) => onWeight(event.target.value)} />
          <span id="bean-weight-unit">grams</span>
        </div>
      </div>
      <div className="greens-presets" role="group" aria-label="Dry bean weights">
        {[{ grams: plan.minBeanGrams, label: "Minimum" }, ...presets, ...weightVersion === 5 ? [{ grams: 907, label: "2 lb" }] : []].map(({ grams, label }) => <button key={grams} type="button" className="button secondary"
          aria-pressed={Number(weight) === grams} onClick={() => onWeight(String(grams))}>{label}</button>)}
      </div>
      <p id="bean-weight-result" role="status">{waterGrams === undefined
        ? weightVersion === 5 ? `Enter a whole number of ${plan.minBeanGrams} g or more.` : `Enter a whole number from ${plan.minBeanGrams} to ${maxBeanGrams} g.`
        : <><strong>{waterGrams.toLocaleString("en-US")} g water{batches && batches.count > 1 ? " per batch" : ""}</strong> at {plan.label} US cups per pound. Cook {creamyBeanMinutes} minutes on High at any batch size.</>}</p>
      <p className="greens-help" id="bean-weight-help">The 6-quart Pro needs at least 375 mL of water. That takes {plan.minBeanGrams} g of beans at this ratio. For smaller batches, use pot-in-pot with separate water under the trivet.{weightVersion === 5 && ` One pot holds up to ${beanOnePot} of dry beans. More is split into equal batches.`}</p>
      {weightVersion === 5 && batches && batches.count > 1 && <div className="batch-plan">
        <h4 id="bean-batch-plan-title">Batch plan</h4>
        <p className="greens-help" role="status">{beanBatchLimit.reason} This weight makes {batches.count} batches of {batches.grams.toLocaleString("en-US")} g. Each batch follows the recipe as written, and the amounts below are per batch.</p>
      </div>}
    </>}
    {(potInPot || scaleForStorage) && <>
      <div className="greens-weight">
        <label htmlFor="bean-bowl-volume">{potInPot ? "Steel bowl capacity" : "Storage bowl capacity"}</label>
        <div className="greens-weight-input">
          <input id="bean-bowl-volume" type="number" inputMode="numeric" min={minMl} max={beanBowlMaxMl} step={1}
            value={capacity} aria-describedby="bean-bowl-measure bean-bowl-result" aria-invalid={!batch}
            onChange={(event) => onCapacity(event.target.value)} />
          <span>mL</span>
        </div>
      </div>
      <p className="greens-help" id="bean-bowl-measure">Measure how much water the empty bowl holds to the brim.</p>
      <p id="bean-bowl-result" role="status">{batch
        ? <><strong>{batch.beansGrams} g dry beans.</strong> {potInPot
          ? <>Start at or below <strong>{batch.halfFillMl} mL</strong> in the steel bowl, or the insert’s lower fill limit, to leave room for expansion.</>
          : batch.extraBroth ? "The steel pot needs its minimum water. Store extra broth separately if it won’t fit." : "Check the finished portion against your storage bowl before covering."}</>
        : `Enter a whole-number capacity from ${minMl.toLocaleString("en-US")} to ${beanBowlMaxMl.toLocaleString("en-US")} mL.${storageMinimum ? " For a smaller batch, choose pot-in-pot to meet the cooker's water minimum." : ""}`}</p>
      <details className="greens-rounding">
        <summary>How bowl sizing works</summary>
        <p>The estimate budgets 5 mL of starting ingredients per gram of dry beans, uses half the brim capacity, and rounds down to the nearest 5 g. Check the actual fill before pressure cooking pot-in-pot. Finished volume varies with the beans and how much broth you serve.</p>
      </details>
      <p className="greens-help">Serve a portion, then chill leftovers promptly in a shallow container. <a href={leftoverCare} target="_blank" rel="noreferrer">USDA leftover guidance</a></p>
    </>}
  </section>;
}
