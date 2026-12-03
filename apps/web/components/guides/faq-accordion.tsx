"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown } from "lucide-react";
import { FAQ_ENTRIES, type FaqEntry } from "@/components/guides/guides-data";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type CategoryFilter = "all" | FaqEntry["category"];

const CATEGORY_TABS: readonly { id: CategoryFilter; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "payment", label: "الدفع والمحفظة" },
  { id: "devices", label: "التوصيل والأجهزة" },
  { id: "security", label: "الأمان والتحقق" },
] as const;

/**
 * Tailark + shadcn RTL FAQ Accordion pattern ported to --mq-*.
 */
export function FaqAccordion() {
  const [category, setCategory] = React.useState<CategoryFilter>("all");
  const [openId, setOpenId] = React.useState<string>(FAQ_ENTRIES[0].id);

  const visibleEntries = React.useMemo(
    () =>
      category === "all"
        ? FAQ_ENTRIES
        : FAQ_ENTRIES.filter((entry) => entry.category === category),
    [category],
  );

  React.useEffect(() => {
    if (
      visibleEntries.length > 0 &&
      !visibleEntries.some((entry) => entry.id === openId)
    ) {
      setOpenId(visibleEntries[0].id);
    }
  }, [visibleEntries, openId]);

  return (
    <div className="flex flex-col gap-5">
      <div
        role="group"
        aria-label="تصنيف الأسئلة الشائعة"
        className="flex flex-wrap gap-2"
      >
        {CATEGORY_TABS.map((tab) => {
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(tab.id)}
              className={cn(
                "inline-flex min-h-11 items-center rounded-md border px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald",
                active
                  ? "border-emerald bg-emerald text-obsidian"
                  : "border-border bg-card text-foreground hover:bg-muted",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3">
        {visibleEntries.map((entry) => {
          const isOpen = openId === entry.id;
          const panelId = `faq-panel-${entry.id}`;
          const buttonId = `faq-button-${entry.id}`;

          return (
            <div
              key={entry.id}
              className={cn(
                "rounded-lg border transition-colors",
                isOpen
                  ? "border-pine/30 bg-card dark:border-emerald/35"
                  : "border-border bg-card",
              )}
            >
              <h3>
                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? "" : entry.id)}
                  className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-start text-base font-bold text-foreground focus-visible:outline-2 focus-visible:outline-emerald"
                >
                  <div className="flex flex-col gap-1.5">
                    <Badge variant="outline" className="w-fit text-[11px]">
                      {entry.categoryLabel}
                    </Badge>
                    <span className="leading-snug">{entry.question}</span>
                  </div>
                  <ChevronDown
                    size={20}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className={cn(
                      "shrink-0 text-pine transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none dark:text-emerald",
                      isOpen && "rotate-180",
                    )}
                  />
                </button>
              </h3>

              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                hidden={!isOpen}
                className="border-t border-border px-5 py-4"
              >
                <p className="text-sm leading-[1.7] text-muted-foreground">
                  {entry.answer}
                </p>
                {entry.relatedHref && entry.relatedLabel ? (
                  <div className="mt-3">
                    <Link
                      href={entry.relatedHref}
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-pine hover:underline dark:text-emerald"
                    >
                      <span>{entry.relatedLabel}</span>
                      <ArrowLeft
                        size={16}
                        strokeWidth={1.75}
                        aria-hidden="true"
                        className="ltr:rotate-180"
                      />
                    </Link>
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
