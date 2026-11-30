import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { AddToCart } from "@/components/cart/add-to-cart";
import { ProductCard } from "@/components/product/product-card";
import { ProductGallery } from "@/components/product/product-gallery";
import { ProductTabs } from "@/components/product/product-tabs";
import { getProductBySlug, getSimilarProducts } from "@/lib/data/catalog";
import { publicEnv } from "@/lib/env";
import { formatEuros } from "@/lib/pricing";

type Params = Promise<{ slug: string }>;
type Feature = { label: string; value: string };

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return { title: "Produit introuvable" };
  const description = product.short_description ?? `Location ${product.name} à ${formatEuros(product.daily_price_cents)} par jour.`;
  return {
    title: `Location ${product.name}`,
    description,
    alternates: { canonical: `/produits/${product.slug}` },
    openGraph: { title: product.name, description, images: product.product_images[0] ? [{ url: product.product_images[0].url }] : undefined },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const product = await getProductBySlug((await params).slug);
  if (!product) notFound();
  const similar = await getSimilarProducts(product.category_id, product.id);
  const features = (Array.isArray(product.features) ? product.features : []) as Feature[];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description ?? product.short_description ?? undefined,
    image: product.product_images.map((i) => i.url),
    url: `${publicEnv.siteUrl}/produits/${product.slug}`,
    offers: {
      "@type": "Offer",
      priceCurrency: "EUR",
      price: (product.daily_price_cents / 100).toFixed(2),
      availability: product.stock_quantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  const featureList = (
    <ul className="space-y-2 text-sm">
      {features.map((f) => (
        <li key={f.label} className="flex gap-2">
          <Check className="text-brass mt-0.5 size-4 shrink-0" aria-hidden />
          <span><span className="text-muted-foreground">{f.label} :</span> {f.value}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Fil d'Ariane" className="text-muted-foreground mb-6 text-xs">
        <ol className="flex flex-wrap gap-1.5">
          <li><Link href="/" className="hover:text-foreground">Accueil</Link></li>
          <li className="before:mr-1.5 before:content-['/']"><Link href="/catalogue" className="hover:text-foreground">Catalogue</Link></li>
          {product.categories && (
            <li className="before:mr-1.5 before:content-['/']">
              <Link href={`/catalogue?categorie=${product.categories.slug}`} className="hover:text-foreground">{product.categories.name}</Link>
            </li>
          )}
          <li aria-current="page" className="text-foreground before:mr-1.5 before:content-['/']">{product.name}</li>
        </ol>
      </nav>

      <div className="grid gap-10 rounded-lg border bg-white p-5 sm:p-8 lg:grid-cols-[1.15fr_1fr]">
        <ProductGallery images={product.product_images} name={product.name} />
        <div>
          <h1 className="text-3xl leading-tight sm:text-4xl">{product.name}</h1>
          <p className="mt-4 text-2xl">
            <span className="text-brass-deep font-bold">{formatEuros(product.daily_price_cents)}</span>
            <span className="text-muted-foreground text-base"> / jour</span>
          </p>
          <p className="mt-3">
            {product.stock_quantity > 0 ? (
              <span className="rounded bg-[#e7f3e8] px-2 py-1 text-xs font-medium text-[#24622b]">Disponible — {product.stock_quantity} en stock</span>
            ) : (
              <span className="bg-muted text-muted-foreground rounded px-2 py-1 text-xs font-medium">Sur demande</span>
            )}
          </p>
          {product.short_description && <p className="text-muted-foreground mt-4">{product.short_description}</p>}
          {features.length > 0 && (
            <div className="mt-5">
              <h2 className="mb-2 font-sans text-sm font-semibold">Caractéristiques :</h2>
              {featureList}
            </div>
          )}
          <div className="mt-6 border-t pt-6">
            <AddToCart
              product={{
                productId: product.id,
                slug: product.slug,
                name: product.name,
                imageUrl: product.product_images[0]?.url ?? null,
                dailyPriceCents: product.daily_price_cents,
                stock: product.stock_quantity,
              }}
            />
          </div>
          <p className="text-muted-foreground mt-4 text-xs">
            L&apos;ajout au panier ne réserve pas le matériel : la location est confirmée après acceptation du devis.
          </p>
        </div>
      </div>

      <div className="mt-8 rounded-lg border bg-white px-5 sm:px-8">
        <ProductTabs
          tabs={[
            ...(product.description ? [{ label: "Description", content: <p className="text-muted-foreground max-w-prose leading-relaxed whitespace-pre-line">{product.description}</p> }] : []),
            ...(features.length ? [{ label: "Caractéristiques", content: featureList }] : []),
          ]}
        />
      </div>

      {similar.length > 0 && (
        <section aria-labelledby="similar-title" className="mt-14">
          <h2 id="similar-title" className="mb-6 text-2xl">Produits similaires</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {similar.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
