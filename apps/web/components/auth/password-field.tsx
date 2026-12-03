"use client";

import * as React from "react";
import { Check, Eye, EyeOff, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface PasswordRuleResult {
  id: string;
  label: string;
  met: boolean;
}

export function evaluatePasswordStrength(password: string): {
  score: number;
  label: string;
  rules: PasswordRuleResult[];
} {
  const rules: PasswordRuleResult[] = [
    {
      id: "length",
      label: "8 أحرف على الأقل",
      met: password.length >= 8,
    },
    {
      id: "number",
      label: "رقم واحد على الأقل (0–9)",
      met: /[0-9]/.test(password),
    },
    {
      id: "lowercase",
      label: "حرف إنجليزي صغير (a–z)",
      met: /[a-z]/.test(password),
    },
    {
      id: "upperOrSymbol",
      label: "حرف كبير أو رمز خاص",
      met: /[A-Z!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
    },
  ];

  const score = rules.filter((rule) => rule.met).length;
  const label =
    score === 0
      ? "أدخل كلمة المرور"
      : score <= 1
        ? "ضعيفة"
        : score === 2
          ? "متوسطة"
          : score === 3
            ? "جيدة"
            : "قوية";

  return { score, label, rules };
}

export interface PasswordFieldProps {
  id: string;
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  showStrengthMeter?: boolean;
}

export function PasswordField({
  id,
  name,
  label,
  value,
  onChange,
  autoComplete = "current-password",
  placeholder = "••••••••",
  required = true,
  disabled = false,
  error,
  showStrengthMeter = false,
}: PasswordFieldProps) {
  const [visible, setVisible] = React.useState(false);
  const strength = React.useMemo(
    () => evaluatePasswordStrength(value),
    [value],
  );
  const errorId = `${id}-error`;
  const strengthId = `${id}-strength`;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative flex items-center">
        <Input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          dir="ltr"
          autoComplete={autoComplete}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [error ? errorId : null, showStrengthMeter ? strengthId : null]
              .filter(Boolean)
              .join(" ") || undefined
          }
          className="pe-12 font-mono [unicode-bidi:isolate]"
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-pressed={visible}
          aria-controls={id}
          aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
          disabled={disabled}
          className="absolute inset-y-0 end-0 inline-flex min-h-11 min-w-11 items-center justify-center rounded-e-md text-muted-foreground transition-colors duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald disabled:pointer-events-none disabled:opacity-50"
        >
          {visible ? (
            <EyeOff size={24} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Eye size={24} strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>

      {showStrengthMeter && (
        <div id={strengthId} className="flex flex-col gap-2 pt-1">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="text-muted-foreground">قوة كلمة المرور</span>
            <span
              className={cn(
                "font-medium",
                strength.score >= 3
                  ? "text-pine dark:text-emerald"
                  : strength.score >= 1
                    ? "text-foreground"
                    : "text-muted-foreground",
              )}
            >
              {strength.label}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="مؤشر قوة كلمة المرور"
            aria-valuemin={0}
            aria-valuemax={4}
            aria-valuenow={strength.score}
            className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
          >
            <div
              className={cn(
                "h-full w-full origin-left rtl:origin-right rounded-full transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]",
                strength.score <= 1
                  ? "bg-gold"
                  : strength.score === 2
                    ? "bg-pine dark:bg-gold"
                    : "bg-emerald",
              )}
              style={{ transform: `scaleX(${strength.score / 4})` }}
            />
          </div>
          <ul className="grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
            {strength.rules.map((rule) => (
              <li
                key={rule.id}
                className={cn(
                  "flex items-center gap-1.5",
                  rule.met
                    ? "text-pine dark:text-emerald"
                    : "text-muted-foreground",
                )}
              >
                {rule.met ? (
                  <Check
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="shrink-0"
                  />
                ) : (
                  <X
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="shrink-0 opacity-65"
                  />
                )}
                <span>{rule.label}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-pine dark:text-gold">
          {error}
        </p>
      )}
    </div>
  );
}
