"use client";

import { useEffect, useRef } from "react";
import { hash, noise } from "@/lib/voxel/core";

/** The pixelated footer scene: a setting ringed planet over three ranges of block hills and a lit village. */
export default function Landscape() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;

    const draw = () => {
      if (!cv.clientWidth) return;
      const px = 5;
      const w = Math.ceil(cv.clientWidth / px);
      const h = Math.ceil(cv.clientHeight / px);
      cv.width = w;
      cv.height = h;
      const ctx = cv.getContext("2d");
      if (!ctx) return;
      const dot = (x: number, y: number, a: number, b: number, c: string) => {
        ctx.fillStyle = c;
        ctx.fillRect(x, y, a, b);
      };

      // setting planet with its ring
      const X = Math.round(w * 0.72);
      const Y = Math.round(h * 0.42);
      const R = Math.round(Math.min(h * 0.32, w * 0.2));
      const shades = ["#2e1065", "#4c1d95", "#6d28d9", "#8b3ff0", "#a855f7", "#c084fc"];
      const ring = (front: boolean) => {
        for (let a = 0; a < 6.283; a += 0.006)
          for (const [k, c] of [
            [1.95, "#d8b4fe"],
            [1.88, "#d8b4fe"],
            [1.6, "#a855f7"],
            [1.54, "#a855f7"],
          ] as [number, string][]) {
            if (Math.sin(a) > 0 !== front) continue;
            const u = Math.cos(a) * R * k;
            const v = Math.sin(a) * R * k * 0.24;
            dot(Math.round(X + u * 0.97 + v * 0.2), Math.round(Y + v - u * 0.2), 1, 1, c);
          }
      };
      ring(false);
      for (let y = -R; y <= R; y++)
        for (let x = -R; x <= R; x++) {
          if (x * x + y * y > R * R) continue;
          const z = Math.sqrt(R * R - x * x - y * y);
          const e = (-x * 0.5 - y * 0.62 + z * 0.6) / R;
          const band = noise(x / 26 + 9, y / 6 + 9, 2) * 0.35;
          const dither = ((x + y) & 1) * 0.09;
          dot(X + x, Y + y, 1, 1, shades[Math.max(0, Math.min(5, Math.floor((e * 0.75 + band + dither) * 5.6)))]);
        }
      ring(true);

      // three ranges of block hills, nearer ones darker
      const ranges: [number, number, number, string, string][] = [
        [0.5, 0.36, 34, "#3b2170", "#4b2c8c"],
        [0.66, 0.26, 24, "#27144f", "#36206a"],
        [0.84, 0.14, 30, "#0d0719", "#7c3aed"],
      ];
      const ground: number[] = [];
      ranges.forEach(([base, amp, f, body, turf], i) => {
        for (let x = 0; x < w; x += 2) {
          const n = noise(x / f + i * 20 + 3, 1, i) * 0.75 + noise(x / (f / 3) + 7, 2, i) * 0.25;
          const top = Math.round((h * (base + amp * (0.5 - n))) / 2) * 2;
          if (i === 2) ground.push(top);
          dot(x, top, 2, h - top, body);
          dot(x, top, 2, i === 2 ? 1 : 2, turf);
          if (i === 2 && hash(x, 9, 9) > 0.94 && (x < w * 0.14 - 10 || x > w * 0.14 + 56)) {
            dot(x, top - 6, 2, 6, "#1c0f38");
            dot(x - 4, top - 10, 10, 4, "#5b21b6");
            dot(x - 2, top - 13, 6, 3, "#8b3ff0");
          }
        }
      });

      // village
      [
        [0, 12],
        [17, 9],
        [31, 14],
      ].forEach(([p, s]) => {
        const x = Math.round(w * 0.14) + p;
        const seg = ground.slice(x >> 1, ((x + s) >> 1) + 1);
        if (!seg.length) return;
        const y = Math.min(...seg);
        const low = Math.max(...seg);
        dot(x, y - s, s, s + low - y, "#2b1757");
        for (let r = 0; r < 5; r++) dot(x - 2 + r, y - s - 1 - r, s + 4 - r * 2, 1, "#5b21b6");
        dot(x + 2, y - s + 3, 2, 3, "#ffd68a");
        dot(x + s - 4, y - s + 3, 2, 3, "#ffd68a");
      });
    };

    draw();
    let timer: ReturnType<typeof setTimeout>;
    let lastW = cv.clientWidth;
    const ro = new ResizeObserver(() => {
      if (cv.clientWidth === lastW) return;
      lastW = cv.clientWidth;
      clearTimeout(timer);
      timer = setTimeout(draw, 80);
    });
    ro.observe(cv);
    return () => {
      clearTimeout(timer);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="Block mountains and a small lit village under a setting ringed planet"
      style={{
        display: "block",
        width: "100%",
        height: "clamp(300px, 34vw, 520px)",
        imageRendering: "pixelated",
      }}
    />
  );
}
