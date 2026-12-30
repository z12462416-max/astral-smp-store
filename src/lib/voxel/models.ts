import { Grid, build, hash, noise, type VoxModel } from "./core";

/* ============================================================================
 * Procedural block models.
 * Every model is just a function that fills a Grid with (x,y,z) -> material.
 * Material slots: 0 deep · 1 body · 2 surface · 3 light · 4 highlight · 5 accent · 6 accent-light · 7 glow
 * ========================================================================== */

type Fn = (x: number, y: number, z: number) => number;

/** A tapering crystal spike, straight from astralsmp.org's floating-island code. */
function spike(
  g: Grid,
  sx: number,
  y0: number,
  sz: number,
  h: number,
  w: number,
  lx: number,
  lz: number,
  mA = 5,
  mB = 6,
) {
  for (let y = 1; y <= h; y++) {
    const r = w * Math.min(1, (h - y + 1) / (h * 0.45));
    const ox = sx + Math.round(lx * y);
    const oz = sz + Math.round(lz * y);
    for (let x = -w; x <= w; x++)
      for (let z = -w; z <= w; z++)
        if (Math.abs(x) + Math.abs(z) <= r)
          g.put(ox + x, y0 + y, oz + z, hash(ox + x + 80, y0 + y, oz + z + 80) > 0.72 ? mB : mA);
  }
}

/** Solid octahedron (diamond) — used for gems, shards and sparkles. */
function diamond(g: Grid, cx: number, cy: number, cz: number, r: number, m: Fn | number) {
  for (let x = -r; x <= r; x++)
    for (let y = -r; y <= r; y++)
      for (let z = -r; z <= r; z++)
        if (Math.abs(x) + Math.abs(y) + Math.abs(z) <= r)
          g.put(cx + x, cy + y, cz + z, typeof m === "number" ? m : m(x, y, z));
}

/** A 3D "plus" sparkle: one glowing block with arms on every axis. */
function sparkle(g: Grid, cx: number, cy: number, cz: number, arm = 1, m = 7) {
  g.put(cx, cy, cz, m);
  for (let i = 1; i <= arm; i++) {
    g.put(cx + i, cy, cz, m);
    g.put(cx - i, cy, cz, m);
    g.put(cx, cy + i + (arm > 1 ? 1 : 0), cz, m);
    g.put(cx, cy - i - (arm > 1 ? 1 : 0), cz, m);
    g.put(cx, cy, cz + i, m);
    g.put(cx, cy, cz - i, m);
  }
}

/* ----------------------------------------------------------------------------
 * 1. The hero planet (identical to astralsmp.org)
 * -------------------------------------------------------------------------- */
export function planet(): VoxModel {
  const c = new Grid();
  const R = 15;
  for (let x = -17; x <= 17; x++)
    for (let y = -17; y <= 17; y++)
      for (let z = -17; z <= 17; z++) {
        const r = Math.hypot(x, y, z);
        if (r > 17 || r < 12) continue;
        const n =
          noise(x / 6 + 20, y / 6 + 20, z / 6 + 20) * 0.7 +
          noise(x / 2.6 + 50, y / 2.6 + 50, z / 2.6 + 50) * 0.3;
        const top = R + (n > 0.56 ? 1 : 0) + (n > 0.67 ? 0.9 : 0);
        if (r > top) continue;
        let m = n > 0.67 ? 3 : n > 0.56 ? 2 : n > 0.44 ? 1 : 0;
        if (Math.abs(y) > 12.6 + n * 2) m = 4;
        c.put(x, y, z, m);
      }
  return build(c, false);
}

/** Orbiting block-belt around the hero planet (two rings of tiny cubes). */
export interface BeltBlock {
  a: number;
  r: number;
  y: number;
  q: number;
  v: number;
  m: number;
}
export function beltBlocks(): BeltBlock[] {
  const belt: BeltBlock[] = [];
  for (let i = 0; i < 620; i++) {
    const outer = i % 5 < 3;
    const u = hash(i, 11, 3);
    const v = hash(i, 12, 3);
    belt.push({
      a: hash(i, 13, 3) * 6.283,
      r: outer ? 28.5 + u * 5.5 : 21.5 + u * 4,
      y: (v - 0.5) * 0.9,
      q: 0.55 + hash(i, 14, 3) ** 2 * 1.35,
      v: outer ? 0.035 : 0.055,
      m: outer ? (v > 0.3 ? 3 : 4) : v > 0.4 ? 2 : 3,
    });
  }
  return belt;
}

/* ----------------------------------------------------------------------------
 * 2. The three floating islands (identical to astralsmp.org)
 * -------------------------------------------------------------------------- */
export function isle(kind: number): VoxModel {
  const c = new Grid();
  const put = (x: number, y: number, z: number, m: number) => c.put(x, y, z, m);
  const R = 9;
  for (let x = -R; x <= R; x++)
    for (let z = -R; z <= R; z++) {
      const d = Math.hypot(x, z) + noise(x / 3 + 9 * kind + 9, 3, z / 3 + 30) * 2.4;
      if (d > R) continue;
      const depth = Math.round((R - d) * 1.05 + hash(x + 40, kind, z + 40) * 2.4) + 1;
      put(x, 0, z, hash(x + 60, 7, z + 60) > 0.75 ? 3 : 2);
      for (let y = 1; y <= depth; y++)
        put(x, -y, z, y < 2 ? 1 : hash(x + 50, y, z + 50) > 0.92 ? 5 : 0);
    }
  const tree = (tx: number, tz: number, h: number) => {
    for (let y = 1; y <= h; y++) put(tx, y, tz, 0);
    for (let x = -2; x <= 2; x++)
      for (let y = -1; y <= 2; y++)
        for (let z = -2; z <= 2; z++)
          if (Math.hypot(x, y * 1.1, z) < 2.4 && hash(x + tx + 70, y + 8, z + tz + 70) > 0.1)
            put(tx + x, h + y + 1, tz + z, (x + y + z) & 1 ? 4 : 6);
  };
  if (kind === 0) {
    spike(c, 0, 0, 0, 14, 2, 0, 0);
    spike(c, -4, 0, 2, 9, 1, -0.25, 0.1);
    spike(c, 4, 0, -1, 10, 1, 0.22, -0.05);
    spike(c, 1, 0, 4, 6, 1, 0.05, 0.3);
    spike(c, -2, 0, -4, 7, 1, -0.1, -0.25);
  } else if (kind === 1) {
    const house = (hx: number, hz: number, w: number, d: number, h: number) => {
      for (let x = 0; x < w; x++)
        for (let z = 0; z < d; z++)
          for (let y = 1; y <= h; y++) {
            const ex = x === 0 || x === w - 1;
            const ez = z === 0 || z === d - 1;
            if (!ex && !ez) continue;
            const mid =
              y === 2 && ((ex && z > 0 && z < d - 1 && z % 2) || (ez && x > 0 && x < w - 1 && x % 2));
            put(hx + x, y, hz + z, mid ? 7 : ex && ez ? 0 : 1);
          }
      for (let r = 0; r <= w / 2; r++)
        for (let x = -1 + r; x <= w - r; x++)
          for (let z = -1; z <= d; z++) put(hx + x, h + 1 + r, hz + z, 3);
    };
    house(-6, -4, 5, 5, 3);
    house(1, 1, 5, 4, 3);
    tree(4, -4, 4);
    tree(-4, 4, 3);
    put(-1, 1, 0, 7);
    put(-1, 2, 0, 7);
    put(-2, 1, 0, 0);
    put(0, 1, 0, 0);
    put(-1, 1, 1, 0);
    put(-1, 1, -1, 0);
  } else {
    for (let x = -7; x <= 7; x++)
      for (let y = -7; y <= 7; y++) {
        const r = Math.hypot(x, y);
        if (r <= 7.2 && r > 5.2)
          for (let z = -1; z <= 1; z++)
            put(x, y + 8, z, hash(x + 30, y + 30, z + 3) > 0.86 ? 7 : z ? 0 : 1);
        else if (r <= 5.2) put(x, y + 8, 0, noise(x / 2 + 9, y / 2 + 9, 4) > 0.52 ? 6 : 5);
      }
    for (let s = 1; s <= 3; s++)
      for (let x = -3; x <= 3; x++)
        for (const g of [1, -1]) for (let z = 2; z <= 5 - s; z++) put(x, s, z * g, 1);
  }
  return build(c, false);
}

/* ----------------------------------------------------------------------------
 * RANK 1 — Stardust: a tiny asteroid with crystal sprouts and a glinting star
 * -------------------------------------------------------------------------- */
export function stardust(): VoxModel {
  const g = new Grid();
  const R = 5.9;
  for (let x = -9; x <= 9; x++)
    for (let y = -9; y <= 9; y++)
      for (let z = -9; z <= 9; z++) {
        const n = noise(x / 2.4 + 3, y / 2.4 + 3, z / 2.4 + 3);
        const r = Math.hypot(x, y * 1.2, z) + (n - 0.5) * 3.4;
        if (r > R) continue;
        const surf = r > R - 1.3;
        const m = surf ? (y > 0 ? (n > 0.58 ? 3 : 2) : n > 0.5 ? 1 : 0) : 0;
        g.put(x, y, z, m);
      }
  // craters
  for (let k = 0; k < 4; k++) {
    const th = hash(k, 1, 77) * 6.283;
    const ph = Math.acos(hash(k, 2, 77) * 1.4 - 0.7);
    const cx = Math.round(R * 0.92 * Math.sin(ph) * Math.cos(th));
    const cy = Math.round(R * 0.8 * Math.cos(ph));
    const cz = Math.round(R * 0.92 * Math.sin(ph) * Math.sin(th));
    for (let x = -2; x <= 2; x++)
      for (let y = -2; y <= 2; y++)
        for (let z = -2; z <= 2; z++) if (Math.hypot(x, y, z) < 1.8) g.del(cx + x, cy + y, cz + z);
  }
  // crystal sprouts
  for (const [x, z, h, w, lx, lz] of [
    [-1, 1, 5, 1, -0.2, 0.1],
    [2, -1, 4, 1, 0.25, 0],
    [0, -2, 3, 0, 0, -0.2],
  ]) {
    const ty = g.top(x, z);
    if (Number.isFinite(ty)) spike(g, x, ty, z, h, w, lx, lz, 5, 6);
  }
  // glint
  sparkle(g, 0, 10, 0, 2);
  // orbiting pebbles
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * 6.283;
    const rr = 8 + hash(k, 5, 5) * 1.2;
    const py = Math.round(Math.sin(k * 2.1) * 3);
    g.put(Math.cos(a) * rr, py, Math.sin(a) * rr, k % 3 ? 2 : 3);
    if (k % 2) g.put(Math.cos(a) * rr + 1, py, Math.sin(a) * rr, 1);
  }
  return build(g);
}

/* ----------------------------------------------------------------------------
 * RANK 2 — Comet: an icy head that drags a dissolving tail
 * -------------------------------------------------------------------------- */
export function comet(): VoxModel {
  const g = new Grid();
  const H = 5.2;
  for (let x = -8; x <= 8; x++)
    for (let y = -8; y <= 8; y++)
      for (let z = -8; z <= 8; z++) {
        const n = noise(x / 2 + 11, y / 2 + 11, z / 2 + 11);
        const r = Math.hypot(x, y, z) + (n - 0.5) * 2.4;
        if (r > H) continue;
        const surf = r > H - 1.3;
        let m = surf ? (n > 0.62 ? 4 : n > 0.45 ? 3 : 2) : 1;
        if (surf && hash(x, y + 5, z) > 0.94) m = 7;
        g.put(x, y, z, m);
      }
  const tail = (dir: number[], len: number, width: number, mats: number[], thin: number) => {
    const d = Math.hypot(dir[0], dir[1], dir[2]);
    for (let t = 3; t <= len; t += 0.5) {
      const k = t / len;
      const rad = width * Math.pow(1 - k, 0.9) + 0.6;
      const cx = (dir[0] / d) * t;
      const cy = (dir[1] / d) * t;
      const cz = (dir[2] / d) * t;
      const ri = Math.ceil(rad);
      for (let dx = -ri; dx <= ri; dx++)
        for (let dy = -ri; dy <= ri; dy++)
          for (let dz = -ri; dz <= ri; dz++) {
            if (Math.hypot(dx, dy, dz) > rad) continue;
            const px = Math.round(cx) + dx;
            const py = Math.round(cy) + dy;
            const pz = Math.round(cz) + dz;
            if (hash(px, py, pz) < thin + k * k * 0.7) continue;
            if (g.has(px, py, pz)) continue;
            const mi = Math.min(mats.length - 1, Math.floor(k * mats.length));
            g.put(px, py, pz, hash(px + 3, py, pz) > 0.97 ? 7 : mats[mi]);
          }
    }
  };
  tail([-0.8, 0.5, -0.3], 19, 5.2, [4, 6, 5, 3, 2], 0.02);
  tail([-0.92, 0.12, 0.36], 15, 3.2, [6, 5, 3, 2, 1], 0.18);
  return build(g);
}

/* ----------------------------------------------------------------------------
 * RANK 3 — Nova: a burning core with a six-way starburst
 * -------------------------------------------------------------------------- */
export function nova(): VoxModel {
  const g = new Grid();
  for (let x = -4; x <= 4; x++)
    for (let y = -4; y <= 4; y++)
      for (let z = -4; z <= 4; z++) {
        const r = Math.hypot(x, y, z);
        if (r <= 3.3) g.put(x, y, z, r < 2.1 ? 7 : 4);
      }
  for (let axis = 0; axis < 3; axis++)
    for (const sign of [1, -1])
      for (let t = 3; t <= 12; t++) {
        const w = Math.round(2.4 * (1 - (t - 3) / 10));
        for (let a = -w; a <= w; a++)
          for (let b = -w; b <= w; b++) {
            if (Math.abs(a) + Math.abs(b) > w) continue;
            const m = t < 5 ? 4 : t < 8 ? 6 : t < 11 ? 5 : 7;
            const p = axis === 0 ? [t * sign, a, b] : axis === 1 ? [a, t * sign, b] : [a, b, t * sign];
            g.put(p[0], p[1], p[2], m);
          }
      }
  // shorter diagonal rays
  for (const sx of [1, -1])
    for (const sy of [1, -1])
      for (const sz of [1, -1])
        for (let t = 3; t <= 7; t++) {
          g.put(sx * t, sy * t, sz * t, t < 6 ? 6 : 3);
          if (t < 5) {
            g.put(sx * t - sx, sy * t, sz * t, 3);
            g.put(sx * t, sy * t - sy, sz * t, 3);
          }
        }
  // halo dust
  for (let x = -10; x <= 10; x++)
    for (let y = -10; y <= 10; y++)
      for (let z = -10; z <= 10; z++) {
        const r = Math.hypot(x, y, z);
        if (r > 6.6 && r < 9.2 && hash(x + 1, y + 2, z + 3) > 0.955 && !g.has(x, y, z))
          g.put(x, y, z, hash(x, y, z + 9) > 0.5 ? 3 : 6);
      }
  return build(g);
}

/* ----------------------------------------------------------------------------
 * RANK 4 — Nebula: a swirling gas cloud seeded with star-blocks
 * -------------------------------------------------------------------------- */
export function nebula(): VoxModel {
  const g = new Grid();
  for (let x = -10; x <= 10; x++)
    for (let y = -10; y <= 10; y++)
      for (let z = -10; z <= 10; z++) {
        const r = Math.hypot(x, y * 1.35, z) / 10;
        // domain-warped noise = "swirl"
        const wx = noise(x / 5 + 40, y / 5, z / 5) * 2.2;
        const wz = noise(x / 5, y / 5 + 40, z / 5 + 20) * 2.2;
        const d =
          noise(x / 3.4 + 7 + wx, y / 3.4 + 7, z / 3.4 + 7 + wz) * 0.65 +
          noise(x / 1.7 + 30, y / 1.7, z / 1.7 + 30) * 0.35 -
          r * 0.55;
        if (d < 0.165) continue;
        let m: number;
        if (d > 0.44) m = 4;
        else if (d > 0.37) m = 3;
        else if (d > 0.3) m = hash(x, y, z) > 0.55 ? 6 : 2;
        else m = hash(x, y, z + 4) > 0.5 ? 5 : 1;
        if (hash(x + 9, y + 9, z + 9) > 0.975) m = 7;
        g.put(x, y, z, m);
      }
  return build(g);
}

/* ----------------------------------------------------------------------------
 * RANK 5 — Elite: a jewelled crown over a floating gem
 * -------------------------------------------------------------------------- */
export function elite(): VoxModel {
  const g = new Grid();
  const R = 6;
  // band: 4 blocks tall
  for (let x = -8; x <= 8; x++)
    for (let z = -8; z <= 8; z++) {
      const r = Math.hypot(x, z);
      if (r <= R + 0.5 && r > R - 1.4) {
        g.put(x, -1, z, 1);
        for (let y = 0; y <= 3; y++) g.put(x, y, z, y === 3 ? 4 : y === 0 ? 1 : 2);
      } else if (r <= R - 1.4) {
        g.put(x, 0, z, 0);
        if (r <= R - 2.4) g.put(x, 1, z, 5);
        if (r <= R - 3.4) g.put(x, 2, z, 5);
      }
    }
  // 8 triangular points
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    const tall = k % 2 === 0;
    const h = tall ? 6 : 4;
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    const px = Math.round(ux * (R - 0.4));
    const pz = Math.round(uz * (R - 0.4));
    // tangent direction for the 3-wide base
    const tx = Math.round(-uz);
    const tz = Math.round(ux);
    for (let y = 0; y < h; y++) {
      const wid = y < h - 3 ? 2 : y < h - 1 ? 1 : 0;
      for (let w = -wid; w <= wid; w++) {
        g.put(px + tx * w, 4 + y, pz + tz * w, y >= h - 2 ? 3 : 2);
        if (y < 2) g.put(px + tx * w - Math.round(ux), 4 + y, pz + tz * w - Math.round(uz), 2);
      }
    }
    g.put(px, 4 + h, pz, 7);
    // jewel under each point
    const jx = Math.round(ux * (R + 0.7));
    const jz = Math.round(uz * (R + 0.7));
    g.put(jx, 1, jz, tall ? 5 : 7);
    g.put(jx, 2, jz, tall ? 5 : 6);
  }
  // ruby hovering in the middle of the crown
  diamond(g, 0, 6, 0, 2, (x, y, z) => (Math.abs(x) + Math.abs(y) + Math.abs(z) === 0 ? 7 : y >= 0 ? 6 : 5));
  return build(g);
}

/* ----------------------------------------------------------------------------
 * RANK 6 — Immortal: a runed obelisk with a floating halo and orbiting shards
 * -------------------------------------------------------------------------- */
export function immortal(): VoxModel {
  const g = new Grid();
  // plinth
  for (let x = -7; x <= 7; x++)
    for (let z = -7; z <= 7; z++) {
      g.put(x, 0, z, 0);
      if (Math.abs(x) <= 6 && Math.abs(z) <= 6) g.put(x, 1, z, 1);
      if (Math.abs(x) <= 5 && Math.abs(z) <= 5) g.put(x, 2, z, hash(x, 2, z) > 0.8 ? 3 : 0);
      if (Math.abs(x) <= 4 && Math.abs(z) <= 4) g.put(x, 3, z, 1);
    }
  // pillar: 7 -> 5 -> 3 wide, with glowing runes
  for (let y = 4; y <= 21; y++) {
    const half = y <= 10 ? 3 : y <= 16 ? 2 : 1;
    for (let x = -half; x <= half; x++)
      for (let z = -half; z <= half; z++) {
        let m = hash(x + 20, y, z + 20) > 0.86 ? 2 : 1;
        const onFace = Math.abs(x) === half || Math.abs(z) === half;
        const mid = Math.abs(x) <= (half > 1 ? 1 : 0) && Math.abs(z) <= (half > 1 ? 1 : 0);
        if (onFace && Math.abs(x * z) <= (half > 1 ? 1 : 0) && y > 4 && y % 4 !== 0) m = Math.abs(x * z) === 0 ? 7 : 6;
        else if (onFace && y % 4 === 0) m = 0;
        if (!onFace && mid) m = 0;
        g.put(x, y, z, m);
      }
  }
  // pyramid tip
  for (const [x, z] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) g.put(x, 22, z, x || z ? 3 : 4);
  g.put(0, 23, 0, 4);
  g.put(0, 24, 0, 7);
  // halo: a full glowing ring, wide enough to read as a halo
  for (let a = 0; a < 6.283; a += 0.025) {
    for (const [rr, m] of [[9.6, 5], [8.8, 6]] as [number, number][]) {
      const x = Math.cos(a) * rr;
      const z = Math.sin(a) * rr;
      g.put(x, 15, z, hash(Math.round(x), 15, Math.round(z)) > 0.88 ? 7 : m);
    }
  }
  // orbiting shards
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * 6.283 + 0.6;
    diamond(g, Math.cos(a) * 10.5, 6 + k * 3, Math.sin(a) * 10.5, 1, (x, y) => (y > 0 ? 6 : x ? 5 : 2));
  }
  return build(g);
}

/* ----------------------------------------------------------------------------
 * RANK 7 — Astral: a ringed block planet crowned by a living star
 * -------------------------------------------------------------------------- */
export function astral(): VoxModel {
  const g = new Grid();
  for (let x = -9; x <= 9; x++)
    for (let y = -9; y <= 9; y++)
      for (let z = -9; z <= 9; z++) {
        const r = Math.hypot(x, y, z);
        const n = noise(x / 4 + 20, y / 4 + 20, z / 4 + 20) * 0.7 + noise(x / 1.9 + 50, y / 1.9 + 50, z / 1.9 + 50) * 0.3;
        const top = 7.6 + (n > 0.56 ? 1 : 0) + (n > 0.67 ? 0.8 : 0);
        if (r > top) continue;
        let m = n > 0.67 ? 3 : n > 0.56 ? 2 : n > 0.44 ? 1 : 0;
        if (Math.abs(y) > 5.6 + n * 1.8) m = 4;
        g.put(x, y, z, m);
      }
  // tilted double ring with a gap
  for (let a = 0; a < 6.283; a += 0.012)
    for (let rr = 11; rr <= 14.5; rr += 0.5) {
      if (rr > 12.2 && rr < 12.8) continue;
      const x = Math.cos(a) * rr;
      const z0 = Math.sin(a) * rr;
      const y = x * 0.3 + z0 * 0.1;
      const m = hash(Math.round(x), Math.round(y), Math.round(z0)) > 0.97 ? 7 : rr < 12.2 ? 5 : 6;
      g.put(x, y, z0 * 0.96, m);
    }
  // star crown
  diamond(g, 0, 13, 0, 2, (x, y, z) => (Math.abs(x) + Math.abs(y) + Math.abs(z) <= 1 ? 7 : 4));
  sparkle(g, 0, 13, 0, 4, 7);
  return build(g);
}

/* ----------------------------------------------------------------------------
 * CRATES — a chest with a glowing seam, floating key, and tier upgrades
 * -------------------------------------------------------------------------- */
export function crate(tier: number): VoxModel {
  const g = new Grid();
  // floating platform
  for (let x = -8; x <= 8; x++)
    for (let z = -6; z <= 6; z++) {
      const d = Math.hypot(x / 8, z / 6);
      if (d > 1) continue;
      g.put(x, -1, z, hash(x + 60, 7, z + 60) > 0.8 ? 3 : 2);
      const depth = Math.round((1 - d) * 4 + hash(x + 3, 4, z + 3) * 1.6);
      for (let y = 1; y <= depth; y++) g.put(x, -1 - y, z, y < 2 ? 1 : 0);
    }
  // body
  for (let x = -5; x <= 5; x++)
    for (let y = 0; y <= 5; y++)
      for (let z = -3; z <= 3; z++) {
        const band = Math.abs(x) === 4 || Math.abs(x) === 5 && false;
        const edge = (Math.abs(x) === 5 ? 1 : 0) + (Math.abs(z) === 3 ? 1 : 0) + (y === 0 ? 1 : 0);
        let m = y === 2 ? 0 : 1;
        if (hash(x + 5, y, z + 5) > 0.88) m = 2;
        if (band || edge >= 2) m = 3;
        g.put(x, y, z, m);
      }
  // lid (barrel arch)
  for (let x = -5; x <= 5; x++)
    for (let y = 6; y <= 9; y++) {
      const zr = y <= 7 ? 3 : y === 8 ? 2 : 1;
      for (let z = -zr; z <= zr; z++) {
        let m = y >= 8 ? 2 : 1;
        if (Math.abs(x) === 4 || Math.abs(x) === 5) m = 3;
        else if (hash(x + 9, y, z + 9) > 0.85) m = 3;
        g.put(x, y, z, m);
      }
    }
  // glowing seam between lid and body (leaks light)
  for (let x = -5; x <= 5; x++) {
    g.put(x, 5, 3, 7);
    if (Math.abs(x) < 5) {
      g.put(x, 5, -3, 7);
    }
  }
  for (const sx of [-5, 5]) for (let z = -3; z <= 3; z++) g.put(sx, 5, z, 7);
  // lock plate
  for (let x = -1; x <= 1; x++) for (let y = 4; y <= 6; y++) g.put(x, y, 4, 4);
  g.put(0, 5, 4, 7);
  // tier upgrades
  if (tier >= 2) {
    for (const sx of [-2, 2]) {
      g.put(sx, 10, 0, 6);
      g.put(sx, 11, 0, 7);
    }
    diamond(g, 0, 11, 0, 1, (x, y) => (y > 0 ? 4 : 7));
  }
  if (tier >= 3) {
    for (const sx of [-5, 5])
      for (const sz of [-3, 3]) {
        for (let y = 6; y <= 8; y++) g.put(sx, y, sz, 4);
        g.put(sx, 9, sz, 7);
      }
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * 6.283;
      sparkle(g, Math.cos(a) * 9, 4 + (k % 3) * 3, Math.sin(a) * 9, 0, 7);
    }
  }
  // floating key
  const ky = 15 + tier;
  for (let a = 0; a < 6.283; a += 0.5) g.put(Math.cos(a) * 1.7, ky + 3 + Math.sin(a) * 1.7, 0, 7);
  for (let y = ky - 3; y <= ky + 1; y++) g.put(0, y, 0, 4);
  g.put(1, ky - 3, 0, 4);
  g.put(1, ky - 1, 0, 4);
  return build(g);
}

/* ----------------------------------------------------------------------------
 * COINS — stacks of Astral Coins on a floating tile. n = 1..4 grows the hoard.
 * -------------------------------------------------------------------------- */
const COIN_LAYOUTS: Record<number, [number, number, number][]> = {
  1: [
    [-2, 0, 4],
    [4, 3, 1],
  ],
  2: [
    [-4, 0, 4],
    [3, 1, 3],
    [-1, -5, 2],
  ],
  3: [
    [-7, -2, 5],
    [0, -6, 4],
    [7, -2, 6],
    [-4, 5, 3],
    [4, 5, 4],
    [0, 0, 8],
  ],
  4: [
    [-9, -3, 6],
    [-4, -8, 5],
    [4, -7, 8],
    [9, -2, 5],
    [-7, 5, 4],
    [0, 0, 11],
    [6, 5, 6],
    [11, 5, 3],
    [-2, 9, 3],
  ],
};

export function coins(n: number): VoxModel {
  const g = new Grid();
  const layout = COIN_LAYOUTS[n] ?? COIN_LAYOUTS[1];
  const span = Math.max(...layout.map(([x, z]) => Math.hypot(x, z))) + 4.2;
  // floating tile
  for (let x = -span; x <= span; x++)
    for (let z = -span; z <= span; z++) {
      const d = Math.hypot(x, z) / (span + 0.5);
      if (d > 1 + (noise(x / 3, 2, z / 3) - 0.5) * 0.2) continue;
      g.put(x, -1, z, hash(x + 60, 7, z + 60) > 0.8 ? 3 : 2);
      const depth = Math.round((1 - d) * (span * 0.5) + hash(x + 3, 4, z + 3) * 1.6);
      for (let y = 1; y <= depth; y++) g.put(x, -1 - y, z, y < 2 ? 1 : 0);
    }
  const coin = (cx: number, cz: number, y: number, top: boolean) => {
    for (let x = -3; x <= 3; x++)
      for (let z = -3; z <= 3; z++) {
        const r2 = x * x + z * z;
        if (r2 > 10) continue;
        const rim = r2 > 5;
        let m = rim ? (y % 2 ? 1 : 2) : y % 2 ? 2 : 1;
        if (top) {
          m = rim ? 2 : 3;
          if (x * z === 0 && Math.abs(x) + Math.abs(z) <= 1) m = 7; // star emblem
        }
        g.put(cx + x, y, cz + z, m);
      }
  };
  layout.forEach(([cx, cz, h]) => {
    for (let y = 0; y < h; y++) coin(cx, cz, y, y === h - 1);
  });
  // stray coins & sparkles
  if (n >= 2) sparkle(g, layout[0][0], layout[0][2] + 4, layout[0][1], 1, 7);
  if (n >= 3) {
    const [cx, cz, h] = layout[layout.length - 1];
    sparkle(g, cx + 3, h + 3, cz, 1, 7);
  }
  if (n >= 4) {
    diamond(g, layout[5][0], layout[5][2] + 4, layout[5][1], 2, (x, y, z) =>
      Math.abs(x) + Math.abs(y) + Math.abs(z) <= 1 ? 7 : y > 0 ? 4 : 5,
    );
  }
  return build(g);
}

/* ---------------------------------------------------------------------------- */

const factories: Record<string, () => VoxModel> = {
  planet,
  isle0: () => isle(0),
  isle1: () => isle(1),
  isle2: () => isle(2),
  stardust,
  comet,
  nova,
  nebula,
  elite,
  immortal,
  astral,
  crate1: () => crate(1),
  crate2: () => crate(2),
  crate3: () => crate(3),
  coins1: () => coins(1),
  coins2: () => coins(2),
  coins3: () => coins(3),
  coins4: () => coins(4),
};

const cache = new Map<string, VoxModel>();

export function getModel(name: string): VoxModel {
  let m = cache.get(name);
  if (!m) {
    m = (factories[name] ?? factories.stardust)();
    cache.set(name, m);
  }
  return m;
}

export const MODEL_NAMES = Object.keys(factories);
