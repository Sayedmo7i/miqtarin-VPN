"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { InkSwitch } from "@/components/motion/ink-switch";
import { useTheme } from "@/components/providers/app-providers";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <InkSwitch
      checked={isDark}
      onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
      label={isDark ? "الوضع الداكن" : "الوضع الفاتح"}
      checkedIcon={<Moon size={14} strokeWidth={1.75} />}
      uncheckedIcon={<Sun size={14} strokeWidth={1.75} />}
      className={className}
    />
  );
}
