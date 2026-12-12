export type Variant = {
  id: string;
  name: string;
  price_cents: number;
  stock: number;
  position?: number;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  description: string;
  image_url: string | null;
  category: { slug: string; name: string } | null;
  variants: Variant[];
};

export type Category = { slug: string; name: string };
