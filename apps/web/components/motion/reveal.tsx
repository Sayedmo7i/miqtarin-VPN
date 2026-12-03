"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MQ_EASE, MQ_DURATION_DEFAULT } from "@/components/motion/constants";
import { cn } from "@/lib/utils";

export interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: "div" | "section" | "article" | "header";
}

export function Reveal({
  children,
  className,
  delay = 0,
  y = 12,
  as = "div",
}: RevealProps) {
  const prefersReduced = useReducedMotion();

  const MotionTag =
    as === "section"
      ? motion.section
      : as === "article"
        ? motion.article
        : as === "header"
          ? motion.header
          : motion.div;

  if (prefersReduced) {
    const Tag = as;
    return <Tag className={className}>{children}</Tag>;
  }

  return (
    <MotionTag
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: MQ_DURATION_DEFAULT,
        delay,
        ease: MQ_EASE,
      }}
      className={cn(className)}
    >
      {children}
    </MotionTag>
  );
}
