// Kitchen Perfumery — The Inspired-by Santal 33 Formula
// A bench-ready DIY perfume concentrate inspired by the dry sandalwood /
// iris / violet / cardamom / leather / cedar profile popularised by
// Santal 33. Inspired-by only: no affiliation with, or endorsement by,
// Le Labo or Estée Lauder, and no claim to reproduce their formula.
//
// Run:  node main.ts
// Writes index.html (interactive batch scaler) and formula.txt (bench
// sheet) into MAKEFUN_OUTPUT_DIR, or next to this script as a fallback.
// Node 22, zero dependencies.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type Phase = "top" | "heart" | "base";

interface Ingredient {
  name: string;
  suppliedAs: string; // realistic DIY form you actually weigh
  phase: Phase;
  pct: number; // % of the perfume concentrate, by weight
  role: string;
  source: string; // realistic small-batch sourcing
  usdPerGram: number; // rough small-bottle price of the supplied form
}

// ---------------------------------------------------------------------------
// The concentrate. Percentages are by weight of concentrate (not of the
// finished spray). Diluted materials are weighed AS SUPPLIED, which is how
// a kitchen perfumer with a 0.001 g scale actually works — no mental maths
// at the bench, and the potent materials stay safely pre-diluted.
// ---------------------------------------------------------------------------
const FORMULA: Ingredient[] = [
  // --- Top: the green, spicy opening (13%) ---
  { name: "Bergamot oil, FCF", suppliedAs: "neat, furocoumarin-free", phase: "top", pct: 6.0,
    role: "Bright citrus lift; FCF grade only, so the finished spray is not phototoxic.",
    source: "Eden Botanicals / Liberty Natural", usdPerGram: 0.35 },
  { name: "Cardamom oil (Elettaria)", suppliedAs: "neat", phase: "top", pct: 4.5,
    role: "The signature warm-green spice snap in the first minutes.",
    source: "Eden Botanicals / Mountain Rose Herbs", usdPerGram: 1.6 },
  { name: "Violet leaf absolute", suppliedAs: "neat (very thick; warm bottle in hand)", phase: "top", pct: 1.5,
    role: "Cucumber-green leafiness that reads as 'violet' before the ionones arrive.",
    source: "Liberty Natural / Perfumer's Apprentice", usdPerGram: 4.5 },
  { name: "Pink pepper CO2 extract", suppliedAs: "neat", phase: "top", pct: 1.0,
    role: "Dry sparkle that keeps the cardamom from turning sweet.",
    source: "Eden Botanicals", usdPerGram: 1.2 },

  // --- Heart: iris / violet powder over dry papyrus (29%) ---
  { name: "Methyl ionone gamma", suppliedAs: "neat aroma chemical", phase: "heart", pct: 14.0,
    role: "The violet-iris powder core; soft, woody-floral, very forgiving.",
    source: "Perfumer's Apprentice / Creating Perfume", usdPerGram: 0.18 },
  { name: "Alpha-ionone", suppliedAs: "neat aroma chemical", phase: "heart", pct: 6.0,
    role: "Brighter violet facet on top of the methyl ionone; adds lift.",
    source: "Perfumer's Apprentice", usdPerGram: 0.22 },
  { name: "Orris butter (iris pallida)", suppliedAs: "15% dilution in perfumer's alcohol", phase: "heart", pct: 5.0,
    role: "Real iris root: cool, rooty, expensive — pre-diluted so 0.30 g is weighable.",
    source: "Eden Botanicals (buy the dilution, not neat butter)", usdPerGram: 2.8 },
  { name: "Cypriol (nagarmotha) oil", suppliedAs: "neat", phase: "heart", pct: 3.0,
    role: "Dry papyrus / paper-wood effect; the bridge from iris to cedar.",
    source: "Liberty Natural / Eden Botanicals", usdPerGram: 0.55 },
  { name: "Isobutyl quinoline", suppliedAs: "1% dilution in DPG", phase: "heart", pct: 1.0,
    role: "Green leather bite. At 1% dilution the dose is tiny and controllable; never use neat.",
    source: "Perfumer's Apprentice (pre-diluted)", usdPerGram: 0.4 },

  // --- Base: creamy sandalwood, dry cedars, leather smoke (58%) ---
  { name: "Sandalwood oil, Santalum spicatum", suppliedAs: "neat (Australian)", phase: "base", pct: 18.0,
    role: "The creamy wood body. S. spicatum is the sustainable, affordable species.",
    source: "Eden Botanicals / Liberty Natural", usdPerGram: 2.4 },
  { name: "Amyris oil", suppliedAs: "neat", phase: "base", pct: 10.0,
    role: "Sandalwood extender: soft, slightly balsamic, stretches the expensive oil.",
    source: "Mountain Rose Herbs / Eden Botanicals", usdPerGram: 0.3 },
  { name: "Cedarwood, Virginia", suppliedAs: "neat", phase: "base", pct: 7.0,
    role: "Pencil-shaving dryness; half of the cedar duo.",
    source: "Liberty Natural", usdPerGram: 0.12 },
  { name: "Cedarwood, Atlas", suppliedAs: "neat", phase: "base", pct: 5.0,
    role: "Warmer, rounder cedar that keeps Virginia from smelling like a closet.",
    source: "Eden Botanicals", usdPerGram: 0.18 },
  { name: "Iso E Super", suppliedAs: "neat aroma chemical", phase: "base", pct: 8.0,
    role: "Velvety woody diffusion and the 'your skin but better' aura.",
    source: "Perfumer's Apprentice / Creating Perfume", usdPerGram: 0.15 },
  { name: "Ambroxan", suppliedAs: "10% dilution in perfumer's alcohol", phase: "base", pct: 4.0,
    role: "Mineral ambergris warmth and longevity; pre-diluted so it dissolves cleanly.",
    source: "Perfumer's Apprentice (pre-diluted)", usdPerGram: 0.9 },
  { name: "Labdanum absolute", suppliedAs: "neat (warm to pour)", phase: "base", pct: 3.0,
    role: "Resinous leather-amber depth; fixative for the whole base.",
    source: "Eden Botanicals / Liberty Natural", usdPerGram: 0.8 },
  { name: "Birch tar, rectified", suppliedAs: "neat, rectified grade ONLY", phase: "base", pct: 0.4,
    role: "A whisper of smoky leather. Rectified = low-phenol; crude birch tar is not skin-safe.",
    source: "Eden Botanicals (rectified)", usdPerGram: 0.6 },
  { name: "Ethylene brassylate", suppliedAs: "neat musk (warm to liquefy)", phase: "base", pct: 2.6,
    role: "Clean powdery musk that rounds the dry-down and holds it on skin.",
    source: "Perfumer's Apprentice", usdPerGram: 0.2 },
];

const REFERENCE = { finishedMl: 30, dilutionPct: 20 }; // 30 ml @ 20% = 6.00 g concentrate
const ETHANOL_DENSITY = 0.789; // g/ml, perfumer's alcohol approx.
const CONCENTRATE_DENSITY = 0.95; // g/ml, typical woody concentrate approx.

// --- Invariants: fail loudly rather than print a wrong bench sheet. ---
const pctSum = FORMULA.reduce((s, i) => s + i.pct, 0);
if (Math.abs(pctSum - 100) > 1e-9) {
  throw new Error(`Formula percentages sum to ${pctSum}, not exactly 100`);
}

/** Grams per ingredient for a given concentrate weight, rounded to
 *  0.001 g (a $20 milligram scale) with the rounding residue folded into
 *  the largest ingredient so the column sums EXACTLY to the target. */
function gramsFor(concentrateGrams: number): number[] {
  const raw = FORMULA.map((i) => (i.pct / 100) * concentrateGrams);
  const rounded = raw.map((g) => Math.round(g * 1000) / 1000);
  const drift = Math.round((concentrateGrams - rounded.reduce((s, g) => s + g, 0)) * 1000) / 1000;
  if (drift !== 0) {
    const biggest = raw.indexOf(Math.max(...raw));
    rounded[biggest] = Math.round((rounded[biggest] + drift) * 1000) / 1000;
  }
  const check = rounded.reduce((s, g) => s + g, 0);
  if (Math.abs(check - concentrateGrams) > 0.0005) {
    throw new Error(`Rounded grams sum to ${check}, not ${concentrateGrams}`);
  }
  return rounded;
}

const refConcentrateG = (REFERENCE.finishedMl * REFERENCE.dilutionPct) / 100; // 6.00 g
const refGrams = gramsFor(refConcentrateG);
const refCost = FORMULA.reduce((s, i, idx) => s + refGrams[idx] * i.usdPerGram, 0);

const MACERATION: [string, string][] = [
  ["Day 0", "Weigh concentrate into a clean amber glass bottle, add perfumer's alcohol, cap, shake 30 s. Label: name, date, dilution %."],
  ["Days 1–7", "Rest in a dark cupboard at room temperature. Shake gently once a day. The cardamom will shout; that is normal."],
  ["Week 2", "Smell on a paper strip, not skin. Iris powder should start to surface; birch smoke should retreat to the background."],
  ["Week 3", "If it still smells sharp/alcoholic, give it another week — do not add anything yet. Woody bases marry slowly."],
  ["Week 4", "Chill in the fridge 24 h, then filter through a coffee filter if any wax/resin haze remains. Back to room temperature before bottling."],
  ["Week 4–6", "Bottle into a spray atomiser. Best wear window starts now; it keeps smoothing for another month."],
];

const SAFETY: string[] = [
  "Dilution: stay at or below 20% concentrate for skin wear (25% absolute ceiling for a woody EDP; more is not stronger, just harsher and more irritating).",
  "Bergamot must be FCF (furocoumarin-free). Regular bergamot oil is phototoxic — never swap it in.",
  "Birch tar must be RECTIFIED grade and stays at 0.4% of concentrate (≈0.08% of the finished spray). Crude birch tar is a skin sensitiser; do not substitute.",
  "Isobutyl quinoline only as the 1% pre-dilution listed. Neat, it will bulldoze the formula and irritate skin.",
  "Patch test: one spray on the inner forearm, wait a full 24 hours. Any redness, itching or burning = do not wear it; dilute further or discard.",
  "Flammable: perfumer's alcohol and the finished spray. Keep away from flame, do not spray near candles/stove, store cool and dark.",
  "External use only. Keep away from eyes, broken skin, children and pets. Not for use during pregnancy without medical advice.",
  "Check each supplier's IFRA certificate for the current category-4 (fine fragrance) limits before selling or gifting — limits change; this sheet is a home-bench guide, not a compliance document.",
  "Use glass, not plastic, for maceration; label everything; never reuse a bottle that held anything non-cosmetic.",
];

// Materials whose supplier/IFRA limits a home perfumer should double-check
// before gifting or selling. Levels are COMPUTED from FORMULA above (never
// hard-coded here), so editing a percentage updates this table automatically.
// Third field = active fraction of the as-supplied material (1 = neat;
// isobutyl quinoline is weighed as a 1% dilution, so its active level in the
// finished spray is 1/100 of the as-supplied figure).
const CAUTION_WATCH: [string, string, number][] = [
  ["Birch tar, rectified", "Rectified (low-phenol) grade only; crude birch tar is a sensitiser. Verify the supplier's current limit for rectified birch tar.", 1],
  ["Violet leaf absolute", "Very potent green absolute; check the supplier allergen declaration and current fine-fragrance limit.", 1],
  ["Labdanum absolute", "Resin absolute; check allergen declaration (labdanum constituents) and current limit.", 1],
  ["Cardamom oil (Elettaria)", "Spice oil rich in terpenes; check allergen declaration and current limit, especially if raising the dose.", 1],
  ["Bergamot oil, FCF", "FCF (furocoumarin-free) grade only — non-FCF bergamot is phototoxic and has strict leave-on limits. Check citral/limonene/linalool allergens.", 1],
  ["Isobutyl quinoline", "Weighed ONLY as the 1% dilution in DPG listed in the formula; never neat. Active level shown is 1/100 of the as-supplied figure.", 0.01],
];

interface CautionRow {
  name: string;
  suppliedAs: string;
  pctConcentrate: number; // % of concentrate, as supplied
  pctFinished: number; // % of finished spray at REFERENCE dilution, as supplied
  pctActiveFinished: number; // % of finished spray, active material only
  note: string;
}

function cautionRows(): CautionRow[] {
  const dilutionFraction = REFERENCE.dilutionPct / 100; // 20% -> 0.20
  return CAUTION_WATCH.map(([name, note, activeFraction]) => {
    const ing = FORMULA.find((i) => i.name === name);
    if (!ing) throw new Error(`Caution-watch ingredient not in FORMULA: ${name}`);
    const pctFinished = ing.pct * dilutionFraction;
    return {
      name: ing.name,
      suppliedAs: ing.suppliedAs,
      pctConcentrate: ing.pct,
      pctFinished,
      pctActiveFinished: pctFinished * activeFraction,
      note,
    };
  });
}

const CAUTION_DISCLAIMER =
  "Check the latest IFRA standards and each supplier's IFRA certificate / allergen " +
  "declaration before gifting or selling — limits change by category and over time. " +
  "This table is a home-bench caution list, not a certification or compliance document.";

const TROUBLESHOOTING: [string, string][] = [
  ["Smells like a pencil case", "Virginia cedar is dominating. Next batch: move 2% from Virginia cedar to amyris, keep total at 100%."],
  ["Too powdery / grandma-ish", "Ionones ran long. Cut methyl ionone gamma by 3%, give it to sandalwood spicatum."],
  ["Leather turned to ashtray", "Birch tar overdose or crude grade. Halve to 0.2%, add the 0.2% to labdanum; verify 'rectified' on the label."],
  ["Fades in under 2 hours", "Macerate longer first. If still weak, raise dilution 15% → 20% before touching the concentrate ratios."],
  ["Cloudy after chilling", "Waxes from absolutes. Filter cold through a coffee filter; slight haze in the bottle is cosmetic only."],
  ["Cardamom still harsh at week 2", "Normal. Judge at week 4 on a strip; top notes integrate last in woody formulas."],
];

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const phaseLabel: Record<Phase, string> = {
  top: "Top — green spice opening",
  heart: "Heart — iris / violet / papyrus",
  base: "Base — sandalwood, cedar, leather",
};

function phaseSubtotal(phase: Phase): number {
  return FORMULA.filter((i) => i.phase === phase).reduce((s, i) => s + i.pct, 0);
}

function buildHtml(): string {
  const rows = FORMULA.map((ing, idx) => {
    const firstOfPhase = FORMULA.findIndex((i) => i.phase === ing.phase) === idx;
    const banner = firstOfPhase
      ? `<tr class="phase"><td colspan="6">${phaseLabel[ing.phase]} · ${phaseSubtotal(ing.phase).toFixed(1)}% of concentrate</td></tr>`
      : "";
    return `${banner}
      <tr>
        <td><strong>${esc(ing.name)}</strong><br><span class="muted">${esc(ing.suppliedAs)}</span></td>
        <td class="num">${ing.pct.toFixed(2)}%</td>
        <td class="num gram" data-idx="${idx}">${refGrams[idx].toFixed(3)} g</td>
        <td>${esc(ing.role)}</td>
        <td class="muted">${esc(ing.source)}</td>
        <td class="num cost" data-idx="${idx}">$${(refGrams[idx] * ing.usdPerGram).toFixed(2)}</td>
      </tr>`;
  }).join("\n");

  const list = (items: string[]) => items.map((s) => `<li>${esc(s)}</li>`).join("\n");
  const pairs = (items: [string, string][]) =>
    items.map(([a, b]) => `<tr><td class="when">${esc(a)}</td><td>${esc(b)}</td></tr>`).join("\n");

  // Data the in-page scaler needs; same numbers, recomputed live.
  const scalerData = JSON.stringify(
    FORMULA.map((i) => ({ pct: i.pct, usdPerGram: i.usdPerGram })),
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Kitchen Perfumery — Inspired-by Santal 33 Formula</title>
<style>
  :root { color-scheme: dark; --bg:#171310; --card:#221c17; --ink:#f0e6da; --muted:#b8a894;
          --accent:#d9a45b; --line:#3a3026; }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--ink);
         font:16px/1.55 Georgia, 'Times New Roman', serif; }
  main { max-width: 980px; margin: 0 auto; padding: 2.5rem 1.25rem 4rem; }
  h1 { font-size: 2.2rem; margin: 0 0 .25rem; letter-spacing: .01em; }
  h2 { color: var(--accent); margin: 2.4rem 0 .6rem; font-size: 1.35rem; }
  .sub { color: var(--muted); margin-top: 0; }
  .card { background: var(--card); border: 1px solid var(--line); border-radius: 12px;
          padding: 1.1rem 1.25rem; margin: 1rem 0; }
  table { width: 100%; border-collapse: collapse; font-size: .94rem; }
  th, td { text-align: left; padding: .5rem .55rem; border-bottom: 1px solid var(--line);
           vertical-align: top; }
  th { color: var(--accent); font-weight: 600; }
  .num { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
  .muted { color: var(--muted); font-size: .88em; }
  tr.phase td { background: #2c231a; color: var(--accent); font-weight: 700;
                letter-spacing: .04em; text-transform: uppercase; font-size: .8rem; }
  tr.total td { font-weight: 700; border-top: 2px solid var(--accent); }
  .when { white-space: nowrap; color: var(--accent); font-weight: 700; width: 8.5rem; }
  .scaler { display: flex; flex-wrap: wrap; gap: 1.25rem; align-items: end; }
  .scaler label { display: block; color: var(--muted); font-size: .85rem; margin-bottom: .3rem; }
  .scaler input { width: 8rem; padding: .5rem .6rem; border-radius: 8px; font-size: 1.05rem;
                  border: 1px solid var(--line); background: #171310; color: var(--ink); }
  .readout { font-size: 1.02rem; }
  .readout strong { color: var(--accent); }
  ul { padding-left: 1.2rem; } li { margin: .35rem 0; }
  .warn { border-left: 4px solid var(--accent); }
  footer { color: var(--muted); font-size: .88rem; margin-top: 3rem; }
  @media (max-width: 720px) { td:nth-child(4), th:nth-child(4) { display: none; } }
</style>
</head>
<body>
<main>
  <h1>Kitchen Perfumery: The Inspired-by Santal 33 Formula</h1>
  <p class="sub">Dry sandalwood, iris-violet powder, cardamom snap, a whisper of leather,
  two cedars. Weighed in grams on a milligram scale, macerated four weeks, worn at 20%.
  Inspired-by only — no affiliation with Le Labo / Estée Lauder, and this is an original
  home-bench interpretation, not their formula.</p>

  <div class="card">
    <h2 style="margin-top:0">Batch scaler</h2>
    <div class="scaler">
      <div><label for="ml">Finished spray (ml)</label>
        <input id="ml" type="number" min="5" max="500" step="5" value="${REFERENCE.finishedMl}"></div>
      <div><label for="dil">Dilution (% concentrate)</label>
        <input id="dil" type="number" min="5" max="25" step="1" value="${REFERENCE.dilutionPct}"></div>
      <p class="readout" id="readout"></p>
    </div>
    <p class="muted">Reference batch: ${REFERENCE.finishedMl} ml at ${REFERENCE.dilutionPct}% =
    <strong>${refConcentrateG.toFixed(2)} g concentrate</strong>, topped up with perfumer's
    alcohol (approx. ${((REFERENCE.finishedMl - refConcentrateG / CONCENTRATE_DENSITY)).toFixed(1)} ml,
    q.s. to ${REFERENCE.finishedMl} ml). Honest cost breakdown: concentrate ingredients
    ≈ <strong>$${refCost.toFixed(2)}</strong> + perfumer's alcohol and bottle ≈ $1.50
    = <strong>≈ $7.10 total</strong> per ${REFERENCE.finishedMl} ml. Grams below update live; the column always sums
    exactly to the concentrate weight (rounding residue folded into the sandalwood).</p>
  </div>

  <h2>The concentrate — percentages sum to exactly 100%</h2>
  <table>
    <thead><tr><th>Ingredient (as weighed)</th><th class="num">% of conc.</th>
    <th class="num">Grams</th><th>Role</th><th>Sourcing</th><th class="num">Cost</th></tr></thead>
    <tbody>
${rows}
      <tr class="total"><td>Total concentrate</td><td class="num">100.00%</td>
      <td class="num" id="gramTotal">${refConcentrateG.toFixed(3)} g</td><td></td><td></td>
      <td class="num" id="costTotal">$${refCost.toFixed(2)}</td></tr>
    </tbody>
  </table>
  <p class="muted">Weigh heaviest-first into the maceration bottle, taring between additions.
  Diluted materials (orris 15%, ambroxan 10%, isobutyl quinoline 1%) are weighed as supplied —
  that is deliberate, so potent materials stay controllable at kitchen scale. You need a
  0.001 g scale; the birch tar dose (0.024 g in the reference batch) is invisible to a kitchen
  gram scale. If you only have 0.01 g resolution, scale the batch up to 100 ml.</p>

  <h2>Maceration schedule</h2>
  <table><tbody>
${pairs(MACERATION)}
  </tbody></table>

  <h2>Patch test &amp; safety limits</h2>
  <div class="card warn"><ul>
${list(SAFETY)}
  </ul></div>

  <h2>Allergen &amp; IFRA-style caution table</h2>
  <p class="muted">Levels below are computed from the formula above at the reference
  ${REFERENCE.dilutionPct}% dilution (finished-spray % = concentrate % × ${(REFERENCE.dilutionPct / 100).toFixed(2)}).
  These are the materials to double-check against current limits first — not a pass/fail verdict.</p>
  <table>
    <thead><tr><th>Material (as weighed)</th><th class="num">% of conc.</th>
    <th class="num">% finished, as supplied</th><th class="num">% finished, active</th>
    <th>What to check</th></tr></thead>
    <tbody>
${cautionRows()
  .map(
    (r) => `      <tr><td><strong>${esc(r.name)}</strong><br><span class="muted">${esc(r.suppliedAs)}</span></td>` +
      `<td class="num">${r.pctConcentrate.toFixed(2)}%</td>` +
      `<td class="num">${r.pctFinished.toFixed(3)}%</td>` +
      `<td class="num">${r.pctActiveFinished.toFixed(3)}%</td>` +
      `<td>${esc(r.note)}</td></tr>`,
  )
  .join("\n")}
    </tbody>
  </table>
  <p class="muted">${esc(CAUTION_DISCLAIMER)}</p>

  <h2>Troubleshooting</h2>
  <table><tbody>
${pairs(TROUBLESHOOTING)}
  </tbody></table>

  <h2>What it should smell like</h2>
  <p>First five minutes: green cardamom and violet leaf over a dry citrus edge. Heart:
  cool iris-violet powder on papyrus-dry wood — the recognisable Santal silhouette. Dry-down
  (hours 2–8): creamy spicatum sandalwood and amyris, pencil-cedar dryness, labdanum-birch
  leather in the far background, clean musk and ambroxan holding it close to skin. Projection
  is intimate by design; longevity at 20% is typically 6–9 hours on skin, longer on fabric.</p>

  <footer>Original DIY formula for home bench use. Check supplier IFRA certificates before
  gifting or selling. Santal 33 is a trademark of its owner; this page is not affiliated
  with or endorsed by them.</footer>
</main>
<script>
  const DATA = ${scalerData};
  const mlEl = document.getElementById('ml');
  const dilEl = document.getElementById('dil');
  function rescale() {
    const ml = Math.min(500, Math.max(5, parseFloat(mlEl.value) || 30));
    const dil = Math.min(25, Math.max(5, parseFloat(dilEl.value) || 20));
    const conc = ml * dil / 100;
    const grams = DATA.map(d => Math.round(d.pct / 100 * conc * 1000) / 1000);
    const drift = Math.round((conc - grams.reduce((s, g) => s + g, 0)) * 1000) / 1000;
    if (drift !== 0) {
      let big = 0;
      DATA.forEach((d, i) => { if (d.pct > DATA[big].pct) big = i; });
      grams[big] = Math.round((grams[big] + drift) * 1000) / 1000;
    }
    let cost = 0;
    document.querySelectorAll('.gram').forEach(el => {
      const i = Number(el.dataset.idx);
      el.textContent = grams[i].toFixed(3) + ' g';
    });
    document.querySelectorAll('.cost').forEach(el => {
      const i = Number(el.dataset.idx);
      const c = grams[i] * DATA[i].usdPerGram;
      cost += c;
      el.textContent = '$' + c.toFixed(2);
    });
    document.getElementById('gramTotal').textContent = conc.toFixed(3) + ' g';
    document.getElementById('costTotal').textContent = '$' + cost.toFixed(2);
    const alcoholMl = Math.max(0, ml - conc / ${CONCENTRATE_DENSITY});
    document.getElementById('readout').innerHTML =
      'Concentrate <strong>' + conc.toFixed(2) + ' g</strong> + perfumer\\'s alcohol ' +
      '<strong>≈ ' + alcoholMl.toFixed(1) + ' ml</strong> (q.s. to ' + ml + ' ml) · ' +
      'ingredients ≈ <strong>$' + cost.toFixed(2) + '</strong>';
  }
  mlEl.addEventListener('input', rescale);
  dilEl.addEventListener('input', rescale);
  rescale();
</script>
</body>
</html>
`;
}

function buildBenchSheet(): string {
  const lines: string[] = [];
  lines.push("KITCHEN PERFUMERY — INSPIRED-BY SANTAL 33 (original DIY formula)");
  lines.push("No affiliation with Le Labo / Estée Lauder. Inspired-by only.");
  lines.push("");
  lines.push(
    `REFERENCE BATCH: ${REFERENCE.finishedMl} ml finished spray at ${REFERENCE.dilutionPct}% ` +
      `= ${refConcentrateG.toFixed(2)} g concentrate + perfumer's alcohol q.s. to ${REFERENCE.finishedMl} ml ` +
      `(approx. ${(REFERENCE.finishedMl - refConcentrateG / CONCENTRATE_DENSITY).toFixed(1)} ml).`,
  );
  lines.push(
    `Cost breakdown for reference batch: concentrate ingredients approx. $${refCost.toFixed(2)} ` +
      `+ perfumer's alcohol/bottle approx. $1.50 = approx. $7.10 total per ${REFERENCE.finishedMl} ml.`,
  );
  lines.push("Scale any batch: concentrate grams = finished ml x dilution% / 100; each line = pct x concentrate / 100.");
  lines.push("");
  for (const phase of ["top", "heart", "base"] as Phase[]) {
    lines.push(`${phaseLabel[phase].toUpperCase()} — ${phaseSubtotal(phase).toFixed(1)}% of concentrate`);
    FORMULA.forEach((ing, idx) => {
      if (ing.phase !== phase) return;
      lines.push(
        `  ${refGrams[idx].toFixed(3).padStart(7)} g  ${ing.pct.toFixed(2).padStart(5)}%  ` +
          `${ing.name} (${ing.suppliedAs})`,
      );
      lines.push(`           ${ing.role} Source: ${ing.source}.`);
    });
    lines.push("");
  }
  lines.push(
    `TOTAL  ${refGrams.reduce((s, g) => s + g, 0).toFixed(3)} g  100.00%  (percentages and grams both sum exactly)`,
  );
  lines.push("");
  lines.push("MACERATION");
  for (const [when, what] of MACERATION) lines.push(`  ${when}: ${what}`);
  lines.push("");
  lines.push("PATCH TEST & SAFETY LIMITS");
  for (const s of SAFETY) lines.push(`  - ${s}`);
  lines.push("");
  lines.push(
    `ALLERGEN & IFRA-STYLE CAUTION TABLE (levels computed from the formula at ${REFERENCE.dilutionPct}% dilution; ` +
      `finished % = concentrate % x ${(REFERENCE.dilutionPct / 100).toFixed(2)})`,
  );
  for (const r of cautionRows()) {
    lines.push(
      `  ${r.name} (${r.suppliedAs}): ${r.pctConcentrate.toFixed(2)}% of concentrate -> ` +
        `${r.pctFinished.toFixed(3)}% of finished spray as supplied, ` +
        `${r.pctActiveFinished.toFixed(3)}% active.`,
    );
    lines.push(`           Check: ${r.note}`);
  }
  lines.push(`  ${CAUTION_DISCLAIMER}`);
  lines.push("");
  lines.push("TROUBLESHOOTING");
  for (const [problem, fix] of TROUBLESHOOTING) lines.push(`  ${problem}: ${fix}`);
  lines.push("");
  return lines.join("\n");
}

// --- Write outputs; never crash on a read-only working directory. ---
const scriptDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || scriptDir;
try {
  mkdirSync(outDir, { recursive: true });
} catch (err) {
  console.error(`warning: cannot create output dir ${outDir}: ${String(err)}`);
}
for (const [file, content] of [
  ["index.html", buildHtml()],
  ["formula.txt", buildBenchSheet()],
] as const) {
  try {
    writeFileSync(join(outDir, file), content, "utf8");
    console.log(`wrote ${join(outDir, file)} (${content.length} bytes)`);
  } catch (err) {
    console.error(`warning: cannot write ${file} in ${outDir}: ${String(err)}`);
  }
}
console.log(
  `formula check ok: percentages sum ${pctSum.toFixed(2)}%, reference grams sum ` +
    `${refGrams.reduce((s, g) => s + g, 0).toFixed(3)} g, cost $${refCost.toFixed(2)} / ${REFERENCE.finishedMl} ml`,
);
