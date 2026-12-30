"use client";

import { useEffect, useRef, useState } from "react";
import { BEDROCK_IP, JAVA_IP } from "@/lib/catalog";

/** Java/Bedrock switch + copy-to-clipboard, styled like the hero address box on astralsmp.org. */
export default function ServerAddress() {
  const [edition, setEdition] = useState<"java" | "bedrock">("java");
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const address = edition === "java" ? JAVA_IP : BEDROCK_IP;

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = () => {
    const done = () => {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2200);
    };
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = address;
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.append(ta);
      ta.select();
      try {
        if (document.execCommand("copy")) done();
      } catch {
        /* noop */
      }
      ta.remove();
    };
    if (navigator.clipboard) navigator.clipboard.writeText(address).then(done, fallback);
    else fallback();
  };

  const pick = (e: "java" | "bedrock") => {
    setEdition(e);
    setCopied(false);
  };

  return (
    <div className="flex w-full flex-wrap items-center gap-[10px] rounded-md border-2 border-[#4a3480] bg-[#150c2a] p-[10px]">
      <div role="group" aria-label="Choose your edition" className="flex gap-1 rounded bg-[#0a0714] p-1">
        {(["java", "bedrock"] as const).map((e) => (
          <button
            key={e}
            type="button"
            aria-pressed={edition === e}
            onClick={() => pick(e)}
            className="min-h-11 cursor-pointer rounded-[3px] border-0 px-4 text-[15px] font-semibold text-white"
            style={{ background: edition === e ? "#5b21b6" : "transparent" }}
          >
            {e === "java" ? "Java" : "Bedrock"}
          </button>
        ))}
      </div>
      <span className="min-w-0 flex-[1_1_230px] break-words text-center text-[clamp(19px,1.7vw,23px)] font-bold tracking-[0.01em] text-white">
        {address}
      </span>
      <button type="button" className="btn flex-[1_0_150px]" onClick={copy}>
        {copied ? "Copied" : "Copy Server IP"}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? "Address copied to clipboard" : ""}
      </span>
    </div>
  );
}
