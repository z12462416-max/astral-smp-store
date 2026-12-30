"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "./CartProvider";

interface Props {
  slug: string;
  label?: string;
  variant?: "primary" | "quiet" | "gold";
  small?: boolean;
  qty?: number;
  /** go straight to checkout after adding */
  buyNow?: boolean;
  className?: string;
}

export default function AddToCart({ slug, label = "Add to cart", variant = "primary", small, qty = 1, buyNow, className = "" }: Props) {
  const { add } = useCart();
  const router = useRouter();
  const [done, setDone] = useState(false);

  const cls = ["btn", variant === "quiet" && "btn-quiet", variant === "gold" && "btn-gold", small && "btn-sm", className]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={cls}
      onClick={() => {
        add(slug, qty);
        if (buyNow) {
          router.push("/checkout");
          return;
        }
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
    >
      {done ? "Added ✓" : label}
    </button>
  );
}
