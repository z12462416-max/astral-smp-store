import { DISCORD_URL } from "@/lib/catalog";
import Landscape from "./Landscape";
import { Logo } from "./SiteHeader";

const links: [string, string][] = [
  ["Join our Discord", DISCORD_URL],
  ["Main site", "https://astralsmp.org"],
  ["YouTube", "https://www.youtube.com/@astralsmpmc"],
  ["TikTok", "https://www.tiktok.com/@officialastralsmp"],
];

export default function SiteFooter() {
  return (
    <footer>
      <Landscape />
      <div className="bg-[#0d0719] px-[clamp(20px,4vw,48px)] pb-11 pt-7">
        <div className="mx-auto flex max-w-[1184px] flex-wrap items-center justify-between gap-x-10 gap-y-4">
          <span className="inline-flex items-center gap-3 font-[Montserrat,sans-serif] text-[20px] font-extrabold">
            <Logo id="footPlanet" />
            Astral SMP Store
          </span>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-7">
            {links.map(([label, href]) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener"
                className="inline-flex min-h-11 items-center text-[16px] font-semibold !text-[#d5cbec] no-underline hover:!text-white"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
        <p className="mx-auto mt-[18px] max-w-[1184px] text-[15px] text-[#b9aed6]">
          © 2026 Astral SMP. Not affiliated with Mojang or Microsoft. Purchases support the server and are
          confirmed by staff via Discord.
        </p>
      </div>
    </footer>
  );
}
