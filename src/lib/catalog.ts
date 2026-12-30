/**
 * Store catalog — the single source of truth for what is sold.
 * It is seeded into Postgres on first request (see src/lib/store.ts); after that you can edit
 * prices/perks directly in the `products` table.
 *
 * NOTE: rank names for the three top tiers (Elite, Immortal, Astral) come from the server's own
 * old kit names. The perks/prices below are sample values — swap them for your real ones.
 */

export type Category = "rank" | "crate" | "coins";

export interface Product {
  slug: string;
  name: string;
  category: Category;
  priceCents: number;
  tier: number;
  tagline: string;
  description: string;
  /** colour theme key from src/lib/voxel/palette.ts */
  theme: string;
  /** 3D model key from src/lib/voxel/models.ts */
  model: string;
  badge: string | null;
  perks: string[];
  sort: number;
}

export const CATALOG: Product[] = [
  // ------------------------------------------------------------------ RANKS
  {
    slug: "stardust",
    name: "Stardust",
    category: "rank",
    priceCents: 499,
    tier: 1,
    tagline: "Your first spark in the dark.",
    description:
      "The entry rank. A little sparkle next to your name, a couple of extra homes and a monthly pouch of Astral Coins — the perfect way to say thanks and get started.",
    theme: "stardust",
    model: "stardust",
    badge: null,
    perks: [
      "[Stardust] chat prefix & Discord role",
      "2 homes · 2,000 claim blocks",
      "/hat — wear any block",
      "250 Astral Coins every month",
    ],
    sort: 1,
  },
  {
    slug: "comet",
    name: "Comet",
    category: "rank",
    priceCents: 999,
    tier: 2,
    tagline: "Leave a trail wherever you go.",
    description:
      "More room to roam and a portable workbench so you never run back to base. Comes with a free crate key every single month.",
    theme: "comet",
    model: "comet",
    badge: null,
    perks: [
      "Everything in Stardust",
      "3 homes · 3,500 claim blocks",
      "/craft — portable workbench",
      "1 Stellar Crate key every month",
    ],
    sort: 2,
  },
  {
    slug: "nova",
    name: "Nova",
    category: "rank",
    priceCents: 1799,
    tier: 3,
    tagline: "Burn bright. Burn loud.",
    description:
      "Ender chest anywhere, coloured nicknames and a serious bump to homes and claims. The first rank that really changes your daily routine.",
    theme: "nova",
    model: "nova",
    badge: null,
    perks: [
      "Everything in Comet",
      "5 homes · 6,000 claim blocks",
      "/ec — ender chest anywhere",
      "/nick — coloured nicknames",
      "2 Stellar Crate keys every month",
    ],
    sort: 3,
  },
  {
    slug: "nebula",
    name: "Nebula",
    category: "rank",
    priceCents: 2999,
    tier: 4,
    tagline: "Born from stars, built for builders.",
    description:
      "Priority queue, /back after death and a big claim-block budget for mega builds. The community favourite for a reason.",
    theme: "nebula",
    model: "nebula",
    badge: "Most popular",
    perks: [
      "Everything in Nova",
      "7 homes · 10,000 claim blocks",
      "/back — return to your death point",
      "Priority join queue",
      "4 crate keys every month",
    ],
    sort: 4,
  },
  {
    slug: "elite",
    name: "Elite",
    category: "rank",
    priceCents: 4499,
    tier: 5,
    tagline: "Crowned among the constellations.",
    description:
      "Particle trails, a huge pile of monthly keys and the gold crown prefix that everyone recognises in chat.",
    theme: "elite",
    model: "elite",
    badge: null,
    perks: [
      "Everything in Nebula",
      "10 homes · 16,000 claim blocks",
      "Particle trails",
      "6 crate keys every month — Galactic included",
      "3,500 Astral Coins every month",
    ],
    sort: 5,
  },
  {
    slug: "immortal",
    name: "Immortal",
    category: "rank",
    priceCents: 6499,
    tier: 6,
    tagline: "Outlast every season.",
    description:
      "Exclusive Astral Aura cosmetics, enormous claim budget and Cosmic crate keys. For the ones who never log off.",
    theme: "immortal",
    model: "immortal",
    badge: null,
    perks: [
      "Everything in Elite",
      "15 homes · 25,000 claim blocks",
      "Exclusive Astral Aura cosmetics",
      "9 crate keys every month — Cosmic included",
      "6,000 Astral Coins every month",
    ],
    sort: 6,
  },
  {
    slug: "astral",
    name: "Astral",
    category: "rank",
    priceCents: 9999,
    tier: 7,
    tagline: "The whole galaxy, in your hands.",
    description:
      "The ultimate supporter rank. Every perk in the store, a custom chat tag, early access to new season plugins and the biggest monthly haul of keys and coins. Only one name sits at the top of the sky.",
    theme: "astral",
    model: "astral",
    badge: "Ultimate",
    perks: [
      "Everything in Immortal",
      "25 homes · 50,000 claim blocks",
      "Your own custom chat tag",
      "Early access to new season features",
      "15 crate keys + 10,000 Astral Coins every month",
    ],
    sort: 7,
  },

  // ----------------------------------------------------------------- CRATES
  {
    slug: "stellar-crate",
    name: "Stellar Crate Key",
    category: "crate",
    priceCents: 199,
    tier: 1,
    tagline: "A solid haul of everyday loot.",
    description:
      "One key to the Stellar Crate: resources, enchanted gear, spawn eggs and a small chance at Astral Coins. Keys can be stacked — buy as many as you like.",
    theme: "jade",
    model: "crate1",
    badge: null,
    perks: ["Resources & enchanted tools", "Spawn eggs & rare blocks", "Small chance of Astral Coins"],
    sort: 10,
  },
  {
    slug: "galactic-crate",
    name: "Galactic Crate Key",
    category: "crate",
    priceCents: 399,
    tier: 2,
    tagline: "Rarer drops, bigger sparkles.",
    description:
      "A step up: better enchants, full armor pieces, cosmetic tokens and bigger Astral Coin payouts.",
    theme: "azure",
    model: "crate2",
    badge: "Popular",
    perks: ["Max-enchant tools & armor pieces", "Cosmetic tokens", "Medium Astral Coin payouts"],
    sort: 11,
  },
  {
    slug: "cosmic-crate",
    name: "Cosmic Crate Key",
    category: "crate",
    priceCents: 699,
    tier: 3,
    tagline: "The rarest loot in the sky.",
    description:
      "Top-tier drops: full gear sets, exclusive cosmetics, rank vouchers and jackpot Astral Coins.",
    theme: "gold",
    model: "crate3",
    badge: "Rare",
    perks: ["Full gear sets", "Exclusive cosmetics", "Chance at a rank voucher", "Jackpot Astral Coins"],
    sort: 12,
  },

  // ------------------------------------------------------------------ COINS
  {
    slug: "coins-1k",
    name: "Coin Pouch",
    category: "coins",
    priceCents: 299,
    tier: 1,
    tagline: "1,000 Astral Coins",
    description: "A small pouch of Astral Coins for the in-game coin shop, jobs upgrades and more.",
    theme: "gold",
    model: "coins1",
    badge: null,
    perks: ["1,000 Astral Coins", "Delivered instantly in-game"],
    sort: 20,
  },
  {
    slug: "coins-5k",
    name: "Coin Stack",
    category: "coins",
    priceCents: 1299,
    tier: 2,
    tagline: "5,500 Astral Coins (+10%)",
    description: "A tidy stack with a 10% bonus on top.",
    theme: "gold",
    model: "coins2",
    badge: null,
    perks: ["5,000 + 500 bonus Astral Coins", "Delivered instantly in-game"],
    sort: 21,
  },
  {
    slug: "coins-12k",
    name: "Coin Hoard",
    category: "coins",
    priceCents: 2499,
    tier: 3,
    tagline: "12,000 Astral Coins (+20%)",
    description: "A proper hoard. Best value for regular shoppers, with a 20% bonus.",
    theme: "gold",
    model: "coins3",
    badge: "Best value",
    perks: ["10,000 + 2,000 bonus Astral Coins", "Delivered instantly in-game"],
    sort: 22,
  },
  {
    slug: "coins-30k",
    name: "Coin Vault",
    category: "coins",
    priceCents: 5499,
    tier: 4,
    tagline: "30,000 Astral Coins (+30%)",
    description: "A dragon-sized vault of coins with a 30% bonus. Never worry about the shop again.",
    theme: "gold",
    model: "coins4",
    badge: null,
    perks: ["23,000 + 7,000 bonus Astral Coins", "Delivered instantly in-game"],
    sort: 23,
  },
];

export const COUPONS = [
  { code: "ASTRAL10", percent: 10 },
  { code: "STARS5", percent: 5 },
];

/** Rank comparison matrix — one value per rank, in tier order (Stardust → Astral). */
export type Cell = string | number | boolean;
export const COMPARE_ROWS: { label: string; values: Cell[] }[] = [
  { label: "Chat prefix", values: ["[Stardust]", "[Comet]", "[Nova]", "[Nebula]", "[Elite]", "[Immortal]", "[Astral]"] },
  { label: "Discord role", values: [true, true, true, true, true, true, true] },
  { label: "Homes (/sethome)", values: [2, 3, 5, 7, 10, 15, 25] },
  { label: "Claim blocks", values: [2000, 3500, 6000, 10000, 16000, 25000, 50000] },
  { label: "Astral Coins / month", values: [250, 500, 1000, 2000, 3500, 6000, 10000] },
  { label: "Crate keys / month", values: [0, 1, 2, 4, 6, 9, 15] },
  { label: "/hat", values: [true, true, true, true, true, true, true] },
  { label: "/craft workbench", values: [false, true, true, true, true, true, true] },
  { label: "/ec ender chest", values: [false, false, true, true, true, true, true] },
  { label: "/nick nicknames", values: [false, false, true, true, true, true, true] },
  { label: "/back to death point", values: [false, false, false, true, true, true, true] },
  { label: "Priority join queue", values: [false, false, false, true, true, true, true] },
  { label: "Particle trails", values: [false, false, false, false, true, true, true] },
  { label: "Astral Aura cosmetics", values: [false, false, false, false, false, true, true] },
  { label: "Custom chat tag", values: [false, false, false, false, false, false, true] },
  { label: "Early season access", values: [false, false, false, false, false, false, true] },
];

export const FAQ: { q: string; a: string }[] = [
  {
    q: "How do I receive my purchase?",
    a: "Place your order, then open a ticket in our Discord and paste your order code. Once staff confirm it, your rank and items are applied in-game within a few minutes. If you are online, simply re-log.",
  },
  {
    q: "Does the store work on Bedrock?",
    a: "Yes. Astral SMP runs GeyserMC, so Java and Bedrock players can buy. Enter your username exactly as it appears in-game. Bedrock names usually start with a dot (for example .Steve).",
  },
  {
    q: "Can I upgrade my rank later?",
    a: "Absolutely. Pick the rank you already own at checkout and you only pay the difference — the price of your current rank is credited automatically.",
  },
  {
    q: "Is it pay-to-win?",
    a: "Ranks are about convenience, cosmetics and supporting the server. Nothing in the store gives you an unfair edge in PvP.",
  },
  {
    q: "What about refunds?",
    a: "Digital items are final once delivered. If something goes wrong or you are never delivered your purchase, open a Discord ticket and we will make it right.",
  },
  {
    q: "How are payments handled?",
    a: "This storefront is in preview: orders are saved to the database and confirmed by staff through a Discord ticket. When you are ready to go live, connect Tebex, Stripe or PayPal to the /api/orders route.",
  },
];

export const DISCORD_URL = "https://discord.gg/theastralsmp";
export const JAVA_IP = "play.astralsmp.org";
export const BEDROCK_IP = "play.astralsmp.org:19132";
