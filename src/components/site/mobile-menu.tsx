"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { NavItem } from "@/lib/data/navigation";
import { InstantSearch } from "./instant-search";

/** Same tree as the desktop mega menu: entries with columns become expandable sections. */
export function MobileMenu({ items, signedIn, isAdmin, companyName, logoUrl }: { items: NavItem[]; signedIn: boolean; isAdmin: boolean; companyName: string; logoUrl: string | null }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const extra = [
    { href: "/panier", label: "Panier" },
    { href: "/demande-de-devis", label: "Demande de devis" },
    signedIn ? { href: "/compte", label: "Mon compte" } : { href: "/connexion", label: "Se connecter" },
    ...(isAdmin ? [{ href: "/admin", label: "Administration" }] : []),
  ];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="hover:bg-paper/10 hover:text-paper xl:hidden" aria-label="Ouvrir le menu">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="bg-paper w-80 overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="font-heading flex items-center gap-3 text-lg">\n            {logoUrl ? <Image src={logoUrl} alt={`Logo ${companyName}`} width={144} height={48} className="h-10 w-36 object-contain object-left" /> : companyName}\n          </SheetTitle>
        </SheetHeader>
        <InstantSearch tone="light" className="px-4" onNavigate={close} />
        <nav aria-label="Navigation mobile" className="px-4">
          <ul className="divide-y">
            {items.map((item) =>
              item.columns.length || item.featured.length ? (
                <li key={item.id}>
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-base">
                      {item.label} <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
                    </summary>
                    <div className="space-y-4 pb-4 pl-3">
                      {item.href && <Link href={item.href} onClick={close} className="text-brass-deep block text-sm underline">Voir tout</Link>}
                      {item.columns.map((col, i) => (
                        <div key={i}>
                          {col.title && <p className="text-muted-foreground mb-1 text-xs font-semibold uppercase">{col.title}</p>}
                          <ul className="space-y-1">
                            {col.links.map((l) => <li key={l.href + l.label}><Link href={l.href} onClick={close} className="block py-1 text-sm">{l.label}</Link></li>)}
                          </ul>
                        </div>
                      ))}
                      {item.featured.length > 0 && (
                        <ul className="space-y-1">
                          {item.featured.map((p) => <li key={p.id}><Link href={p.href} onClick={close} className="block py-1 text-sm">★ {p.name}</Link></li>)}
                        </ul>
                      )}
                    </div>
                  </details>
                </li>
              ) : (
                <li key={item.id}><Link href={item.href || "/"} onClick={close} className="block py-3 text-base">{item.label}</Link></li>
              ),
            )}
            {extra.map((link) => (
              <li key={link.href}><Link href={link.href} onClick={close} className="block py-3 text-base">{link.label}</Link></li>
            ))}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
