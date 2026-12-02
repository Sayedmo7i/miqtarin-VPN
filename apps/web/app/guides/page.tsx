import type { Metadata } from "next";
import { GuidesHub } from "@/components/guides/guides-hub";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = {
  title: "الأدلة وقاعدة المعرفة",
  description:
    "شروحات مُقْتَرِن VPN باللهجة المصرية: شحن فودافون كاش وإنستاباي، تشغيل Android وWindows، استيراد Export Profile لـ iOS وNetMod، وفحص بصمة SHA-256.",
  alternates: {
    canonical: "/guides",
  },
};

export default function GuidesIndexPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
        <GuidesHub />
      </main>
      <SiteFooter />
    </div>
  );
}
