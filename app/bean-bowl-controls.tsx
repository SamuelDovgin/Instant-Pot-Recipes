import {
  beanBowlMaxMl,
  beanBowlMinMl,
  leftoverCare,
  pyrexCare,
  type scaleMexicanPintoBeans,
} from "../lib/mexican-pinto-beans";

type Method = "inner-pot" | "pot-in-pot";

export function BeanBowlControls({ method, onMethod, scaleForStorage, onScaleForStorage, capacity, onCapacity, batch }: {
  method: Method;
  onMethod: (method: Method) => void;
  scaleForStorage: boolean;
  onScaleForStorage: (checked: boolean) => void;
  capacity: string;
  onCapacity: (capacity: string) => void;
  batch?: ReturnType<typeof scaleMexicanPintoBeans>;
}) {
  const potInPot = method === "pot-in-pot";
  return <section className="bean-bowl-controls" aria-labelledby="bean-bowl-title">
    <h3 id="bean-bowl-title">Cooking vessel</h3>
    <div className="greens-presets" role="group" aria-label="Cooking vessel">
      <button type="button" className="button secondary" aria-pressed={!potInPot} onClick={() => onMethod("inner-pot")}>Stainless steel pot</button>
      <button type="button" className="button secondary" aria-pressed={potInPot} onClick={() => onMethod("pot-in-pot")}>Pot-in-pot</button>
    </div>
    {potInPot
      ? <p>Use a solid stainless steel bowl approved for pressure cooking that fits your Instant Pot and trivet. Use Pyrex for serving or storage. <a href={pyrexCare} target="_blank" rel="noreferrer">Pyrex use and care</a></p>
      : <div className="greens-options">
        <label><input type="checkbox" checked={scaleForStorage} onChange={(event) => onScaleForStorage(event.target.checked)} /> Scale for a serving and storage bowl</label>
      </div>}
    {(potInPot || scaleForStorage) && <>
      <div className="greens-weight">
        <label htmlFor="bean-bowl-volume">{potInPot ? "Steel bowl capacity" : "Storage bowl capacity"}</label>
        <div className="greens-weight-input">
          <input id="bean-bowl-volume" type="number" inputMode="numeric" min={beanBowlMinMl} max={beanBowlMaxMl} step={1}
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
        : `Enter a whole-number capacity from ${beanBowlMinMl.toLocaleString("en-US")} to ${beanBowlMaxMl.toLocaleString("en-US")} mL.`}</p>
      <details className="greens-rounding">
        <summary>How bowl sizing works</summary>
        <p>The estimate budgets 5 mL of starting ingredients per gram of dry beans, uses half the brim capacity, and rounds down to the nearest 5 g. Check the actual fill before pressure cooking pot-in-pot. Finished volume varies with the beans and how much broth you serve.</p>
      </details>
      <p className="greens-help">Serve a portion, then chill leftovers promptly in a shallow container. <a href={leftoverCare} target="_blank" rel="noreferrer">USDA leftover guidance</a></p>
    </>}
  </section>;
}
