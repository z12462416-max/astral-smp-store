"use client";

import { useEffect, useRef } from "react";
import { drawVoxels, hash, rgba } from "@/lib/voxel/core";
import { getModel } from "@/lib/voxel/models";
import { getPalette, themeHex } from "@/lib/voxel/palette";
import { fitCanvas, redraw, reducedMotion, registerCanvas } from "@/lib/voxel/scheduler";

interface Props {
  model: string;
  theme?: string;
  height?: number | string;
  /** 1–7: scales the aura glow and sparkle count */
  tier?: number;
  pitch?: number;
  /** radians / second */
  spin?: number;
  /** vertical float amplitude in px */
  bob?: number;
  yaw0?: number;
  /** fraction of the canvas the model fills */
  fill?: number;
  /** "x" = drag to spin · "xy" = drag to spin and tilt · false = static */
  interactive?: "x" | "xy" | false;
  label: string;
  className?: string;
}

export default function VoxelCanvas({
  model,
  theme = "violet",
  height = 340,
  tier = 3,
  pitch = 0.5,
  spin = 0.12,
  bob = 6,
  yaw0 = 0.7,
  fill = 0.9,
  interactive = "x",
  label,
  className,
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const m = getModel(model);
    const pal = getPalette(theme);
    const hex = themeHex(theme);
    const phase = hash(model.length, theme.length, 9) * 6.283;
    const st = {
      yaw: yaw0,
      pitch,
      push: 0,
      hover: 0,
      hoverTarget: 0,
      fromX: null as number | null,
      fromY: 0,
    };
    const sparks = 4 + tier * 2;

    const render = (t: number, dt: number) => {
      if (!cv.clientWidth || !cv.clientHeight) return;
      const { ctx, w, h } = fitCanvas(cv);
      st.hover += (st.hoverTarget - st.hover) * 0.12;
      st.yaw += dt * spin * (1 + st.hover * 2.4) + st.push;
      st.push *= 0.93;

      const base = Math.min(w, h);
      const s = (base * 0.5 * fill) / m.radius;
      const cy = h * 0.5 + Math.sin(t * 0.7 + phase) * bob;

      // aura
      const a = 0.16 + tier * 0.045 + st.hover * 0.12;
      const g = ctx.createRadialGradient(w / 2, h * 0.5, 0, w / 2, h * 0.5, base * 0.62);
      g.addColorStop(0, rgba(hex[2], a));
      g.addColorStop(0.5, rgba(hex[1], a * 0.38));
      g.addColorStop(1, rgba(hex[1], 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      drawVoxels(ctx, m.voxels, st.yaw, st.pitch, s, w / 2, cy, pal, false);

      // twinkling star-dust around the model (same 4-point stars as the site's sky)
      for (let i = 0; i < sparks; i++) {
        const ang = hash(i, 1, 4) * 6.283 + t * (0.1 + hash(i, 2, 4) * 0.25);
        const rr = (0.52 + hash(i, 3, 4) * 0.4) * base * 0.5;
        const x = w / 2 + Math.cos(ang) * rr * 1.25;
        const y = cy + Math.sin(ang * 1.3) * rr * 0.8;
        const tw = 0.25 + 0.75 * Math.abs(Math.sin(t * 1.4 + i * 2.3));
        ctx.globalAlpha = tw * 0.9;
        ctx.fillStyle = i % 3 ? "#fff" : hex[6];
        const z = i % 4 === 0 ? 3 : 2;
        ctx.fillRect(Math.round(x), Math.round(y), z, z);
        if (i % 4 === 0) {
          ctx.globalAlpha = tw * 0.45;
          ctx.fillRect(Math.round(x) - 5, Math.round(y) + 1, 13, 1);
          ctx.fillRect(Math.round(x) + 1, Math.round(y) - 5, 1, 13);
        }
      }
      ctx.globalAlpha = 1;
    };

    const unregister = registerCanvas(cv, render);
    const ro = new ResizeObserver(() => redraw(cv));
    ro.observe(cv);

    const down = (e: PointerEvent) => {
      if (!interactive) return;
      st.fromX = e.clientX;
      st.fromY = e.clientY;
      cv.setPointerCapture(e.pointerId);
      cv.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (st.fromX === null) return;
      const dx = (e.clientX - st.fromX) * 0.008;
      st.fromX = e.clientX;
      if (interactive === "xy") {
        st.pitch = Math.max(0.12, Math.min(1.15, st.pitch + (e.clientY - st.fromY) * 0.006));
        st.fromY = e.clientY;
      }
      if (reducedMotion()) {
        st.yaw += dx;
        redraw(cv);
      } else st.push = dx;
    };
    const up = () => {
      st.fromX = null;
      cv.style.cursor = interactive ? "grab" : "default";
    };
    const enter = () => {
      st.hoverTarget = 1;
    };
    const leave = () => {
      st.hoverTarget = 0;
      up();
    };
    cv.addEventListener("pointerdown", down);
    cv.addEventListener("pointermove", move);
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("pointerenter", enter);
    cv.addEventListener("pointerleave", leave);

    return () => {
      unregister();
      ro.disconnect();
      cv.removeEventListener("pointerdown", down);
      cv.removeEventListener("pointermove", move);
      cv.removeEventListener("pointerup", up);
      cv.removeEventListener("pointercancel", up);
      cv.removeEventListener("pointerenter", enter);
      cv.removeEventListener("pointerleave", leave);
    };
  }, [model, theme, tier, pitch, spin, bob, yaw0, fill, interactive]);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      className={className}
      style={{
        display: "block",
        width: "100%",
        height,
        cursor: interactive ? "grab" : "default",
        touchAction: "pan-y",
      }}
    />
  );
}
