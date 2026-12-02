import type { BeamMode } from "@/components/landing/tunnel-model";
import { cn } from "@/lib/utils";

const DOT_CLASS: Record<BeamMode, string> = {
  idle: "mq-beam-idle",
  hold: "mq-beam-hold",
  travel: "mq-beam-travel",
  "static-end": "mq-beam-end",
};

export function AnimatedBeam({ mode }: { mode: BeamMode }) {
  return (
    <div className="mq-inline-size relative h-3 w-full" aria-hidden>
      <span className="mq-beam-line" />
      <span className={cn("mq-beam-dot", DOT_CLASS[mode])} />
    </div>
  );
}
