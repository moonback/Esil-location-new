"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

export function MobileMenu({
  links,
  signedIn,
  isAdmin,
}: {
  links: { href: string; label: string }[];
  signedIn: boolean;
  isAdmin: boolean;
}) {
  const [open, setOpen] = useState(false);
  const all = [
    ...links,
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
      <SheetContent side="left" className="bg-paper w-80">
        <SheetHeader>
          <SheetTitle className="font-heading text-lg">ESIL-LOCATION</SheetTitle>
        </SheetHeader>
        <form action="/catalogue" role="search" className="px-4" onSubmit={() => setOpen(false)}>
          <label htmlFor="mobile-search" className="sr-only">
            Rechercher du matériel
          </label>
          <input
            id="mobile-search"
            name="q"
            type="search"
            placeholder="Rechercher du matériel"
            className="border-input h-10 w-full rounded-sm border bg-white px-3 text-sm"
          />
        </form>
        <nav aria-label="Navigation mobile" className="px-4">
          <ul className="divide-y">
            {all.map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={() => setOpen(false)} className="block py-3 text-base">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
