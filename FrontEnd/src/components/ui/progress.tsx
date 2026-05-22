import * as React from "react";
import { cn } from "@/lib/utils";

const Progress = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & { value?: number }
>(({ className, value = 0, ...props }, ref) => {
  const v = Math.min(100, Math.max(0, value));
  return (
    <div
      ref={ref}
      className={cn(
        "relative h-3 w-full overflow-hidden rounded-full border border-white/10 bg-zinc-800",
        className
      )}
      {...props}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-blue-500 via-purple-500 to-orange-400 transition-all duration-700 glow-blue"
        style={{ width: `${v}%` }}
      />
    </div>
  );
});
Progress.displayName = "Progress";

export { Progress };
