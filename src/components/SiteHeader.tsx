"use client";

import Link from "next/link";
import { useState } from "react";
import { DISCORD_URL } from "@/lib/catalog";
import { useCart } from "./CartProvider";

export function Logo({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" width="38" height="38" viewBox="0 0 64 64" fill="none">
      <defs>
        <radialGradient id={id} cx="35%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#e9d5ff" />
          <stop offset="50%" stopColor="#a855f7" />
          <stop offset="100%" stopColor="#4c1d95" />
        </radialGradient>
      </defs>
      <path d="M2,32 A30,9 0 0 1 62,32" stroke="#d8b4fe" strokeWidth="2.5" />
      <path d="M10,32 A22,6 0 0 1 54,32" stroke="#a855f7" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="15" fill={`url(#${id})`} />
      <path d="M10,32 A22,6 0 0 0 54,32" stroke="#a855f7" strokeWidth="2.5" />
      <path d="M2,32 A30,9 0 0 0 62,32" stroke="#d8b4fe" strokeWidth="2.5" />
    </svg>
  );
}

const NAV: [string, string][] = [
  ["Ranks", "/#ranks"],
  ["Compare", "/#compare"],
  ["Crates", "/#crates"],
  ["Coins", "/#coins"],
  ["FAQ", "/#faq"],
];

export default function SiteHeader() {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 bg-[#5b21b6] px-6 py-[6px] text-center text-[15px] font-semibold text-white">
        <span>Store preview — orders are confirmed by staff in Discord.</span>
        <a
          href={DISCORD_URL}
          target="_blank"
          rel="noopener"
          className="inline-flex min-h-11 items-center font-bold !text-white underline underline-offset-4"
        >
          Join Discord
        </a>
      </div>

      <header className="relative z-[5] mx-auto flex max-w-[1280px] items-center justify-between gap-5 px-[clamp(20px,4vw,48px)] py-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-3 whitespace-nowrap font-[Montserrat,'Segoe_UI',sans-serif] text-[20px] font-extrabold !text-white no-underline"
        >
          <Logo id="navPlanet" />
          <span>
            Astral <span className="text-[#d8b4fe]">Store</span>
          </span>
        </Link>

        <nav aria-label="Main" className="desk flex gap-[6px]">
          {NAV.map(([label, href]) => (
            <Link key={href} href={href} className="navlink">
              {label}
            </Link>
          ))}
          <a className="navlink" href="https://astralsmp.org" target="_blank" rel="noopener">
            Main site
          </a>
        </nav>

        <div className="flex items-center gap-[6px]">
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => setOpen(true)} aria-label={`Open cart, ${count} items`}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 4h-2l-1 2v2h2l3.6 7.6-1.4 2.4c-.1.3-.2.6-.2 1 0 1.1.9 2 2 2h10v-2H10.4c-.1 0-.2-.1-.2-.2v-.1l.9-1.7h7.5c.8 0 1.4-.4 1.7-1l3.6-6.5c.1-.2.1-.3.1-.5 0-.6-.4-1-1-1H7.2L7 4zm3 16c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm8 0c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" transform="translate(-2 -3)" />
            </svg>
            <span className="max-[480px]:hidden">Cart</span>
            <span
              className="grid min-w-[22px] place-items-center rounded-[3px] px-[5px] text-[14px] font-extrabold leading-[22px]"
              style={{ background: count ? "#ffd68a" : "#2c1b52", color: count ? "#2a1700" : "#b9aed6" }}
            >
              {count}
            </span>
          </button>
          <button
            type="button"
            className="menu-btn btn btn-quiet btn-sm"
            aria-expanded={menu}
            aria-controls="menu"
            onClick={() => setMenu((m) => !m)}
          >
            {menu ? "Close" : "Menu"}
          </button>
        </div>
      </header>

      {menu && (
        <nav
          id="menu"
          aria-label="Menu"
          className="relative z-[5] mx-5 flex flex-col rounded border-2 border-[#4a3480] bg-[#1a1030] p-[10px]"
        >
          {NAV.map(([label, href]) => (
            <Link key={href} href={href} className="navlink !flex" onClick={() => setMenu(false)}>
              {label}
            </Link>
          ))}
          <a className="navlink !flex" href="https://astralsmp.org" target="_blank" rel="noopener">
            Main site
          </a>
        </nav>
      )}
    </>
  );
}
