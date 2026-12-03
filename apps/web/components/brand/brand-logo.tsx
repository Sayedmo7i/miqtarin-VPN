"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface BrandLogoProps {
  variant?: "horizontal" | "symbol";
  className?: string;
  alt?: string;
}

/**
 * Official MUQTAREN logo renderer using vendored assets in /assets/brand/.
 * Switches cleanly via CSS between light and dark Obsidian variants with zero hydration flash.
 */
export function BrandLogo({
  variant = "horizontal",
  className,
  alt = "مُقْتَرِن — MUQTAREN",
}: BrandLogoProps) {
  const [lightFallback, setLightFallback] = React.useState(false);
  const [darkFallback, setDarkFallback] = React.useState(false);

  if (variant === "symbol") {
    return (
      <span className={cn("inline-flex shrink-0 items-center", className)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={
            lightFallback
              ? "/assets/brand/favicon.svg"
              : "/assets/brand/muqtaren-symbol.svg"
          }
          alt={alt}
          width={32}
          height={32}
          onError={() => setLightFallback(true)}
          className="block size-8 object-contain dark:hidden"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={
            darkFallback
              ? "/assets/brand/favicon.svg"
              : "/assets/brand/muqtaren-symbol-white.svg"
          }
          alt={alt}
          width={32}
          height={32}
          onError={() => setDarkFallback(true)}
          className="hidden size-8 object-contain dark:block"
        />
      </span>
    );
  }

  return (
    <span className={cn("inline-flex shrink-0 items-center", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={
          lightFallback
            ? "/assets/brand/logo-horizontal.png"
            : "/assets/brand/logo-horizontal.svg"
        }
        alt={alt}
        width={173}
        height={54}
        onError={() => setLightFallback(true)}
        className="block h-10 w-auto min-w-6 object-contain dark:hidden"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={
          darkFallback
            ? "/assets/brand/logo-horizontal-white.png"
            : "/assets/brand/logo-horizontal-white.svg"
        }
        alt={alt}
        width={173}
        height={54}
        onError={() => setDarkFallback(true)}
        className="hidden h-10 w-auto min-w-6 object-contain dark:block"
      />
    </span>
  );
}
