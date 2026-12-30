"use client";

/**
 * One shared animation loop for every voxel canvas on the page.
 * - Canvases only animate while visible (IntersectionObserver), like astralsmp.org.
 * - Capped at ~30fps (the originals do the same: it keeps ~20 canvases cheap).
 * - Honours prefers-reduced-motion: draws a still frame, redraws only on interaction.
 */

type Render = (t: number, dt: number) => void;
interface Entry {
  render: Render;
  visible: boolean;
}

const entries = new Map<Element, Entry>();
let io: IntersectionObserver | null = null;
let raf = 0;
let last = 0;
let clock = 0;
let motion: MediaQueryList | null = null;

export function reducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  motion ??= window.matchMedia("(prefers-reduced-motion: reduce)");
  return motion.matches;
}

function loop(now: number) {
  raf = requestAnimationFrame(loop);
  if (now - last < 32) return;
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  clock += dt;
  let any = false;
  for (const e of entries.values()) {
    if (!e.visible) continue;
    any = true;
    e.render(clock, dt);
  }
  if (!any) {
    cancelAnimationFrame(raf);
    raf = 0;
  }
}

function kick() {
  if (raf || reducedMotion()) return;
  for (const e of entries.values()) {
    if (e.visible) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
      return;
    }
  }
}

function observer() {
  if (!io) {
    io = new IntersectionObserver(
      (list) => {
        for (const item of list) {
          const en = entries.get(item.target);
          if (!en) continue;
          en.visible = item.isIntersecting;
          if (en.visible) en.render(clock, 0);
        }
        kick();
      },
      { rootMargin: "160px" },
    );
  }
  return io;
}

export function registerCanvas(el: Element, render: Render): () => void {
  entries.set(el, { render, visible: false });
  observer().observe(el);
  return () => {
    entries.delete(el);
    io?.unobserve(el);
  };
}

/** Draw one frame right now (used for drags/resizes when animation is paused or reduced). */
export function redraw(el: Element) {
  entries.get(el)?.render(clock, 0);
}

/** Size a canvas for the device pixel ratio and return a ready 2D context. */
export function fitCanvas(cv: HTMLCanvasElement) {
  const w = cv.clientWidth;
  const h = cv.clientHeight;
  const r = Math.min(window.devicePixelRatio || 1, 2);
  if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) {
    cv.width = Math.round(w * r);
    cv.height = Math.round(h * r);
  }
  const ctx = cv.getContext("2d")!;
  ctx.setTransform(r, 0, 0, r, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}
