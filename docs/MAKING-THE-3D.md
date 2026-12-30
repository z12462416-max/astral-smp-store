# How the Astral 3D style works (and how to make your own)

The planet, islands, ranks, crates and coins are **not** Three.js, WebGL, GLB files or images.
They are *voxel models drawn with plain Canvas 2D* — the same trick astralsmp.org uses. That's why they
look so crisp, load instantly (zero asset bytes) and stay tiny.

## The pipeline (src/lib/voxel/core.ts)

1. **Model = a grid of blocks.** `Grid.put(x, y, z, material)` — material is 0–7 (a palette slot).
2. **Cull.** `build()` drops every block that's buried and stores a bitmask of which of its 6 faces are
   exposed. A 20×20×20 chunk of solid blocks only costs its surface.
3. **Rotate.** Each frame, rotate block centres by yaw (spin) and pitch (tilt) with a 3×3 matrix.
4. **Sort back-to-front** (painter's algorithm) by depth — no z-buffer needed.
5. **Paint ≤ 3 faces per block.** Whatever the angle, a cube can only show three faces to the camera. Each is a
   flat quad (`beginPath → 4× lineTo → fill`).
6. **Shade from a ramp.** Each material has 24 pre-computed shades (`ramp()`), from near-night to sunlit.
   Face brightness = `ambient + diffuse × dot(faceNormal, lightDirection)`, then a tiny per-block random jitter
   gives that pixel-texture look. Glowing material 7 ignores light.
7. **Planet extras.** `ball` mode adds a sun + night-side terminator and culls the far hemisphere. The ring of
   620 floating cubes is drawn in two passes (behind the planet, then in front), and blocks inside the planet's
   shadow are darkened.
8. **Atmosphere.** Radial-gradient aura behind each model, bobbing motion, twinkling 4-point sparkle stars,
   a full-page nebula from layered value noise (rendered small, scaled up), and a pixelated footer landscape
   (`image-rendering: pixelated` on a tiny canvas).

## Make your own model in 5 minutes

Add a function to `src/lib/voxel/models.ts`:

```ts
export function mySword(): VoxModel {
  const g = new Grid();
  for (let y = 0; y < 14; y++) g.put(0, y, 0, y > 10 ? 4 : 3);      // blade
  for (let x = -3; x <= 3; x++) g.put(x, -1, 0, 2);                  // guard
  for (let y = -5; y < -1; y++) g.put(0, y, 0, 1);                   // handle
  g.put(0, 14, 0, 7);                                                 // glowing tip
  return build(g);                                                    // auto-centred
}
```

Register it in the `factories` map, give a product `model: "mySword"` and a `theme`, and it appears everywhere
(cards, product page viewer, cart gem colours).

Tips that make models look "Astral":
- **Silhouette first.** Pick 1 big shape + 2–3 small accents.
- **Use noise** (`noise(x/4, y/4, z/4)`) to roughen spheres/rocks; `hash(x,y,z)` for sparkle/speckle.
- **Material roles:** 0 shadow/deep, 1 body, 2 surface, 3 light, 4 highlight, 5–6 accent, 7 glow.
- **Floating bits** (pebbles, shards, sparkles) sell the "floating in space" feel.
- Preview without a browser: `npx tsx scripts/preview-models.ts` → `/tmp/models.png` (a contact sheet).

## Importing hand-made models

If you'd rather sculpt than code:

- **MagicaVoxel** (free) → export `.vox`. Parse with the tiny `vox-reader`/`parse-magica-voxel` packages, convert each
  `{x,y,z,colorIndex}` to `grid.put(x, z, y, mapToMaterial(colorIndex))` (MagicaVoxel is Z-up), then `build(grid)`.
- **Blockbench** (free, Minecraft-style) → export OBJ/JSON; voxelise by sampling cubes into the grid.
- **Real GLB/GLTF with lighting & PBR** → use `three` / `@react-three/fiber` + `@react-three/drei`. Great for
  smooth models, but you lose the crisp, zero-asset Astral look.

## Maps / terrain

`planet()` and `isle()` show it: loop over a bounding box, compute a height or density with `noise()`,
keep the cell if it passes a threshold, and pick the material from the noise value (grass vs stone vs crystal).
For flat maps use a 2D heightmap (`for x, z → height = noise(x/f, 0, z/f)`) and stack blocks up to that height.
