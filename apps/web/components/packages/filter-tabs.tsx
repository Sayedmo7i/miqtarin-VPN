"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MQ_DURATION_DEFAULT, MQ_EASE } from "@/components/motion/constants";
import { cn } from "@/lib/utils";

export interface FilterTabOption<T extends string> {
  id: T;
  label: string;
}

export interface FilterTabsProps<T extends string> {
  label: string;
  value: T;
  options: readonly FilterTabOption<T>[];
  onChange: (id: T) => void;
  layoutId: string;
}

/**
 * Segmented filter with a sliding pill. The pill moves by transform.
 * Arrow keys follow the page direction.
 */
export function FilterTabs<T extends string>({
  label,
  value,
  options,
  onChange,
  layoutId,
}: FilterTabsProps<T>) {
  const reduced = useReducedMotion();
  const baseId = React.useId();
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
      next = isRtl ? (index + 1) % options.length : (index - 1 + options.length) % options.length;
    } else if (event.key === "ArrowRight") {
      next = isRtl ? (index - 1 + options.length) % options.length : (index + 1) % options.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = options.length - 1;
    }
    if (next === null) return;
    event.preventDefault();
    const option = options[next];
    if (!option) return;
    onChange(option.id);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={label}
      className="flex flex-wrap gap-2"
    >
      {options.map((option, index) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`${baseId}-${option.id}`}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(option.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={cn(
              "relative inline-flex min-h-11 items-center rounded-md px-4 text-sm font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-emerald",
              selected ? "text-pine dark:text-canvas" : "text-foreground/80",
            )}
          >
            {selected ? (
              <motion.span
                layoutId={layoutId}
                aria-hidden
                className="absolute inset-0 rounded-md bg-secondary"
                transition={
                  reduced
                    ? { duration: 0 }
                    : { duration: MQ_DURATION_DEFAULT, ease: MQ_EASE }
                }
              />
            ) : null}
            <span className="relative">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
