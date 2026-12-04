"use client";

import * as React from "react";
import { useReducedMotionFlag } from "@/components/motion/use-reduced-motion";

const CHAPTERS = ["opening", "morph", "signal", "packages", "download", "closing"] as const;
type CinemaChapter = (typeof CHAPTERS)[number];

const PIN_VIEWPORTS = { opening: 0.7, morph: 1.1, signal: 1.3 } as const;

const RING_LENGTH = 2 * Math.PI * 52;

function lightUp(items: readonly Element[], progress: number) {
  items.forEach((item, i) => item.classList.toggle("is-lit", progress >= i / items.length));
}

export function useCinemaScroll() {
  const reduced = useReducedMotionFlag();
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    let cancelled = false;
    let teardown: (() => void) | null = null;

    void (async () => {
      const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("lenis"),
      ]);
      if (cancelled) return;

      gsap.registerPlugin(ScrollTrigger);
      const chapter = (name: CinemaChapter) => root.querySelector(`#chapter-${name}`);
      const pinLength = (name: keyof typeof PIN_VIEWPORTS) =>
        `+=${Math.round(window.innerHeight * PIN_VIEWPORTS[name])}`;

      const ctx = gsap.context(() => {
        const bar = root.querySelector<HTMLElement>("#scroll-progress");
        ScrollTrigger.create({
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            if (bar) bar.style.width = `${self.progress * 100}%`;
          },
        });

        if (!reduced) {
          root.dataset.motion = "on";

          gsap
            .timeline({ defaults: { ease: "power3.out" } })
            .to("[data-word]", {
              clipPath: "inset(0 0 0 0%)",
              duration: 0.5,
              stagger: 0.1,
              ease: "power4.out",
            })
            .from(
              ".opening__sub, .opening__cta, .opening__facts",
              { y: 16, opacity: 0, duration: 0.4, stagger: 0.08 },
              "-=0.25",
            );

          gsap
            .timeline({
              scrollTrigger: {
                trigger: chapter("opening"),
                start: "top top",
                end: pinLength("opening"),
                pin: true,
                scrub: 0.5,
              },
            })
            .to(".opening__hero", { y: -48, opacity: 0.35, ease: "none" });

          const gains = Array.from(root.querySelectorAll("[data-gain]"));
          gsap
            .timeline({
              scrollTrigger: {
                trigger: chapter("morph"),
                start: "top top",
                end: pinLength("morph"),
                pin: "#morph-pin",
                scrub: 0.5,
                anticipatePin: 1,
                onUpdate: (self) => lightUp(gains, self.progress),
              },
            })
            .fromTo("#morph-before", { opacity: 1 }, { opacity: 0.45, ease: "none" }, 0)
            .fromTo("#morph-after", { opacity: 0.4, y: 12 }, { opacity: 1, y: 0, ease: "none" }, 0);

          const steps = Array.from(root.querySelectorAll(".tide-step"));
          gsap
            .timeline({
              scrollTrigger: {
                trigger: chapter("signal"),
                start: "top top",
                end: pinLength("signal"),
                pin: "#signal-pin",
                scrub: 0.5,
                onUpdate: (self) => lightUp(steps, self.progress),
              },
            })
            .fromTo("#signal-fill", { scaleY: 0 }, { scaleY: 1, ease: "none" });

          gsap.from(".pay-strip__mark", {
            y: 16,
            opacity: 0,
            duration: 0.4,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: { trigger: chapter("signal"), start: "top 70%", once: true },
          });

          gsap.from(".plan-card", {
            y: 24,
            opacity: 0,
            duration: 0.45,
            stagger: 0.08,
            ease: "power3.out",
            scrollTrigger: { trigger: chapter("packages"), start: "top 70%", once: true },
          });

          gsap.fromTo(
            ".dl-card--ready .dl-ring__arc",
            { strokeDashoffset: RING_LENGTH },
            {
              strokeDashoffset: 0,
              ease: "none",
              scrollTrigger: {
                trigger: chapter("download"),
                start: "top 75%",
                end: "center center",
                scrub: 0.6,
              },
            },
          );
        }

        for (const name of CHAPTERS) {
          ScrollTrigger.create({
            trigger: chapter(name),
            start: "top center",
            end: "bottom center",
            onToggle: (self) => {
              if (self.isActive) root.dataset.activeChapter = name;
            },
          });
        }
      }, root);

      let stopLenis = () => {};
      if (!reduced) {
        const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        stopLenis = () => {
          gsap.ticker.remove(tick);
          lenis.destroy();
        };
      }

      teardown = () => {
        stopLenis();
        ctx.revert();
        delete root.dataset.motion;
        delete root.dataset.activeChapter;
      };
      ScrollTrigger.refresh();
    })();

    return () => {
      cancelled = true;
      teardown?.();
    };
  }, [reduced]);

  return rootRef;
}

export function useCinemaSpotlight(panelRef: React.RefObject<HTMLElement | null>) {
  const reduced = useReducedMotionFlag();

  React.useEffect(() => {
    if (reduced) return;
    const panel = panelRef.current;
    if (!panel) return;
    const spot = panel.querySelector<HTMLElement>(".spotlight");
    if (!spot) return;

    const onMove = (e: PointerEvent) => {
      const r = panel.getBoundingClientRect();
      spot.style.left = `${e.clientX - r.left}px`;
      spot.style.top = `${e.clientY - r.top}px`;
    };
    panel.addEventListener("pointermove", onMove);
    return () => panel.removeEventListener("pointermove", onMove);
  }, [panelRef, reduced]);
}
