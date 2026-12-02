import { cn } from "@/lib/utils";

export function BorderBeam({ animated }: { animated: boolean }) {
  return (
    <span
      aria-hidden
      className={cn("mq-border-beam", animated ? "is-animated" : "is-static")}
    />
  );
}
