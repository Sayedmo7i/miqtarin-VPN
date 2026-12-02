import * as React from "react";
import { cn } from "@/lib/utils";

export type StatusTone = "success" | "warning" | "error" | "neutral";

const TONE_CLASSES: Record<StatusTone, string> = {
  success:
    "border-pine/25 bg-pine/10 text-pine dark:border-emerald/30 dark:bg-emerald/15 dark:text-emerald",
  warning:
    "border-amber-700/25 bg-amber-500/12 text-amber-900 dark:border-gold/30 dark:bg-gold/15 dark:text-gold",
  error:
    "border-red-700/25 bg-red-500/10 text-red-800 dark:border-red-400/30 dark:bg-red-500/15 dark:text-red-300",
  neutral:
    "border-border bg-muted text-muted-foreground",
};

const DOT_CLASSES: Record<StatusTone, string> = {
  success: "bg-pine dark:bg-emerald",
  warning: "bg-amber-600 dark:bg-gold",
  error: "bg-red-700 dark:bg-red-400",
  neutral: "bg-muted-foreground",
};

export interface StatusPillProps {
  tone: StatusTone;
  label: string;
  prefix?: string;
  pulse?: boolean;
  className?: string;
}

/**
 * Kibo Status + Pill pattern adapted for MUQTAREN (--mq-* contrast-safe tokens, RTL logical properties).
 */
export function StatusPill({
  tone,
  label,
  prefix,
  pulse = false,
  className,
}: StatusPillProps) {
  return (
    <span
      className={cn(
        "inline-flex min-h-6 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {prefix ? (
        <span className="border-e border-current/25 pe-1.5 opacity-85">
          {prefix}
        </span>
      ) : null}
      <span className="relative flex size-2 shrink-0 items-center justify-center">
        {pulse ? (
          <span
            aria-hidden="true"
            className={cn(
              "absolute inline-flex size-full rounded-full opacity-75 motion-safe:animate-ping",
              DOT_CLASSES[tone],
            )}
          />
        ) : null}
        <span
          aria-hidden="true"
          className={cn("relative inline-flex size-2 rounded-full", DOT_CLASSES[tone])}
        />
      </span>
      <span>{label}</span>
    </span>
  );
}

export function rechargeStatusMeta(status: string): {
  tone: StatusTone;
  label: string;
} {
  switch (status) {
    case "approved":
      return { tone: "success", label: "معتمد" };
    case "rejected":
      return { tone: "error", label: "مرفوض" };
    case "pending":
    default:
      return { tone: "warning", label: "قيد المراجعة" };
  }
}

export function smsStatusMeta(status: string): {
  tone: StatusTone;
  label: string;
} {
  switch (status) {
    case "success":
      return { tone: "success", label: "مطابق" };
    case "awaiting_match":
      return { tone: "warning", label: "بانتظار المطابقة" };
    case "failed":
    default:
      return { tone: "error", label: "فشل" };
  }
}
