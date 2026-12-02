import type { ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function ShimmerButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <Button asChild variant="interactive" size="lg" className="relative overflow-hidden">
      <Link href={href}>
        <span aria-hidden className="mq-shimmer" />
        <span className="relative z-[1] inline-flex items-center gap-2">{children}</span>
      </Link>
    </Button>
  );
}
