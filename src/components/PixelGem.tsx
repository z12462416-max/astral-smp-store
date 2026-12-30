import { themeHex } from "@/lib/voxel/palette";

/** A tiny CSS isometric cube — same top/left/right face shading as the site's block belt. */
export default function PixelGem({ theme, size = 40 }: { theme: string; size?: number }) {
  const c = themeHex(theme);
  const face = (clip: string, bg: string) => (
    <span style={{ position: "absolute", inset: 0, background: bg, clipPath: clip }} />
  );
  return (
    <span aria-hidden="true" style={{ position: "relative", display: "inline-block", width: size, height: size, flex: "none" }}>
      {face("polygon(50% 4%, 96% 27%, 50% 50%, 4% 27%)", c[4])}
      {face("polygon(4% 27%, 50% 50%, 50% 96%, 4% 73%)", c[2])}
      {face("polygon(96% 27%, 50% 50%, 50% 96%, 96% 73%)", c[0])}
      <span style={{ position: "absolute", left: "46%", top: "20%", width: "8%", height: "8%", background: c[7] }} />
    </span>
  );
}
