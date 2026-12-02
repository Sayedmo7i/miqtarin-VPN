import type { ReactNode } from "react";

export function Marquee({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="mq-marquee max-w-full overflow-hidden" role="region" aria-label={label}>
      <div className="mq-marquee-track py-3">
        <div className="flex items-center gap-8 pe-8">{children}</div>
        <div className="mq-marquee-clone flex items-center gap-8 pe-8" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
