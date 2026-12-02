"use client";

import * as React from "react";
import { useReducedMotionFlag } from "@/components/motion/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Magic UI reading-progress pattern ported to --mq-*:
 * GPU transform (`scaleX`) with `origin-left rtl:origin-right` and reduced-motion safety.
 */
export function ReadingProgress({
  label = "تقدّم القراءة",
  className,
}: {
  label?: string;
  className?: string;
}) {
  const reducedMotion = useReducedMotionFlag();
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollable = Math.max(0, doc.scrollHeight - window.innerHeight);
      if (scrollable <= 0) {
        setProgress(1);
        return;
      }
      const ratio = Math.min(1, Math.max(0, window.scrollY / scrollable));
      setProgress(ratio);
    };

    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      className={cn(
        "sticky inset-block-start-[68px] z-30 h-1 w-full overflow-hidden bg-muted",
        className,
      )}
    >
      <div
        style={{ transform: `scaleX(${progress})` }}
        className={cn(
          "h-full w-full origin-left bg-pine dark:bg-emerald rtl:origin-right",
          reducedMotion
            ? "transition-none"
            : "transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]",
        )}
      />
    </div>
  );
}
