"use client";

import * as React from "react";
import { useReducedMotionFlag } from "@/components/motion/use-reduced-motion";

const CINEMA = {
  chapters: {
    opening: "#chapter-opening",
    morph: "#chapter-morph",
    signal: "#chapter-signal",
    packages: "#chapter-packages",
    download: "#chapter-download",
    closing: "#chapter-closing",
  },
  pins: {
    morph: "#morph-pin",
    signal: "#signal-pin",
    packages: "#packages-pin",
    closing: "#closing-pin",
  },
  motion: {
    focalEntranceMs: 650,
    scrubMorph: 1.4,
    scrubSignal: 1.8,
    scrubPackages: 1.2,
  },
} as const;

export function useCinemaScroll(enabled: boolean) {
  const reduced = useReducedMotionFlag();
  const rootRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!enabled) return;
    const root = rootRef.current;
    if (!root) return;

    let killed = false;
    const cleanups: Array<() => void> = [];

    void (async () => {
      const [{ gsap }, { ScrollTrigger }, LenisMod] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
        import("lenis"),
      ]);
      if (killed) return;

      gsap.registerPlugin(ScrollTrigger);

      const progressBar = root.querySelector<HTMLElement>("#scroll-progress");
      const stProgress = ScrollTrigger.create({
        trigger: root,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          if (progressBar) progressBar.style.width = `${self.progress * 100}%`;
        },
      });
      cleanups.push(() => stProgress.kill());

      const logo = root.querySelector<HTMLElement>("#opening-logo");
      const words = gsap.utils.toArray<HTMLElement>(root.querySelectorAll("[data-word]"));

      if (!reduced && logo) {
        const entrance = gsap.timeline({ defaults: { ease: "power3.out" } });
        entrance
          .fromTo(
            logo,
            { scale: 0.6, opacity: 0, filter: "blur(8px)" },
            {
              scale: 1,
              opacity: 1,
              filter: "blur(0px)",
              duration: CINEMA.motion.focalEntranceMs / 1000,
            },
          )
          .to(
            words,
            {
              clipPath: "inset(0 0% 0 0)",
              duration: 0.55,
              stagger: 0.12,
              ease: "power4.out",
            },
            "-=0.35",
          )
          .from(
            root.querySelectorAll(".opening__sub, .opening__cta"),
            { y: 24, opacity: 0, duration: 0.5, stagger: 0.1 },
            "-=0.2",
          );
      } else {
        if (logo) gsap.set(logo, { scale: 1, opacity: 1 });
        gsap.set(words, { clipPath: "inset(0 0% 0 0)" });
      }

      if (!reduced) {
        const stOpening = ScrollTrigger.create({
          trigger: CINEMA.chapters.opening,
          start: "top top",
          end: "+=85%",
          pin: true,
          scrub: 0.85,
          onUpdate: (self) => {
            const p = self.progress;
            if (logo) {
              gsap.to(logo, {
                scale: 1 - p * 0.12,
                opacity: 1 - p * 0.35,
                duration: 0.15,
                overwrite: true,
              });
            }
            gsap.to(root.querySelector(".opening__hero"), {
              y: -p * 48,
              opacity: 1 - p * 0.6,
              duration: 0.15,
              overwrite: true,
            });
          },
        });
        cleanups.push(() => stOpening.kill());
      }

      const before = root.querySelector("#morph-before");
      const after = root.querySelector("#morph-after");
      const stMorph = ScrollTrigger.create({
        trigger: CINEMA.chapters.morph,
        start: "top top",
        end: `+=${Math.round(window.innerHeight * CINEMA.motion.scrubMorph)}`,
        pin: CINEMA.pins.morph,
        scrub: reduced ? false : 0.6,
        anticipatePin: 1,
        onUpdate: (self) => {
          if (reduced || !before || !after) return;
          const p = self.progress;
          gsap.to(before, {
            opacity: 1 - p,
            scale: 1 - p * 0.08,
            filter: `blur(${p * 4}px)`,
            duration: 0.1,
            overwrite: true,
          });
          gsap.to(after, {
            opacity: 0.2 + p * 0.8,
            scale: 0.96 + p * 0.06,
            filter: `blur(${Math.max(0, 2 - p * 2)}px)`,
            duration: 0.1,
            overwrite: true,
          });
        },
      });
      cleanups.push(() => stMorph.kill());

      const pathDraw = root.querySelector<SVGPathElement>("#signal-path-draw");
      const steps = gsap.utils.toArray<HTMLElement>(root.querySelectorAll(".tide-step"));
      const pathLen = 360;
      const stSignal = ScrollTrigger.create({
        trigger: CINEMA.chapters.signal,
        start: "top top",
        end: `+=${Math.round(window.innerHeight * CINEMA.motion.scrubSignal)}`,
        pin: CINEMA.pins.signal,
        scrub: reduced ? false : 0.5,
        onUpdate: (self) => {
          const p = self.progress;
          if (pathDraw) pathDraw.style.strokeDashoffset = String(pathLen * (1 - p));
          steps.forEach((step, i) => {
            const threshold = (i + 0.5) / steps.length;
            step.classList.toggle("is-lit", p >= threshold - 0.15);
          });
        },
      });
      cleanups.push(() => stSignal.kill());

      const stPackages = ScrollTrigger.create({
        trigger: CINEMA.chapters.packages,
        start: "top center",
        end: `+=${Math.round(window.innerHeight * CINEMA.motion.scrubPackages)}`,
        pin: CINEMA.pins.packages,
        scrub: reduced ? false : 0.4,
        onEnter: () => {
          root.querySelector(".border-beam")?.classList.add("is-active");
        },
      });
      cleanups.push(() => stPackages.kill());

      const dlArcs = root.querySelectorAll<SVGCircleElement>(
        ".dl-ring__arc:not(.dl-ring__arc--full)",
      );
      const stDownload = ScrollTrigger.create({
        trigger: CINEMA.chapters.download,
        start: "top 75%",
        end: "bottom 40%",
        scrub: reduced ? false : 0.8,
        onUpdate: (self) => {
          const offset = 326.7 * (1 - self.progress * 0.65);
          dlArcs.forEach((arc) => {
            arc.style.strokeDashoffset = String(offset);
          });
        },
      });
      cleanups.push(() => stDownload.kill());

      const stClosing = ScrollTrigger.create({
        trigger: CINEMA.chapters.closing,
        start: "top bottom",
        end: "bottom bottom",
        pin: CINEMA.pins.closing,
        pinSpacing: false,
      });
      cleanups.push(() => stClosing.kill());

      if (!reduced) {
        const Lenis = LenisMod.default;
        const lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        cleanups.push(() => {
          gsap.ticker.remove(tick);
          lenis.destroy();
        });
      }

      ScrollTrigger.refresh();
    })();

    return () => {
      killed = true;
      cleanups.forEach((fn) => fn());
      void import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => {
        ScrollTrigger.getAll().forEach((t) => {
          if (t.trigger === root || root.contains(t.trigger as Node)) t.kill();
        });
      });
    };
  }, [enabled, reduced]);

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