"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CopyFieldProps {
  value: string;
  label?: string;
  dir?: "ltr" | "rtl" | "auto";
  className?: string;
  multiline?: boolean;
}

/**
 * Origin UI comp-53 + coss useCopyToClipboard pattern with MUQTAREN tokens and unmount safety.
 */
export function CopyField({
  value,
  label = "نسخ",
  dir = "ltr",
  className,
  multiline = false,
}: CopyFieldProps) {
  const [copied, setCopied] = React.useState(false);
  const timeoutRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (multiline) {
    return (
      <div
        className={cn(
          "relative rounded-md border border-border bg-muted/60 p-3",
          className,
        )}
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-xs font-medium text-muted-foreground">
            {label}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? "تم النسخ" : label}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-xs font-medium text-pine transition-colors hover:bg-muted dark:text-emerald"
          >
            {copied ? (
              <Check size={16} strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Copy size={16} strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>{copied ? "تم النسخ" : "نسخ"}</span>
          </button>
        </div>
        <pre
          dir={dir}
          className="max-h-48 overflow-auto font-mono text-xs leading-relaxed text-foreground select-all [unicode-bidi:isolate]"
        >
          {value}
        </pre>
        <span className="sr-only" aria-live="polite">
          {copied ? "تم النسخ إلى الحافظة" : ""}
        </span>
      </div>
    );
  }

  return (
    <div dir="ltr" className={cn("relative flex items-center", className)}>
      <input
        type="text"
        readOnly
        value={value}
        aria-label={label}
        dir={dir}
        className="min-h-11 w-full rounded-md border border-input bg-card ps-3 pe-11 font-mono text-xs text-foreground select-all [unicode-bidi:isolate]"
      />
      <button
        type="button"
        onClick={handleCopy}
        aria-label={copied ? "تم النسخ" : label}
        className="absolute inset-y-0 end-0 inline-flex w-11 items-center justify-center rounded-e-md text-pine transition-colors hover:bg-muted dark:text-emerald"
      >
        {copied ? (
          <Check size={18} strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Copy size={18} strokeWidth={1.75} aria-hidden="true" />
        )}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? "تم النسخ إلى الحافظة" : ""}
      </span>
    </div>
  );
}

export function InlineCopyButton({
  value,
  label = "نسخ",
  className,
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);
  const timeoutRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
      timeoutRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={copied ? "تم النسخ" : label}
      className={cn(
        "relative inline-flex min-h-9 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-xs font-medium text-pine transition-colors hover:bg-muted dark:text-emerald",
        className,
      )}
    >
      {copied ? (
        <Check size={15} strokeWidth={1.75} aria-hidden="true" />
      ) : (
        <Copy size={15} strokeWidth={1.75} aria-hidden="true" />
      )}
      <span>{copied ? "تم النسخ" : label}</span>
      <span className="sr-only" aria-live="polite">
        {copied ? "تم النسخ" : ""}
      </span>
    </button>
  );
}
