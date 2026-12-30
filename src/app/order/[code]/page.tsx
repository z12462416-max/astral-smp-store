import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, eq } from "drizzle-orm";
import CopyButton from "@/components/CopyButton";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import { DISCORD_URL } from "@/lib/catalog";
import { money } from "@/lib/pricing";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ code: string }> };

export const metadata: Metadata = { title: "Your order — Astral SMP Store", robots: { index: false } };

const STATUS: Record<string, { label: string; bg: string; fg: string }> = {
  pending: { label: "Awaiting confirmation", bg: "#ffd68a", fg: "#2a1700" },
  paid: { label: "Paid — delivering", bg: "#7de8bf", fg: "#06281d" },
  delivered: { label: "Delivered", bg: "#a855f7", fg: "#fff" },
  cancelled: { label: "Cancelled", bg: "#4a3480", fg: "#fff" },
};

export default async function OrderPage({ params }: Params) {
  const { code } = await params;
  const clean = code.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 16);
  const [order] = await db.select().from(orders).where(eq(orders.code, clean)).limit(1);
  if (!order) notFound();
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id)).orderBy(asc(orderItems.id));
  const st = STATUS[order.status] ?? STATUS.pending;

  return (
    <main className="wrap section pt-10">
      <div className="mx-auto max-w-[860px]">
        <span className="chip" style={{ background: st.bg, color: st.fg }}>
          {st.label}
        </span>
        <h1 className="h2 mt-4">Order placed — thank you, {order.username}!</h1>
        <p className="mt-4 text-[19px] text-[#cfc4e8]">
          Your items are reserved. Open a ticket in our Discord with the code below and staff will confirm your order.
        </p>

        <div className="panel mt-8 flex flex-wrap items-center justify-between gap-4 p-6">
          <div>
            <p className="m-0 text-[14px] text-[#b9aed6]">Order code</p>
            <p className="m-0 font-[Pixelify_Sans,monospace] text-[clamp(36px,6vw,56px)] font-semibold leading-none tracking-wider text-[#ffd68a]">{order.code}</p>
          </div>
          <CopyButton text={order.code} label="Copy code" />
        </div>

        <div className="panel mt-8 overflow-hidden">
          <div className="strip" aria-hidden="true" />
          <div className="p-6">
            <table className="w-full border-collapse text-[17px]">
              <caption className="sr-only">Items in this order</caption>
              <tbody>
                {items.map((it) => (
                  <tr key={it.id} className="border-b-2 border-[#2a1a4e]">
                    <td className="py-3">
                      <span className="font-bold">{it.name}</span>
                      {it.qty > 1 && <span className="text-[#b9aed6]"> × {it.qty}</span>}
                      {it.upgradeCreditCents > 0 && <span className="block text-[14px] text-[#7de8bf]">Upgrade credit −{money(it.upgradeCreditCents)} applied</span>}
                    </td>
                    <td className="py-3 text-right font-bold">{money(it.unitPriceCents * it.qty)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="m-0 mt-4 flex flex-col gap-1">
              {order.discountCents > 0 && (
                <div className="flex justify-between text-[#7de8bf]">
                  <dt>Coupon {order.couponCode}</dt>
                  <dd className="m-0">−{money(order.discountCents)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between">
                <dt className="font-bold">Total</dt>
                <dd className="m-0 font-[Pixelify_Sans,monospace] text-[40px] font-semibold text-white">{money(order.totalCents)}</dd>
              </div>
            </dl>
            <p className="m-0 mt-3 text-[14px] text-[#b9aed6]">
              Delivering to <strong className="text-white">{order.username}</strong> ({order.edition === "java" ? "Java" : "Bedrock"}) ·{" "}
              {new Date(order.createdAt).toUTCString()}
            </p>
          </div>
        </div>

        <ol className="m-0 mt-10 grid list-none gap-4 p-0 [grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr))]">
          {["Copy your order code", "Open a ticket in #support on Discord", "Staff confirm — items arrive in minutes"].map((t, i) => (
            <li key={t} className="panel p-5">
              <span className="block font-[Pixelify_Sans,monospace] text-[40px] leading-none text-[#d8b4fe]">{i + 1}</span>
              <p className="m-0 mt-2 font-semibold">{t}</p>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-wrap gap-3">
          <a href={DISCORD_URL} target="_blank" rel="noopener" className="btn !text-white">
            Open Discord
          </a>
          <Link href="/" className="btn btn-quiet">
            Back to the store
          </Link>
        </div>
      </div>
    </main>
  );
}
