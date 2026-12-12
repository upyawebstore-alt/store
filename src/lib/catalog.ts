import { createPublicClient } from "@/lib/supabase/public";
import type { Category, Product } from "@/lib/types";

const FIELDS = "id,slug,name,description,image_url,variants(id,name,price_cents,stock,position)";

type Row = Omit<Product, "category"> & { categories: Product["category"] };

function normalize(row: Row): Product {
  const { categories, ...rest } = row;
  return {
    ...rest,
    category: categories ?? null,
    variants: [...(row.variants ?? [])].sort((a, b) => (a.position ?? 0) - (b.position ?? 0)),
  };
}

export async function getCategories(): Promise<Category[]> {
  const { data, error } = await createPublicClient()
    .from("categories")
    .select("slug,name")
    .order("position");
  if (error) console.error("getCategories:", error.message);
  return data ?? [];
}

export async function getProducts(categorySlug?: string): Promise<Product[]> {
  const db = createPublicClient();
  const query = categorySlug
    ? db.from("products").select(`${FIELDS},categories!inner(slug,name)`).eq("categories.slug", categorySlug)
    : db.from("products").select(`${FIELDS},categories(slug,name)`);
  const { data, error } = await query.eq("active", true).order("created_at");
  if (error) console.error("getProducts:", error.message);
  return ((data ?? []) as unknown as Row[]).map(normalize);
}

export async function getProduct(slug: string): Promise<Product | null> {
  const { data, error } = await createPublicClient()
    .from("products")
    .select(`${FIELDS},categories(slug,name)`)
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  if (error) console.error("getProduct:", error.message);
  return data ? normalize(data as unknown as Row) : null;
}

export const priceFrom = (p: Product) =>
  p.variants.length ? Math.min(...p.variants.map((v) => v.price_cents)) : 0;

export const inStock = (p: Product) => p.variants.some((v) => v.stock > 0);
