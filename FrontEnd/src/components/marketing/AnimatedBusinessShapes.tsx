import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import { BarChart3, BriefcaseBusiness, Coffee, Store, UtensilsCrossed } from "lucide-react";

type ShapesProps = {
  className?: string;
};

const SHAPES = [
  { Icon: Coffee, top: "12%", left: "8%", delay: 0.1 },
  { Icon: UtensilsCrossed, top: "26%", right: "10%", delay: 0.25 },
  { Icon: Store, top: "56%", left: "6%", delay: 0.4 },
  { Icon: BriefcaseBusiness, top: "64%", right: "8%", delay: 0.55 },
  { Icon: BarChart3, top: "40%", left: "50%", delay: 0.7 },
];

export function AnimatedBusinessShapes({ className = "" }: ShapesProps) {
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {SHAPES.map(({ Icon, delay, ...pos }, idx) => (
        <motion.div
          key={idx}
          className="absolute rounded-2xl border border-white/20 bg-white/10 p-2.5 text-blue-200 backdrop-blur-md dark:border-white/10 dark:bg-white/5"
          style={pos as CSSProperties}
          initial={{ opacity: 0, y: 8, rotate: -4 }}
          animate={{
            opacity: [0.35, 0.85, 0.35],
            y: [0, -8, 0],
            rotate: [-4, 2, -4],
          }}
          transition={{ duration: 6 + idx, repeat: Infinity, ease: "easeInOut", delay }}
        >
          <Icon className="h-5 w-5" />
        </motion.div>
      ))}
    </div>
  );
}
