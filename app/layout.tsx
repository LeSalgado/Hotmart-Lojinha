import type { Metadata } from "next";
import { Fraunces, Playfair_Display, Lora, Cormorant, Inter, DM_Sans, Outfit, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--load-fraunces", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--load-playfair", display: "swap" });
const lora = Lora({ subsets: ["latin"], variable: "--load-lora", display: "swap" });
const cormorant = Cormorant({ subsets: ["latin"], variable: "--load-cormorant", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--load-inter", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--load-dm-sans", display: "swap" });
const outfit = Outfit({ subsets: ["latin"], variable: "--load-outfit", display: "swap" });
const plusJakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--load-plus-jakarta", display: "swap" });

export const metadata: Metadata = {
  title: "Hotmart Lojinha",
  description: "Seu storefront de produtos digitais",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="pt-BR"
      className={[
        fraunces.variable, playfair.variable, lora.variable, cormorant.variable,
        inter.variable, dmSans.variable, outfit.variable, plusJakarta.variable,
      ].join(" ")}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
