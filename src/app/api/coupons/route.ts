import { NextResponse } from "next/server";
import { getCouponPercent } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let code = "";
  try {
    const body = (await req.json()) as { code?: unknown };
    code = typeof body.code === "string" ? body.code.trim().slice(0, 32) : "";
  } catch {
    return NextResponse.json({ ok: false, error: "Bad request" }, { status: 400 });
  }
  if (!code) return NextResponse.json({ ok: false, error: "Enter a code" }, { status: 400 });
  try {
    const percent = await getCouponPercent(code);
    if (percent === null) return NextResponse.json({ ok: false, error: "That code isn't valid" }, { status: 404 });
    return NextResponse.json({ ok: true, code: code.toUpperCase(), percent });
  } catch {
    return NextResponse.json({ ok: false, error: "Could not check the code right now" }, { status: 503 });
  }
}
