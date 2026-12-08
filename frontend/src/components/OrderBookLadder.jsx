import { useState, useEffect, useMemo } from "react";
import { useLang } from "@/context/LangContext";

/* ─────────────────────────────────────────────────────────────
   Book degli ordini sui future: oro (GC), Nasdaq 100 (NQ),
   S&P 500 (ES). Ogni 20 secondi passa al contratto successivo.

   I future hanno un book vero (CME), il forex no: per questo il
   vecchio EUR/USD è stato tolto. Resta comunque decorativo:
   prezzi e volumi sono inventati, non quotazioni reali.
   ───────────────────────────────────────────────────────────── */

const ROWS = 6;
const ROTATE_MS = 20000;
const REFRESH_MS = 2200;

// Prezzi di riferimento volutamente tondi: servono solo a dare la scala.
const BOOKS = [
  { key: "gc", code: "GC", base: 4200.0, tick: 0.1, dec: 1, vol: [4, 60], delta: [300, 900] },
  { key: "nq", code: "NQ", base: 25000.0, tick: 0.25, dec: 2, vol: [2, 35], delta: [150, 600] },
  { key: "es", code: "ES", base: 6800.0, tick: 0.25, dec: 2, vol: [60, 650], delta: [1500, 5200] },
];

const rnd = ([lo, hi]) => Math.round(lo + Math.random() * (hi - lo));
const prefersReduced = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Livelli di profondità: i volumi si aggiornano, i prezzi restano fissi. */
function useDepth(book, reduce) {
  const gen = () => Array.from({ length: ROWS * 2 }, () => rnd(book.vol));
  const [vols, setVols] = useState(gen);
  const [delta, setDelta] = useState(() => rnd(book.delta));
  const [imb, setImb] = useState(62);

  useEffect(() => {
    setVols(gen());
    setDelta(rnd(book.delta));
    if (reduce) return undefined;
    const id = setInterval(() => {
      setVols(gen());
      setDelta(rnd(book.delta));
      setImb(Math.round(52 + Math.random() * 18));
    }, REFRESH_MS);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [book, reduce]);

  return { vols, delta, imb };
}

function Sparkline({ seed }) {
  const d = useMemo(() => {
    const w = 130, h = 34, n = 26;
    let y = h * 0.62;
    const pts = [];
    for (let i = 0; i < n; i++) {
      y += Math.sin(i * 0.55 + seed) * h * 0.1 + (Math.random() - 0.52) * h * 0.13;
      y = Math.max(h * 0.12, Math.min(h * 0.88, y));
      pts.push([i * (w / (n - 1)), y]);
    }
    return pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  }, [seed]);

  return (
    <svg viewBox="0 0 130 34" preserveAspectRatio="none" className="h-[34px] flex-1 max-w-[130px]" aria-hidden="true">
      <defs>
        <linearGradient id="heroSpark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8B5CF6" stopOpacity=".38" />
          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L130 34 L0 34 Z`} fill="url(#heroSpark)" />
      <path d={d} fill="none" stroke="#A78BFA" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

export default function OrderBookLadder({ className = "" }) {
  const { t, lang } = useLang();
  const L = t.hero.ladder;
  const names = t.hero.pulse.names;
  const reduce = useMemo(prefersReduced, []);
  const locale = lang === "en" ? "en-US" : "it-IT";

  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (reduce) return undefined;
    const id = setInterval(() => setIdx((i) => (i + 1) % BOOKS.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [reduce]);

  const book = BOOKS[idx];
  const { vols, delta, imb } = useDepth(book, reduce);
  const max = book.vol[1];
  const width = (v) => `${Math.min(96, 14 + (v / max) * 80)}%`;
  const price = (n) =>
    n.toLocaleString(locale, { minimumFractionDigits: book.dec, maximumFractionDigits: book.dec, useGrouping: "always" });

  return (
    <div className={`ladder p-[22px] ${className}`} aria-hidden="true" data-testid="hero-ladder">
      <div className="flex justify-between items-center gap-3 pb-3 border-b border-[var(--line)]">
        <span className="mono text-[11px] tracking-[0.14em] uppercase text-[var(--fg-muted)] truncate">
          {book.code} · {names[book.key]} · {L.title}
        </span>
        <span className="mono shrink-0 text-[9.5px] tracking-[0.14em] uppercase text-[var(--violet-text)] border border-[var(--line)] rounded-full px-2.5 py-1">
          {t.hero.pulse.badge}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3 pt-3">
        <div className="flex gap-1.5">
          {BOOKS.map((b, i) => (
            <span key={b.key} className={`ladder-tab ${i === idx ? "on" : ""}`}>{b.code}</span>
          ))}
        </div>
        <span className="mono text-[9px] tracking-[0.14em] uppercase text-[var(--fg-dim)]">{L.contracts}</span>
      </div>
      {!reduce && (
        <div className="ladder-progress mt-2.5">
          <i key={idx} style={{ animationDuration: `${ROTATE_MS}ms` }} />
        </div>
      )}

      <div key={book.key} className="ladder-swap">
        <div className="mono grid grid-cols-[1fr_82px_1fr] text-[9px] tracking-[0.14em] uppercase text-[var(--fg-dim)] pt-3 pb-2">
          <span className="text-left">{L.bid}</span>
          <span className="text-center">{L.price}</span>
          <span className="text-right">{L.ask}</span>
        </div>

        {Array.from({ length: ROWS }, (_, i) => {
          const k = ROWS - 1 - i;
          const v = vols[k];
          return (
            <div className="ladder-row" key={`ask-${k}`}>
              <span />
              <span className="text-center text-[10.5px] text-[var(--fg-muted)]">
                {price(book.base + (ROWS - i) * book.tick)}
              </span>
              <span className="ladder-bar ask">
                <span className="ladder-fill" style={{ width: width(v) }} />
                <span className="relative z-[2] px-2 text-[10px] text-[var(--fg-muted)]">{v}</span>
              </span>
            </div>
          );
        })}

        <div className="ladder-row mid">
          <span />
          <span className="text-center leading-tight">
            <span className="block text-[13px] font-semibold text-white [text-shadow:0_0_18px_var(--violet-glow)]">
              {price(book.base)}
            </span>
            <span className="block text-[9px] tracking-[0.1em] text-[var(--violet-text)] mt-0.5">
              {L.spread} {book.tick.toLocaleString(locale)}
            </span>
          </span>
          <span />
        </div>

        {Array.from({ length: ROWS }, (_, i) => {
          const v = vols[ROWS + i];
          return (
            <div className="ladder-row" key={`bid-${i}`}>
              <span className="ladder-bar bid">
                <span className="ladder-fill" style={{ width: width(v) }} />
                <span className="relative z-[2] px-2 text-[10px] text-[var(--fg-muted)]">{v}</span>
              </span>
              <span className="text-center text-[10.5px] text-[var(--fg-muted)]">
                {price(book.base - (i + 1) * book.tick)}
              </span>
              <span />
            </div>
          );
        })}

        <div className="mt-4 pt-4 border-t border-[var(--line)] flex justify-between items-end gap-4">
          <div>
            <span className="mono block text-[9px] tracking-[0.14em] uppercase text-[var(--fg-dim)] mb-1.5">{L.delta}</span>
            <span className="mono text-[13px] text-[var(--up)]">+{delta.toLocaleString(locale, { useGrouping: "always" })}</span>
          </div>
          <div>
            <span className="mono block text-[9px] tracking-[0.14em] uppercase text-[var(--fg-dim)] mb-1.5">{L.imbalance}</span>
            <span className="mono text-[13px] text-[var(--fg)]">{imb} / {100 - imb}</span>
          </div>
          <Sparkline seed={idx} />
        </div>
      </div>
    </div>
  );
}
