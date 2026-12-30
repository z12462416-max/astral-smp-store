import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap section pt-24 text-center">
      <p className="m-0 font-[Pixelify_Sans,monospace] text-[clamp(90px,18vw,220px)] font-semibold leading-none text-[#d8b4fe]">404</p>
      <h1 className="h2 mt-4">Lost in the void</h1>
      <p className="mx-auto mt-4 max-w-[34em] text-[19px] text-[#cfc4e8]">That page drifted out of orbit. Let&apos;s get you back to the store.</p>
      <Link href="/" className="btn mt-8">
        Back to the store
      </Link>
    </main>
  );
}
