import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { publicEnv } from "@/lib/env";
import type { Database } from "@/types/database";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Anonymous client: the sitemap lists exactly what RLS shows to visitors.
  const db = createClient<Database>(publicEnv.supabaseUrl, publicEnv.supabaseKey, { auth: { persistSession: false } });
  const [{ data: products }, { data: categories }] = await Promise.all([
    db.from("products").select("slug, updated_at").eq("is_active", true),
    db.from("categories").select("slug, updated_at").eq("is_active", true),
  ]);
  const base = publicEnv.siteUrl;
  const pages = ["", "/catalogue", "/categories", "/contact", "/demande-de-devis", "/mentions-legales", "/conditions-generales"];
  return [
    ...pages.map((path) => ({ url: `${base}${path}`, changeFrequency: "weekly" as const, priority: path === "" ? 1 : 0.6 })),
    ...(categories ?? []).map((c) => ({ url: `${base}/catalogue?categorie=${c.slug}`, lastModified: c.updated_at, priority: 0.7 })),
    ...(products ?? []).map((p) => ({ url: `${base}/produits/${p.slug}`, lastModified: p.updated_at, priority: 0.8 })),
  ];
}
