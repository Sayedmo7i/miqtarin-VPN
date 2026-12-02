"use client";

import * as React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface OtpCodeInputProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (code: string) => void;
  disabled?: boolean;
  error?: string;
}

const SLOT_COUNT = 6;

export function OtpCodeInput({
  id = "whatsapp-otp",
  label = "رمز التحقق المكوّن من 6 أرقام",
  value,
  onChange,
  disabled = false,
  error,
}: OtpCodeInputProps) {
  const inputRefs = React.useRef<Array<HTMLInputElement | null>>([]);
  const errorId = `${id}-error`;

  const digits = React.useMemo(() => {
    const clean = value.replace(/\D+/g, "").slice(0, SLOT_COUNT);
    return Array.from({ length: SLOT_COUNT }, (_, idx) => clean[idx] ?? "");
  }, [value]);

  const updateDigits = (nextDigits: string[]) => {
    onChange(nextDigits.join("").slice(0, SLOT_COUNT));
  };

  const handleChange = (index: number, raw: string) => {
    const clean = raw.replace(/\D+/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      updateDigits(next);
      return;
    }

    // Handle paste or OS one-time-code autofill
    if (clean.length > 1) {
      const next = [...digits];
      for (let offset = 0; offset < clean.length && index + offset < SLOT_COUNT; offset += 1) {
        next[index + offset] = clean[offset] ?? "";
      }
      updateDigits(next);
      const focusIdx = Math.min(index + clean.length, SLOT_COUNT - 1);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    updateDigits(next);

    if (index < SLOT_COUNT - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    event: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (event.key === "Backspace") {
      if (digits[index]) {
        const next = [...digits];
        next[index] = "";
        updateDigits(next);
        event.preventDefault();
        return;
      }
      if (index > 0) {
        const next = [...digits];
        next[index - 1] = "";
        updateDigits(next);
        inputRefs.current[index - 1]?.focus();
        event.preventDefault();
      }
    } else if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < SLOT_COUNT - 1) {
      event.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (
    index: number,
    event: React.ClipboardEvent<HTMLInputElement>,
  ) => {
    const pasted = event.clipboardData.getData("text").replace(/\D+/g, "");
    if (!pasted) return;
    event.preventDefault();
    const next = [...digits];
    for (let offset = 0; offset < pasted.length && index + offset < SLOT_COUNT; offset += 1) {
      next[index + offset] = pasted[offset] ?? "";
    }
    updateDigits(next);
    const focusIdx = Math.min(index + pasted.length, SLOT_COUNT - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={`${id}-slot-0`}>{label}</Label>
      <div
        dir="ltr"
        role="group"
        aria-label={label}
        aria-describedby={error ? errorId : undefined}
        className="flex flex-wrap items-center justify-center gap-2 [unicode-bidi:isolate]"
      >
        {digits.map((digit, index) => (
          <React.Fragment key={index}>
            {index === 3 && (
              <span
                aria-hidden="true"
                className="px-0.5 font-mono text-base font-bold text-muted-foreground"
              >
                -
              </span>
            )}
            <input
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              id={`${id}-slot-${index}`}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={SLOT_COUNT}
              dir="ltr"
              disabled={disabled}
              value={digit}
              aria-label={`الرقم ${index + 1} من ${SLOT_COUNT}`}
              aria-invalid={error ? true : undefined}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={(e) => handlePaste(index, e)}
              onFocus={(e) => e.currentTarget.select()}
              className={cn(
                "size-11 rounded-md border bg-card text-center font-mono text-lg font-bold tabular-nums text-foreground transition-colors duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald disabled:cursor-not-allowed disabled:opacity-50 sm:size-12",
                error ? "border-gold" : "border-input",
              )}
            />
          </React.Fragment>
        ))}
      </div>
      {error && (
        <p id={errorId} role="alert" className="text-center text-xs font-medium text-pine dark:text-gold">
          {error}
        </p>
      )}
    </div>
  );
}
