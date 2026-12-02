"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import { formatInteger } from "@/components/packages/model";
import { MQ_DURATION_DEFAULT, MQ_EASE } from "@/components/motion/constants";
import { Button } from "@/components/ui/button";

export interface OdometerStepperProps {
  label: string;
  value: number;
  scale: readonly number[];
  onStep: (direction: -1 | 1) => void;
  onChange: (value: number) => void;
  decrementLabel: string;
  incrementLabel: string;
}

function OdometerDigits({ value }: { value: number }) {
  const reduced = useReducedMotion();
  const digits = formatInteger(value).split("");

  return (
    <span aria-hidden className="inline-flex items-center justify-center tabular-nums" dir="ltr">
      {digits.map((digit, index) => (
        <motion.span
          key={`${digits.length}-${index}-${digit}`}
          initial={reduced ? false : { y: 6, opacity: 1 }}
          animate={{ y: 0, opacity: 1 }}
          transition={
            reduced
              ? { duration: 0 }
              : { duration: MQ_DURATION_DEFAULT, ease: MQ_EASE }
          }
          className="inline-block"
        >
          {digit}
        </motion.span>
      ))}
    </span>
  );
}

/**
 * UI Moments Odometer Stepper, re-themed with logical RTL layout.
 * Digit changes use transform and opacity. Reduced motion swaps the digit.
 */
export function OdometerStepper({
  label,
  value,
  scale,
  onStep,
  onChange,
  decrementLabel,
  incrementLabel,
}: OdometerStepperProps) {
  const min = scale[0] ?? value;
  const max = scale[scale.length - 1] ?? value;
  const index = Math.max(0, scale.indexOf(value));
  const atMin = index <= 0;
  const atMax = index >= scale.length - 1;

  const move = (nextIndex: number) => {
    const next = scale[nextIndex];
    if (next === undefined || next === value) return;
    onChange(next);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      onStep(1);
    } else if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      onStep(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      move(0);
    } else if (event.key === "End") {
      event.preventDefault();
      move(scale.length - 1);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-bold text-foreground">{label}</span>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={decrementLabel}
          disabled={atMin}
          onClick={() => onStep(-1)}
        >
          <Minus size={24} strokeWidth={1.75} />
        </Button>
        <div
          role="spinbutton"
          tabIndex={0}
          aria-label={label}
          aria-valuenow={value}
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuetext={formatInteger(value)}
          onKeyDown={onKeyDown}
          className="flex h-11 w-20 items-center justify-center rounded-md border border-border bg-card px-3 text-xl font-bold text-foreground focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-emerald"
        >
          <OdometerDigits value={value} />
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={incrementLabel}
          disabled={atMax}
          onClick={() => onStep(1)}
        >
          <Plus size={24} strokeWidth={1.75} />
        </Button>
      </div>
    </div>
  );
}
