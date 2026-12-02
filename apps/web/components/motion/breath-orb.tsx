"use client";

import { motion } from "framer-motion";
import { MQ_EASE } from "@/components/motion/constants";
import { cn } from "@/lib/utils";

export type BreathTone = "muted" | "gold" | "emerald";

export interface BreathOrbProps {
  pulse: boolean;
  tone: BreathTone;
}

const TONE_CLASS: Record<BreathTone, string> = {
  muted: "bg-canvas/70",
  gold: "bg-gold",
  emerald: "bg-emerald",
};

export function BreathOrb({ pulse, tone }: BreathOrbProps) {
  return (
    <motion.span
      aria-hidden
      className={cn("absolute size-3 rounded-full", TONE_CLASS[tone])}
      animate={
        pulse
          ? { scale: [1, 1.16, 1], opacity: [0.72, 1, 0.72] }
          : { scale: 1, opacity: 1 }
      }
      transition={
        pulse
          ? { duration: 1.6, repeat: Infinity, ease: MQ_EASE }
          : { duration: 0 }
      }
    />
  );
}
