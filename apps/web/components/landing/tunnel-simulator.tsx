"use client";

import * as React from "react";
import { Globe, ShieldCheck, Smartphone } from "lucide-react";
import { BackgroundBeams } from "@/components/effects/background-beams";
import { AnimatedBeam } from "@/components/effects/animated-beam";
import { BorderBeam } from "@/components/effects/border-beam";
import { Spotlight } from "@/components/effects/spotlight";
import { BreathOrb } from "@/components/motion/breath-orb";
import { DecryptedText } from "@/components/motion/decrypted-text";
import { InkSwitch } from "@/components/motion/ink-switch";
import { useReducedMotionFlag } from "@/components/motion/use-reduced-motion";
import {
  HANDSHAKE_MS,
  beamMode,
  orbPulses,
  orbTone,
  phaseAfterConnect,
  phaseAfterDisconnect,
  phaseAfterHandshakeTick,
  phaseDescription,
  phaseLabel,
  switchChecked,
  type TunnelPhase,
} from "@/components/landing/tunnel-model";
import { cn } from "@/lib/utils";

const NODES = [
  { key: "device", label: "الجهاز", icon: Smartphone, orb: false },
  { key: "vless", label: "عقدة VLESS", icon: ShieldCheck, orb: true },
  { key: "network", label: "الشبكة", icon: Globe, orb: false },
] as const;

const DEMO_ENDPOINT = "vless://demo.muqtaren.invalid:443";

export function TunnelSimulator() {
  const reduced = useReducedMotionFlag();
  const [phase, setPhase] = React.useState<TunnelPhase>("disconnected");
  const [spot, setSpot] = React.useState({ x: 0, y: 0 });
  const timer = React.useRef<number | null>(null);

  const clearTimer = React.useCallback(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  React.useEffect(() => clearTimer, [clearTimer]);

  React.useEffect(() => {
    if (reduced && phase === "handshake") {
      clearTimer();
      setPhase(phaseAfterHandshakeTick());
    }
  }, [clearTimer, phase, reduced]);

  const onCheckedChange = (checked: boolean) => {
    clearTimer();
    if (!checked) {
      setPhase(phaseAfterDisconnect());
      return;
    }
    const next = phaseAfterConnect(reduced);
    setPhase(next);
    if (next === "handshake") {
      timer.current = window.setTimeout(() => {
        setPhase(phaseAfterHandshakeTick());
      }, HANDSHAKE_MS);
    }
  };

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    if (reduced) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    setSpot({
      x: event.clientX - (rect.left + rect.width / 2),
      y: event.clientY - (rect.top + rect.height * 0.42),
    });
  };

  const mode = beamMode(phase, reduced);

  return (
    <section
      aria-label="محاكي النفق"
      data-motion={reduced ? "static" : "animated"}
      data-phase={phase}
      onPointerMove={onPointerMove}
      className={cn(
        "mq-inline-size relative overflow-hidden rounded-lg border bg-obsidian text-canvas dark:bg-elevated",
        phase === "handshake" && "border-gold/55",
        phase === "connected" && "border-emerald/45",
        phase === "disconnected" &&
          "border-[color:color-mix(in_srgb,var(--mq-canvas)_18%,transparent)]",
      )}
    >
      <BackgroundBeams />
      <Spotlight x={spot.x} y={spot.y} frozen={reduced} />
      {phase === "connected" ? <BorderBeam animated={mode === "travel"} /> : null}

      <div className="relative flex flex-col gap-4 p-4 sm:p-5">
        <div className="relative">
          <div
            aria-hidden
            className="pointer-events-none absolute grid grid-cols-2 gap-8"
            style={{
              insetInlineStart: "18%",
              insetInlineEnd: "18%",
              insetBlockStart: "1.15rem",
            }}
          >
            <AnimatedBeam mode={mode} />
            <AnimatedBeam mode={mode} />
          </div>
          <div className="relative grid grid-cols-3 gap-2">
            {NODES.map((node) => {
              const Icon = node.icon;
              return (
                <div key={node.key} className="flex min-w-0 flex-col items-center gap-2 text-center">
                  <span className="relative inline-flex size-12 items-center justify-center rounded-full bg-obsidian">
                    {node.orb ? (
                      <BreathOrb pulse={orbPulses(reduced)} tone={orbTone(phase)} />
                    ) : null}
                    <Icon
                      size={24}
                      strokeWidth={1.75}
                      className={phase === "connected" ? "text-emerald" : "text-canvas"}
                    />
                  </span>
                  <span className="text-xs text-[color:var(--mq-steel)]">{node.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 flex-1 basis-0" aria-live="polite">
            <p
              className={cn(
                "text-sm font-bold",
                phase === "connected" && "text-emerald",
                phase === "handshake" && "text-gold",
                phase === "disconnected" && "text-canvas",
              )}
            >
              {phaseLabel(phase)}
            </p>
            <p className="max-w-[46ch] text-sm leading-relaxed text-[color:var(--mq-steel)]">
              {phaseDescription(phase)}
            </p>
            <div className="mt-1 min-h-5 break-all">
              {phase === "connected" ? <DecryptedText text={DEMO_ENDPOINT} /> : null}
            </div>
          </div>
          <InkSwitch
            checked={switchChecked(phase)}
            onCheckedChange={onCheckedChange}
            label="جرّب الاتصال"
          />
        </div>
      </div>
    </section>
  );
}
