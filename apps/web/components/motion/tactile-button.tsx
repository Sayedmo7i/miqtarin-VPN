"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button, type ButtonProps } from "@/components/ui/button";
import { MQ_DURATION_FAST, MQ_EASE } from "@/components/motion/constants";
import { cn } from "@/lib/utils";

export interface TactileButtonProps extends ButtonProps {
  wrapperClassName?: string;
}

export function TactileButton({
  className,
  wrapperClassName,
  disabled,
  children,
  ...props
}: TactileButtonProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced || disabled) {
    return (
      <Button className={className} disabled={disabled} {...props}>
        {children}
      </Button>
    );
  }

  return (
    <motion.span
      className={cn("inline-flex", wrapperClassName)}
      whileHover={{ y: -1 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: MQ_DURATION_FAST, ease: MQ_EASE }}
    >
      <Button className={className} disabled={disabled} {...props}>
        {children}
      </Button>
    </motion.span>
  );
}
