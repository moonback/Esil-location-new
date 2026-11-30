import Image from "next/image";
import { ArrowDown, ArrowUp, ImageOff, Pencil, Plus, Trash2 } from "lucide-react";
import { deleteCategory, moveCategory } from "@/app/actions/admin-catalog";
import { ActionButton } from "@/components/admin/action-button";
import { CategoryDialog } from "@/components/admin/category-dialog";
import { AdminHeader, DataTable, Panel } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Catégories" };

export default async function AdminCategoriesPage() {
  const db = await createClient();
  const { data: categories } = await db.from("categories").select("*, products(count)").order("sort_order").order("name");
  const list = categories ?? [];
  const nextOrder = (list.at(-1)?.sort_order ?? 0) + 10;

  return (
    <>
      <AdminHeader
        title="Gestion des catégories"
        description="L'ordre défini ici est celui du site."
        actions={
          <CategoryDialog
            id={null}
            defaults={{ name: "", slug: "", description: "", sort_order: nextOrder, is_active: true }}
            trigger={<Button><Plus /> Ajouter une catégorie</Button>}
          />
        }
      />
      <Panel>
        <DataTable head={["Ordre", "Image", "Nom", "Slug", "Produits", "Statut", "Actions"]} empty={list.length ? undefined : "Aucune catégorie."}>
          {list.map((c, i) => (
            <tr key={c.id}>
              <td>
                <div className="flex">
                  <ActionButton action={moveCategory.bind(null, c.id, "up")} size="icon-sm" variant="ghost" aria-label={`Monter ${c.name}`}><ArrowUp /></ActionButton>
                  <ActionButton action={moveCategory.bind(null, c.id, "down")} size="icon-sm" variant="ghost" aria-label={`Descendre ${c.name}`}><ArrowDown /></ActionButton>
                  <span className="sr-only">Position {i + 1}</span>
                </div>
              </td>
              <td>
                <div className="bg-linen relative h-10 w-14 overflow-hidden rounded-md">
                  {c.image_url ? <Image src={c.image_url} alt="" fill sizes="56px" className="object-cover" /> : <ImageOff className="text-sand absolute inset-0 m-auto size-4" />}
                </div>
              </td>
              <td className="font-medium">{c.name}</td>
              <td className="text-muted-foreground">{c.slug}</td>
              <td>{c.products[0]?.count ?? 0}</td>
              <td>
                <span className={c.is_active ? "rounded bg-[#e7f3e8] px-2 py-0.5 text-[#24622b]" : "bg-muted text-muted-foreground rounded px-2 py-0.5"}>{c.is_active ? "Active" : "Masquée"}</span>
              </td>
              <td>
                <div className="flex gap-1">
                  <CategoryDialog
                    id={c.id}
                    defaults={{ name: c.name, slug: c.slug, description: c.description ?? "", sort_order: c.sort_order, is_active: c.is_active }}
                    trigger={<Button size="icon-sm" variant="ghost" aria-label={`Modifier ${c.name}`}><Pencil /></Button>}
                  />
                  <ActionButton
                    action={deleteCategory.bind(null, c.id)}
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Supprimer ${c.name}`}
                    confirm={{ title: `Supprimer « ${c.name} » ?`, description: "Possible uniquement si la catégorie ne contient aucun produit.", label: "Supprimer" }}
                  >
                    <Trash2 className="text-destructive" />
                  </ActionButton>
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      </Panel>
    </>
  );
}
