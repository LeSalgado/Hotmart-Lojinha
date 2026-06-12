"use client";
import Image from "next/image";
import type { StoreConfig } from "@/types";

export default function StoreHeader({ store }: { store: StoreConfig }) {
  const hasHero = !!store.heroImageUrl;

  return (
    <header className="relative overflow-hidden" style={hasHero ? {} : { borderBottom: "1px solid var(--color-border)" }}>
      {/* Hero image */}
      {hasHero && (
        <>
          <div className="relative w-full h-48 md:h-64">
            <Image src={store.heroImageUrl!} alt={store.name} fill className="object-cover" unoptimized />
            <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.55) 100%)" }} />
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-end pb-6 px-4">
            <LogoAndName store={store} light />
          </div>
        </>
      )}

      {/* No hero — plain header */}
      {!hasHero && (
        <div className="pt-10 pb-8 px-4 text-center">
          <div className="max-w-2xl mx-auto">
            <LogoAndName store={store} />
          </div>
        </div>
      )}
    </header>
  );
}

function LogoAndName({ store, light }: { store: StoreConfig; light?: boolean }) {
  const textColor = light ? "#FFFFFF" : "var(--color-text)";
  const mutedColor = light ? "rgba(255,255,255,0.75)" : "var(--color-muted)";

  return (
    <>
      {store.logoUrl ? (
        <div className="mb-3">
          <Image src={store.logoUrl} alt={store.name} width={120} height={40} className="object-contain" unoptimized />
        </div>
      ) : (
        <div
          className="inline-flex items-center justify-center w-14 h-14 rounded-full text-2xl font-bold mb-4"
          style={{ background: "var(--color-accent)", color: "var(--color-bg)", fontFamily: "var(--font-display)" }}
        >
          {store.name[0]}
        </div>
      )}

      <h1
        className="text-3xl md:text-4xl font-bold leading-tight mb-2"
        style={{ fontFamily: "var(--font-display)", color: textColor, textShadow: light ? "0 1px 4px rgba(0,0,0,0.3)" : "none" }}
      >
        {store.name}
      </h1>

      <p className="text-sm md:text-base mb-4" style={{ color: mutedColor, fontFamily: "var(--font-body)" }}>
        {store.tagline}
      </p>

      {store.socialLinks?.instagram && (
        <a
          href={store.socialLinks.instagram}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium transition-opacity hover:opacity-70"
          style={{ color: light ? "rgba(255,255,255,0.9)" : "var(--color-accent)" }}
        >
          <svg width="15" height="15" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
          </svg>
          {store.creatorHandle}
        </a>
      )}
    </>
  );
}
