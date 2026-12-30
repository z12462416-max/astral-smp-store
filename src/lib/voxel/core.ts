/**
 * Astral voxel engine — core.
 *
 * This is a TypeScript port of the exact technique used on astralsmp.org:
 *   1. A model is a sparse grid of integer cells (x,y,z -> material id).
 *   2. `build()` drops every cell that is buried and keeps a 6-bit mask of which faces are exposed.
 *   3. `drawVoxels()` rotates the cells, sorts them back-to-front (painter's algorithm),
 *      and paints at most THREE faces per cube (the only ones that can face the camera)
 *      as flat quads, shaded from a 24-step colour ramp per material.
 * No WebGL, no three.js: just Canvas 2D, which is why it looks so crisp and "blocky".
 */

export type Cells = Map<string, number>;

export interface Vox {
  x: number;
  y: number;
  z: number;
  /** material slot, 0-7 (index into a theme palette) */
  m: number;
  /** exposed-face bitmask: +x=1 -x=2 +y=4 -y=8 +z=16 -z=32 */
  mask: number;
  /** tiny per-block brightness jitter so flat surfaces get a "pixel texture" */
  j: number;
  /** scratch: view depth, written every frame */
  d: number;
}

export interface VoxModel {
  voxels: Vox[];
  /** bounding-sphere radius (in blocks) — used to auto-fit the model to any canvas */
  radius: number;
}

// ---------- noise ----------

export function hash(x: number, y: number, z: number): number {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function noise(x: number, y: number, z: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const f = (t: number) => t * t * (3 - 2 * t);
  const l = (a: number, b: number, t: number) => a + (b - a) * t;
  const u = f(x - xi);
  const v = f(y - yi);
  const w = f(z - zi);
  const h = (a: number, b: number, c: number) => hash(xi + a, yi + b, zi + c);
  return l(
    l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v),
    l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v),
    w,
  );
}

// ---------- colour ----------

export function hexToRgb(hex: string): [number, number, number] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];
}

export function rgba(hex: string, a: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

/** 24 shades of one block colour, from near-night to sunlit (identical to astralsmp.org). */
export function ramp(hex: string): string[] {
  const c = hexToRgb(hex);
  const night = [13, 7, 30];
  const out: string[] = [];
  for (let i = 0; i < 24; i++) {
    const t = i / 23;
    const lift = Math.max(0, t - 0.8) * 1.1;
    out.push(
      "rgb(" +
        c
          .map((v, k) =>
            Math.round((night[k] + (v - night[k]) * Math.min(1, t * 1.25)) * (1 - lift) + 255 * lift),
          )
          .join(",") +
        ")",
    );
  }
  return out;
}

// ---------- grid ----------

export class Grid {
  cells: Cells = new Map();
  private k(x: number, y: number, z: number) {
    return `${Math.round(x)},${Math.round(y)},${Math.round(z)}`;
  }
  put(x: number, y: number, z: number, m: number) {
    this.cells.set(this.k(x, y, z), m);
  }
  has(x: number, y: number, z: number) {
    return this.cells.has(this.k(x, y, z));
  }
  get(x: number, y: number, z: number) {
    return this.cells.get(this.k(x, y, z));
  }
  del(x: number, y: number, z: number) {
    this.cells.delete(this.k(x, y, z));
  }
  /** highest occupied y in a column, or -Infinity */
  top(x: number, z: number, from = 40, to = -40) {
    for (let y = from; y >= to; y--) if (this.has(x, y, z)) return y;
    return -Infinity;
  }
}

const DIRS = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

/** Turn a cell map into renderable voxels (hidden blocks removed, exposed faces masked). */
export function build(input: Grid | Cells, center = true): VoxModel {
  let cells: Cells = input instanceof Grid ? input.cells : input;

  if (center && cells.size) {
    let minX = Infinity, minY = Infinity, minZ = Infinity;
    let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    for (const k of cells.keys()) {
      const [x, y, z] = k.split(",").map(Number);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    const sx = -Math.round((minX + maxX) / 2);
    const sy = -Math.round((minY + maxY) / 2);
    const sz = -Math.round((minZ + maxZ) / 2);
    const moved: Cells = new Map();
    for (const [k, m] of cells) {
      const [x, y, z] = k.split(",").map(Number);
      moved.set(`${x + sx},${y + sy},${z + sz}`, m);
    }
    cells = moved;
  }

  const voxels: Vox[] = [];
  let radius = 1;
  for (const [k, m] of cells) {
    const p = k.split(",").map(Number);
    let mask = 0;
    DIRS.forEach((d, i) => {
      if (!cells.has(`${p[0] + d[0]},${p[1] + d[1]},${p[2] + d[2]}`)) mask |= 1 << (i * 2);
      if (!cells.has(`${p[0] - d[0]},${p[1] - d[1]},${p[2] - d[2]}`)) mask |= 2 << (i * 2);
    });
    if (mask) {
      voxels.push({
        x: p[0],
        y: p[1],
        z: p[2],
        m,
        mask,
        j: hash(p[0] + 90, p[1] + 90, p[2] + 90) * 0.1 - 0.05,
        d: 0,
      });
      radius = Math.max(radius, Math.hypot(p[0], p[1], p[2]) + 0.9);
    }
  }
  return { voxels, radius };
}

// ---------- renderer ----------

/** Minimal 2D-context surface the renderer needs (lets us unit-render without a browser). */
export interface Ctx2D {
  fillStyle: string | CanvasGradient | CanvasPattern;
  beginPath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  fill(): void;
}

/**
 * Draws a block model back-to-front. Only three faces of any cube can face the viewer,
 * so each voxel costs at most three quads.
 *
 * @param ball when true, applies planet lighting (sun + night side) and culls the far hemisphere.
 */
export function drawVoxels(
  ctx: Ctx2D,
  model: Vox[],
  yaw: number,
  pitch: number,
  s: number,
  cx: number,
  cy: number,
  pal: string[][],
  ball = false,
) {
  const cY = Math.cos(yaw);
  const sY = Math.sin(yaw);
  const cP = Math.cos(pitch);
  const sP = Math.sin(pitch);
  const A = [
    [cY, sY * sP, -sY * cP],
    [0, cP, sP],
    [sY, -cY * sP, cY * cP],
  ];
  const L = ball ? [-0.52, 0.66, 0.54] : [-0.45, 0.8, 0.4];

  const F = A.map((a, i) => {
    const g = a[2] >= 0 ? 1 : -1;
    const b = A[(i + 1) % 3];
    const c = A[(i + 2) % 3];
    const h = 0.525 * s;
    const n = Math.max(0, g * (a[0] * L[0] + a[1] * L[1] + a[2] * L[2]));
    return {
      bit: (g > 0 ? 1 : 2) << (i * 2),
      n,
      x: a[0] * g * s * 0.5,
      y: -a[1] * g * s * 0.5,
      q: [
        [1, 1],
        [1, -1],
        [-1, -1],
        [-1, 1],
      ].map(([u, v]) => [(b[0] * u + c[0] * v) * h, -(b[1] * u + c[1] * v) * h]),
    };
  });

  for (const v of model) v.d = v.x * A[0][2] + v.y * A[1][2] + v.z * A[2][2];
  model.sort((a, b) => a.d - b.d);

  for (const v of model) {
    if (ball && v.d < -2.5) continue;
    const px = v.x * A[0][0] + v.y * A[1][0] + v.z * A[2][0];
    const py = v.x * A[0][1] + v.y * A[1][1] + v.z * A[2][1];
    const sun = ball ? (px * L[0] + py * L[1] + v.d * L[2]) / 15 : 1;
    const shades = pal[v.m] ?? pal[0];
    for (const f of F) {
      if (!(v.mask & f.bit)) continue;
      let e: number;
      if (v.m === 7) e = 0.92;
      else if (ball) e = 0.05 + Math.max(0, sun + 0.12) * (0.42 + 0.62 * f.n);
      else e = 0.24 + 0.78 * f.n + (v.m >= 5 ? 0.16 : 0);
      ctx.fillStyle = shades[Math.max(0, Math.min(23, Math.round((e + v.j) * 23)))];
      const x = cx + px * s + f.x;
      const y = cy - py * s + f.y;
      const q = f.q;
      ctx.beginPath();
      ctx.moveTo(x + q[0][0], y + q[0][1]);
      ctx.lineTo(x + q[1][0], y + q[1][1]);
      ctx.lineTo(x + q[2][0], y + q[2][1]);
      ctx.lineTo(x + q[3][0], y + q[3][1]);
      ctx.fill();
    }
  }
}
