"use client";

import { ClipboardCopy, MousePointerClick } from "lucide-react";
import { LeafTabs } from "@/components/motion/leaf-tabs";

export function BeforeAfter() {
  return (
    <section aria-label="المقارنة" className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-8">
      <h2 className="mb-4 max-w-[24ch] text-2xl font-bold text-foreground">
        من لصق الرابط إلى اتصال بضغطة
      </h2>
      <LeafTabs
        listLabel="مقارنة طريقة الاتصال"
        defaultValue="after"
        items={[
          {
            id: "before",
            label: "لصق يدوي",
            icon: <ClipboardCopy size={24} strokeWidth={1.75} />,
            content: (
              <div className="flex max-w-[68ch] flex-col gap-3">
                <p className="text-base font-bold text-foreground">نسخ رابط، ثم لصقه في تطبيق خارجي</p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  تختار البروتوكول بنفسك وتلصق معرفاً طويلاً. أي حرف ناقص يوقف الاتصال.
                </p>
                <pre
                  dir="ltr"
                  className="max-w-full whitespace-pre-wrap break-all rounded-md border border-border bg-muted p-3 font-mono text-xs text-foreground"
                >
                  vless://0000@example.invalid:443?security=reality&pbk=demo
                </pre>
              </div>
            ),
          },
          {
            id: "after",
            label: "ضغطة واحدة",
            icon: <MousePointerClick size={24} strokeWidth={1.75} />,
            content: (
              <div className="flex max-w-[68ch] flex-col gap-3">
                <p className="text-base font-bold text-foreground">حساب واحد، ثم التطبيق أو ملف التصدير</p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Android وWindows يتصلان من التطبيق. iOS يأخذ ملف تصدير أو رمزاً جاهزاً من بوابة العميل.
                </p>
                <p className="text-sm font-medium text-pine dark:text-emerald">
                  مفتاح «جرّب الاتصال» في المحاكي ينقل المسار من التوقف إلى المصافحة ثم الاتصال.
                </p>
              </div>
            ),
          },
        ]}
      />
    </section>
  );
}
