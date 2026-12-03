"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MQ_DURATION_FAST, MQ_EASE } from "@/components/motion/constants";
import { cn } from "@/lib/utils";

export interface InkSwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  checkedIcon?: React.ReactNode;
  uncheckedIcon?: React.ReactNode;
  disabled?: boolean;
  className?: string;
  id?: string;
}

/**
 * UI Moments-inspired Ink Switch re-themed to MUQTAREN (--mq-*) with RTL logical properties,
 * 44px accessible hit target, keyboard activation, and prefers-reduced-motion support.
 */
export function InkSwitch({
  checked,
  onCheckedChange,
  label,
  checkedIcon,
  uncheckedIcon,
  disabled = false,
  className,
  id,
}: InkSwitchProps) {
  const prefersReduced = useReducedMotion();

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!disabled) {
        onCheckedChange(!checked);
      }
    }
  };

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      onKeyDown={handleKeyDown}
      className={cn(
        "group relative inline-flex min-h-11 items-center gap-2.5 rounded-full border border-border bg-card px-2.5 py-1.5 text-sm font-medium text-foreground transition-colors duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-ring/60 disabled:pointer-events-none disabled:opacity-50",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "relative inline-flex h-7 w-13 shrink-0 items-center rounded-full border p-0.5 transition-colors duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]",
          checked
            ? "border-emerald/50 bg-obsidian"
            : "border-border bg-muted",
        )}
      >
        <motion.span
          layout={!prefersReduced}
          transition={{ duration: MQ_DURATION_FAST, ease: MQ_EASE }}
          className={cn(
            "inline-flex size-5.5 items-center justify-center rounded-full shadow-xs",
            checked
              ? "ms-auto bg-emerald text-obsidian"
              : "me-auto bg-pine text-white",
          )}
        >
          {checked ? checkedIcon : uncheckedIcon}
        </motion.span>
      </span>
      <span className="pe-1 text-xs font-medium text-foreground">{label}</span>
    </button>
  );
}
