"use client";

import * as React from "react";
import { useReducedMotionFlag } from "@/components/motion/use-reduced-motion";

export function CinemaOrbCanvas() {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotionFlag();

  React.useEffect(() => {
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let frameSkip = 0;
    const orbs = Array.from({ length: 14 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2.2,
      vx: (Math.random() - 0.5) * 0.00025,
      vy: (Math.random() - 0.5) * 0.00025,
      a: 0.12 + Math.random() * 0.22,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      frameSkip = (frameSkip + 1) % 2;
      if (frameSkip !== 0) return;

      const W = window.innerWidth;
      const H = window.innerHeight;
      ctx.clearRect(0, 0, W, H);
      for (const o of orbs) {
        o.x += o.vx;
        o.y += o.vy;
        if (o.x < 0 || o.x > 1) o.vx *= -1;
        if (o.y < 0 || o.y > 1) o.vy *= -1;
        const px = o.x * W;
        const py = o.y * H;
        const g = ctx.createRadialGradient(px, py, 0, px, py, o.r * 10);
        g.addColorStop(0, `rgba(34, 197, 94, ${o.a})`);
        g.addColorStop(1, "rgba(34, 197, 94, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, o.r * 10, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();
    window.addEventListener("resize", resize);
    raf = requestAnimationFrame(frame);

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  if (reduced) return null;

  return <canvas ref={canvasRef} className="orb-canvas" aria-hidden />;
}