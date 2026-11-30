"use client";

import { useRef } from "react";
import { Bold, Heading2, Italic, List, ListOrdered, Underline } from "lucide-react";
import { Button } from "@/components/ui/button";

const tools = [
  { label: "Gras", command: "bold", icon: Bold },
  { label: "Italique", command: "italic", icon: Italic },
  { label: "Souligné", command: "underline", icon: Underline },
  { label: "Titre 2", command: "formatBlock", value: "h2", icon: Heading2 },
  { label: "Liste à puces", command: "insertUnorderedList", icon: List },
  { label: "Liste numérotée", command: "insertOrderedList", icon: ListOrdered },
] as const;

export function RichTextEditor({ value, onChange, onBlur, invalid }: {
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  invalid?: boolean;
}) {
  const editor = useRef<HTMLDivElement>(null);
  const run = (command: string, argument?: string) => {
    editor.current?.focus();
    document.execCommand(command, false, argument);
    onChange(editor.current?.innerHTML ?? "");
  };

  return (
    <div className={`overflow-hidden rounded-md border bg-white ${invalid ? "border-destructive" : "border-input"}`}>
      <div className="flex flex-wrap gap-1 border-b bg-muted/40 p-2" aria-label="Mise en forme">
        {tools.map(({ label, command, value: argument, icon: Icon }) => (
          <Button key={label} type="button" size="icon-sm" variant="ghost" aria-label={label} title={label} onMouseDown={(event) => event.preventDefault()} onClick={() => run(command, "value" in tools.find((tool) => tool.label === label)! ? argument : undefined)}>
            <Icon className="size-4" />
          </Button>
        ))}
        <Button type="button" size="sm" variant="ghost" onMouseDown={(event) => event.preventDefault()} onClick={() => {
          const href = window.prompt("Adresse du lien (https://…)");
          if (href) run("createLink", href);
        }}>Lien</Button>
      </div>
      <div
        ref={editor}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label="Description enrichie du produit"
        aria-multiline="true"
        data-placeholder="Rédigez la description du produit…"
        className="product-rich-editor min-h-44 px-3 py-3 text-sm outline-none"
        dangerouslySetInnerHTML={{ __html: value }}
        onInput={(event) => onChange(event.currentTarget.innerHTML)}
        onBlur={onBlur}
      />
    </div>
  );
}
