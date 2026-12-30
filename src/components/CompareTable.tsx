import Link from "next/link";
import { COMPARE_ROWS, type Cell, type Product } from "@/lib/catalog";
import { money } from "@/lib/pricing";
import AddToCart from "./AddToCart";
import PixelGem from "./PixelGem";

function show(v: Cell | undefined) {
  if (v === true) {
    return (
      <>
        <span className="tick" aria-hidden="true" />
        <span className="sr-only">Included</span>
      </>
    );
  }
  if (v === false || v === undefined || v === 0) {
    return (
      <>
        <span className="text-[#4a3480]" aria-hidden="true">
          —
        </span>
        <span className="sr-only">Not included</span>
      </>
    );
  }
  if (typeof v === "number") return <span className="font-bold text-white">{v.toLocaleString("en-US")}</span>;
  return <span className="font-bold text-[#e3c8ff]">{v}</span>;
}

export default function CompareTable({ ranks }: { ranks: Product[] }) {
  return (
    <div className="panel overflow-x-auto">
      <table className="compare w-full min-w-[980px] border-collapse text-[16px]">
        <caption className="sr-only">Rank perk comparison</caption>
        <thead>
          <tr>
            <th scope="col" className="min-w-[200px]">
              <span className="font-[Pixelify_Sans,monospace] text-[18px] text-[#d8b4fe]">PERKS</span>
            </th>
            {ranks.map((r) => (
              <th key={r.slug} scope="col" className="align-bottom">
                <div className="flex flex-col items-center gap-1 pb-1">
                  <PixelGem theme={r.theme} size={44} />
                  <Link href={`/product/${r.slug}`} className="font-[Montserrat,sans-serif] text-[18px] font-extrabold !text-white no-underline hover:!text-[#e3c8ff]">
                    {r.name}
                  </Link>
                  <span className="font-[Pixelify_Sans,monospace] text-[20px] font-semibold text-[#ffd68a]">{money(r.priceCents)}</span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COMPARE_ROWS.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              {ranks.map((r, i) => (
                <td key={r.slug}>{show(row.values[i])}</td>
              ))}
            </tr>
          ))}
          <tr>
            <th scope="row">&nbsp;</th>
            {ranks.map((r) => (
              <td key={r.slug} className="!py-4">
                <AddToCart slug={r.slug} small label="Add" />
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
