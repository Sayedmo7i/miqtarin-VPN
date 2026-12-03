"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MQ_DURATION_FAST, MQ_EASE } from "@/components/motion/constants";
import { cn } from "@/lib/utils";

export interface LeafTabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  content: React.ReactNode;
}

export interface LeafTabsProps {
  items: LeafTabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  className?: string;
  listLabel?: string;
}

/**
 * UI Moments-inspired Leaf Tabs re-themed to MUQTAREN (--mq-*) with RTL ArrowLeft/ArrowRight
 * keyboard navigation, shared sliding indicator (transform/opacity only), and reduced-motion guard.
 */
export function LeafTabs({
  items,
  value,
  defaultValue,
  onValueChange,
  className,
  listLabel = "علامات التبويب",
}: LeafTabsProps) {
  const prefersReduced = useReducedMotion();
  const baseId = React.useId();
  const [internalValue, setInternalValue] = React.useState<string>(
    defaultValue ?? items[0]?.id ?? "",
  );
  const activeId = value ?? internalValue;
  const tabRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const selectTab = React.useCallback(
    (id: string) => {
      if (value === undefined) {
        setInternalValue(id);
      }
      onValueChange?.(id);
    },
    [onValueChange, value],
  );

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (items.length === 0) return;
    const isRtl =
      typeof document !== "undefined" &&
      document.documentElement.getAttribute("dir") === "rtl";

    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = isRtl
        ? (index - 1 + items.length) % items.length
        : (index + 1) % items.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = isRtl
        ? (index + 1) % items.length
        : (index - 1 + items.length) % items.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = items.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const target = items[nextIndex];
      if (target) {
        selectTab(target.id);
        tabRefs.current[nextIndex]?.focus();
      }
    }
  };

  const activeItem = items.find((item) => item.id === activeId) ?? items[0];

  return (
    <div className={cn("flex flex-col gap-4", className)}>
      <div
        role="tablist"
        aria-label={listLabel}
        className="inline-flex w-fit flex-wrap items-center gap-1 rounded-md border border-border bg-muted p-1"
      >
        {items.map((item, index) => {
          const isActive = item.id === activeItem?.id;
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={isActive}
              aria-controls={`${baseId}-panel-${item.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => selectTab(item.id)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className={cn(
                "relative inline-flex min-h-11 items-center gap-2 rounded-sm px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]",
                isActive
                  ? "text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {isActive && (
                <motion.span
                  layoutId={prefersReduced ? undefined : `${baseId}-leaf-pill`}
                  transition={{ duration: MQ_DURATION_FAST, ease: MQ_EASE }}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-sm bg-primary"
                />
              )}
              <span className="relative inline-flex items-center gap-2">
                {item.icon}
                <span>{item.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      {activeItem && (
        <div
          role="tabpanel"
          id={`${baseId}-panel-${activeItem.id}`}
          aria-labelledby={`${baseId}-tab-${activeItem.id}`}
          tabIndex={0}
          className="rounded-md border border-border bg-card p-5 text-card-foreground outline-none"
        >
          {activeItem.content}
        </div>
      )}
    </div>
  );
}
