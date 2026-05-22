import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { AnimatedBusinessShapes } from "@/components/marketing/AnimatedBusinessShapes";
import { BusinessImageSlider } from "@/components/marketing/BusinessImageSlider";

type AuthVisualPanelProps = {
  title: string;
  subtitle: string;
};

export function AuthVisualPanel({ title, subtitle }: AuthVisualPanelProps) {
  return (
    <div className="relative hidden min-h-[600px] overflow-hidden rounded-3xl border border-white/10 bg-slate-950/60 p-8 lg:flex lg:flex-col">
      <AnimatedBusinessShapes />
      <div className="relative z-10 flex items-center gap-2">
        <Sparkles className="h-5 w-5 text-blue-300" />
        <Link to="/" className="text-sm font-semibold tracking-wide text-white">
          BIZFLOW
        </Link>
      </div>
      <div className="relative z-10 mt-8">
        <h2 className="text-3xl font-semibold text-white">{title}</h2>
        <p className="mt-3 max-w-md text-zinc-400">{subtitle}</p>
      </div>
      <div className="relative z-10 mt-auto">
        <BusinessImageSlider compact />
      </div>
    </div>
  );
}
