import Link from "next/link";
import { BrandLogo } from "@/components/brand/brand-logo";
import { PaymentMarksStrip } from "@/components/brand/payment-marks";

const FOOTER_SECTIONS = [
  {
    title: "المنصة",
    links: [
      { href: "/packages", label: "الباقات والأسعار" },
      { href: "/download", label: "مركز التحميل" },
      { href: "/portal", label: "بوابة العميل" },
    ],
  },
  {
    title: "الحساب والمساعدة",
    links: [
      { href: "/login", label: "تسجيل الدخول" },
      { href: "/register", label: "إنشاء حساب جديد" },
      { href: "/guides", label: "أدلة الاستخدام" },
      { href: "/guides/faq", label: "الأسئلة الشائعة" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="flex flex-col gap-4 md:col-span-6">
            <BrandLogo />
            <p className="max-w-[44ch] text-sm leading-relaxed text-muted-foreground">
              اتصال مشفّر بضغطة واحدة. اشحن رصيدك بالجنيه، اختار باقتك، والكونفج يوصلك جاهز على أندرويد وويندوز وآيفون.
            </p>
            <div className="flex flex-col gap-2">
              <p className="text-sm font-bold text-foreground">اشحن رصيدك عن طريق</p>
              <PaymentMarksStrip size="sm" />
              <p className="text-xs text-muted-foreground">أسماء طرق الدفع علامات تجارية لأصحابها.</p>
            </div>
          </div>

          {FOOTER_SECTIONS.map((section) => (
            <div key={section.title} className="flex flex-col gap-2 md:col-span-3">
              <h2 className="text-sm font-bold text-foreground">{section.title}</h2>
              <ul className="flex flex-col text-sm text-muted-foreground">
                {section.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-11 items-center rounded-md transition-colors duration-150 hover:text-pine dark:hover:text-emerald"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} مُقْتَرِن للحلول الرقمية · نربط الفكرة بالتنفيذ</p>
          <p dir="ltr" className="font-mono">
            vpn.muqtaren.com
          </p>
        </div>
      </div>
    </footer>
  );
}
