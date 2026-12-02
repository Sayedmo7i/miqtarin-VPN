"use client";

import * as React from "react";
import { useReducedMotionFlag } from "@/components/motion/use-reduced-motion";

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function DecryptedText({ text }: { text: string }) {
  const reduced = useReducedMotionFlag();
  const [shown, setShown] = React.useState(text);

  React.useEffect(() => {
    if (reduced) {
      setShown(text);
      return;
    }

    let frame = 0;
    const total = 16;
    const timer = window.setInterval(() => {
      frame += 1;
      const reveal = Math.floor((frame / total) * text.length);
      const next = Array.from(text)
        .map((char, index) => {
          if (char === ":" || char === "/" || char === "." || index < reveal) {
            return char;
          }
          return GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? char;
        })
        .join("");
      setShown(next);
      if (frame >= total) {
        window.clearInterval(timer);
        setShown(text);
      }
    }, 40);

    return () => window.clearInterval(timer);
  }, [reduced, text]);

  return (
    <span dir="ltr" className="font-mono text-xs text-emerald">
      {shown}
    </span>
  );
}
