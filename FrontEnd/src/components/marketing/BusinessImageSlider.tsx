import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type SliderProps = {
  className?: string;
  autoPlayMs?: number;
  compact?: boolean;
  /** `wide`: full-bleed strip on large screens, taller, slower default autoplay */
  variant?: "default" | "wide";
  /** Rendered above slides (e.g. hero copy). Use `wide` for full-bleed hero overlays. */
  overlay?: ReactNode;
};

const IMAGES = [
  {
    src: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1600&q=80",
    alt: "Modern cafe interior",
  },
  {
    src: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=80",
    alt: "Restaurant table setup",
  },
  {
    src: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1600&q=80",
    alt: "Business teamwork",
  },
  {
    src: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80",
    alt: "Retail shop",
  },
  {
    src: "https://images.unsplash.com/photo-1466978913421-dad2ebd01d17?auto=format&fit=crop&w=1600&q=80",
    alt: "Bakery and cafe counter",
  },
  {
    src: "https://images.unsplash.com/photo-1483058712412-4245e9b90334?auto=format&fit=crop&w=1600&q=80",
    alt: "Entrepreneur planning",
  },
];

function SliderNavButton({
  direction,
  onClick,
  compact: isCompact,
  label,
}: {
  direction: "prev" | "next";
  onClick: () => void;
  compact: boolean;
  label: string;
}) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  const size = isCompact ? "h-9 w-9" : "h-11 w-11";
  const iconClass = isCompact ? "h-4 w-4" : "h-5 w-5";

  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn(
        "group flex shrink-0 items-center justify-center rounded-full border text-white shadow-lg backdrop-blur-xl transition-all duration-200",
        "border-white/25 bg-white/18 hover:scale-[1.06] hover:border-white/40 hover:bg-white/28 hover:shadow-xl",
        "active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-black/20",
        "dark:border-white/15 dark:bg-black/35 dark:hover:border-white/25 dark:hover:bg-black/45",
        size
      )}
    >
      <Icon
        className={cn(iconClass, "stroke-[2.25] transition-[stroke-width] duration-200 group-hover:stroke-[2.5]")}
        aria-hidden
      />
    </button>
  );
}

function SideNavArrows({
  compact,
  onPrev,
  onNext,
}: {
  compact: boolean;
  onPrev: () => void;
  onNext: () => void;
}) {
  return (
    <>
      <div
        className={cn(
          "absolute top-1/2 z-[40] -translate-y-1/2",
          compact ? "start-2" : "start-3 sm:start-4"
        )}
      >
        <SliderNavButton direction="prev" onClick={onPrev} compact={compact} label="Previous slide" />
      </div>
      <div
        className={cn(
          "absolute top-1/2 z-[40] -translate-y-1/2",
          compact ? "end-2" : "end-3 sm:end-4"
        )}
      >
        <SliderNavButton direction="next" onClick={onNext} compact={compact} label="Next slide" />
      </div>
    </>
  );
}

export function BusinessImageSlider({
  className = "",
  autoPlayMs,
  compact = false,
  variant = "default",
  overlay,
}: SliderProps) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const effectiveMs = autoPlayMs ?? (variant === "wide" ? 5200 : 4200);
  const zoomDuration = Math.max(0.6, (effectiveMs - 450) / 1000);

  const count = IMAGES.length;
  const current = useMemo(() => IMAGES[index], [index]);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, effectiveMs);
    return () => window.clearInterval(id);
  }, [paused, effectiveMs, count]);

  const prev = () => setIndex((p) => (p - 1 + count) % count);
  const next = () => setIndex((p) => (p + 1) % count);

  const heightClass = compact
    ? "h-52"
    : variant === "wide"
      ? "min-h-[min(92vh,720px)] h-[min(92vh,720px)] sm:min-h-0 sm:h-64 md:h-[min(55vh,420px)] lg:h-[min(70vh,520px)]"
      : "h-72 md:h-80";

  const slideCard = (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-white/10",
        heightClass,
        className
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={current.src + index}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0.2 : 0.42, ease: [0.4, 0, 0.2, 1] }}
        >
          {reduceMotion ? (
            <img src={current.src} alt={current.alt} className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <motion.img
              src={current.src}
              alt={current.alt}
              className="h-full w-full object-cover"
              loading="lazy"
              initial={{ scale: 1.04 }}
              animate={{ scale: 1.1 }}
              transition={{
                duration: zoomDuration,
                ease: "linear",
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
      <div className="pointer-events-none absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5">
        {IMAGES.map((_, i) => (
          <motion.button
            key={i}
            type="button"
            layout
            aria-label={`Go to slide ${i + 1}`}
            onClick={() => setIndex(i)}
            className={cn(
              "pointer-events-auto h-1.5 rounded-full",
              i === index ? "bg-white" : "bg-white/45 hover:bg-white/75"
            )}
            animate={{
              width: i === index ? 28 : 10,
              opacity: i === index ? 1 : 0.65,
            }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
          />
        ))}
      </div>
    </div>
  );

  if (variant === "wide") {
    return (
      <div
        className="relative w-screen max-w-[100vw] left-1/2 -translate-x-1/2 px-4 sm:px-6 lg:px-10"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="relative z-0 w-full">{slideCard}</div>
        {overlay ? (
          <>
            <div
              className="pointer-events-none absolute inset-0 z-[15] bg-gradient-to-b from-slate-950/90 via-slate-950/55 to-slate-950/75"
              aria-hidden
            />
            <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-4 pb-24 pt-[5.5rem] sm:px-6 sm:pb-32 sm:pt-20 md:pb-36 md:pt-24 lg:px-10">
              <div className="pointer-events-auto w-full max-w-6xl">{overlay}</div>
            </div>
          </>
        ) : null}
        <div className="pointer-events-none absolute inset-0 z-[40]">
          <SideNavArrows compact={compact} onPrev={prev} onNext={next} />
        </div>
      </div>
    );
  }

  return (
    <div
      className="relative w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {slideCard}
      <SideNavArrows compact={compact} onPrev={prev} onNext={next} />
    </div>
  );
}
