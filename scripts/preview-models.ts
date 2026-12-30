/* Dev-only: renders every voxel model to a PNG contact sheet using the same drawVoxels() the site uses.
 * Run: npx tsx scripts/preview-models.ts [yaw] [pitch]  ->  /tmp/models.png */
import { writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { drawVoxels } from "../src/lib/voxel/core";
import { getModel } from "../src/lib/voxel/models";
import { getPalette } from "../src/lib/voxel/palette";

const CELL = 260;
const COLS = 6;
const items: [string, string][] = [
  ["isle0", "violet"],
  ["isle1", "violet"],
  ["isle2", "violet"],
  ["stardust", "stardust"],
  ["comet", "comet"],
  ["nova", "nova"],
  ["nebula", "nebula"],
  ["elite", "elite"],
  ["immortal", "immortal"],
  ["astral", "astral"],
  ["crate1", "jade"],
  ["crate2", "azure"],
  ["crate3", "gold"],
  ["coins1", "gold"],
  ["coins2", "gold"],
  ["coins3", "gold"],
  ["coins4", "gold"],
  ["planet", "violet"],
];
const ROWS = Math.ceil(items.length / COLS);
const W = CELL * COLS;
const H = CELL * ROWS;
const buf = new Uint8Array(W * H * 4);
for (let i = 0; i < W * H; i++) {
  buf[i * 4] = 10;
  buf[i * 4 + 1] = 7;
  buf[i * 4 + 2] = 20;
  buf[i * 4 + 3] = 255;
}

class RasterCtx {
  fillStyle: string = "#000";
  private pts: [number, number][] = [];
  beginPath() {
    this.pts = [];
  }
  moveTo(x: number, y: number) {
    this.pts.push([x, y]);
  }
  lineTo(x: number, y: number) {
    this.pts.push([x, y]);
  }
  fill() {
    const m = /rgb\((\d+),(\d+),(\d+)\)/.exec(this.fillStyle);
    if (!m) return;
    const [r, g, b] = [Number(m[1]), Number(m[2]), Number(m[3])];
    const ys = this.pts.map((p) => p[1]);
    const y0 = Math.max(0, Math.floor(Math.min(...ys)));
    const y1 = Math.min(H - 1, Math.ceil(Math.max(...ys)));
    for (let y = y0; y <= y1; y++) {
      const yc = y + 0.5;
      const xs: number[] = [];
      for (let i = 0; i < this.pts.length; i++) {
        const [ax, ay] = this.pts[i];
        const [bx, by] = this.pts[(i + 1) % this.pts.length];
        if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + ((yc - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(0, Math.round(xs[k]));
        const xb = Math.min(W, Math.round(xs[k + 1]));
        for (let x = xa; x < xb; x++) {
          const o = (y * W + x) * 4;
          buf[o] = r;
          buf[o + 1] = g;
          buf[o + 2] = b;
        }
      }
    }
  }
}

const yaw = Number(process.argv[2] ?? 0.7);
const pitch = Number(process.argv[3] ?? 0.5);

// translate per-cell by wrapping the context
items.forEach(([name, theme], i) => {
  const cx = (i % COLS) * CELL + CELL / 2;
  const cy = Math.floor(i / COLS) * CELL + CELL / 2;
  const model = getModel(name);
  const pal = getPalette(theme);
  const ball = name === "planet";
  const s = (CELL * 0.5 * (ball ? 0.8 : 0.9)) / model.radius;
  const ctx = new RasterCtx();
  drawVoxels(ctx, model.voxels, yaw, pitch, s, cx, cy, pal, ball);
  console.log(name, model.voxels.length, "voxels, radius", model.radius.toFixed(1));
});

// PNG encode
const crcTable = new Uint32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (d: Uint8Array) => {
  let c = 0xffffffff;
  for (const b of d) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type: string, data: Uint8Array) => {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "ascii");
  Buffer.from(data).copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
};
const raw = Buffer.alloc((W * 4 + 1) * H);
for (let y = 0; y < H; y++) {
  raw[y * (W * 4 + 1)] = 0;
  Buffer.from(buf.buffer, y * W * 4, W * 4).copy(raw, y * (W * 4 + 1) + 1);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0);
ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8;
ihdr[9] = 6;
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw)),
  chunk("IEND", new Uint8Array(0)),
]);
writeFileSync(process.env.OUT ?? "/tmp/models.png", png);
console.log("wrote", process.env.OUT ?? "/tmp/models.png", W, "x", H);
