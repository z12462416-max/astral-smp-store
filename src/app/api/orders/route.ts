import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { priceCart, validUsername } from "@/lib/pricing";
import { getCouponPercent, getProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

// tiny in-memory limiter: 8 orders / 10 min / IP
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 600_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 8;
}

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function orderCode() {
  const bytes = randomBytes(6);
  let out = "";
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return `AST-${out}`;
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  if (limited(ip)) return NextResponse.json({ error: "Too many orders — please wait a few minutes." }, { status: 429 });

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  const edition = body.edition === "bedrock" ? "bedrock" : "java";
  const username = str(body.username, 32);
  const discord = str(body.discord, 64) || null;
  const email = str(body.email, 160) || null;
  const ownedRank = str(body.ownedRank, 64) || null;
  const couponRaw = str(body.coupon, 32);

  if (!validUsername(username, edition)) {
    return NextResponse.json(
      {
        error:
          edition === "java"
            ? "Java usernames are 3–16 characters: letters, numbers and underscores."
            : "That doesn't look like a valid Bedrock gamertag.",
      },
      { status: 400 },
    );
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "That email address looks wrong." }, { status: 400 });
  }

  const rawItems = Array.isArray(body.items) ? body.items : [];
  const items = rawItems
    .slice(0, 20)
    .map((i) => ({
      slug: str((i as { slug?: unknown }).slug, 64),
      qty: Number((i as { qty?: unknown }).qty) || 1,
    }))
    .filter((i) => i.slug);
  if (!items.length) return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });

  try {
    const catalog = await getProducts();
    let couponPercent = 0;
    let couponCode: string | null = null;
    if (couponRaw) {
      const p = await getCouponPercent(couponRaw);
      if (p === null) return NextResponse.json({ error: "That coupon code isn't valid." }, { status: 400 });
      couponPercent = p;
      couponCode = couponRaw.toUpperCase();
    }
    const priced = priceCart(items, catalog, { ownedSlug: ownedRank, couponPercent });
    if (priced.errors.length) return NextResponse.json({ error: priced.errors[0] }, { status: 400 });

    const code = orderCode();
    await db.transaction(async (tx) => {
      const [o] = await tx
        .insert(orders)
        .values({
          code,
          username,
          edition,
          discord,
          email,
          ownedRank,
          couponCode,
          subtotalCents: priced.subtotalCents,
          discountCents: priced.discountCents,
          totalCents: priced.totalCents,
        })
        .returning({ id: orders.id });
      await tx.insert(orderItems).values(
        priced.lines.map((l) => ({
          orderId: o.id,
          productSlug: l.slug,
          name: l.name,
          unitPriceCents: l.unitCents,
          upgradeCreditCents: l.creditCents,
          qty: l.qty,
        })),
      );
    });
    return NextResponse.json({ ok: true, code });
  } catch (err) {
    console.error("[orders] failed", err);
    return NextResponse.json({ error: "We couldn't save your order. Please try again." }, { status: 500 });
  }
}
