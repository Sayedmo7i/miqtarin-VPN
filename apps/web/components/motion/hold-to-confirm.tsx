"use client";

import * as React from "react";
import { Check, Loader2 } from "lucide-react";
import { useReducedMotionFlag } from "@/components/motion/use-reduced-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface HoldToConfirmProps {
  label?: string;
  holdingLabel?: string;
  instantLabel?: string;
  quickConfirmLabel?: string;
  loadingLabel?: string;
  holdDurationMs?: number;
  disabled?: boolean;
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
  className?: string;
}

/**
 * UI Moments "Hold to Confirm" adapted to MUQTAREN (--mq-*) tokens:
 * - GPU-only `transform: scaleX()` progress sweep with `origin-left rtl:origin-right`
 * - Supports pointer hold and keyboard Space/Enter hold
 * - Under `prefers-reduced-motion`, confirms on a single click
 * - Includes an accessible single-tap fallback button for assistive / WCAG 2.2 AA compliance
 */
export function HoldToConfirm({
  label = "اضغط مطوّلاً لتأكيد الشراء",
  holdingLabel = "استمر بالضغط للتأكيد...",
  instantLabel = "تأكيد الشراء الآن",
  quickConfirmLabel = "أو تأكيد سريع بنقرة واحدة",
  loadingLabel = "جاري تأكيد الشراء...",
  holdDurationMs = 850,
  disabled = false,
  loading = false,
  onConfirm,
  className,
}: HoldToConfirmProps) {
  const reduced = useReducedMotionFlag();
  const [holding, setHolding] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  const rafRef = React.useRef<number | null>(null);
  const startedAtRef = React.useRef<number | null>(null);
  const triggeredRef = React.useRef(false);

  const cancelHold = React.useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    startedAtRef.current = null;
    setHolding(false);
    setProgress(0);
  }, []);

  React.useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    if (disabled || loading) {
      cancelHold();
    }
  }, [cancelHold, disabled, loading]);

  const fireConfirm = React.useCallback(() => {
    if (triggeredRef.current || disabled || loading) return;
    triggeredRef.current = true;
    cancelHold();
    void Promise.resolve(onConfirm()).finally(() => {
      triggeredRef.current = false;
    });
  }, [cancelHold, disabled, loading, onConfirm]);

  const startHold = React.useCallback(() => {
    if (disabled || loading || reduced) return;
    if (startedAtRef.current !== null) return;

    triggeredRef.current = false;
    setHolding(true);
    startedAtRef.current = performance.now();

    const step = (now: number) => {
      const start = startedAtRef.current;
      if (start === null) return;
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / holdDurationMs);
      setProgress(ratio);

      if (ratio >= 1) {
        fireConfirm();
        return;
      }
      rafRef.current = window.requestAnimationFrame(step);
    };

    rafRef.current = window.requestAnimationFrame(step);
  }, [disabled, fireConfirm, holdDurationMs, loading, reduced]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== " " && event.key !== "Enter") return;
    if (reduced) {
      return;
    }
    event.preventDefault();
    if (!event.repeat) {
      startHold();
    }
  };

  const handleKeyUp = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== " " && event.key !== "Enter") return;
    if (reduced) return;
    event.preventDefault();
    cancelHold();
  };

  if (reduced) {
    return (
      <div className={cn("flex flex-col gap-2", className)}>
        <Button
          type="button"
          variant="interactive"
          size="lg"
          disabled={disabled || loading}
          onClick={fireConfirm}
          className="w-full font-bold"
        >
          {loading ? (
            <Loader2 size={20} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
          ) : (
            <Check size={20} strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>{loading ? loadingLabel : instantLabel}</span>
        </Button>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <button
        type="button"
        disabled={disabled || loading}
        aria-busy={loading}
        onPointerDown={(e) => {
          if (e.button !== 0 && e.pointerType === "mouse") return;
          startHold();
        }}
        onPointerUp={cancelHold}
        onPointerLeave={cancelHold}
        onPointerCancel={cancelHold}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onBlur={cancelHold}
        className={cn(
          "relative inline-flex min-h-12 w-full select-none items-center justify-center overflow-hidden rounded-md bg-emerald px-5 py-3 text-sm font-bold text-obsidian transition-opacity duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-emerald disabled:pointer-events-none disabled:opacity-50",
        )}
      >
        <span
          aria-hidden="true"
          style={{ transform: `scaleX(${progress})` }}
          className="pointer-events-none absolute inset-0 origin-left bg-gold/75 will-change-transform rtl:origin-right"
        />
        <span className="relative z-10 inline-flex items-center gap-2">
          {loading ? (
            <Loader2 size={20} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
          ) : (
            <Check size={20} strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>
            {loading ? loadingLabel : holding ? holdingLabel : label}
          </span>
        </span>
      </button>

      <Button
        type="button"
        variant="outline"
        size="default"
        disabled={disabled || loading}
        onClick={fireConfirm}
        className="w-full"
      >
        <span>{quickConfirmLabel}</span>
      </Button>
    </div>
  );
}
