import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PixelGem from "@/components/PixelGem";
import ProductActions from "@/components/ProductActions";
import VoxelCanvas from "@/components/VoxelCanvas";
import { money } from "@/lib/pricing";
import { getProduct, getProducts } from "@/lib/store";
import { themeHex } from "@/lib/voxel/palette";
import type { CSSProperties } from "react";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  return { title: p ? `${p.name} — Astral SMP Store` : "Not found — Astral SMP Store", description: p?.tagline };
}

const LABEL = { rank: "Ranks", crate: "Crates", coins: "Coins" } as const;
const ANCHOR = { rank: "#ranks", crate: "#crates", coins: "#coins" } as const;

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) notFound();

  const all = await getProducts();
  const group = all.filter((x) => x.category === p.category).sort((a, b) => a.sort - b.sort);
  const i = group.findIndex((x) => x.slug === p.slug);
  const prev = group[i - 1];
  const next = group[i + 1];
  const hex = themeHex(p.theme);
  const isRank = p.category === "rank";

  return (
    <main className="wrap section pt-6" style={{ "--accent": hex[2] } as CSSProperties}>
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-[15px] text-[#b9aed6]">
        <Link href="/">Store</Link>
        <span aria-hidden="true">/</span>
        <Link href={`/${ANCHOR[p.category]}`}>{LABEL[p.category]}</Link>
        <span aria-hidden="true">/</span>
        <span className="text-white">{p.name}</span>
      </nav>

      <div className="grid items-start gap-10 [grid-template-columns:repeat(auto-fit,minmax(min(440px,100%),1fr))]">
        {/* ---- 3D viewer ---- */}
        <div className="panel relative overflow-hidden">
          {p.badge && <span className="chip absolute left-4 top-4 z-[1]">{p.badge}</span>}
          <VoxelCanvas
            model={p.model}
            theme={p.theme}
            tier={isRank ? p.tier : p.tier + 1}
            height={560}
            interactive="xy"
            spin={0.14}
            pitch={0.5}
            fill={0.94}
            label={`${p.name}: an interactive 3D block model. Drag to rotate and tilt.`}
          />
          <div className="strip" aria-hidden="true" />
          <p className="m-0 bg-[#150c2a] px-5 py-3 text-center text-[14px] text-[#b9aed6]">
            <span className="text-[#d8b4fe]">Drag</span> to spin &amp; tilt · rendered live from {p.name.toLowerCase()}&apos;s
            own block data
          </p>
        </div>

        {/* ---- info ---- */}
        <div className="flex flex-col gap-6">
          {isRank && (
            <span className="font-[Pixelify_Sans,monospace] text-[20px] font-semibold tracking-wide" style={{ color: hex[3] }}>
              TIER {p.tier} RANK
            </span>
          )}
          <h1 className="m-0 font-[Montserrat,sans-serif] text-[clamp(44px,6vw,84px)] font-black leading-none tracking-[-0.03em] text-transparent [-webkit-background-clip:text] [background-clip:text]" style={{ backgroundImage: `linear-gradient(180deg, #fff 18%, ${hex[4]} 48%, ${hex[2]} 90%)` }}>
            {p.name}
          </h1>
          <p className="m-0 text-[22px] font-semibold text-[#e3c8ff]">{p.tagline}</p>
          <p className="m-0 text-[18px] text-[#cfc4e8] [text-wrap:pretty]">{p.description}</p>

          <p className="m-0 flex items-baseline gap-3">
            <span className="font-[Pixelify_Sans,monospace] text-[64px] font-semibold leading-none text-white">{money(p.priceCents)}</span>
            <span className="text-[15px] text-[#b9aed6]">{isRank ? "one-time payment" : p.category === "crate" ? "per key" : "instant delivery"}</span>
          </p>

          <ProductActions product={p} />

          <div className="panel p-6">
            <h2 className="m-0 mb-3 font-[Montserrat,sans-serif] text-[20px] font-extrabold">What&apos;s included</h2>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {p.perks.map((perk) => (
                <li key={perk} className="flex gap-3 text-[#ece7f7]">
                  <span className="bullet" aria-hidden="true" />
                  <span>{perk}</span>
                </li>
              ))}
            </ul>
          </div>

          {isRank && (
            <p className="m-0 rounded border-2 border-[#3a2768] bg-[#150c2a] p-4 text-[16px] text-[#cfc4e8]">
              <strong className="text-[#ffd68a]">Upgrading?</strong> Choose the rank you already own at checkout and your
              payment is credited automatically — you only pay the difference.{" "}
              <Link href="/#compare" className="font-semibold underline underline-offset-4">
                Compare all ranks
              </Link>
            </p>
          )}
        </div>
      </div>

      {/* ---- neighbours ---- */}
      <div className="mt-16 grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
        {[prev, next].map((n, k) =>
          n ? (
            <Link
              key={n.slug}
              href={`/product/${n.slug}`}
              className="rank-card panel flex items-center gap-4 p-5 !text-white no-underline"
              style={{ "--accent": themeHex(n.theme)[2] } as CSSProperties}
            >
              <PixelGem theme={n.theme} size={56} />
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] text-[#b9aed6]">{k === 0 ? "← Previous" : "Next →"}</span>
                <span className="block font-[Montserrat,sans-serif] text-[22px] font-extrabold">{n.name}</span>
                <span className="block text-[15px] text-[#cfc4e8]">{money(n.priceCents)}</span>
              </span>
            </Link>
          ) : null,
        )}
      </div>
    </main>
  );
}
