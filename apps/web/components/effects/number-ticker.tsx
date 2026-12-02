"use client";

import * as React from "react";
import { useReducedMotionFlag } from "@/components/motion/use-reduced-motion";
import { formatLandingInt } from "@/components/landing/catalog-view";

export function NumberTicker({
  value,
  label,
}: {
  value: number;
  label: string;
}) {
  const reduced = useReducedMotionFlag();
  const [display, setDisplay] = React.useState(value);

  React.useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }

    const start = performance.now();
    const duration = 700;
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setDisplay(Math.round(value * eased));
      if (progress < 1) {
        frame = window.requestAnimationFrame(tick);
      }
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [reduced, value]);

  return (
    <span className="inline-flex items-baseline">
      <span className="sr-only">{label}</span>
      <span dir="ltr" aria-hidden className="font-mono tabular-nums">
        {formatLandingInt(display)}
      </span>
    </span>
  );
}
