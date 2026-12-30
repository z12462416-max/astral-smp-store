import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { coupons, products } from "@/db/schema";
import { CATALOG, COUPONS, type Product } from "./catalog";

/** Server-only data access. Falls back to the in-code catalog if the database is unreachable. */

let seeding: Promise<void> | null = null;

export function ensureSeeded(): Promise<void> {
  if (!seeding) {
    seeding = (async () => {
      await db
        .insert(products)
        .values(
          CATALOG.map((p) => ({
            slug: p.slug,
            name: p.name,
            category: p.category,
            priceCents: p.priceCents,
            tier: p.tier,
            tagline: p.tagline,
            description: p.description,
            theme: p.theme,
            model: p.model,
            badge: p.badge,
            perks: p.perks,
            sort: p.sort,
          })),
        )
        .onConflictDoNothing({ target: products.slug });
      await db.insert(coupons).values(COUPONS).onConflictDoNothing({ target: coupons.code });
    })().catch((err) => {
      seeding = null;
      throw err;
    });
  }
  return seeding;
}

type Row = typeof products.$inferSelect;

function toProduct(r: Row): Product {
  return {
    slug: r.slug,
    name: r.name,
    category: r.category as Product["category"],
    priceCents: r.priceCents,
    tier: r.tier,
    tagline: r.tagline,
    description: r.description,
    theme: r.theme,
    model: r.model,
    badge: r.badge,
    perks: r.perks,
    sort: r.sort,
  };
}

export async function getProducts(): Promise<Product[]> {
  try {
    await ensureSeeded();
    const rows = await db.select().from(products).where(eq(products.active, true)).orderBy(asc(products.sort));
    return rows.map(toProduct);
  } catch (err) {
    console.error("[store] database unavailable, serving built-in catalog", err);
    return [...CATALOG].sort((a, b) => a.sort - b.sort);
  }
}

export async function getProduct(slug: string): Promise<Product | null> {
  const all = await getProducts();
  return all.find((p) => p.slug === slug) ?? null;
}

export async function getCouponPercent(code: string): Promise<number | null> {
  await ensureSeeded();
  const [row] = await db.select().from(coupons).where(eq(coupons.code, code.trim().toUpperCase())).limit(1);
  return row && row.active ? row.percent : null;
}
