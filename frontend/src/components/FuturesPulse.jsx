import { useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "@/context/LangContext";

/* ─────────────────────────────────────────────────────────────
   Tre future che si muovono: oro, Nasdaq 100, S&P 500.

   È SOLO decorazione. I movimenti sono una passeggiata casuale
   generata nel browser: niente prezzi, niente "live", e una riga
   in fondo che lo dice. Sostituisce il vecchio book EUR/USD
   (sul forex un book centralizzato non esiste).
   ───────────────────────────────────────────────────────────── */

const W = 200;          // larghezza del grafico (unità SVG)
const H = 44;           // altezza del grafico
const POINTS = 46;      // punti visibili
const STEP_MS = 1100;   // ogni quanto nasce un punto nuovo
const STEP_X = W / (POINTS - 1);

const ASSETS = [
  { key: "gc", code: "GC", vol: 0.055, drift: 0.001 },
  { key: "nq", code: "NQ", vol: 0.085, drift: 0.0015 },
  { key: "es", code: "ES", vol: 0.06, drift: 0.001 },
];

const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Passo successivo in %, con un richiamo verso lo zero per restare in ±1,6%. */
function nextValue(v, { vol, drift }) {
  const pull = -v * 0.035;
  const shock = (Math.random() + Math.random() + Math.random() - 1.5) * vol * 1.4;
  return Math.max(-1.6, Math.min(1.6, v + drift + pull + shock));
}

function seedSeries(asset) {
  const out = [];
  let v = (Math.random() - 0.5) * 1.2;
  for (let i = 0; i < POINTS; i++) {
    v = nextValue(v, asset);
    out.push(v);
  }
  return out;
}

const fmtPct = (v, locale) =>
  `${v >= 0 ? "+" : "−"}${Math.abs(v).toLocaleString(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`;

/**
 * Una riga: nome, grafico che scorre in continuo, variazione %.
 * Il grafico è disegnato a ogni frame via ref, senza re-render React;
 * lo stato React cambia solo una volta per passo (la percentuale).
 */
function PulseRow({ asset, name, locale, reduce }) {
  const series = useRef(seedSeries(asset));
  const next = useRef(nextValue(series.current[POINTS - 1], asset));
  const scale = useRef(null);
  const lineRef = useRef(null);
  const areaRef = useRef(null);
  const dotRef = useRef(null);
  const haloRef = useRef(null);
  const [pct, setPct] = useState(series.current[POINTS - 1]);
  const gradId = `fp-grad-${asset.key}`;

  useEffect(() => {
    let raf;
    let start = performance.now();

    const draw = (p) => {
      const s = series.current;
      const tip = s[POINTS - 1] + (next.current - s[POINTS - 1]) * p;
      const all = [...s, tip];

      // Scala verticale "morbida": insegue min/max senza scatti.
      let lo = Math.min(...all), hi = Math.max(...all);
      const pad = Math.max(0.12, (hi - lo) * 0.18);
      lo -= pad; hi += pad;
      if (!scale.current) scale.current = { lo, hi };
      scale.current.lo += (lo - scale.current.lo) * 0.06;
      scale.current.hi += (hi - scale.current.hi) * 0.06;
      const { lo: L, hi: Hh } = scale.current;
      const y = (v) => H - ((v - L) / (Hh - L)) * H;

      // La punta resta sul bordo destro, la storia scorre a sinistra.
      let d = "";
      for (let i = 0; i < POINTS; i++) {
        const x = W - (POINTS - 1 - i + p) * STEP_X;
        d += `${i ? "L" : "M"}${x.toFixed(2)} ${y(s[i]).toFixed(2)} `;
      }
      const ty = y(tip);
      d += `L${W} ${ty.toFixed(2)}`;

      lineRef.current?.setAttribute("d", d);
      areaRef.current?.setAttribute("d", `${d} L${W} ${H} L${(-STEP_X).toFixed(2)} ${H} Z`);
      dotRef.current?.setAttribute("cy", ty.toFixed(2));
      haloRef.current?.setAttribute("cy", ty.toFixed(2));
    };

    if (reduce) {
      draw(0);
      return undefined;
    }

    const frame = (now) => {
      let p = (now - start) / STEP_MS;
      if (p >= 1) {
        series.current = [...series.current.slice(1), next.current];
        next.current = nextValue(next.current, asset);
        start = now;
        p = 0;
        setPct(series.current[POINTS - 1]);
      }
      draw(p);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [asset, reduce]);

  const up = pct >= 0;
  const color = up ? "var(--up)" : "var(--down)";

  return (
    <div className="fp-row" data-testid={`futures-pulse-${asset.key}`}>
      <div className="min-w-0">
        <span className="mono block text-[12px] font-semibold tracking-[0.08em] text-white">{asset.code}</span>
        <span className="block text-[11px] text-[var(--fg-muted)] truncate">{name}</span>
      </div>

      <div className="fp-plot">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="fp-chart" aria-hidden="true">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity=".26" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path ref={areaRef} fill={`url(#${gradId})`} />
        <path ref={lineRef} fill="none" stroke={color} strokeWidth="1.5" strokeLinejoin="round"
              vectorEffect="non-scaling-stroke" className="fp-line" style={{ color }} />
      </svg>

      {/* Il punto sta fuori dall'SVG deformato, così resta tondo. */}
      <svg viewBox={`0 0 10 ${H}`} preserveAspectRatio="none" className="fp-tip" aria-hidden="true">
        <circle ref={haloRef} cx="0" r="5" fill={color} opacity=".18" className="pulse-dot" />
        <circle ref={dotRef} cx="0" r="2.4" fill={color} />
      </svg>
      </div>

      <span className="mono fp-pct" style={{ color }}>{fmtPct(pct, locale)}</span>
    </div>
  );
}

export default function FuturesPulse({ className = "" }) {
  const { t, lang } = useLang();
  const P = t.hero.pulse;
  const reduce = useMemo(prefersReduced, []);
  const locale = lang === "en" ? "en-GB" : "it-IT";

  return (
    <div className={`ladder p-[22px] ${className}`} data-testid="futures-pulse">
      <div className="flex justify-between items-center pb-4 mb-1 border-b border-[var(--line)]">
        <span className="mono text-[11px] tracking-[0.14em] uppercase text-[var(--fg-muted)]">{P.title}</span>
        <span className="mono text-[9.5px] tracking-[0.14em] uppercase text-[var(--violet-text)] border border-[var(--line)] rounded-full px-2.5 py-1">
          {P.badge}
        </span>
      </div>

      {ASSETS.map((a) => (
        <PulseRow key={a.key} asset={a} name={P.names[a.key]} locale={locale} reduce={reduce} />
      ))}

      <p className="mono mt-3 pt-3 border-t border-[var(--line)] text-[9px] leading-[1.6] tracking-[0.12em] uppercase text-[var(--fg-dim)]">
        {P.note}
      </p>
    </div>
  );
}
