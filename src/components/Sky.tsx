"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { hash, noise } from "@/lib/voxel/core";

/**
 * Full-page night sky: a drifting nebula from layered value-noise (computed small, scaled up so it
 * stays soft) plus pixel stars with 4-point glints. Stars are kept off the text, exactly like the site.
 */
export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);
  const path = usePathname();

  useEffect(() => {
    const cv = ref.current;
    const host = cv?.parentElement;
    if (!cv || !host) return;
    let timer: ReturnType<typeof setTimeout>;
    let lastSize = "";

    const draw = () => {
      const w = cv.clientWidth;
      let h = cv.clientHeight;
      if (!w || !h) return;
      h = Math.min(h, Math.floor(15_000_000 / w)); // stay under browser canvas-area limits
      cv.width = w;
      cv.height = h;
      const ctx = cv.getContext("2d");
      if (!ctx) return;

      // nebula — keep the noise budget ~180k pixels regardless of page height
      const nw = Math.max(60, Math.min(260, Math.round(Math.sqrt((180_000 * w) / h))));
      const nh = Math.max(2, Math.round((nw * h) / w));
      const k = 300 / nw; // keep feature size constant in screen space
      const n = document.createElement("canvas");
      n.width = nw;
      n.height = nh;
      const nc = n.getContext("2d");
      if (!nc) return;
      const im = nc.createImageData(nw, nh);
      const gas = (x: number, y: number, z: number) =>
        noise(x, y, z) * 0.5 +
        noise(x * 2.1, y * 2.1, z + 9) * 0.25 +
        noise(x * 4.3, y * 4.3, z + 18) * 0.15 +
        noise(x * 8.7, y * 8.7, z + 27) * 0.1;
      for (let y = 0; y < nh; y++)
        for (let x = 0; x < nw; x++) {
          const u = (x * k) / 130;
          const v = (y * k) / 130;
          const a = gas(u + 3, v + 3, 1);
          const b = gas(u + 40, v + 40, 2);
          const g = gas(u + a * 2.6, v + b * 2.6, 3);
          const o = (y * nw + x) * 4;
          const p = Math.min(1, b * 1.3);
          const c = Math.min(1, Math.max(0, (g - 0.4) / 0.38));
          im.data[o] = 72 + 84 * p;
          im.data[o + 1] = 34 + 22 * p;
          im.data[o + 2] = 180 + 45 * p;
          im.data[o + 3] = c * c * (3 - 2 * c) * 92;
        }
      nc.putImageData(im, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(n, 0, 0, w, h);

      // keep stars off the words
      const box = cv.getBoundingClientRect();
      const words = [
        ...host.querySelectorAll("h1,h2,h3,p,li,nav a,button,label,th,td,summary,input,select,textarea,table"),
      ].map((el) => {
        const q = el.getBoundingClientRect();
        return [q.left - box.left - 6, q.top - box.top - 6, q.right - box.left + 6, q.bottom - box.top + 6];
      });
      const count = Math.round((w * h) / 5200);
      for (let i = 0; i < count; i++) {
        const x = Math.floor(hash(i, 1, 5) * w);
        const y = Math.floor(hash(i, 2, 5) * h);
        const kk = hash(i, 3, 5);
        if (words.some((q) => x > q[0] && x < q[2] && y > q[1] && y < q[3])) continue;
        ctx.globalAlpha = 0.25 + hash(i, 4, 5) * 0.65;
        ctx.fillStyle = kk > 0.75 ? "#d8b4fe" : "#fff";
        const z = kk > 0.97 ? 3 : kk > 0.7 ? 2 : 1;
        ctx.fillRect(x, y, z, z);
        if (kk > 0.985) {
          ctx.globalAlpha = 0.45;
          ctx.fillRect(x - 5, y + 1, 13, 1);
          ctx.fillRect(x + 1, y - 5, 1, 13);
        }
      }
      ctx.globalAlpha = 1;
    };

    const schedule = (ms: number) => {
      clearTimeout(timer);
      timer = setTimeout(draw, ms);
    };

    schedule(30);
    document.fonts?.ready.then(() => schedule(30));
    const ro = new ResizeObserver(() => {
      const size = `${host.clientWidth}x${host.clientHeight}`;
      if (size === lastSize) return;
      lastSize = size;
      schedule(120);
    });
    ro.observe(host);
    // content changes without size changes (route swaps) still need fresh star positions
    const late = setTimeout(draw, 400);
    return () => {
      clearTimeout(timer);
      clearTimeout(late);
      ro.disconnect();
    };
  }, [path]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", pointerEvents: "none" }}
    />
  );
}
