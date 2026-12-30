"use client";

import Link from "next/link";
import { useEffect } from "react";
import { money } from "@/lib/pricing";
import { useCart } from "./CartProvider";
import PixelGem from "./PixelGem";

export default function CartDrawer() {
  const { open, setOpen, lines, products, priced, setQty, remove, toast } = useCart();
  const bySlug = new Map(products.map((p) => [p.slug, p]));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);

  return (
    <>
      {/* toast */}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-6 z-[60] flex justify-center px-4">
        {toast && (
          <div
            key={toast.id}
            className="toast rounded border-2 border-[#a855f7] bg-[#1a1030] px-5 py-3 text-[16px] font-semibold text-white shadow-[0_8px_0_rgba(10,7,20,.5)]"
          >
            <span className="mr-2 text-[#ffd68a]">✦</span>
            {toast.text}
          </div>
        )}
      </div>

      {open && <div className="fixed inset-0 z-40 bg-[#0a0714]/70 backdrop-blur-[2px]" onClick={() => setOpen(false)} aria-hidden="true" />}
      <aside
        aria-label="Shopping cart"
        aria-hidden={!open}
        className="drawer fixed inset-y-0 right-0 z-50 flex w-[min(440px,100%)] flex-col border-l-2 border-[#4a3480] bg-[#150c2a]"
        style={{ transform: open ? "translateX(0)" : "translateX(105%)", visibility: open ? "visible" : "hidden" }}
      >
        <div className="flex items-center justify-between border-b-2 border-[#3a2768] px-6 py-4">
          <h2 className="font-[Montserrat,sans-serif] text-[24px] font-extrabold">Your cart</h2>
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {lines.length === 0 ? (
            <div className="grid h-full place-items-center text-center">
              <div>
                <p className="font-[Pixelify_Sans,monospace] text-[56px] leading-none text-[#4a3480]">0</p>
                <p className="mt-3 text-[#cfc4e8]">Nothing here yet — the stars are waiting.</p>
                <Link href="/#ranks" className="btn btn-sm mt-5" onClick={() => setOpen(false)}>
                  Browse ranks
                </Link>
              </div>
            </div>
          ) : (
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {priced.lines.map((l) => {
                const p = bySlug.get(l.slug);
                if (!p) return null;
                return (
                  <li key={l.slug} className="flex items-center gap-3 rounded border-2 border-[#3a2768] bg-[#1a1030] p-3">
                    <PixelGem theme={p.theme} size={46} />
                    <div className="min-w-0 flex-1">
                      <p className="m-0 truncate font-[Montserrat,sans-serif] text-[17px] font-extrabold">{p.name}</p>
                      <p className="m-0 text-[14px] text-[#b9aed6]">
                        {p.category === "rank" ? "Rank · one-time" : `${money(p.priceCents)} each`}
                      </p>
                      {p.category !== "rank" && (
                        <div className="mt-1 inline-flex items-center overflow-hidden rounded border-2 border-[#4a3480]">
                          <button type="button" aria-label={`Fewer ${p.name}`} className="qty-btn" onClick={() => (l.qty > 1 ? setQty(l.slug, l.qty - 1) : remove(l.slug))}>
                            −
                          </button>
                          <span className="min-w-8 text-center text-[15px] font-bold">{l.qty}</span>
                          <button type="button" aria-label={`More ${p.name}`} className="qty-btn" onClick={() => setQty(l.slug, l.qty + 1)}>
                            +
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="m-0 font-bold">{money(l.baseCents * l.qty)}</p>
                      <button type="button" className="mt-1 cursor-pointer border-0 bg-transparent p-0 text-[14px] text-[#d8b4fe] underline underline-offset-4" onClick={() => remove(l.slug)}>
                        Remove
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t-2 border-[#3a2768] px-6 py-5">
            <div className="flex items-baseline justify-between">
              <span className="text-[#cfc4e8]">Subtotal</span>
              <span className="font-[Montserrat,sans-serif] text-[26px] font-extrabold">{money(priced.subtotalCents)}</span>
            </div>
            <p className="mb-4 mt-1 text-[14px] text-[#b9aed6]">Coupons and rank-upgrade credit are applied at checkout.</p>
            <Link href="/checkout" className="btn w-full" onClick={() => setOpen(false)}>
              Checkout
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
