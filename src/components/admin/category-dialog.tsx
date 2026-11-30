"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import type { z } from "zod";
import { saveCategory, uploadCategoryImage } from "@/app/actions/admin-catalog";
import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { slugify } from "@/lib/slug";
import { categorySchema } from "@/lib/validation";

type Values = z.input<typeof categorySchema>;

export function CategoryDialog({ id, defaults, trigger }: { id: string | null; defaults: Values; trigger: ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const form = useForm<Values>({ resolver: zodResolver(categorySchema), defaultValues: defaults });
  const e = form.formState.errors;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{id ? "Modifier la catégorie" : "Nouvelle catégorie"}</DialogTitle>
        </DialogHeader>
        <form
          noValidate
          className="space-y-4"
          onSubmit={form.handleSubmit((values) =>
            start(async () => {
              const result = await saveCategory(id, values);
              if (!result.ok) {
                for (const [field, message] of Object.entries(result.fieldErrors ?? {})) form.setError(field as keyof Values, { message });
                toast.error(result.error);
                return;
              }
              const file = (document.getElementById(`cat-image-${id ?? "new"}`) as HTMLInputElement | null)?.files?.[0];
              if (file) {
                const data = new FormData();
                data.append("file", file);
                const upload = await uploadCategoryImage(result.data.id, data);
                if (!upload.ok) toast.error(upload.error);
              }
              toast.success(result.message);
              setOpen(false);
              if (!id) form.reset(defaults);
              router.refresh();
            }),
          )}
        >
          <Field label="Nom" error={e.name?.message}>
            <Input {...form.register("name", { onChange: (ev) => { if (!id && !form.formState.dirtyFields.slug) form.setValue("slug", slugify(ev.target.value)); } })} />
          </Field>
          <Field label="Slug (URL)" error={e.slug?.message}><Input {...form.register("slug")} /></Field>
          <Field label="Description" optional error={e.description?.message}><Textarea rows={3} {...form.register("description")} /></Field>
          <Field label="Ordre d'affichage" hint="Les plus petits nombres s'affichent en premier." error={e.sort_order?.message as string | undefined}>
            <Input type="number" min={0} {...form.register("sort_order")} />
          </Field>
          <div className="space-y-1.5">
            <label htmlFor={`cat-image-${id ?? "new"}`} className="text-sm font-medium">Image {id ? "(remplace l'actuelle)" : ""}</label>
            <input id={`cat-image-${id ?? "new"}`} type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="block w-full text-sm" />
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-[var(--brass)]" {...form.register("is_active")} /> Visible sur le site</label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Annuler</Button>
            <Button type="submit" disabled={pending}>{pending ? "Enregistrement…" : "Enregistrer"}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
