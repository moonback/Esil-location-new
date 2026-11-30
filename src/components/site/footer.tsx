import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getCategoryTree } from "@/lib/data/catalog";
import { categoryHref, getNavigation } from "@/lib/data/navigation";
import { companyAddress, getSettings } from "@/lib/data/settings";
import { Logo } from "./logo";

export async function SiteFooter() {
  const [settings, tree, nav] = await Promise.all([getSettings(), getCategoryTree(), getNavigation()]);
  const address = companyAddress(settings);

  return (
    <footer className="bg-ink text-paper/75 mt-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-flow-col lg:grid-cols-[1.3fr] lg:auto-cols-fr">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed">
            Rendez vos événements inoubliables avec notre matériel de qualité : mobilier, sonorisation, éclairage,
            chapiteaux et arts de la table.
          </p>
        </div>
        {nav.footer.map((col) => (
          <nav key={col.id} aria-label={col.title}>
            <h2 className="text-paper mb-4 font-sans text-sm font-semibold">{col.title}</h2>
            <ul className="space-y-2 text-sm">
              {col.links.map((l) => <li key={l.href + l.label}><Link href={l.href} className="hover:text-brass">{l.label}</Link></li>)}
            </ul>
          </nav>
        ))}
        <nav aria-label="Nos catégories">
          <h2 className="text-paper mb-4 font-sans text-sm font-semibold">Nos catégories</h2>
          <ul className="space-y-2 text-sm">
            {tree.top.map((c) => (
              <li key={c.id}><Link href={categoryHref(c.slug)} className="hover:text-brass">{c.name}</Link></li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="text-paper mb-4 font-sans text-sm font-semibold">Contact</h2>
          <address className="space-y-3 text-sm not-italic">
            {settings.phone && (
              <p className="flex gap-2"><Phone className="text-brass size-4 shrink-0" aria-hidden /><a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hover:text-brass">{settings.phone}</a></p>
            )}
            {settings.email && (
              <p className="flex gap-2"><Mail className="text-brass size-4 shrink-0" aria-hidden /><a href={`mailto:${settings.email}`} className="hover:text-brass">{settings.email}</a></p>
            )}
            {address && <p className="flex gap-2"><MapPin className="text-brass size-4 shrink-0" aria-hidden />{address}</p>}
          </address>
          <Button asChild size="sm" className="mt-5"><Link href="/contact">Nous contacter</Link></Button>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3 px-4 py-5 text-xs sm:px-6">
          <p>© {new Date().getFullYear()} {settings.company_name}. Tous droits réservés.</p>
          <p className="flex gap-4">
            <Link href="/mentions-legales" className="hover:text-brass">Mentions légales</Link>
            <Link href="/conditions-generales" className="hover:text-brass">Conditions générales de location</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
