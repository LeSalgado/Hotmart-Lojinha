"use client";
import type { AnnouncementBar as AnnouncementBarType } from "@/types";

export default function AnnouncementBar({ bar }: { bar: AnnouncementBarType }) {
  if (!bar.enabled || !bar.text) return null;

  const inner = (
    <p
      className="text-xs font-medium text-center py-2.5 px-4 tracking-wide"
      style={{ background: bar.bgColor, color: bar.textColor, fontFamily: "var(--font-body)" }}
    >
      {bar.text}
    </p>
  );

  if (bar.link) {
    return (
      <a href={bar.link} className="block hover:opacity-90 transition-opacity">
        {inner}
      </a>
    );
  }
  return inner;
}
