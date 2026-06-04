import type { StoreConfig } from "@/types";

// TODO: Hotmart API — GET /v1/store-config?creator_id={id}
// Substitui mock-store.ts. Retorna configuração salva da loja.
export const MOCK_STORE: StoreConfig = {
  slug: "livraria-marola",
  name: "Livraria Marola",
  tagline: "Literatura brasileira que ninguém te indica nas listas.",
  description:
    "Duzentos títulos, todos lidos antes de entrar aqui. Curadoria de Júlia Marola.",
  theme: {
    colorBg: "#F5F1EA",
    colorText: "#1A1714",
    colorAccent: "#B85436",
    colorMuted: "#7A6F62",
    colorBorder: "#E5DDD0",
    fontDisplay: "Fraunces",
    fontBody: "Inter",
  },
  creatorName: "Júlia Marola",
  creatorHandle: "@livrariamarola",
  socialLinks: { instagram: "https://instagram.com/livrariamarola" },
};
