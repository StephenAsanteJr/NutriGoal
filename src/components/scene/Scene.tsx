"use client";

import { useEffect, useRef, useState } from "react";
import type { ViewName } from "./framing";

type Kind = { kind: "valley"; view: ViewName; plane?: boolean } | { kind: "street" | "office"; span: number };
type Props = Kind & {
  /** still picture shown first, and always on phones, with reduced motion, or without WebGL */
  poster: string;
  posterTall?: string;
  className?: string;
  priority?: boolean;
  /** show the "Pause motion" button (one per page is enough) */
  control?: boolean;
};
type Engine = { render: (t: number) => void; resize: () => void; pointer: (x: number, y: number) => void; dispose: () => void; scroll?: (v: number) => void; quality?: (q: number) => void };

const START = 5.5; // the moment shown in the still, so the live scene takes over without a jump
const listeners = new Set<(paused: boolean) => void>();
let paused = false;
const setAllPaused = (v: boolean) => { paused = v; document.documentElement.classList.toggle("motion-paused", v); listeners.forEach((l) => l(v)); };

/** Phones and low-power devices keep the still: it looks the same and saves battery and data. */
function canRunLive() {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
  return !matchMedia("(prefers-reduced-motion: reduce)").matches && matchMedia("(hover: hover) and (min-width: 900px)").matches
    && !nav.connection?.saveData && (nav.hardwareConcurrency ?? 8) >= 4 && (nav.deviceMemory ?? 8) >= 4;
}

/**
 * A decorative scene behind page content. The server sends a still picture; on capable computers the live WebGL
 * version loads after the page is ready, draws only while visible, and lowers its own resolution if it runs slowly.
 */
export function Scene(props: Props) {
  const { poster, posterTall, className = "", priority, control, kind } = props;
  const view = props.kind === "valley" ? props.view : null, plane = props.kind === "valley" ? props.plane : undefined, span = props.kind === "valley" ? 0 : props.span;
  const box = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [stopped, setStopped] = useState(false);

  useEffect(() => {
    listeners.add(setStopped);
    return () => { listeners.delete(setStopped); };
  }, []);

  useEffect(() => {
    const host = box.current;
    if (!host || !canRunLive()) return;
    let engine: Engine | null = null, raf = 0, gone = false, visible = false, clock = START, last = 0, slow = 0, quality = 1, shown = false;
    const canvas = document.createElement("canvas");
    canvas.className = "scene-canvas";
    canvas.setAttribute("aria-hidden", "true");

    const fail = () => { cancelAnimationFrame(raf); raf = 0; setLive(false); engine?.dispose(); engine = null; canvas.remove(); };
    const tick = (now: number) => {
      raf = 0;
      if (!engine || gone || !visible || document.hidden || paused) { last = 0; return; }
      raf = requestAnimationFrame(tick);
      const dt = now - last;
      if (last && dt < 30) return; // 30 frames a second is plenty for slow light and saves power
      if (last) {
        clock += Math.min(dt, 100) / 1000;
        slow = dt > 48 ? slow + 1 : Math.max(0, slow - 0.5);
        if (slow > 24) { slow = 0; quality *= 0.75; if (quality < 0.45 || !engine.quality) return fail(); engine.quality(quality); }
      }
      last = now;
      try { engine.render(clock); } catch { return fail(); }
      if (!shown) { shown = true; canvas.classList.add("is-on"); setLive(true); }
    };
    const wake = () => { if (!raf && engine && visible && !document.hidden && !paused) raf = requestAnimationFrame(tick); };

    const start = async () => {
      if (engine || gone) return;
      host.appendChild(canvas);
      try {
        if (kind === "valley") {
          const [{ createValley }, { VIEWS }] = await Promise.all([import("./valley"), import("./framing")]);
          if (gone) return;
          engine = await createValley(canvas, { framing: VIEWS[view!], plane, maxPixels: 1.25e6 });
        } else {
          const { createFacade } = await import("./facade");
          if (gone) return;
          engine = createFacade(canvas, kind, span);
        }
        if (gone) { engine.dispose(); return; }
        wake();
      } catch { fail(); }
    };
    const later = (f: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(f, { timeout: 2500 }) : setTimeout(f, 600));
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !engine) { if (document.readyState === "complete") later(start); else addEventListener("load", () => later(start), { once: true }); } wake(); }, { rootMargin: "120px" });
    io.observe(host);
    const ro = new ResizeObserver(() => engine?.resize());
    ro.observe(host);
    const move = (e: PointerEvent) => engine?.pointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    const scroll = () => engine?.scroll?.(Math.min(1, Math.max(0, -host.getBoundingClientRect().top / Math.max(1, host.clientHeight))));
    const lost = (e: Event) => { e.preventDefault(); fail(); };
    addEventListener("pointermove", move, { passive: true });
    addEventListener("scroll", scroll, { passive: true });
    document.addEventListener("visibilitychange", wake);
    canvas.addEventListener("webglcontextlost", lost);
    listeners.add(wake);
    return () => {
      gone = true; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); listeners.delete(wake);
      removeEventListener("pointermove", move); removeEventListener("scroll", scroll); document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("webglcontextlost", lost);
      engine?.dispose(); canvas.remove();
    };
  }, [kind, view, plane, span]);

  return (
    <>
      <div ref={box} className={`scene ${className}`} aria-hidden>
        <picture>
          {posterTall && <source media="(max-aspect-ratio: 1/1)" srcSet={posterTall} />}
          <img src={poster} alt="" decoding={priority ? "sync" : "async"} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} />
        </picture>
      </div>
      {control && live && (
        <button type="button" className="scene-control" onClick={() => setAllPaused(!stopped)}>
          {stopped ? "Play motion" : "Pause motion"}
        </button>
      )}
    </>
  );
}
