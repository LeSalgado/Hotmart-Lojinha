export type StoreConfig = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  logoUrl?: string;
  heroImageUrl?: string;
  theme: StoreTheme;
  creatorName: string;
  creatorHandle: string;
  socialLinks?: { instagram?: string };
  announcementBar?: AnnouncementBar;
  cardStyle?: CardStyle;
  banners?: BannerItem[];
};

export type AnnouncementBar = {
  enabled: boolean;
  text: string;
  bgColor: string;
  textColor: string;
  link?: string;
};

export type CardStyle = "editorial" | "minimal" | "bold";

export type StoreTheme = {
  colorBg: string;
  colorText: string;
  colorAccent: string;
  colorMuted: string;
  colorBorder: string;
  fontDisplay: string;
  fontBody: string;
};

export type ThemePreset = {
  id: string;
  name: string;
  emoji: string;
  theme: StoreTheme;
};

export type BannerItem = {
  id: string;
  type: "image" | "text" | "image+text";
  imageUrl?: string;
  imageAlt?: string;
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  bgColor?: string;
  textColor?: string;
  align?: "left" | "center" | "right";
  height?: "sm" | "md" | "lg";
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
