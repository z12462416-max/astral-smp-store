"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Product } from "@/lib/catalog";
import { priceCart, type PricedCart } from "@/lib/pricing";

interface Line {
  slug: string;
  qty: number;
}

interface CartCtx {
  products: Product[];
  lines: Line[];
  count: number;
  hydrated: boolean;
  priced: PricedCart;
  add: (slug: string, qty?: number) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
  toast: { id: number; text: string } | null;
}

const Ctx = createContext<CartCtx | null>(null);
const KEY = "astral-cart-v1";

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside <CartProvider>");
  return c;
}

export default function CartProvider({ products, children }: { products: Product[]; children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<CartCtx["toast"]>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const bySlug = useMemo(() => new Map(products.map((p) => [p.slug, p])), [products]);

  // load once
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]") as Line[];
      const clean = raw
        .filter((l) => l && bySlug.has(l.slug))
        .map((l) => ({ slug: l.slug, qty: Math.max(1, Math.min(99, Math.floor(l.qty) || 1)) }));
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLines(clean);
    } catch {
      /* ignore corrupted storage */
    }
    setHydrated(true);
  }, [bySlug]);

  useEffect(() => {
    if (hydrated) localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const say = useCallback((text: string) => {
    clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text });
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  const add = useCallback(
    (slug: string, qty = 1) => {
      const p = bySlug.get(slug);
      if (!p) return;
      setLines((prev) => {
        if (p.category === "rank")
          return [...prev.filter((l) => bySlug.get(l.slug)?.category !== "rank"), { slug, qty: 1 }];
        const ex = prev.find((l) => l.slug === slug);
        if (ex) return prev.map((l) => (l.slug === slug ? { ...l, qty: Math.min(99, l.qty + qty) } : l));
        return [...prev, { slug, qty: Math.min(99, qty) }];
      });
      say(p.category === "rank" ? `${p.name} rank is in your cart` : `${qty}× ${p.name} added to cart`);
    },
    [bySlug, say],
  );

  const setQty = useCallback((slug: string, qty: number) => {
    setLines((prev) =>
      prev.map((l) => (l.slug === slug ? { ...l, qty: Math.max(1, Math.min(99, Math.floor(qty) || 1)) } : l)),
    );
  }, []);
  const remove = useCallback((slug: string) => setLines((prev) => prev.filter((l) => l.slug !== slug)), []);
  const clear = useCallback(() => setLines([]), []);

  const priced = useMemo(() => priceCart(lines, products), [lines, products]);
  const count = lines.reduce((n, l) => n + l.qty, 0);

  const value = useMemo<CartCtx>(
    () => ({ products, lines, count, hydrated, priced, add, setQty, remove, clear, open, setOpen, toast }),
    [products, lines, count, hydrated, priced, add, setQty, remove, clear, open, toast],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
