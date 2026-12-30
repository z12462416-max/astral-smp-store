import type { Product } from "./catalog";

/** Shared by the browser (live totals) and the API (authoritative totals). Works in cents. */

export type PricingProduct = Pick<Product, "slug" | "name" | "category" | "tier" | "priceCents">;

export interface CartInput {
  slug: string;
  qty: number;
}

export interface PricedLine {
  slug: string;
  name: string;
  category: Product["category"];
  qty: number;
  baseCents: number;
  /** credit for an already-owned lower rank */
  creditCents: number;
  unitCents: number;
  lineCents: number;
}

export interface PricedCart {
  lines: PricedLine[];
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
  errors: string[];
}

export function money(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export function priceCart(
  items: CartInput[],
  products: PricingProduct[],
  opts: { ownedSlug?: string | null; couponPercent?: number } = {},
): PricedCart {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const owned = opts.ownedSlug ? bySlug.get(opts.ownedSlug) : undefined;
  const errors: string[] = [];
  const lines: PricedLine[] = [];
  let ranks = 0;

  for (const it of items) {
    const p = bySlug.get(it.slug);
    if (!p) {
      errors.push(`Unknown item: ${it.slug}`);
      continue;
    }
    const qty = Math.max(1, Math.min(99, Math.floor(it.qty) || 1));
    if (p.category === "rank") {
      ranks++;
      if (qty !== 1) errors.push("You can only buy one rank at a time.");
      if (owned && owned.category === "rank" && owned.tier >= p.tier) {
        errors.push(`You already have ${owned.name} — choose a higher rank to upgrade.`);
      }
    }
    const credit = p.category === "rank" && owned && owned.category === "rank" && owned.tier < p.tier ? owned.priceCents : 0;
    const unit = Math.max(0, p.priceCents - credit);
    const q = p.category === "rank" ? 1 : qty;
    lines.push({
      slug: p.slug,
      name: p.name,
      category: p.category,
      qty: q,
      baseCents: p.priceCents,
      creditCents: credit,
      unitCents: unit,
      lineCents: unit * q,
    });
  }
  if (ranks > 1) errors.push("Only one rank can be in your cart.");

  const subtotalCents = lines.reduce((n, l) => n + l.lineCents, 0);
  const percent = Math.max(0, Math.min(100, opts.couponPercent ?? 0));
  const discountCents = Math.round((subtotalCents * percent) / 100);
  return { lines, subtotalCents, discountCents, totalCents: subtotalCents - discountCents, errors };
}

/** Minecraft name rules. Bedrock (Floodgate) names may start with a "." prefix and contain spaces replaced by "_". */
export function validUsername(name: string, edition: "java" | "bedrock"): boolean {
  if (edition === "java") return /^[A-Za-z0-9_]{3,16}$/.test(name);
  return /^\.?[A-Za-z0-9_ ]{3,24}$/.test(name);
}
