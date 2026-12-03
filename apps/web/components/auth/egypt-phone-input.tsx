"use client";

import * as React from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/**
 * Normalizes user input into Egyptian E.164 (+201XXXXXXXXX) when valid,
 * matching apps/api/app/Services/Phone/EgyptianPhoneNormalizer.php.
 */
export function normalizeEgyptPhoneToE164(raw: string): string | null {
  let digits = raw.replace(/\D+/g, "");
  if (!digits) return null;

  if (digits.startsWith("20") && digits.length >= 12) {
    digits = `0${digits.slice(2)}`;
  }
  if (!digits.startsWith("0") && digits.length === 10 && digits.startsWith("1")) {
    digits = `0${digits}`;
  }

  if (!/^01[0125]\d{8}$/.test(digits)) {
    return null;
  }

  return `+20${digits.slice(1)}`;
}

export interface EgyptPhoneInputProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
  helperText?: string;
}

export function EgyptPhoneInput({
  id = "whatsapp-phone",
  label = "رقم الواتساب (مصر)",
  value,
  onChange,
  disabled = false,
  error,
  helperText = "أدخل رقم فودافون / اتصالات / أورنج / وي مثل 01012345678 أو 1012345678",
}: EgyptPhoneInputProps) {
  const errorId = `${id}-error`;
  const helpId = `${id}-help`;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div
        dir="ltr"
        className={cn(
          "flex min-h-11 w-full overflow-hidden rounded-md border bg-card transition-colors [unicode-bidi:isolate] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-emerald",
          error ? "border-gold" : "border-input",
          disabled && "opacity-60",
        )}
      >
        <span
          aria-hidden="true"
          className="inline-flex shrink-0 items-center gap-1.5 border-e border-border bg-muted px-3 font-mono text-sm font-medium tabular-nums text-foreground"
        >
          <span>EG</span>
          <span>+20</span>
        </span>
        <input
          id={id}
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          dir="ltr"
          placeholder="10 1234 5678"
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [error ? errorId : null, helperText ? helpId : null]
              .filter(Boolean)
              .join(" ") || undefined
          }
          className="min-h-11 w-full bg-transparent px-3 py-2 font-mono text-sm tabular-nums text-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed"
        />
      </div>
      {helperText && (
        <p id={helpId} className="text-xs text-muted-foreground">
          {helperText}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-pine dark:text-gold">
          {error}
        </p>
      )}
    </div>
  );
}
