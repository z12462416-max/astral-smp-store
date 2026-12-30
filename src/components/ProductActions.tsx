"use client";

import { useState } from "react";
import type { Product } from "@/lib/catalog";
import { money } from "@/lib/pricing";
import AddToCart from "./AddToCart";

export default function ProductActions({ product: p }: { product: Product }) {
  const [qty, setQty] = useState(1);
  const isRank = p.category === "rank";

  return (
    <div className="flex flex-col gap-4">
      {!isRank && (
        <div className="flex items-center gap-4">
          <span className="label !mb-0">Quantity</span>
          <div className="inline-flex items-center overflow-hidden rounded border-2 border-[#4a3480]">
            <button type="button" className="qty-btn" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))}>
              −
            </button>
            <span className="min-w-12 text-center text-[17px] font-bold" aria-live="polite">
              {qty}
            </span>
            <button type="button" className="qty-btn" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(99, q + 1))}>
              +
            </button>
          </div>
          <span className="font-semibold text-[#ffd68a]">{money(p.priceCents * qty)}</span>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <AddToCart slug={p.slug} qty={qty} />
        <AddToCart slug={p.slug} qty={qty} buyNow variant="gold" label="Buy now" />
      </div>
    </div>
  );
}
