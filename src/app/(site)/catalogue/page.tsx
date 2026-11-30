import type { Metadata } from "next";
import Link from "next/link";
import { LayoutGrid, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/product/category-icon";
import { ProductCard } from "@/components/product/product-card";
import { PageHero } from "@/components/site/page-hero";
import { getCategories, searchProducts, type CatalogSort } from "@/lib/data/catalog";
import { cn } from "@/lib/utils";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const euros = (v?: string) => {
  const n = v ? Number(v.replace(",", ".")) : NaN;
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) : undefined;
};
const SORTS: { value: CatalogSort; label: string }[] = [
  { value: "pertinence", label: "Pertinence" },
  { value: "prix-asc", label: "Prix croissant" },
  { value: "prix-desc", label: "Prix décroissant" },
];
const field = "border-input h-10 rounded-md border bg-white px-3 text-sm";

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const slug = one((await searchParams).categorie);
  const category = slug ? (await getCategories()).find((c) => c.slug === slug) : undefined;
  return {
    title: category ? `Location ${category.name.toLowerCase()}` : "Catalogue de location",
    description: category?.description ?? "Tout notre matériel événementiel à la location : tarifs à la journée et disponibilités.",
    alternates: { canonical: category ? `/catalogue?categorie=${category.slug}` : "/catalogue" },
  };
}

export default async function CataloguePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const q = one(params.q)?.slice(0, 100);
  const category = one(params.categorie);
  const min = one(params.min);
  const max = one(params.max);
  const sort = (SORTS.some((s) => s.value === one(params.tri)) ? one(params.tri) : "pertinence") as CatalogSort;
  const page = Math.max(1, Number.parseInt(one(params.page) ?? "1", 10) || 1);

  const [categories, result] = await Promise.all([
    getCategories(),
    searchProducts({ q, category, minCents: euros(min), maxCents: euros(max), sort, page }),
  ]);
  const activeCategory = categories.find((c) => c.slug === category);

  const href = (changes: Record<string, string | undefined>) => {
    const sp = new URLSearchParams();
    const merged = { q, categorie: category, min, max, tri: sort === "pertinence" ? undefined : sort, ...changes };
    for (const [k, v] of Object.entries(merged)) if (v) sp.set(k, v);
    const s = sp.toString();
    return s ? `/catalogue?${s}` : "/catalogue";
  };

  return (
    <>
      <PageHero
        title={activeCategory ? activeCategory.name : "Catalogue de matériel événementiel"}
        subtitle={activeCategory?.description ?? "Tarifs par jour de location, hors livraison. Le montant final figure sur votre devis."}
        crumbs={[{ href: "/catalogue", label: "Catalogue" }]}
      />

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <form action="/catalogue" className="mb-8 grid gap-3 rounded-lg border bg-white p-4 sm:grid-cols-2 lg:grid-cols-[1fr_12rem_7rem_7rem_11rem_auto]">
          <div className="relative">
            <label htmlFor="f-q" className="sr-only">Rechercher un matériel</label>
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
            <input id="f-q" name="q" type="search" defaultValue={q} placeholder="Rechercher un matériel…" className={cn(field, "w-full pl-9")} />
          </div>
          <label htmlFor="f-cat" className="sr-only">Catégorie</label>
          <select id="f-cat" name="categorie" defaultValue={category ?? ""} className={field}>
            <option value="">Toutes catégories</option>
            {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
          <label htmlFor="f-min" className="sr-only">Prix minimum par jour (€)</label>
          <input id="f-min" name="min" inputMode="decimal" defaultValue={min} placeholder="Prix min €" className={field} />
          <label htmlFor="f-max" className="sr-only">Prix maximum par jour (€)</label>
          <input id="f-max" name="max" inputMode="decimal" defaultValue={max} placeholder="Prix max €" className={field} />
          <label htmlFor="f-sort" className="sr-only">Trier par</label>
          <select id="f-sort" name="tri" defaultValue={sort} className={field}>
            {SORTS.map((s) => <option key={s.value} value={s.value}>Trier : {s.label}</option>)}
          </select>
          <Button type="submit" className="h-10">Filtrer</Button>
        </form>

        <div className="grid gap-8 lg:grid-cols-[15rem_1fr]">
          <aside aria-labelledby="cat-title" className="h-fit rounded-lg border bg-white p-4">
            <h2 id="cat-title" className="mb-3 px-2 text-lg">Catégories</h2>
            <ul className="space-y-0.5 text-sm">
              <li>
                <Link href={href({ categorie: undefined, page: undefined })} aria-current={!category ? "page" : undefined} className={cn("flex items-center gap-3 rounded-md px-2 py-2", !category ? "bg-linen font-medium" : "hover:bg-muted")}>
                  <LayoutGrid className="text-brass size-4" aria-hidden /> Toutes
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={href({ categorie: c.slug, page: undefined })} aria-current={category === c.slug ? "page" : undefined} className={cn("flex items-center gap-3 rounded-md px-2 py-2", category === c.slug ? "bg-linen font-medium" : "hover:bg-muted")}>
                    <CategoryIcon slug={c.slug} className="text-brass size-4" /> {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>

          <section aria-label="Résultats">
            <p className="text-muted-foreground mb-4 text-sm" aria-live="polite">
              {result.total} produit{result.total > 1 ? "s" : ""}{q ? ` pour « ${q} »` : ""}
            </p>
            {result.products.length === 0 ? (
              <div className="rounded-lg border bg-white p-10">
                <h2 className="text-2xl">Aucun produit ne correspond</h2>
                <p className="text-muted-foreground mt-2">Élargissez la fourchette de prix ou essayez un autre mot-clé.</p>
                <Button asChild variant="outline" className="mt-6"><Link href="/catalogue">Voir tout le catalogue</Link></Button>
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {result.products.map((product, i) => <ProductCard key={product.id} product={product} priority={i < 3} />)}
              </div>
            )}

            {result.pageCount > 1 && (
              <nav aria-label="Pagination" className="mt-10 flex flex-wrap justify-center gap-2">
                {Array.from({ length: result.pageCount }, (_, i) => i + 1).map((p) => (
                  <Link
                    key={p}
                    href={href({ page: p > 1 ? String(p) : undefined })}
                    aria-current={p === result.page ? "page" : undefined}
                    className={cn("grid size-9 place-items-center rounded-md border text-sm", p === result.page ? "bg-brass border-brass text-ink font-semibold" : "hover:border-ink bg-white")}
                  >
                    {p}
                  </Link>
                ))}
              </nav>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
