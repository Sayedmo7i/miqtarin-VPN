"use client";

import * as React from "react";

const GLYPHS = "0123456789abcdef";

function scramble(length: number): string {
  let out = "";
  for (let index = 0; index < length; index += 1) {
    out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
  }
  return out;
}

export function DecryptedText({ value }: { value: string }) {
  const [shown, setShown] = React.useState(value);
  const [phase, setPhase] = React.useState<"still" | "scrambling" | "settled">("still");

  React.useLayoutEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setShown(value);
      setPhase("still");
      return;
    }

    setPhase("scrambling");
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      const reveal = Math.min(value.length, step * 4);
      setShown(value.slice(0, reveal) + scramble(value.length - reveal));
      if (reveal >= value.length) {
        window.clearInterval(timer);
        setShown(value);
        setPhase("settled");
      }
    }, 32);

    return () => window.clearInterval(timer);
  }, [value]);

  return (
    <p
      dir="ltr"
      data-decrypt={phase}
      className="m-0 break-all font-mono text-sm text-foreground"
    >
      {shown}
    </p>
  );
}
