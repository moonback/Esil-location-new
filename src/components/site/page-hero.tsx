import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export const HERO_IMAGES = {
  reception: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=2000&q=75",
  table: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=2000&q=75",
  drapes: "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=2000&q=75",
};

/** Dark banner with a photo, breadcrumb and title, used at the top of inner pages. */
export function PageHero({
  title,
  subtitle,
  crumbs = [],
  image = HERO_IMAGES.reception,
  children,
}: {
  title: string;
  subtitle?: string;
  crumbs?: { href: string; label: string }[];
  image?: string;
  children?: ReactNode;
}) {
  return (
    <section className="bg-ink relative isolate overflow-hidden">
      <Image src={image} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-45" />
      <div className="from-ink via-ink/70 absolute inset-0 -z-10 bg-gradient-to-r to-transparent" aria-hidden />
      <div className="text-paper mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
        <nav aria-label="Fil d'Ariane" className="text-paper/70 mb-4 text-xs">
          <ol className="flex flex-wrap gap-1.5">
            <li><Link href="/" className="hover:text-brass">Accueil</Link></li>
            {crumbs.map((c) => (
              <li key={c.href} className="before:mr-1.5 before:content-['/']">
                <Link href={c.href} className="hover:text-brass">{c.label}</Link>
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="max-w-2xl text-3xl sm:text-5xl">{title}</h1>
        {subtitle && <p className="text-paper/80 mt-3 max-w-xl">{subtitle}</p>}
        {children}
      </div>
    </section>
  );
}
