import Link from "next/link";
import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CartLink } from "@/components/cart/cart-link";
import { getCurrentUser } from "@/lib/auth";
import { getNavigation } from "@/lib/data/navigation";
import { getSettings } from "@/lib/data/settings";
import { InstantSearch } from "./instant-search";
import { Logo } from "./logo";
import { MegaMenu } from "./mega-menu";
import { MobileMenu } from "./mobile-menu";

export async function SiteHeader() {
  const [session, nav, settings] = await Promise.all([getCurrentUser(), getNavigation(), getSettings()]);
  const isAdmin = session?.profile.role === "admin";

  return (
    <header className="bg-ink text-paper sticky top-0 z-40 border-b border-white/10">
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:gap-8">
        <MobileMenu items={nav.main} signedIn={!!session} isAdmin={isAdmin} companyName={settings.company_name} logoUrl={settings.logo_url} />
        <Logo />
        <MegaMenu items={nav.main} />
        <InstantSearch className="ml-auto hidden w-60 md:block" />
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
