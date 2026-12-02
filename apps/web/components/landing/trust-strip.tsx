import { Banknote, Monitor, Smartphone, TabletSmartphone, Wallet } from "lucide-react";
import { Marquee } from "@/components/effects/marquee";

const ITEMS = [
  { icon: Smartphone, label: "Android" },
  { icon: Monitor, label: "Windows" },
  { icon: TabletSmartphone, label: "iOS v2raytun" },
  { icon: Wallet, label: "فودافون كاش" },
  { icon: Banknote, label: "إنستاباي" },
] as const;

export function TrustStrip() {
  return (
    <div className="border-y border-border bg-card">
      <div className="mx-auto w-full max-w-7xl">
        <Marquee label="المنصات وقنوات الدفع">
          {ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <span key={item.label} className="inline-flex items-center gap-2 text-sm font-medium text-foreground">
                <Icon size={24} strokeWidth={1.75} className="text-pine dark:text-emerald" />
                {item.label}
              </span>
            );
          })}
        </Marquee>
      </div>
    </div>
  );
}
