"use client";

import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

export default function AuroraBackground({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={cn("absolute inset-0 overflow-hidden bg-primary", className)}
    >
      {/* Mint Bloom */}
      <div
        className="absolute -top-[20%] -left-[10%] w-[50vw] h-[50vw] bg-[#5eb88a]/25 rounded-full blur-[60px] opacity-40 animate-aurora-1"
        style={{ transform: "translateZ(0)", backfaceVisibility: "hidden" }}
      />

      {/* Mint Nebula */}
      <div
        className="absolute top-[20%] right-[0%] w-[45vw] h-[45vw] bg-[#7dd4a8]/25 rounded-full blur-[70px] opacity-35 animate-aurora-2"
        style={{ transform: "translateZ(0)", backfaceVisibility: "hidden" }}
      />

      {/* Light Mint Spark (Subtle) */}
      <div
        className="absolute bottom-[-10%] left-[20%] w-[40vw] h-[40vw] bg-[#aaf0c9]/20 rounded-full blur-[50px] opacity-30 animate-aurora-3"
        style={{ transform: "translateZ(0)", backfaceVisibility: "hidden" }}
      />

      {/* Overlay gradient to ensure text readability + formal dark vignette */}
      <div className="absolute inset-0 bg-black/40 pointer-events-none" />
    </div>
  );
}
