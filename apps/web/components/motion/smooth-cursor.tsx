"use client";

import * as React from "react";

const INTERACTIVE_SELECTOR = [
  "a",
  "button",
  '[role="button"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="switch"]',
  'input[type="submit"]',
  'input[type="button"]',
  'input[type="reset"]',
  'input[type="checkbox"]',
  'input[type="radio"]',
  "label[for]",
  "summary",
  "[data-cursor-interactive]",
].join(", ");

const NATIVE_SELECTOR = [
  'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]):not([type="reset"])',
  "textarea",
  "select",
  "iframe",
  '[contenteditable="true"]',
  '[draggable="true"]',
  ":disabled",
  ".disabled",
  '[aria-disabled="true"]',
].join(", ");

const AUTO_SCROLL_DEADZONE = 10;

function unwrapAngle(prev: number, next: number): number {
  let diff = next - prev;
  while (diff > 180) diff -= 360;
  while (diff < -180) diff += 360;
  return prev + diff;
}

function stepSpring(
  current: number,
  target: number,
  velocity: number,
  stiffness: number,
  damping: number,
  mass: number,
  dt: number,
): [number, number] {
  const force = -stiffness * (current - target);
  const damper = -damping * velocity;
  const accel = (force + damper) / mass;
  const nextVel = velocity + accel * dt;
  const nextPos = current + nextVel * dt;
  return [nextPos, nextVel];
}

function findScrollableTarget(
  startEl: Element | null,
): { el: Element; canY: boolean; canX: boolean } | null {
  let el: Element | null = startEl ?? document.documentElement;
  while (el && el !== document.body && el !== document.documentElement) {
    const cs = window.getComputedStyle(el);
    const oy = cs.overflowY;
    const ox = cs.overflowX;
    const canY =
      (oy === "auto" || oy === "scroll" || oy === "overlay") &&
      el.scrollHeight > el.clientHeight + 2;
    const canX =
      (ox === "auto" || ox === "scroll" || ox === "overlay") &&
      el.scrollWidth > el.clientWidth + 2;
    if (canY || canX) {
      return { el, canY, canX };
    }
    el = el.parentElement;
  }

  const root = document.scrollingElement ?? document.documentElement;
  const rootCanY =
    root.scrollHeight >
    Math.max(window.innerHeight, document.documentElement.clientHeight) + 2;
  const rootCanX =
    root.scrollWidth >
    Math.max(window.innerWidth, document.documentElement.clientWidth) + 2;
  if (rootCanY || rootCanX) {
    return { el: root, canY: rootCanY, canX: rootCanX };
  }
  return null;
}

function scrollElementBy(el: Element | null, dx: number, dy: number): void {
  if (!el) return;
  if (typeof el.scrollBy === "function") {
    try {
      el.scrollBy({ left: dx, top: dy, behavior: "instant" });
      return;
    } catch {
      // Fallback for environments that reject behavior: "instant"
    }
  }
  el.scrollLeft += dx;
  el.scrollTop += dy;
}

/**
 * Clean React client port of apps/api/public/js/smooth-cursor.js.
 * Automatically disabled on touch/coarse-pointer devices and prefers-reduced-motion.
 */
export function SmoothCursor() {
  const [enabled, setEnabled] = React.useState(false);

  const cursorRef = React.useRef<HTMLDivElement | null>(null);
  const pointerRef = React.useRef<HTMLDivElement | null>(null);
  const arrowRef = React.useRef<SVGSVGElement | null>(null);
  const scrollDirRef = React.useRef<SVGSVGElement | null>(null);
  const ringRef = React.useRef<HTMLDivElement | null>(null);
  const anchorRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerQuery = window.matchMedia("(pointer: fine)");

    const evaluate = () => {
      const nextEnabled = !motionQuery.matches && pointerQuery.matches;
      setEnabled(nextEnabled);
      if (!nextEnabled) {
        document.documentElement.classList.remove(
          "muqtarin-cursor-active",
          "muqtarin-cursor-native",
        );
      }
    };

    evaluate();
    motionQuery.addEventListener("change", evaluate);
    pointerQuery.addEventListener("change", evaluate);

    return () => {
      motionQuery.removeEventListener("change", evaluate);
      pointerQuery.removeEventListener("change", evaluate);
    };
  }, []);

  React.useEffect(() => {
    if (!enabled) return;

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let ringVelX = 0;
    let ringVelY = 0;

    let targetAngle = 0;
    let currentAngle = 0;
    let angleVel = 0;

    let targetScale = 1;
    let currentScale = 1;
    let scaleVel = 0;

    let targetRingScale = 0.85;
    let currentRingScale = 0.85;
    let ringScaleVel = 0;

    let lastMouseX = 0;
    let lastMouseY = 0;
    let lastMoveTime = 0;
    let isVisible = false;
    let isNativeTarget = false;
    let isPressed = false;
    let isInteractive = false;
    let rafId: number | null = null;
    let lastFrameTime = 0;
    let idleTimer: ReturnType<typeof setTimeout> | null = null;

    let autoScrollActive = false;
    let autoScrollMoving = false;
    let autoScrollTarget: Element | null = null;
    let autoScrollCanX = false;
    let autoScrollCanY = false;
    let autoScrollOriginX = 0;
    let autoScrollOriginY = 0;
    let autoScrollDownTime = 0;
    let autoScrollDragged = false;
    let autoScrollAccumX = 0;
    let autoScrollAccumY = 0;
    let suppressNextAuxClick = false;
    let suppressNextClick = false;

    const syncTargets = () => {
      if (autoScrollActive) {
        targetScale = 1;
        targetRingScale = 1.18;
        targetAngle = unwrapAngle(currentAngle, 0);
      } else if (isPressed) {
        targetScale = 0.86;
        targetRingScale = 0.72;
      } else if (isInteractive) {
        targetScale = 1.06;
        targetRingScale = 1.38;
        targetAngle = unwrapAngle(currentAngle, 0);
      } else {
        targetScale = 1;
        targetRingScale = 0.88;
      }
    };

    const updateVisibility = () => {
      const cursorEl = cursorRef.current;
      if (!cursorEl) return;
      const effectiveNative = isNativeTarget && !autoScrollActive;
      const shouldShow = isVisible && !effectiveNative;
      cursorEl.classList.toggle("is-visible", shouldShow);
      cursorEl.classList.toggle(
        "is-interactive",
        isInteractive && !effectiveNative && !autoScrollActive,
      );
      cursorEl.classList.toggle(
        "is-pressed",
        isPressed && !effectiveNative && !autoScrollActive,
      );
      cursorEl.classList.toggle("is-autoscroll", autoScrollActive);
      cursorEl.classList.toggle(
        "is-autoscroll-moving",
        autoScrollActive && autoScrollMoving,
      );
      document.documentElement.classList.toggle(
        "muqtarin-cursor-native",
        effectiveNative,
      );
    };

    const renderPointerTransform = () => {
      if (pointerRef.current) {
        pointerRef.current.style.transform = `translate3d(${targetX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)`;
      }
      if (arrowRef.current) {
        arrowRef.current.style.transform = `rotate(${currentAngle.toFixed(2)}deg) scale(${currentScale.toFixed(3)})`;
      }
    };

    const animate = (now: number) => {
      if (!cursorRef.current) {
        rafId = null;
        return;
      }

      if (!lastFrameTime) lastFrameTime = now;
      const dt = Math.min((now - lastFrameTime) / 1000, 0.032);
      lastFrameTime = now;

      if (dt > 0) {
        [ringX, ringVelX] = stepSpring(ringX, targetX, ringVelX, 380, 28, 0.65, dt);
        [ringY, ringVelY] = stepSpring(ringY, targetY, ringVelY, 380, 28, 0.65, dt);
        [currentAngle, angleVel] = stepSpring(
          currentAngle,
          targetAngle,
          angleVel,
          320,
          26,
          0.75,
          dt,
        );
        [currentScale, scaleVel] = stepSpring(
          currentScale,
          targetScale,
          scaleVel,
          540,
          28,
          0.65,
          dt,
        );
        [currentRingScale, ringScaleVel] = stepSpring(
          currentRingScale,
          targetRingScale,
          ringScaleVel,
          420,
          26,
          0.7,
          dt,
        );
      }

      if (autoScrollActive && autoScrollTarget) {
        const rawDx = autoScrollCanX ? targetX - autoScrollOriginX : 0;
        const rawDy = autoScrollCanY ? targetY - autoScrollOriginY : 0;
        const dist = Math.hypot(rawDx, rawDy);

        if (dist > AUTO_SCROLL_DEADZONE && dt > 0) {
          autoScrollMoving = true;
          const effective = dist - AUTO_SCROLL_DEADZONE;
          const speed = Math.min(2800, 45 + Math.pow(effective, 1.42) * 3.4);
          const ux = rawDx / dist;
          const uy = rawDy / dist;

          autoScrollAccumX += ux * speed * dt;
          autoScrollAccumY += uy * speed * dt;

          const stepX =
            autoScrollAccumX >= 0
              ? Math.floor(autoScrollAccumX)
              : Math.ceil(autoScrollAccumX);
          const stepY =
            autoScrollAccumY >= 0
              ? Math.floor(autoScrollAccumY)
              : Math.ceil(autoScrollAccumY);

          if (stepX !== 0 || stepY !== 0) {
            autoScrollAccumX -= stepX;
            autoScrollAccumY -= stepY;
            scrollElementBy(autoScrollTarget, stepX, stepY);
          }

          if (scrollDirRef.current) {
            const dirDeg = Math.atan2(ux, -uy) * (180 / Math.PI);
            const dirScale = 1 + Math.min(0.2, effective / 850);
            scrollDirRef.current.style.transform = `rotate(${dirDeg.toFixed(1)}deg) scale(${dirScale.toFixed(3)})`;
          }
        } else {
          autoScrollMoving = false;
          autoScrollAccumX = 0;
          autoScrollAccumY = 0;
        }

        cursorRef.current.classList.toggle(
          "is-autoscroll-moving",
          autoScrollMoving,
        );
      }

      renderPointerTransform();
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) scale(${currentRingScale.toFixed(3)})`;
      }

      const moving =
        autoScrollActive ||
        Math.abs(targetX - ringX) > 0.1 ||
        Math.abs(targetY - ringY) > 0.1 ||
        Math.abs(ringVelX) > 0.1 ||
        Math.abs(ringVelY) > 0.1 ||
        Math.abs(targetAngle - currentAngle) > 0.1 ||
        Math.abs(targetScale - currentScale) > 0.002 ||
        Math.abs(targetRingScale - currentRingScale) > 0.002;

      if (moving && isVisible) {
        rafId = requestAnimationFrame(animate);
      } else {
        rafId = null;
        lastFrameTime = 0;
      }
    };

    const startLoop = () => {
      if (rafId === null) {
        lastFrameTime = 0;
        rafId = requestAnimationFrame(animate);
      }
    };

    const stopAutoScroll = () => {
      if (!autoScrollActive) return;
      autoScrollActive = false;
      autoScrollMoving = false;
      autoScrollTarget = null;
      autoScrollCanX = false;
      autoScrollCanY = false;
      autoScrollAccumX = 0;
      autoScrollAccumY = 0;
      isPressed = false;

      if (anchorRef.current) {
        anchorRef.current.classList.remove("is-active", "can-x", "can-y");
        anchorRef.current.style.transform = `translate3d(${autoScrollOriginX.toFixed(1)}px, ${autoScrollOriginY.toFixed(1)}px, 0) scale(0.6)`;
      }
      syncTargets();
      updateVisibility();
      startLoop();
    };

    const hideCursor = () => {
      stopAutoScroll();
      isVisible = false;
      isPressed = false;
      updateVisibility();
    };

    const disableCursor = () => {
      hideCursor();
      document.documentElement.classList.remove(
        "muqtarin-cursor-active",
        "muqtarin-cursor-native",
      );
      setEnabled(false);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse") {
        disableCursor();
        return;
      }

      document.documentElement.classList.add("muqtarin-cursor-active");

      const now = performance.now();
      if (!isVisible) {
        ringX = e.clientX;
        ringY = e.clientY;
        lastMouseX = e.clientX;
        lastMouseY = e.clientY;
        lastMoveTime = now;
        isVisible = true;
      }

      targetX = e.clientX;
      targetY = e.clientY;
      renderPointerTransform();

      if (autoScrollActive) {
        if (Math.hypot(targetX - autoScrollOriginX, targetY - autoScrollOriginY) >= 8) {
          autoScrollDragged = true;
        }
        isNativeTarget = false;
        isInteractive = false;
        syncTargets();
        updateVisibility();
        startLoop();
        return;
      }

      const target =
        e.target instanceof Element ? e.target : null;
      isNativeTarget = Boolean(target?.closest(NATIVE_SELECTOR));
      isInteractive =
        !isNativeTarget && Boolean(target?.closest(INTERACTIVE_SELECTOR));

      const dt = Math.max(now - lastMoveTime, 8);
      const dx = e.clientX - lastMouseX;
      const dy = e.clientY - lastMouseY;
      const dist = Math.hypot(dx, dy);

      if (dist > 2 && !isInteractive && !isNativeTarget) {
        const velocityTilt = ((dx * 0.6 - dy * 0.15) / dt) * 3.5;
        const clampedTilt = Math.max(-7, Math.min(7, velocityTilt));
        targetAngle = unwrapAngle(currentAngle, clampedTilt);
      }

      lastMouseX = e.clientX;
      lastMouseY = e.clientY;
      lastMoveTime = now;

      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        targetAngle = unwrapAngle(currentAngle, 0);
        startLoop();
      }, 90);

      syncTargets();
      updateVisibility();
      startLoop();
    };

    const onMouseDown = (e: MouseEvent) => {
      if (autoScrollActive) {
        e.preventDefault();
        if (e.button === 1) {
          suppressNextAuxClick = true;
        } else if (e.button === 0) {
          suppressNextClick = true;
        }
        stopAutoScroll();
        return;
      }

      if (e.button !== 1) return;

      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest("a[href], area[href]")) return;
      if (target?.closest(NATIVE_SELECTOR)) return;

      const scrollable = findScrollableTarget(target);
      if (!scrollable) return;

      e.preventDefault();
      suppressNextAuxClick = true;

      document.documentElement.classList.add("muqtarin-cursor-active");
      if (!isVisible) {
        ringX = e.clientX;
        ringY = e.clientY;
        isVisible = true;
      }
      targetX = e.clientX;
      targetY = e.clientY;

      autoScrollActive = true;
      autoScrollMoving = false;
      autoScrollTarget = scrollable.el;
      autoScrollCanX = scrollable.canX;
      autoScrollCanY = scrollable.canY;
      autoScrollOriginX = e.clientX;
      autoScrollOriginY = e.clientY;
      autoScrollDownTime = performance.now();
      autoScrollDragged = false;
      autoScrollAccumX = 0;
      autoScrollAccumY = 0;
      isNativeTarget = false;
      isInteractive = false;

      if (anchorRef.current) {
        anchorRef.current.classList.toggle("can-y", autoScrollCanY);
        anchorRef.current.classList.toggle("can-x", autoScrollCanX);
        anchorRef.current.style.transform = `translate3d(${autoScrollOriginX.toFixed(1)}px, ${autoScrollOriginY.toFixed(1)}px, 0) scale(1)`;
        anchorRef.current.classList.add("is-active");
      }

      renderPointerTransform();
      syncTargets();
      updateVisibility();
      startLoop();
    };

    const onMouseUp = (e: MouseEvent) => {
      if (suppressNextClick || suppressNextAuxClick) {
        setTimeout(() => {
          suppressNextClick = false;
          suppressNextAuxClick = false;
        }, 0);
      }
      if (!autoScrollActive || e.button !== 1) return;
      const elapsed = performance.now() - autoScrollDownTime;
      if (autoScrollDragged || elapsed > 240) {
        stopAutoScroll();
      }
    };

    const onAuxClick = (e: MouseEvent) => {
      if (suppressNextAuxClick && e.button === 1) {
        suppressNextAuxClick = false;
        e.preventDefault();
      }
    };

    const onClickCapture = (e: MouseEvent) => {
      if (suppressNextClick) {
        suppressNextClick = false;
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (autoScrollActive && e.key === "Escape") {
        stopAutoScroll();
      }
    };

    const onWheel = () => {
      if (autoScrollActive) {
        stopAutoScroll();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      if (autoScrollActive || e.button === 1) return;
      isPressed = true;
      syncTargets();
      updateVisibility();
      startLoop();
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.pointerType && e.pointerType !== "mouse") return;
      isPressed = false;
      syncTargets();
      updateVisibility();
      startLoop();
    };

    const onVisibilityChange = () => {
      if (document.hidden) hideCursor();
    };

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("pointerup", onPointerUp, { passive: true });
    document.addEventListener("mousedown", onMouseDown, {
      capture: true,
      passive: false,
    });
    document.addEventListener("mouseup", onMouseUp, {
      capture: true,
      passive: true,
    });
    document.addEventListener("auxclick", onAuxClick, {
      capture: true,
      passive: false,
    });
    document.addEventListener("click", onClickCapture, {
      capture: true,
      passive: false,
    });
    document.addEventListener("keydown", onKeyDown, { passive: true });
    document.addEventListener("wheel", onWheel, { passive: true });
    document.addEventListener("mouseleave", hideCursor);
    document.documentElement.addEventListener("pointerleave", hideCursor);
    window.addEventListener("blur", hideCursor);
    document.addEventListener("visibilitychange", onVisibilityChange);
    document.addEventListener("touchstart", disableCursor, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (idleTimer) clearTimeout(idleTimer);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("pointerup", onPointerUp);
      document.removeEventListener("mousedown", onMouseDown, { capture: true });
      document.removeEventListener("mouseup", onMouseUp, { capture: true });
      document.removeEventListener("auxclick", onAuxClick, { capture: true });
      document.removeEventListener("click", onClickCapture, { capture: true });
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("wheel", onWheel);
      document.removeEventListener("mouseleave", hideCursor);
      document.documentElement.removeEventListener("pointerleave", hideCursor);
      window.removeEventListener("blur", hideCursor);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.removeEventListener("touchstart", disableCursor);
      document.documentElement.classList.remove(
        "muqtarin-cursor-active",
        "muqtarin-cursor-native",
      );
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  return (
    <>
      <div id="muqtarin-smooth-cursor" ref={cursorRef} aria-hidden="true">
        <div className="muqtarin-cursor-ring" ref={ringRef} />
        <div className="muqtarin-cursor-pointer" ref={pointerRef}>
          <svg
            ref={arrowRef}
            className="muqtarin-cursor-arrow"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M3 2.5L19.5 11.1L12.1 13.3L8.8 20.4L3 2.5Z"
              fill="var(--mq-obsidian)"
              stroke="var(--mq-white)"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <path
              className="muqtarin-cursor-facet"
              d="M6.4 6.2L15.1 10.7L11.1 11.9L9.4 15.6L6.4 6.2Z"
            />
          </svg>
          <svg
            ref={scrollDirRef}
            className="muqtarin-cursor-scroll-dir"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M12 2.5L18.5 11H14.5V19.5H9.5V11H5.5L12 2.5Z"
              fill="var(--mq-obsidian)"
              stroke="var(--mq-white)"
              strokeWidth="1.75"
              strokeLinejoin="round"
            />
            <path
              className="muqtarin-scroll-dir-fill"
              d="M12 5.4L15.4 9.8H13.2V17.4H10.8V9.8H8.6L12 5.4Z"
            />
          </svg>
        </div>
      </div>
      <div id="muqtarin-autoscroll-anchor" ref={anchorRef} aria-hidden="true">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">
          <path
            className="mq-as-arrow mq-as-y"
            d="M12 3.2L15 7H9L12 3.2Z"
            fill="var(--mq-pine)"
          />
          <path
            className="mq-as-arrow mq-as-y"
            d="M12 20.8L15 17H9L12 20.8Z"
            fill="var(--mq-pine)"
          />
          <path
            className="mq-as-arrow mq-as-x"
            d="M3.2 12L7 9V15L3.2 12Z"
            fill="var(--mq-pine)"
          />
          <path
            className="mq-as-arrow mq-as-x"
            d="M20.8 12L17 9V15L20.8 12Z"
            fill="var(--mq-pine)"
          />
          <circle className="mq-as-dot" cx="12" cy="12" r="2.6" />
        </svg>
      </div>
    </>
  );
}
