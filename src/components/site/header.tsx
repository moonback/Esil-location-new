import Link from "next/link";
import { Search, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CartLink } from "@/components/cart/cart-link";
import { getCurrentUser } from "@/lib/auth";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";

export const NAV_LINKS = [
  { href: "/", label: "Accueil" },
  { href: "/catalogue", label: "Catalogue" },
  { href: "/categories", label: "Catégories" },
  { href: "/#a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

export function SearchForm({ className }: { className?: string }) {
  return (
    <form action="/catalogue" role="search" className={className}>
      <label htmlFor="site-search" className="sr-only">Rechercher du matériel</label>
      <div className="relative">
        <Search aria-hidden className="text-paper/60 absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <input
          id="site-search"
          name="q"
          type="search"
          placeholder="Rechercher du matériel…"
          className="border-paper/20 bg-paper/5 text-paper placeholder:text-paper/50 focus:border-brass h-9 w-full rounded-md border pr-3 pl-9 text-sm outline-none"
        />
      </div>
    </form>
  );
}

export async function SiteHeader() {
  const session = await getCurrentUser();
  const isAdmin = session?.profile.role === "admin";

  return (
    <header className="bg-ink text-paper sticky top-0 z-40 border-b border-white/10">
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:gap-8">
        <MobileMenu links={NAV_LINKS} signedIn={!!session} isAdmin={isAdmin} />
        <Logo />
        <nav aria-label="Navigation principale" className="hidden xl:block">
          <ul className="flex gap-6 text-sm whitespace-nowrap">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-brass transition-colors">{link.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <SearchForm className="ml-auto hidden w-60 md:block" />
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          {isAdmin && (
            <Button asChild variant="ghost" size="sm" className="hover:bg-paper/10 hover:text-paper hidden sm:inline-flex">
              <Link href="/admin">Administration</Link>
            </Button>
          )}
          <Button asChild variant="ghost" size="icon" className="hover:bg-paper/10 hover:text-paper" aria-label={session ? "Mon compte" : "Se connecter"}>
            <Link href={session ? "/compte" : "/connexion"}><UserRound /></Link>
          </Button>
          <CartLink />
          <Button asChild className="ml-2 hidden sm:inline-flex">
            <Link href="/demande-de-devis">Demande de devis</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
