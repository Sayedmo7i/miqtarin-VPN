import type { Metadata } from "next";
import { FaqAccordion } from "@/components/guides/faq-accordion";
import {
  GuideArticleShell,
  type TocSection,
} from "@/components/guides/guide-article-shell";

export const metadata: Metadata = {
  title: "الأسئلة الشائعة",
  description:
    "إجابات سريعة وواضحة حول شحن فودافون كاش وإنستاباي، حد الأجهزة المتزامنة، طابور الباقات، كود واتساب OTP، وفحص SHA-256.",
  alternates: {
    canonical: "/guides/faq",
  },
};

const TOC: readonly TocSection[] = [
  { id: "faq-list", label: "الأسئلة الأكثر تكراراً" },
] as const;

export default function FaqGuidePage() {
  return (
    <GuideArticleShell
      title="الأسئلة الشائعة والدعم السريع"
      shortTitle="الأسئلة الشائعة"
      description="كل الإجابات اللي تحتاجها عن المحفظة بالجنيه المصري، مطابقة رسائل SMS Bridge، تشغيل Android/Windows وiOS، وحدود الأجهزة المتزامنة."
      readTimeMinutes={3}
      badges={["Android", "Windows", "iOS", "NetMod"]}
      toc={TOC}
    >
      <section id="faq-list" className="scroll-mt-24">
        <FaqAccordion />
      </section>
    </GuideArticleShell>
  );
}
