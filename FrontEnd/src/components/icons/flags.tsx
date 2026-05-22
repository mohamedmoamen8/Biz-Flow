import type { SVGProps } from "react";
import { cn } from "@/lib/utils";

const iconClass = "h-[14px] w-[20px] shrink-0 overflow-hidden rounded-[2px] shadow-sm ring-1 ring-black/10";

/** UK Union Jack — compact for locale picker (English). */
export function FlagEn({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 60 30"
      className={cn(iconClass, className)}
      aria-hidden
      {...props}
    >
      <rect width="60" height="30" fill="#012169" />
      <path d="M0 0 L60 30 M60 0 L0 30" stroke="#fff" strokeWidth="6" />
      <path d="M0 0 L60 30 M60 0 L0 30" stroke="#C8102E" strokeWidth="4" />
      <path d="M30 0 V30 M0 15 H60" stroke="#fff" strokeWidth="10" />
      <path d="M30 0 V30 M0 15 H60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

/** Saudi Arabia — green field + stylized white sword (Arabic locale). */
export function FlagAr({ className, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 60 30"
      className={cn(iconClass, className)}
      aria-hidden
      {...props}
    >
      <rect width="60" height="30" fill="#006C35" />
      <path
        fill="none"
        stroke="#fff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M44 5 L32 20 M32 20 L26 24 M26 24 L24 22"
      />
    </svg>
  );
}
