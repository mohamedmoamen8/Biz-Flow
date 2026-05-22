/** Shared Framer Motion presets for Landing + Dashboard (premium, subtle). */

export const viewportOnce = { once: true, margin: "-80px" as const };

export const fadeUpContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.04 },
  },
};

export const fadeUpItem = {
  hidden: { opacity: 0, y: 14 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 380, damping: 28 },
  },
};

export const featureCardHover = {
  y: -4,
  boxShadow: "0 20px 40px -12px rgba(59, 130, 246, 0.15)",
  transition: { type: "spring" as const, stiffness: 400, damping: 25 },
};

export const kpiHover = {
  scale: 1.01,
  transition: { type: "spring" as const, stiffness: 500, damping: 28 },
};

export const kpiTap = { scale: 0.99 };

export const dashboardSection = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 320, damping: 28 },
  },
};

export function listItemVariants(i: number) {
  return {
    hidden: { opacity: 0, x: -10 },
    show: {
      opacity: 1,
      x: 0,
      transition: { delay: Math.min(i, 5) * 0.05, type: "spring" as const, stiffness: 400, damping: 30 },
    },
  };
}

export const modalBackdrop = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

export const modalContent = {
  hidden: { opacity: 0, scale: 0.94, y: 12 },
  show: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: "spring" as const, stiffness: 420, damping: 32 },
  },
  exit: { opacity: 0, scale: 0.96, y: 8, transition: { duration: 0.18 } },
};
