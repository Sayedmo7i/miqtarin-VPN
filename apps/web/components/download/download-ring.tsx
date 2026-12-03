"use client";

import * as React from "react";
import { Download } from "lucide-react";
import { cn } from "@/lib/utils";

export function DownloadRing({ href, label }: { href: string; label: string }) {
  const [armed, setArmed] = React.useState(false);

  function arm() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setArmed(true);
  }

  return (
    <a className="mq-tactile-download" href={href} rel="noopener noreferrer" onPointerDown={arm}>
      <span className={cn("mq-download-ring", armed && "is-armed")} onPointerDown={arm}>
        <svg viewBox="0 0 44 44" aria-hidden="true">
          <circle className="mq-download-ring-track" cx="22" cy="22" r="18" pathLength={100} />
          <circle className="mq-download-ring-value" cx="22" cy="22" r="18" pathLength={100} />
        </svg>
        <Download aria-hidden size={24} strokeWidth={1.75} />
      </span>
      <span>{label}</span>
    </a>
  );
}
