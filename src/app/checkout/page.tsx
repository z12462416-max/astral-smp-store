"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import { useCart } from "@/components/CartProvider";
import PixelGem from "@/components/PixelGem";
import { money, priceCart, validUsername } from "@/lib/pricing";

export default function CheckoutPage() {
  const { lines, products, hydrated, clear, setQty, remove } = useCart();
  const router = useRouter();

  const [edition, setEdition] = useState<"java" | "bedrock">("java");
  const [username, setUsername] = useState("");
  const [discord, setDiscord] = useState("");
  const [email, setEmail] = useState("");
  const [owned, setOwned] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; percent: number } | null>(null);
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [agree, setAgree] = useState(false);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState(false);

  const ranks = useMemo(() => products.filter((p) => p.category === "rank").sort((a, b) => a.tier - b.tier), [products]);
  const bySlug = useMemo(() => new Map(products.map((p) => [p.slug, p])), [products]);
  const priced = useMemo(
    () => priceCart(lines, products, { ownedSlug: owned || null, couponPercent: coupon?.percent ?? 0 }),
    [lines, products, owned, coupon],
  );

  const nameOk = validUsername(username.trim(), edition);
  const emailOk = !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const canSubmit = nameOk && emailOk && agree && priced.errors.length === 0 && lines.length > 0 && !busy;

  async function applyCoupon() {
    if (!couponInput.trim()) return;
    setCouponMsg(null);
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput }),
      });
      const data = (await res.json()) as { ok: boolean; code?: string; percent?: number; error?: string };
      if (data.ok && data.code && data.percent) {
        setCoupon({ code: data.code, percent: data.percent });
        setCouponMsg({ ok: true, text: `${data.code} applied — ${data.percent}% off` });
      } else {
        setCoupon(null);
        setCouponMsg({ ok: false, text: data.error ?? "Invalid code" });
      }
    } catch {
      setCouponMsg({ ok: false, text: "Could not check the code right now" });
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setTouched(true);
    setError("");
    if (!canSubmit) return;
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          edition,
          discord,
          email,
          ownedRank: owned,
          coupon: coupon?.code ?? "",
          items: lines,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; code?: string; error?: string };
      if (!res.ok || !data.code) {
        setError(data.error ?? "Something went wrong. Please try again.");
        setBusy(false);
        return;
      }
      setPlaced(true);
      clear();
      router.push(`/order/${data.code}`);
    } catch {
      setError("Network error — please try again.");
      setBusy(false);
    }
  }

  if (!hydrated || placed) {
    return (
      <main className="wrap section pt-16">
        <p className="text-[#cfc4e8]">{placed ? "Order placed — taking you to your receipt…" : "Loading your cart…"}</p>
      </main>
    );
  }

  if (lines.length === 0) {
    return (
      <main className="wrap section pt-16 text-center">
        <p className="m-0 font-[Pixelify_Sans,monospace] text-[120px] font-semibold leading-none text-[#4a3480]">0</p>
        <h1 className="h2 mt-4">Your cart is empty</h1>
        <p className="mx-auto mt-4 max-w-[30em] text-[19px] text-[#cfc4e8]">Pick a rank, a crate key or a pouch of coins to get started.</p>
        <Link href="/#ranks" className="btn mt-8">
          Browse the store
        </Link>
      </main>
    );
  }

  return (
    <main className="wrap section pt-6">
      <h1 className="h2 mb-10">Checkout</h1>
      <form onSubmit={submit} noValidate className="grid items-start gap-10 [grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr))]">
        {/* ---------------------------------------------- delivery details */}
        <div className="panel flex flex-col gap-6 p-[clamp(22px,3vw,40px)]">
          <h2 className="m-0 font-[Montserrat,sans-serif] text-[26px] font-extrabold">Who is this for?</h2>

          <fieldset className="m-0 border-0 p-0">
            <legend className="label">Edition</legend>
            <div role="group" className="inline-flex gap-1 rounded bg-[#0a0714] p-1">
              {(["java", "bedrock"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={edition === v}
                  onClick={() => setEdition(v)}
                  className="min-h-11 cursor-pointer rounded-[3px] border-0 px-5 text-[15px] font-semibold text-white"
                  style={{ background: edition === v ? "#5b21b6" : "transparent" }}
                >
                  {v === "java" ? "Java" : "Bedrock"}
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <label className="label" htmlFor="username">
              Minecraft username
            </label>
            <input
              id="username"
              className="field"
              autoComplete="off"
              spellCheck={false}
              placeholder={edition === "java" ? "Steve" : ".Steve"}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              aria-invalid={touched && !nameOk}
              aria-describedby="username-hint"
            />
            <p id="username-hint" className="m-0 mt-1 text-[14px]" style={{ color: touched && !nameOk ? "#ff9aa8" : "#b9aed6" }}>
              {edition === "java"
                ? "3–16 characters: letters, numbers and underscores."
                : "Exactly as it appears in-game — Bedrock names often start with a dot."}
            </p>
          </div>

          <div className="grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr))]">
            <div>
              <label className="label" htmlFor="discord">
                Discord name <span className="font-normal text-[#7d6fa3]">(optional)</span>
              </label>
              <input id="discord" className="field" placeholder="astral_fan" value={discord} onChange={(e) => setDiscord(e.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="email">
                Email <span className="font-normal text-[#7d6fa3]">(optional)</span>
              </label>
              <input id="email" type="email" className="field" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={touched && !emailOk} />
            </div>
          </div>

          <div>
            <label className="label" htmlFor="owned">
              Rank you already own
            </label>
            <select id="owned" className="field" value={owned} onChange={(e) => setOwned(e.target.value)}>
              <option value="">None — this is my first rank</option>
              {ranks.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.name} ({money(r.priceCents)})
                </option>
              ))}
            </select>
            <p className="m-0 mt-1 text-[14px] text-[#b9aed6]">Upgrading? Your current rank&apos;s price is credited off the new one.</p>
          </div>

          <div>
            <label className="label" htmlFor="coupon">
              Coupon code
            </label>
            <div className="flex gap-3">
              <input
                id="coupon"
                className="field uppercase"
                placeholder="ASTRAL10"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    applyCoupon();
                  }
                }}
              />
              <button type="button" className="btn btn-quiet btn-sm !min-h-[50px]" onClick={applyCoupon}>
                Apply
              </button>
            </div>
            {couponMsg && (
              <p className="m-0 mt-1 text-[14px]" role="status" style={{ color: couponMsg.ok ? "#7de8bf" : "#ff9aa8" }}>
                {couponMsg.text}
              </p>
            )}
          </div>
        </div>

        {/* ------------------------------------------------------ summary */}
        <aside className="panel sticky top-6 overflow-hidden">
          <div className="strip" aria-hidden="true" />
          <div className="flex flex-col gap-5 p-[clamp(22px,3vw,36px)]">
            <h2 className="m-0 font-[Montserrat,sans-serif] text-[26px] font-extrabold">Order summary</h2>
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {priced.lines.map((l) => {
                const p = bySlug.get(l.slug);
                return (
                  <li key={l.slug} className="flex items-center gap-3">
                    <PixelGem theme={p?.theme ?? "violet"} size={42} />
                    <div className="min-w-0 flex-1">
                      <p className="m-0 truncate font-bold">
                        {l.name}
                        {l.category !== "rank" && <span className="font-normal text-[#b9aed6]"> × {l.qty}</span>}
                      </p>
                      {l.creditCents > 0 && <p className="m-0 text-[14px] text-[#7de8bf]">Upgrade credit −{money(l.creditCents)}</p>}
                      <div className="flex gap-3 text-[14px]">
                        {l.category !== "rank" && (
                          <>
                            <button type="button" className="cursor-pointer border-0 bg-transparent p-0 text-[#d8b4fe] underline underline-offset-4" onClick={() => (l.qty > 1 ? setQty(l.slug, l.qty - 1) : remove(l.slug))}>
                              −1
                            </button>
                            <button type="button" className="cursor-pointer border-0 bg-transparent p-0 text-[#d8b4fe] underline underline-offset-4" onClick={() => setQty(l.slug, l.qty + 1)}>
                              +1
                            </button>
                          </>
                        )}
                        <button type="button" className="cursor-pointer border-0 bg-transparent p-0 text-[#d8b4fe] underline underline-offset-4" onClick={() => remove(l.slug)}>
                          Remove
                        </button>
                      </div>
                    </div>
                    <span className="font-bold">{money(l.lineCents)}</span>
                  </li>
                );
              })}
            </ul>

            <dl className="m-0 flex flex-col gap-2 border-t-2 border-[#2a1a4e] pt-4 text-[17px]">
              <div className="flex justify-between">
                <dt className="text-[#cfc4e8]">Subtotal</dt>
                <dd className="m-0">{money(priced.subtotalCents)}</dd>
              </div>
              {priced.discountCents > 0 && (
                <div className="flex justify-between text-[#7de8bf]">
                  <dt>Coupon {coupon?.code}</dt>
                  <dd className="m-0">−{money(priced.discountCents)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between pt-2">
                <dt className="font-bold">Total</dt>
                <dd className="m-0 font-[Pixelify_Sans,monospace] text-[44px] font-semibold leading-none text-white">{money(priced.totalCents)}</dd>
              </div>
            </dl>

            {priced.errors.map((er) => (
              <p key={er} role="alert" className="m-0 rounded border-2 border-[#7a2a3a] bg-[#2a0f1c] p-3 text-[15px] text-[#ffb3be]">
                {er}
              </p>
            ))}

            <label className="flex cursor-pointer items-start gap-3 text-[15px] text-[#cfc4e8]">
              <input type="checkbox" className="mt-[5px] h-5 w-5 accent-[#a855f7]" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              <span>I understand my order is confirmed by staff through a Discord ticket, and that digital items are final once delivered.</span>
            </label>
            {touched && !agree && (
              <p className="m-0 -mt-3 text-[14px] text-[#ff9aa8]" role="alert">
                Please tick the box to continue.
              </p>
            )}
            {error && (
              <p role="alert" className="m-0 rounded border-2 border-[#7a2a3a] bg-[#2a0f1c] p-3 text-[15px] text-[#ffb3be]">
                {error}
              </p>
            )}
            <button type="submit" className="btn w-full" disabled={busy}>
              {busy ? "Placing order…" : `Place order · ${money(priced.totalCents)}`}
            </button>
          </div>
        </aside>
      </form>
    </main>
  );
}
