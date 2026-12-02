"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { PublicPackage } from "@/lib/public-catalog";
import { MQ_DURATION_DEFAULT, MQ_EASE } from "@/components/motion/constants";
import { cn } from "@/lib/utils";

export interface PlanPickerProps {
  packages: readonly PublicPackage[];
  selectedId: number | null;
  onSelect: (id: number) => void;
}

/**
 * UI Moments Plan Picker as a radio row. The selected plan keeps a sliding edge.
 */
export function PlanPicker({ packages, selectedId, onSelect }: PlanPickerProps) {
  const reduced = useReducedMotion();
  const refs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const onKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const isRtl =
      typeof document !== "undefined" &&
      document.documentElement.getAttribute("dir") === "rtl";
    let next: number | null = null;
    if (event.key === "ArrowLeft") {
      next = isRtl ? (index + 1) % packages.length : (index - 1 + packages.length) % packages.length;
    } else if (event.key === "ArrowRight") {
      next = isRtl ? (index - 1 + packages.length) % packages.length : (index + 1) % packages.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = packages.length - 1;
    }
    if (next === null || packages.length === 0) return;
    event.preventDefault();
    const pkg = packages[next];
    if (!pkg) return;
    onSelect(pkg.id);
    refs.current[next]?.focus();
  };

  if (packages.length === 0) return null;

  return (
    <div role="radiogroup" aria-label="اختر باقة" className="flex flex-wrap gap-2">
      {packages.map((pkg, index) => {
        const selected = pkg.id === selectedId;
        return (
          <button
            key={pkg.id}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected || (selectedId === null && index === 0) ? 0 : -1}
            onClick={() => onSelect(pkg.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "relative inline-flex min-h-11 items-center rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-emerald",
              selected && "border-emerald text-pine dark:text-canvas",
            )}
          >
            {selected ? (
              <motion.span
                layoutId="package-plan-picker"
                aria-hidden
                className="absolute inset-0 rounded-md border border-emerald"
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: MQ_DURATION_DEFAULT, ease: MQ_EASE }
                }
              />
            ) : null}
            <span className="relative">{pkg.name}</span>
          </button>
        );
      })}
    </div>
  );
}
