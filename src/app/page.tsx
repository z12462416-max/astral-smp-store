import Link from "next/link";
import CompareTable from "@/components/CompareTable";
import HeroPlanet from "@/components/HeroPlanet";
import { FeaturedRank, ProductCard } from "@/components/ProductCard";
import ServerAddress from "@/components/ServerAddress";
import VoxelCanvas from "@/components/VoxelCanvas";
import { FAQ } from "@/lib/catalog";
import { getProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

const WHY = [
  {
    isle: "isle0",
    title: "Keeps the lights on",
    text: "Servers, backups, DDoS protection and staff tools aren't free. Every purchase goes straight back into a faster, safer world.",
  },
  {
    isle: "isle1",
    title: "Perks you'll actually use",
    text: "Homes, claims, portable crafting, ender chests and monthly keys. Quality-of-life that makes every season smoother.",
  },
  {
    isle: "isle2",
    title: "Fuels bigger events",
    text: "Supporter funds pay for event prizes, community builds and the next season's plugins. Astral keeps calling.",
  },
];

const STEPS = [
  { t: "Pick your loot", d: "Choose a rank, a few crate keys or a pouch of Astral Coins. Add as many as you like to your cart." },
  { t: "Enter your username", d: "Java or Bedrock — we deliver straight to your in-game name. Upgrading? Tell us your current rank and only pay the difference." },
  { t: "Place your order", d: "You'll get an order code like AST-7K3M9Q. Keep it safe: it's your receipt." },
  { t: "Confirm in Discord", d: "Open a ticket in our Discord with your code. Staff confirm it and your items land in-game within minutes." },
];

export default async function Home() {
  const products = await getProducts();
  const ranks = products.filter((p) => p.category === "rank").sort((a, b) => a.tier - b.tier);
  const crates = products.filter((p) => p.category === "crate");
  const coins = products.filter((p) => p.category === "coins");
  const top = ranks[ranks.length - 1];
  const rest = ranks.slice(0, -1);

  return (
    <main>
      {/* ------------------------------------------------------------ HERO */}
      <section aria-label="Astral SMP Store" className="relative -mt-[60px] pb-[clamp(56px,6vw,88px)] text-center">
        <div
          className="comet absolute left-[6%] top-[120px] h-[3px] w-[150px] opacity-0"
          aria-hidden="true"
          style={{ background: "linear-gradient(90deg, rgba(216,180,254,0), #fff)" }}
        />
        <HeroPlanet />
        <div className="pointer-events-none relative px-5" style={{ marginTop: "calc(-0.86 * clamp(2.6rem, 9.6vw, 11.5rem))" }}>
          <h1
            className="m-0 whitespace-nowrap font-[Montserrat,'Segoe_UI',sans-serif] font-black leading-none tracking-[-0.03em] text-transparent"
            style={{
              fontSize: "clamp(2.6rem, 9.6vw, 11.5rem)",
              background: "linear-gradient(180deg, #ffffff 18%, #e3c8ff 48%, #a855f7 86%)",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
            }}
          >
            ASTRAL STORE
          </h1>
        </div>
        <div className="mx-auto flex max-w-[720px] flex-col items-center gap-[22px] px-5 pt-[22px]">
          <p className="m-0 text-[clamp(18px,1.6vw,22px)] leading-[1.5] text-[#d5cbec] [text-wrap:balance]">
            Grab a rank, a crate key or a pouch of coins, and keep the stars burning. Every purchase keeps Astral SMP
            online, fast and free to join.
          </p>
          <ServerAddress />
          <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-1 text-[16px]">
            <span className="font-semibold text-[#ffd68a]">Season X coming soon...</span>
            <Link href="/#ranks" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-[5px]">
              Browse ranks
            </Link>
            <Link href="/#compare" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-[5px]">
              Compare perks
            </Link>
          </div>
        </div>
      </section>

      {/* ----------------------------------------------------------- RANKS */}
      <section id="ranks" className="wrap section pt-[clamp(40px,5vw,72px)]">
        <div className="grid items-end gap-x-16 gap-y-5 [grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr))]">
          <h2 className="h2">Choose your rank</h2>
          <p className="lead">
            {ranks.length} ranks, each built from blocks you can spin around. Climb the ladder one star at a time —
            when you upgrade, your current rank is credited.
          </p>
        </div>
        <div className="stagger mt-10 grid items-start gap-x-10 gap-y-12 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
          {rest.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
        {top && <FeaturedRank product={top} />}
      </section>

      {/* --------------------------------------------------------- COMPARE */}
      <section id="compare" className="wrap section">
        <div className="mb-10 grid items-end gap-x-16 gap-y-5 [grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr))]">
          <h2 className="h2">Compare every perk</h2>
          <p className="lead">Every rank includes everything below it. Scroll sideways on small screens.</p>
        </div>
        <CompareTable ranks={ranks} />
      </section>

      {/* ---------------------------------------------------------- CRATES */}
      <section id="crates" className="wrap section">
        <div className="grid items-end gap-x-16 gap-y-5 [grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr))]">
          <h2 className="h2">Crate keys</h2>
          <p className="lead">
            Open a crate, watch it glow. Keys stack, so grab a handful — and Elite and above get free monthly keys
            with their rank.
          </p>
        </div>
        <div className="stagger mt-10 grid items-start gap-x-10 gap-y-12 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
          {crates.map((p) => (
            <ProductCard key={p.slug} product={p} height={300} />
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------------- COINS */}
      <section id="coins" className="wrap section">
        <div className="grid items-end gap-x-16 gap-y-5 [grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr))]">
          <h2 className="h2">Astral Coins</h2>
          <p className="lead">The in-game currency for the coin shop, upgrades and more. Bigger hoards come with bonus coins.</p>
        </div>
        <div className="mt-10 grid items-start gap-10 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
          {coins.map((p) => (
            <ProductCard key={p.slug} product={p} height={250} />
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------- WHY */}
      <section id="why" className="wrap section">
        <div className="grid items-end gap-x-16 gap-y-5 [grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr))]">
          <h2 className="h2">Why support Astral?</h2>
          <p className="lead">
            Astral SMP is built by players, for players. Here is where your support goes.
          </p>
        </div>
        <div className="mt-10 grid items-start gap-x-10 gap-y-12 [grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))]">
          {WHY.map((w, i) => (
            <div key={w.isle} style={{ marginTop: [0, 88, 24][i] }} className="max-[940px]:!mt-0">
              <VoxelCanvas
                model={w.isle}
                theme="violet"
                tier={3}
                height={400}
                bob={6}
                spin={0.1}
                yaw0={[0.7, 0.62, 0.5][i]}
                fill={0.95}
                label={`${w.title}: a floating island made of blocks. Drag to rotate.`}
              />
              <h3 className="m-0 mb-[10px] mt-3 font-[Montserrat,sans-serif] text-[25px] font-extrabold leading-[1.2] tracking-[-0.01em]">{w.title}</h3>
              <p className="m-0 text-[17px] text-[#cfc4e8] [text-wrap:pretty]">{w.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------ STEPS */}
      <section id="how" className="wrap section">
        <h2 className="h2">How it works</h2>
        <p className="mb-0 mt-4 text-[19px] text-[#cfc4e8]">Up and running in under a minute, on Java or Bedrock.</p>
        <ol className="m-0 mt-10 grid list-none items-end gap-0 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr))]">
          {STEPS.map((s, i) => (
            <li
              key={s.t}
              className="box-border bg-[linear-gradient(180deg,#24153f,#150c2a)]"
              style={{ minHeight: [310, 360, 410, 460][i] }}
            >
              <div className="strip" aria-hidden="true" />
              <div className="px-[26px] pb-8 pt-6">
                <span className="block font-[Pixelify_Sans,monospace] text-[60px] font-semibold leading-none text-[#d8b4fe]">{i + 1}</span>
                <h3 className="m-0 my-[10px] font-[Montserrat,sans-serif] text-[22px] font-extrabold leading-[1.2]">{s.t}</h3>
                <p className="m-0 text-[17px] text-[#cfc4e8] [text-wrap:pretty]">{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* -------------------------------------------------------------- FAQ */}
      <section id="faq" className="wrap section">
        <div className="mb-8">
          <h2 className="h2">Questions</h2>
        </div>
        <div className="max-w-[860px] border-t-2 border-[#2a1a4e]">
          {FAQ.map((f) => (
            <details key={f.q} className="faq">
              <summary>{f.q}</summary>
              <p className="m-0 pb-6 pr-12 text-[18px] text-[#cfc4e8] [text-wrap:pretty]">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
