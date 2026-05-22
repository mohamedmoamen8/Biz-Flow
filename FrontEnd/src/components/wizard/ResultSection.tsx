import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ResultAccent = "blue" | "orange" | "emerald" | "violet" | "amber" | "slate";

const accentMap: Record<ResultAccent, string> = {
  blue: "border-s-4 border-blue-500/70 bg-blue-500/10 ring-1 ring-blue-500/20",
  orange: "border-s-4 border-orange-500/70 bg-orange-500/10 ring-1 ring-orange-500/20",
  emerald: "border-s-4 border-emerald-500/70 bg-emerald-500/10 ring-1 ring-emerald-500/20",
  violet: "border-s-4 border-violet-500/70 bg-violet-500/10 ring-1 ring-violet-500/20",
  amber: "border-s-4 border-amber-500/70 bg-amber-500/10 ring-1 ring-amber-500/20",
  slate: "border-s-4 border-slate-400/50 bg-white/5 ring-1 ring-white/10",
};

export function ResultSection({
  title,
  accent = "slate",
  className,
  children,
}: {
  title: string;
  accent?: ResultAccent;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-white/10 p-4 md:p-5",
        accentMap[accent],
        className
      )}
    >
      <h3 className="mb-3 text-sm font-semibold tracking-wide text-zinc-100">{title}</h3>
      {children}
    </section>
  );
}
