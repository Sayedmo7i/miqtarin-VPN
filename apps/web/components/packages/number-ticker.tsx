"use client";

import * as React from "react";
import {
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { formatInteger } from "@/components/packages/model";
import { cn } from "@/lib/utils";

export interface NumberTickerProps {
  value: number;
  className?: string;
}

/**
 * Magic UI NumberTicker adapted locally. The spring runs on the number,
 * and prefers-reduced-motion snaps to the value with no interpolation.
 */
export function NumberTicker({ value, className }: NumberTickerProps) {
  const reduced = useReducedMotion();
  const motionValue = useMotionValue(value);
  const spring = useSpring(motionValue, { damping: 42, stiffness: 220 });
  const [display, setDisplay] = React.useState(value);

  React.useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }
    motionValue.set(value);
  }, [motionValue, reduced, value]);

  useMotionValueEvent(spring, "change", (latest) => {
    if (reduced) return;
    setDisplay(Math.round(latest));
  });

  return (
    <span dir="ltr" className={cn("tabular-nums", className)}>
      {formatInteger(reduced ? value : display)}
    </span>
  );
}
