import Link from "next/link";
import { NumberTicker } from "@/components/effects/number-ticker";
import type { LandingCatalogView } from "@/components/landing/catalog-view";
import { Button } from "@/components/ui/button";

function spanClass(count: number, index: number): string {
  if (count === 1) {
    return "lg:col-span-12";
  }
  if (count === 2) {
    return index === 0 ? "lg:col-span-7" : "lg:col-span-5";
  }
  return index === 0 ? "lg:col-span-6" : "lg:col-span-3";
}

export function PackageTeasers({
  packages,
}: {
  packages: LandingCatalogView["packages"];
}) {
  return (
    <section aria-label="الباقات" className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-8">
      <h2 className="mb-4 text-2xl font-bold text-foreground">الباقات المتاحة</h2>

      {packages.status === "offline" ? (
        <p className="max-w-[62ch] text-base leading-relaxed text-muted-foreground">
          تعذّر الاتصال بقائمة الباقات.{" "}
          <Link href="/packages" className="font-medium text-pine underline-offset-4 hover:underline dark:text-emerald">
            افتح صفحة الباقات
          </Link>
        </p>
      ) : null}

      {packages.status === "empty" ? (
        <p className="max-w-[62ch] text-base leading-relaxed text-muted-foreground">
          لا توجد باقات منشورة حالياً.{" "}
          <Link href="/packages" className="font-medium text-pine underline-offset-4 hover:underline dark:text-emerald">
            صفحة الباقات
          </Link>
        </p>
      ) : null}

      {packages.status === "live" ? (
        <ul aria-label="الباقات المنشورة" className="grid gap-4 lg:grid-cols-12">
          {packages.teasers.map((teaser, index) => (
            <li
              key={teaser.id}
              className={`min-w-0 rounded-lg border border-border p-4 ${spanClass(packages.teasers.length, index)} ${
                index === 0 ? "bg-secondary" : "bg-card"
              }`}
            >
              <h3 className="text-xl font-bold text-foreground">{teaser.name}</h3>
              {teaser.description ? (
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {teaser.description}
                </p>
              ) : null}
              <p className="mt-4 text-3xl font-bold text-pine dark:text-emerald">
                <NumberTicker value={teaser.priceEgp} label={teaser.priceLabel} />
                <span className="ms-2 text-base font-medium text-foreground">ج.م</span>
              </p>
              <dl className="mt-4 grid gap-2 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-muted-foreground">الحصة</dt>
                  <dd className="font-medium text-foreground">
                    <NumberTicker value={teaser.quotaGb} label={teaser.quotaLabel} />
                    <span className="ms-1">GB</span>
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-muted-foreground">المدة</dt>
                  <dd className="font-medium text-foreground">{teaser.durationLabel}</dd>
                </div>
                {teaser.connectionsLabel ? (
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-muted-foreground">التزامن</dt>
                    <dd className="font-medium text-foreground">{teaser.connectionsLabel}</dd>
                  </div>
                ) : null}
              </dl>
              <Button asChild variant="interactive" className="mt-5">
                <Link href="/packages">اشترك في هذه الباقة</Link>
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
