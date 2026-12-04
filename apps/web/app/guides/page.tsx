import type { Metadata } from "next";
import { GuidesHub } from "@/components/guides/guides-hub";
import { CustomerChrome } from "@/components/layout/customer-chrome";

export const metadata: Metadata = {
  title: "الأدلة وقاعدة المعرفة",
  description:
    "شروحات مُقْتَرِن VPN باللهجة المصرية: شحن فودافون كاش وإنستاباي، تشغيل أندرويد وويندوز، استيراد الكونفج لآيفون وNetMod، وفحص بصمة التحميل.",
  alternates: {
    canonical: "/guides",
  },
};

export default function GuidesIndexPage() {
  return (
    <CustomerChrome>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
        <GuidesHub />
      </main>
    </CustomerChrome>
  );
}
