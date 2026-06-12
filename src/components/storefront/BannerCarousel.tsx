"use client";
import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import type { BannerItem } from "@/types";

interface Props {
  banners: BannerItem[];
  autoPlayMs?: number;
}

const HEIGHT_CLASS = {
  sm: "min-h-[80px]  md:min-h-[100px]",
  md: "min-h-[200px] md:min-h-[260px]",
  lg: "min-h-[260px] md:min-h-[380px]",
};

export default function BannerCarousel({ banners, autoPlayMs = 5000 }: Props) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  const next = useCallback(() => setCurrent((i) => (i + 1) % banners.length), [banners.length]);
  const prev = useCallback(() => setCurrent((i) => (i - 1 + banners.length) % banners.length), [banners.length]);

  useEffect(() => {
    if (paused || banners.length <= 1) return;
    const t = setInterval(next, autoPlayMs);
    return () => clearInterval(t);
  }, [paused, next, autoPlayMs, banners.length]);

  // Reset index when banners change (editor preview)
  useEffect(() => {
    setCurrent((i) => Math.min(i, Math.max(0, banners.length - 1)));
  }, [banners.length]);

  if (!banners.length) return null;

  const banner = banners[current];
  const align = banner.align ?? "center";
  const hClass = HEIGHT_CLASS[banner.height ?? "md"];
  const textAlign = align === "left" ? "text-left" : align === "right" ? "text-right" : "text-center";
  const itemsAlign = align === "left" ? "items-start" : align === "right" ? "items-end" : "items-center";
  const paddingX = align === "left" ? "pl-8 md:pl-16 pr-8" : align === "right" ? "pr-8 md:pr-16 pl-8" : "px-8 md:px-16";

  return (
    <div
      className="relative w-full overflow-hidden select-none"
      style={{ background: banner.bgColor ?? "var(--color-accent)" }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background image */}
      {banner.imageUrl && (
        <div className="absolute inset-0">
          <Image src={banner.imageUrl} alt={banner.imageAlt ?? ""} fill className="object-cover" unoptimized priority />
          <div
            className="absolute inset-0"
            style={{
              background:
                align === "left"  ? "linear-gradient(to right, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.1) 65%, transparent 100%)" :
                align === "right" ? "linear-gradient(to left,  rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.1) 65%, transparent 100%)" :
                "rgba(0,0,0,0.40)",
            }}
          />
        </div>
      )}

      {/* Content */}
      <div className={`relative z-10 flex flex-col ${itemsAlign} justify-center ${hClass} ${paddingX} py-8 max-w-5xl mx-auto`}>
        {banner.title && (
          <h2
            className={`text-2xl md:text-4xl font-bold leading-tight mb-2 ${textAlign}`}
            style={{
              color: banner.textColor ?? "#fff",
              fontFamily: "var(--font-display)",
              textShadow: banner.imageUrl ? "0 2px 8px rgba(0,0,0,0.35)" : "none",
            }}
          >
            {banner.title}
          </h2>
        )}
        {banner.subtitle && (
          <p
            className={`text-sm md:text-base max-w-md mb-5 opacity-90 leading-relaxed ${textAlign}`}
            style={{
              color: banner.textColor ?? "#fff",
              fontFamily: "var(--font-body)",
              textShadow: banner.imageUrl ? "0 1px 4px rgba(0,0,0,0.35)" : "none",
            }}
          >
            {banner.subtitle}
          </p>
        )}
        {banner.ctaLabel && banner.ctaUrl && (
          <a
            href={banner.ctaUrl}
            className="inline-block px-6 py-2.5 text-sm font-semibold rounded-sm transition-all hover:opacity-85 hover:scale-[1.02]"
            style={{ background: banner.textColor ?? "#fff", color: banner.bgColor ?? "var(--color-accent)", fontFamily: "var(--font-body)" }}
          >
            {banner.ctaLabel} →
          </a>
        )}
      </div>

      {/* Arrows */}
      {banners.length > 1 && (
        <>
          <button onClick={prev} aria-label="Anterior" className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 flex items-center justify-center rounded-full text-lg font-bold transition-all hover:scale-110" style={{ background: "rgba(0,0,0,0.3)", color: "#fff" }}>‹</button>
          <button onClick={next} aria-label="Próximo"  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 flex items-center justify-center rounded-full text-lg font-bold transition-all hover:scale-110" style={{ background: "rgba(0,0,0,0.3)", color: "#fff" }}>›</button>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
            {banners.map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)} aria-label={`Banner ${i + 1}`}
                className="rounded-full transition-all"
                style={{ width: i === current ? 20 : 6, height: 6, background: i === current ? "#fff" : "rgba(255,255,255,0.45)" }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
