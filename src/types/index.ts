export type StoreConfig = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  logoUrl?: string;
  theme: StoreTheme;
  creatorName: string;
  creatorHandle: string;
  socialLinks?: { instagram?: string };
};

export type StoreTheme = {
  colorBg: string;
  colorText: string;
  colorAccent: string;
  colorMuted: string;
  colorBorder: string;
  fontDisplay: string;
  fontBody: string;
};

export type Product = {
  id: string;
  hotmartProductId: string;
  hotmartCheckoutUrl: string;
  title: string;
  author?: string;
  price: number;
  priceFormatted: string;
  coverUrl: string;
  category: string;
  tags: string[];
  description: string;
  isAvailable: boolean;
  isFeatured: boolean;
};
