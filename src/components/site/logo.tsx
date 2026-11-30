import Link from "next/link";
import { cn } from "@/lib/utils";

/** Gold emblem: a reception marquee inside a ring. */
export function Emblem({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("text-brass", className)} fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="20" cy="20" r="18.5" />
      <path d="M9 27 L20 11 L31 27" strokeLinejoin="round" />
      <path d="M12.5 22 Q20 18 27.5 22" />
      <path d="M9 27 H31" />
      <path d="M20 11 V8.5" strokeLinecap="round" />
      <path d="M17 27 V22.5 M23 27 V22.5" />
    </svg>
  );
}

export function Logo({ className, tone = "paper", compact = false }: { className?: string; tone?: "ink" | "paper"; compact?: boolean }) {
  return (
    <Link href="/" aria-label="ESIL-LOCATION, accueil" className={cn("inline-flex items-center gap-2.5", className)}>
      <Emblem className="size-9 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className={cn("font-heading text-lg font-bold tracking-wide whitespace-nowrap", tone === "paper" ? "text-paper" : "text-ink")}>
          ESIL-LOCATION
        </span>
        {!compact && (
          <span className={cn("mt-1 text-[10px] whitespace-nowrap", tone === "paper" ? "text-paper/60" : "text-muted-foreground")}>
            Location de matériel événementiel
          </span>
        )}
      </span>
    </Link>
  );
}
