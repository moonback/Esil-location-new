import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/types/database";

export type CatalogProduct = Tables<"products"> & {
  product_images: Tables<"product_images">[];
  categories: { name: string; slug: string } | null;
};

const PRODUCT_SELECT = "*, product_images(*), categories!inner(name, slug, is_active)";
export const PAGE_SIZE = 12;

export type CatalogSort = "pertinence" | "prix-asc" | "prix-desc";

export type CatalogQuery = {
  q?: string;
  category?: string;
  minCents?: number;
  maxCents?: number;
  sort?: CatalogSort;
  page?: number;
};

const escapeLike = (value: string) => value.replace(/[\\%_]/g, (c) => `\\${c}`);

export const getCategories = cache(async () => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order")
    .order("name");
  if (error) throw error;
  return data;
});

export async function searchProducts(query: CatalogQuery) {
  const supabase = await createClient();
  const page = Math.max(1, query.page ?? 1);
  let request = supabase
    .from("products")
    .select(PRODUCT_SELECT, { count: "exact" })
    .eq("is_active", true)
    .eq("categories.is_active", true);

  if (query.q) request = request.ilike("name", `%${escapeLike(query.q)}%`);
  if (query.category) request = request.eq("categories.slug", query.category);
  if (query.minCents !== undefined) request = request.gte("daily_price_cents", query.minCents);
  if (query.maxCents !== undefined) request = request.lte("daily_price_cents", query.maxCents);

  if (query.sort === "prix-asc") request = request.order("daily_price_cents", { ascending: true });
  else if (query.sort === "prix-desc") request = request.order("daily_price_cents", { ascending: false });
  else request = request.order("is_featured", { ascending: false }).order("name");

  const { data, error, count } = await request
    .order("sort_order", { referencedTable: "product_images" })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (error) throw error;
  return {
    products: data as unknown as CatalogProduct[],
    total: count ?? 0,
    page,
    pageCount: Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE)),
  };
}

export async function getFeaturedProducts(limit = 8) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .eq("is_featured", true)
    .eq("categories.is_active", true)
    .order("sort_order", { referencedTable: "product_images" })
    .limit(limit);
  if (error) throw error;
  return data as unknown as CatalogProduct[];
}

/** Products for a CMS "products" block: featured, one category, or a hand-picked list (kept in that order). */
export async function getProductSelection(sel: { source: "featured" | "category" | "manual"; category: string; product_ids: string[]; limit: number }) {
  if (sel.source === "featured") return getFeaturedProducts(sel.limit);
  if (sel.source === "manual" && sel.product_ids.length === 0) return [];
  const supabase = await createClient();
  let request = supabase.from("products").select(PRODUCT_SELECT).eq("is_active", true).eq("categories.is_active", true);
  request = sel.source === "category" ? request.eq("categories.slug", sel.category).order("is_featured", { ascending: false }).order("name") : request.in("id", sel.product_ids);
  const { data, error } = await request.order("sort_order", { referencedTable: "product_images" }).limit(sel.limit);
  if (error) throw error;
  const products = data as unknown as CatalogProduct[];
  return sel.source === "manual" ? sel.product_ids.flatMap((id) => products.filter((p) => p.id === id)) : products;
}

export const getProductBySlug = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .eq("is_active", true)
    .eq("categories.is_active", true)
    .order("sort_order", { referencedTable: "product_images" })
    .maybeSingle();
  if (error) throw error;
  return data as unknown as CatalogProduct | null;
});

export async function getSimilarProducts(categoryId: string, excludeId: string, limit = 4) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .eq("category_id", categoryId)
    .neq("id", excludeId)
    .order("is_featured", { ascending: false })
    .order("sort_order", { referencedTable: "product_images" })
    .limit(limit);
  if (error) throw error;
  return data as unknown as CatalogProduct[];
}
