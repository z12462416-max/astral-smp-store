import Link from "next/link";
import type { CSSProperties } from "react";
import type { Product } from "@/lib/catalog";
import { money } from "@/lib/pricing";
import { themeHex } from "@/lib/voxel/palette";
import AddToCart from "./AddToCart";
import VoxelCanvas from "./VoxelCanvas";

function accentStyle(theme: string): CSSProperties {
  return { "--accent": themeHex(theme)[2] } as CSSProperties;
}

function priceSuffix(p: Product) {
  if (p.category === "rank") return "one-time";
  if (p.category === "crate") return "per key";
  return "instant delivery";
}

export function ProductCard({ product: p, height = 300 }: { product: Product; height?: number }) {
  return (
    <article className="rank-card panel flex flex-col overflow-hidden" style={accentStyle(p.theme)}>
      <div className="relative">
        {p.badge && <span className="chip absolute left-3 top-3 z-[1]">{p.badge}</span>}
        {p.category === "rank" && (
          <span className="absolute right-4 top-3 z-[1] font-[Pixelify_Sans,monospace] text-[18px] font-semibold tracking-wide text-[#d8b4fe]">
            TIER {p.tier}
          </span>
        )}
        <VoxelCanvas
          model={p.model}
          theme={p.theme}
          tier={p.category === "rank" ? p.tier : p.tier + 1}
          height={height}
          label={`${p.name}: a floating block-built 3D model. Drag to rotate.`}
        />
      </div>
      <div className="strip" aria-hidden="true" />
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div>
          <h3 className="m-0 font-[Montserrat,sans-serif] text-[25px] font-extrabold leading-[1.2] tracking-[-0.01em]">
            <Link href={`/product/${p.slug}`} className="!text-white no-underline hover:!text-[#e3c8ff]">
              {p.name}
            </Link>
          </h3>
          <p className="m-0 mt-1 text-[16px] text-[#cfc4e8]">{p.tagline}</p>
        </div>
        <p className="m-0 flex items-baseline gap-2">
          <span className="font-[Pixelify_Sans,monospace] text-[42px] font-semibold leading-none text-white">
            {money(p.priceCents)}
          </span>
          <span className="text-[14px] text-[#b9aed6]">{priceSuffix(p)}</span>
        </p>
        <ul className="m-0 flex list-none flex-col gap-[6px] p-0 text-[16px]">
          {p.perks.slice(0, p.category === "rank" ? 4 : 3).map((perk) => (
            <li key={perk} className="flex gap-3 text-[#d5cbec]">
              <span className="bullet" aria-hidden="true" />
              <span>{perk}</span>
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap gap-3 pt-3">
          <AddToCart slug={p.slug} small />
          <Link href={`/product/${p.slug}`} className="btn btn-quiet btn-sm">
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}

/** The top-tier rank gets a full-width showcase. */
export function FeaturedRank({ product: p }: { product: Product }) {
  return (
    <article
      className="rank-card panel mt-12 grid overflow-hidden md:grid-cols-[1.1fr_1fr]"
      style={{ ...accentStyle(p.theme), borderColor: "#ffd68a55" }}
    >
      <div className="relative min-h-[420px] bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,.28),transparent_68%)]">
        {p.badge && <span className="chip absolute left-4 top-4 z-[1]">{p.badge}</span>}
        <VoxelCanvas
          model={p.model}
          theme={p.theme}
          tier={7}
          height={460}
          spin={0.16}
          label={`${p.name}: a ringed block planet crowned by a star. Drag to rotate.`}
        />
      </div>
      <div className="flex flex-col justify-center gap-5 p-[clamp(24px,4vw,56px)]">
        <span className="font-[Pixelify_Sans,monospace] text-[20px] font-semibold tracking-wide text-[#ffd68a]">
          TIER {p.tier} · TOP RANK
        </span>
        <h3 className="m-0 font-[Montserrat,sans-serif] text-[clamp(40px,5vw,72px)] font-black leading-none tracking-[-0.03em] [background:linear-gradient(180deg,#fff_18%,#e3c8ff_48%,#a855f7_86%)] [-webkit-background-clip:text] [background-clip:text] text-transparent">
          {p.name}
        </h3>
        <p className="m-0 text-[19px] text-[#cfc4e8]">{p.description}</p>
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {p.perks.map((perk) => (
            <li key={perk} className="flex gap-3 text-[#ece7f7]">
              <span className="bullet" aria-hidden="true" />
              <span>{perk}</span>
            </li>
          ))}
        </ul>
        <p className="m-0 flex items-baseline gap-2">
          <span className="font-[Pixelify_Sans,monospace] text-[56px] font-semibold leading-none text-white">
            {money(p.priceCents)}
          </span>
          <span className="text-[15px] text-[#b9aed6]">one-time · upgrades credit your current rank</span>
        </p>
        <div className="flex flex-wrap gap-3">
          <AddToCart slug={p.slug} variant="gold" label="Get Astral" />
          <Link href={`/product/${p.slug}`} className="btn btn-quiet">
            View in 3D
          </Link>
        </div>
      </div>
    </article>
  );
}
