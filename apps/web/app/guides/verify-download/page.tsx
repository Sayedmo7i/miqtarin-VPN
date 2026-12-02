import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, FileCheck2, ShieldAlert, Terminal } from "lucide-react";
import { CopyButton } from "@/components/download/copy-button";
import "@/components/download/download.css";
import {
  GuideArticleShell,
  type TocSection,
} from "@/components/guides/guide-article-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "التحقق من ملفات التحميل ببصمة SHA-256",
  description:
    "تعلّم كيفية مطابقة بصمة SHA-256 لملفات مُقْتَرِن APK وWindows قبل التثبيت باستخدام أوامر macOS وLinux وWindows PowerShell.",
  alternates: {
    canonical: "/guides/verify-download",
  },
};

const TOC: readonly TocSection[] = [
  { id: "windows-check", label: "فحص البصمة على Windows" },
  { id: "macos-linux-check", label: "فحص البصمة على macOS وLinux" },
  { id: "mismatch-warning", label: "ماذا تفعل لو اختلفت البصمة؟" },
] as const;

const COMMANDS = [
  {
    id: "powershell",
    os: "Windows PowerShell",
    command: "Get-FileHash .\\muqtaren-vpn-windows-x64.exe -Algorithm SHA256",
    note: "يعرض عمود Hash المكوّن من 64 حرفاً بالنظام الست عشري.",
  },
  {
    id: "certutil",
    os: "Windows CMD",
    command: "certutil -hashfile muqtaren-vpn-windows-x64.exe SHA256",
    note: "بديل مدمج في موجه الأوامر بدون الحاجة لأي برنامج إضافي.",
  },
  {
    id: "linux",
    os: "Linux / Android Termux",
    command: "sha256sum muqtaren-vpn-android-arm64.apk",
    note: "قارن السلسلة الناتجة مع البصمة المنشورة في صفحة التحميل.",
  },
  {
    id: "macos",
    os: "macOS Terminal",
    command: "shasum -a 256 muqtaren-vpn-android-arm64.apk",
    note: "يعطي نفس بصمة SHA-256 القياسية للمقارنة المباشرة.",
  },
] as const;

export default function VerifyDownloadGuidePage() {
  return (
    <GuideArticleShell
      title="التحقق من ملفات التحميل الرسمية ببصمة SHA-256"
      shortTitle="التحقق ببصمة SHA-256"
      description="قبل تثبيت أي نسخة من تطبيق Android أو Windows، تأكد في 15 ثانية إن الملف اللي نزل على جهازك سليم ولم يتعرض لأي تلف أو تعديل أثناء النقل."
      readTimeMinutes={3}
      badges={["Android", "Windows", "SHA-256"]}
      toc={TOC}
    >
      {/* Windows Commands */}
      <section id="windows-check" className="scroll-mt-24">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Terminal
                size={20}
                strokeWidth={1.75}
                aria-hidden="true"
                className="text-pine dark:text-emerald"
              />
              <span>1. أوامر التحقق على Windows</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm leading-[1.7] text-muted-foreground">
              افتح مجلد التنزيلات في Windows PowerShell أو موجه الأوامر CMD
              وشغّل الأمر التالي، ثم طابق الناتج مع البصمة الظاهرة في{" "}
              <Link
                href="/download"
                className="font-bold text-pine underline-offset-4 hover:underline dark:text-emerald"
              >
                مركز التحميل الرسمي
              </Link>
              :
            </p>

            {COMMANDS.slice(0, 2).map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-border bg-background p-4"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span dir="ltr" className="font-mono text-xs font-bold text-foreground">
                    {item.os}
                  </span>
                  <CopyButton
                    value={item.command}
                    label="نسخ الأمر"
                    copiedLabel="تم النسخ"
                  />
                </div>
                <pre
                  dir="ltr"
                  className="overflow-x-auto rounded-md bg-obsidian px-4 py-3 font-mono text-xs text-emerald"
                >
                  <code>{item.command}</code>
                </pre>
                <p className="mt-2 text-xs text-muted-foreground">{item.note}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* Linux & macOS Commands */}
      <section id="macos-linux-check" className="scroll-mt-24">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileCheck2
                size={20}
                strokeWidth={1.75}
                aria-hidden="true"
                className="text-pine dark:text-emerald"
              />
              <span>2. أوامر التحقق على Linux وmacOS وTermux</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {COMMANDS.slice(2).map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-border bg-background p-4"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span dir="ltr" className="font-mono text-xs font-bold text-foreground">
                    {item.os}
                  </span>
                  <CopyButton
                    value={item.command}
                    label="نسخ الأمر"
                    copiedLabel="تم النسخ"
                  />
                </div>
                <pre
                  dir="ltr"
                  className="overflow-x-auto rounded-md bg-obsidian px-4 py-3 font-mono text-xs text-emerald"
                >
                  <code>{item.command}</code>
                </pre>
                <p className="mt-2 text-xs text-muted-foreground">{item.note}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      {/* Mismatch Warning */}
      <section id="mismatch-warning" className="scroll-mt-24">
        <div
          role="alert"
          className="rounded-lg border border-gold/50 bg-gold/12 p-5 text-sm leading-[1.7] text-foreground dark:border-gold/35 dark:bg-elevated"
        >
          <div className="mb-2 flex items-center gap-2 font-bold">
            <ShieldAlert
              size={20}
              strokeWidth={1.75}
              aria-hidden="true"
              className="text-pine dark:text-gold"
            />
            <span>لو بصمة SHA-256 لم تتطابق 100%</span>
          </div>
          <ul className="flex flex-col gap-1.5 text-muted-foreground">
            <li className="flex items-start gap-2">
              <AlertTriangle
                size={16}
                strokeWidth={1.75}
                aria-hidden="true"
                className="mt-1 shrink-0 text-pine dark:text-gold"
              />
              <span>امسح الملف فوراً ولا تقم بتثبيته على جهازك.</span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle
                size={16}
                strokeWidth={1.75}
                aria-hidden="true"
                className="mt-1 shrink-0 text-pine dark:text-gold"
              />
              <span>
                ارجع إلى{" "}
                <Link
                  href="/download"
                  className="font-bold text-pine underline-offset-4 hover:underline dark:text-emerald"
                >
                  صفحة التحميل الرسمية على vpn.muqtaren.com
                </Link>{" "}
                وأعد التحميل من المرآة الأساسية أو الموثقة ثم افحص البصمة من
                جديد.
              </span>
            </li>
          </ul>
          <div className="mt-4">
            <Button asChild variant="interactive" size="sm">
              <Link href="/download">اذهب إلى مركز التحميل الرسمي</Link>
            </Button>
          </div>
        </div>
      </section>
    </GuideArticleShell>
  );
}
