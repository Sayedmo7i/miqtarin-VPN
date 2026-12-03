import Link from "next/link";
import { BrandLogo } from "@/components/brand/brand-logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-10 sm:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="flex flex-col gap-3 md:col-span-5">
            <BrandLogo />
            <p className="max-w-[44ch] text-sm leading-relaxed text-muted-foreground">
              مُقْتَرِن للحلول الرقمية — اتصال مشفّر ببروتوكول VLESS Reality، دفع محلي بالجنيه المصري عبر فودافون كاش وإنستاباي، وملفات تصدير جاهزة لجميع الأجهزة.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 md:col-span-3">
            <h2 className="text-sm font-bold text-foreground">المنصة</h2>
            <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
              <li>
                <Link href="/packages" className="hover:text-pine dark:hover:text-emerald">
                  الباقات والأسعار
                </Link>
              </li>
              <li>
                <Link href="/download" className="hover:text-pine dark:hover:text-emerald">
                  مركز التحميل
                </Link>
              </li>
              <li>
                <Link href="/portal" className="hover:text-pine dark:hover:text-emerald">
                  بوابة العميل
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col gap-2.5 md:col-span-4">
            <h2 className="text-sm font-bold text-foreground">الحساب والأدلة</h2>
            <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
              <li>
                <Link href="/login" className="hover:text-pine dark:hover:text-emerald">
                  تسجيل الدخول
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-pine dark:hover:text-emerald">
                  إنشاء حساب جديد
                </Link>
              </li>
              <li>
                <Link href="/guides" className="hover:text-pine dark:hover:text-emerald">
                  أدلة الاستخدام والتحقق من SHA-256
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} MUQTAREN Digital Solutions — نربط الفكرة بالتنفيذ</p>
          <p dir="ltr" className="font-mono">
            vpn.muqtaren.com
          </p>
        </div>
      </div>
    </footer>
  );
}
