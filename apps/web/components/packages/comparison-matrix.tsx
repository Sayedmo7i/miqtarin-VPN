import type { PublicPackage } from "@/lib/public-catalog";
import { formatInteger } from "@/components/packages/model";
import { cn } from "@/lib/utils";

export interface ComparisonMatrixProps {
  packages: readonly PublicPackage[];
  matches: (pkg: PublicPackage) => boolean;
}

export function ComparisonMatrix({ packages, matches }: ComparisonMatrixProps) {
  return (
    <section aria-labelledby="package-compare-heading" className="flex flex-col gap-4">
      <h2 id="package-compare-heading" className="text-2xl font-bold text-foreground">
        مقارنة الباقات
      </h2>
      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full min-w-[720px] border-collapse text-sm">
          <thead className="bg-muted text-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 text-start font-bold">
                الباقة
              </th>
              <th scope="col" className="px-4 py-3 text-start font-bold">
                البيانات
              </th>
              <th scope="col" className="px-4 py-3 text-start font-bold">
                المدة
              </th>
              <th scope="col" className="px-4 py-3 text-start font-bold">
                الاتصالات المتزامنة
              </th>
              <th scope="col" className="px-4 py-3 text-start font-bold">
                السعر
              </th>
              <th scope="col" className="px-4 py-3 text-start font-bold">
                الاتصال من التطبيق
              </th>
              <th scope="col" className="px-4 py-3 text-start font-bold">
                تصدير ملف التعريف
              </th>
            </tr>
          </thead>
          <tbody>
            {packages.map((pkg) => {
              const covered = matches(pkg);
              return (
                <tr
                  key={pkg.id}
                  data-package-id={pkg.id}
                  data-match={covered ? "true" : "false"}
                  className={cn(
                    "border-t border-border transition-[opacity,transform] duration-150",
                    covered ? "opacity-100" : "opacity-45",
                  )}
                >
                  <th scope="row" className="px-4 py-3 text-start font-bold text-foreground">
                    {pkg.name}
                  </th>
                  <td className="px-4 py-3">
                    <span dir="ltr">{formatInteger(pkg.traffic_quota_gb)}</span> جيجا
                  </td>
                  <td className="px-4 py-3">
                    <span dir="ltr">{formatInteger(pkg.duration_days)}</span> يوم
                  </td>
                  <td className="px-4 py-3">
                    <span dir="ltr">{formatInteger(pkg.concurrent_connection_limit)}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span dir="ltr">{formatInteger(pkg.price_egp)}</span> ج.م
                  </td>
                  <td className="px-4 py-3">متاح</td>
                  <td className="px-4 py-3">متاح</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
