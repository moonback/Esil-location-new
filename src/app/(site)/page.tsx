import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Headset, MessagesSquare, ShieldCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/product/category-icon";
import { ProductCard } from "@/components/product/product-card";
import { HERO_IMAGES } from "@/components/site/page-hero";
import { HeroScene } from "@/components/3d/hero-scene";
import { ScrollReveal } from "@/components/motion/scroll-reveal";
import { getCategories, getFeaturedProducts } from "@/lib/data/catalog";
import { getSettings } from "@/lib/data/settings";

const STEPS = [
  { title: "Découvrez notre catalogue", text: "Ajoutez le matériel souhaité à votre panier." },
  { title: "Réservez vos dates", text: "Une période pour tout le panier, disponibilités vérifiées." },
  { title: "Demandez un devis", text: "Précisez votre événement et l'adresse de livraison." },
  { title: "Recevez votre devis", text: "Acceptez-le en ligne : la location est confirmée." },
];

const BENEFITS = [
  { icon: ShieldCheck, title: "Qualité garantie", text: "Matériel contrôlé avant chaque location." },
  { icon: MessagesSquare, title: "Conseil personnalisé", text: "Chaque demande est étudiée individuellement." },
  { icon: Truck, title: "Livraison possible", text: "Frais indiqués clairement sur le devis." },
  { icon: Headset, title: "Suivi en ligne", text: "Demandes, devis PDF et statuts dans votre espace." },
];

export default async function HomePage() {
  const [categories, featured, settings] = await Promise.all([getCategories(), getFeaturedProducts(8), getSettings()]);

  return (
    <>
      <section className="bg-ink relative isolate overflow-hidden">
        <Image src={HERO_IMAGES.reception} alt="Salle de réception dressée, tables rondes et lustres" fill priority sizes="100vw" className="-z-20 object-cover opacity-35" />
        <HeroScene />
        <div className="from-ink via-ink/75 absolute inset-0 -z-10 bg-gradient-to-r to-transparent" aria-hidden />
        <div className="text-paper mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
          <p className="text-brass mb-4 flex items-center gap-3 text-sm">
            <span className="bg-brass h-px w-8" aria-hidden /> Location événementielle
          </p>
          <h1 className="max-w-2xl text-4xl leading-[1.1] sm:text-6xl">
            Donnez vie à vos événements avec <span className="text-brass">{settings.company_name}</span>
          </h1>
          <p className="text-paper/80 mt-6 max-w-lg text-lg leading-relaxed">
            Location de matériel haut de gamme pour vos mariages, séminaires, soirées et réceptions.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/catalogue">Découvrir notre catalogue <ArrowRight /></Link>
            </Button>
            <Button asChild size="lg" variant="light">
              <Link href="/demande-de-devis">Demander un devis</Link>
            </Button>
          </div>
        </div>
      </section>

      <nav aria-label="Catégories principales" className="bg-ink-soft text-paper border-t border-white/10">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 px-4 sm:grid-cols-4 sm:px-6 lg:grid-cols-8">
          {categories.slice(0, 8).map((c) => (
            <li key={c.id}>
              <Link href={`/catalogue?categorie=${c.slug}`} className="hover:text-brass flex flex-col items-center gap-2 px-2 py-6 text-center text-sm transition-colors">
                <CategoryIcon slug={c.slug} className="text-brass size-7" />
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <ScrollReveal><section aria-labelledby="categories-title" className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 id="categories-title" className="text-3xl">Nos catégories</h2>
          <Link href="/categories" className="hover:text-brass-deep flex items-center gap-1 text-sm">Voir toutes les catégories <ArrowRight className="size-4" /></Link>
        </div>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.slice(0, 6).map((c) => (
            <li key={c.id}>
              <Link href={`/catalogue?categorie=${c.slug}`} className="group block overflow-hidden rounded-lg border bg-white">
                <div className="bg-linen relative aspect-[4/3] overflow-hidden">
                  {c.image_url && <Image src={c.image_url} alt="" fill sizes="(min-width: 1024px) 16vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />}
                </div>
                <p className="group-hover:text-brass-deep px-3 py-3 text-center text-sm font-medium">{c.name}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section></ScrollReveal>

      {featured.length > 0 && (
        <ScrollReveal><section aria-labelledby="featured-title" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
          <div className="mb-8 flex items-end justify-between gap-4">
            <h2 id="featured-title" className="text-3xl">Nos produits populaires</h2>
            <Link href="/catalogue" className="hover:text-brass-deep flex items-center gap-1 text-sm">Voir tout le catalogue <ArrowRight className="size-4" /></Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </section></ScrollReveal>
      )}

      <section id="fonctionnement" aria-labelledby="steps-title" className="bg-ink text-paper scroll-mt-20 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 id="steps-title" className="mb-12 text-center text-3xl">Comment ça marche ?</h2>
          <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <span className="bg-brass/40 absolute top-5 right-[12.5%] left-[12.5%] hidden h-px lg:block" aria-hidden />
            {STEPS.map((step, i) => (
              <li key={step.title} className="relative text-center">
                <span className="bg-brass text-ink mx-auto grid size-10 place-items-center rounded-full font-bold" aria-hidden>{i + 1}</span>
                <h3 className="mt-4 font-sans text-base font-semibold">{step.title}</h3>
                <p className="text-paper/70 mt-1 text-sm">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-label="Nos engagements" className="border-b bg-white">
        <ul className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3">
              <Icon className="text-brass mt-0.5 size-6 shrink-0" aria-hidden />
              <div>
                <h3 className="font-sans text-sm font-semibold">{title}</h3>
                <p className="text-muted-foreground text-sm">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <ScrollReveal><section id="a-propos" aria-labelledby="about-title" className="mx-auto grid max-w-7xl scroll-mt-20 items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg">
          <Image src={HERO_IMAGES.table} alt="Longue table de réception dressée avec fleurs et verrerie" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
        </div>
        <div>
          <p className="text-brass-deep text-sm font-medium">À propos d&apos;{settings.company_name}</p>
          <h2 id="about-title" className="mt-2 text-3xl sm:text-4xl">Votre partenaire événementiel de confiance</h2>
          <div className="text-muted-foreground mt-6 max-w-prose space-y-4 leading-relaxed">
            <p>
              Particuliers comme professionnels, vous trouvez chez nous l&apos;ensemble du matériel nécessaire à une
              réception : de la chaise au chapiteau, de la sonorisation à la vaisselle.
            </p>
            <p>
              Chaque demande est étudiée individuellement : nous vérifions les disponibilités sur vos dates et vous
              transmettons un devis détaillé, frais de livraison et conditions compris.
            </p>
          </div>
          <Button asChild size="lg" className="mt-8"><Link href="/contact">Nous contacter</Link></Button>
        </div>
      </section></ScrollReveal>
    </>
  );
}
