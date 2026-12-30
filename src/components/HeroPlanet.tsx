"use client";

import { useEffect, useRef } from "react";
import { drawVoxels } from "@/lib/voxel/core";
import { beltBlocks, getModel } from "@/lib/voxel/models";
import { getPalette } from "@/lib/voxel/palette";
import { fitCanvas, redraw, reducedMotion, registerCanvas } from "@/lib/voxel/scheduler";

/**
 * The big spinning block planet from astralsmp.org: a voxel sphere with sun/night-side lighting,
 * ringed by 620 tiny floating cubes that pass in front of AND behind it (two draw passes).
 * Drag to spin it; it keeps its momentum.
 */
export default function HeroPlanet() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const planet = getModel("planet");
    const belt = beltBlocks();
    const pal = getPalette("violet");
    const st = { yaw: 0.6, push: 0, from: null as number | null };
    const pitch = 0.33;
    const roll = -0.21;
    const sP = Math.sin(pitch);
    const cP = Math.cos(pitch);
    const L = [-0.52, 0.66, 0.54];

    const render = (t: number, dt: number) => {
      if (!cv.clientWidth) return;
      const { ctx, w, h } = fitCanvas(cv);
      st.yaw += dt * 0.12 + st.push;
      st.push *= 0.93;
      const R = Math.min(w * 0.27, h * 0.36);
      const s = R / 16;
      const cx = w / 2;
      const cy = h * 0.5;

      const g = ctx.createRadialGradient(cx - R * 0.25, cy - R * 0.3, R * 0.7, cx - R * 0.1, cy - R * 0.1, R * 1.75);
      g.addColorStop(0, "rgba(168,85,247,.55)");
      g.addColorStop(0.4, "rgba(124,58,237,.2)");
      g.addColorStop(1, "rgba(124,58,237,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(roll);

      const drawBelt = (front: boolean) => {
        for (const b of belt) {
          const a = b.a + t * b.v;
          const wx = Math.cos(a) * b.r;
          const wz = Math.sin(a) * b.r;
          if (wz > 0 !== front) continue;
          const x = wx;
          const y = b.y * cP - wz * sP;
          const z = b.y * sP + wz * cP;
          // is this block hiding in the planet's shadow?
          const along = x * L[0] + y * L[1] + z * L[2];
          const off = Math.hypot(x - along * L[0], y - along * L[1], z - along * L[2]);
          const lit = along < 0 && off < 15 ? 0.16 : 1;
          const q = b.q * s;
          const X = x * s;
          const Y = -y * s;
          const p = pal[b.m];
          const tone = (e: number) => p[Math.max(0, Math.min(23, Math.round(e * lit * 23)))];
          const k = q * 0.5;
          const up = q * 0.2;
          const tall = q * 0.62;
          ctx.fillStyle = tone(0.98);
          ctx.beginPath();
          ctx.moveTo(X, Y - up * 2);
          ctx.lineTo(X + k, Y - up);
          ctx.lineTo(X, Y);
          ctx.lineTo(X - k, Y - up);
          ctx.fill();
          ctx.fillStyle = tone(0.7);
          ctx.beginPath();
          ctx.moveTo(X - k, Y - up);
          ctx.lineTo(X, Y);
          ctx.lineTo(X, Y + tall);
          ctx.lineTo(X - k, Y - up + tall);
          ctx.fill();
          ctx.fillStyle = tone(0.42);
          ctx.beginPath();
          ctx.moveTo(X + k, Y - up);
          ctx.lineTo(X, Y);
          ctx.lineTo(X, Y + tall);
          ctx.lineTo(X + k, Y - up + tall);
          ctx.fill();
        }
      };

      drawBelt(false);
      drawVoxels(ctx, planet.voxels, st.yaw, pitch, s, 0, 0, pal, true);
      drawBelt(true);
      ctx.restore();
    };

    const unregister = registerCanvas(cv, render);
    const ro = new ResizeObserver(() => redraw(cv));
    ro.observe(cv);

    const down = (e: PointerEvent) => {
      st.from = e.clientX;
      cv.setPointerCapture(e.pointerId);
      cv.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (st.from === null) return;
      const d = (e.clientX - st.from) * 0.006;
      st.from = e.clientX;
      if (reducedMotion()) {
        st.yaw += d;
        redraw(cv);
      } else st.push = d;
    };
    const up = () => {
      st.from = null;
      cv.style.cursor = "grab";
    };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    return () => {
      unregister();
      ro.disconnect();
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="A slowly spinning violet planet made of blocks, circled by a ring of floating blocks"
      style={{
        display: "block",
        width: "100%",
        height: "clamp(370px, 46vw, 780px)",
        cursor: "grab",
        touchAction: "pan-y",
      }}
    />
  );
}
