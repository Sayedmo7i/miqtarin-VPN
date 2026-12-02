"use client";

import * as React from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

export interface MovingBorderProps {
  active: boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Free Aceternity Moving Border pattern, local and limited to the featured card.
 * The ring spins with transform. Reduced motion uses a static emerald edge.
 */
export function MovingBorder({ active, children, className }: MovingBorderProps) {
  const reduced = useReducedMotion();

  if (!active) {
    return <div className={className}>{children}</div>;
  }

  if (reduced) {
    return (
      <div className={cn("rounded-md border-2 border-emerald", className)}>
        {children}
      </div>
    );
  }

  return (
    <div className={cn("relative rounded-md p-px", className)}>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden rounded-md"
      >
        <span className="absolute inset-[-40%] animate-spin bg-[conic-gradient(from_0deg,transparent_0_72%,var(--mq-emerald)_86%,var(--mq-gold)_100%)]" />
      </span>
      <div className="relative rounded-md">{children}</div>
    </div>
  );
}
