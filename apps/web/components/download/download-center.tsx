"use client";

import { KeyRound, Monitor, Smartphone, TabletSmartphone } from "lucide-react";
import { ApkQr } from "@/components/download/apk-qr";
import { CopyButton } from "@/components/download/copy-button";
import { DecryptedText } from "@/components/download/decrypted-text";
import { DownloadRing } from "@/components/download/download-ring";
import {
  IOS_APP_STORE,
  PORTAL_EXPORT_HREF,
  type DownloadModel,
  type DownloadReleaseView,
  type DownloadTabId,
  type HistoryRow,
} from "@/components/download/model";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import "./download.css";

const TABS: Array<{
  id: DownloadTabId;
  label: string;
  icon: typeof Smartphone;
}> = [
  { id: "android", label: "أندرويد", icon: Smartphone },
  { id: "windows", label: "ويندوز", icon: Monitor },
  { id: "ios", label: "iOS", icon: TabletSmartphone },
];

function EmptyRelease({ tab }: { tab: DownloadTabId }) {
  const copy =
    tab === "ios"
      ? "لا يوجد دليل منشور من لوحة الإصدارات."
      : "لا يوجد إصدار منشور لهذه المنصة.";
  return <p className="m-0 text-sm text-muted-foreground">{copy}</p>;
}

function HistoryList({ rows }: { rows: HistoryRow[] }) {
  if (rows.length === 0) return null;
  return (
    <div className="flex flex-col gap-2">
      <h3 className="m-0 text-base font-bold text-foreground">إصدارات سابقة</h3>
      <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm text-muted-foreground">
        {rows.map((row) => (
          <li key={row.id}>
            الإصدار {row.version}
            {row.publishedLabel ? `، ${row.publishedLabel}` : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ChecksumPanel({ release }: { release: DownloadReleaseView }) {
  if (!release.sha256 || !release.certutil || !release.sha256sum) return null;
  return (
    <section className="flex flex-col gap-4" aria-label="التحقق من SHA-256">
      <div className="flex flex-col gap-3">
        <h3 className="m-0 text-base font-bold text-foreground">بصمة SHA-256</h3>
        <DecryptedText value={release.sha256} />
        <CopyButton value={release.sha256} label="نسخ البصمة" copiedLabel="تم نسخ البصمة" />
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="m-0 text-base font-bold text-foreground">التحقق على Windows</h3>
        <pre
          dir="ltr"
          className="m-0 overflow-x-auto rounded-md border border-border bg-muted px-3 py-3 font-mono text-sm text-foreground"
        >
          <code>{release.certutil}</code>
        </pre>
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="m-0 text-base font-bold text-foreground">التحقق على Linux أو macOS</h3>
        <pre
          dir="ltr"
          className="m-0 overflow-x-auto rounded-md border border-border bg-muted px-3 py-3 font-mono text-sm text-foreground"
        >
          <code>{release.sha256sum}</code>
        </pre>
      </div>
    </section>
  );
}

function ReleaseFacts({
  tab,
  release,
  history,
  qrDataUrl,
}: {
  tab: DownloadTabId;
  release: DownloadReleaseView | null;
  history: HistoryRow[];
  qrDataUrl: string | null;
}) {
  if (!release) return <EmptyRelease tab={tab} />;

  const downloadLabel =
    tab === "android"
      ? `تنزيل APK الإصدار ${release.version}`
      : tab === "windows"
        ? `تنزيل Windows الإصدار ${release.version}`
        : "فتح الدليل المنشور";
  const heading =
    tab === "android"
      ? `أندرويد ${release.version}`
      : tab === "windows"
        ? `ويندوز ${release.version}`
        : `دليل iOS ${release.version}`;

  return (
    <article className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="m-0 text-2xl font-bold text-foreground">{heading}</h2>
        <p className="m-0 text-sm text-muted-foreground">
          الحجم {release.fileSizeLabel}
          {release.publishedLabel ? `، نُشر ${release.publishedLabel}` : ""}
        </p>
      </div>

      {release.notes ? (
        <p className="m-0 max-w-[68ch] whitespace-pre-wrap break-words text-base leading-relaxed text-foreground">
          {release.notes}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        {release.downloadUrl ? <DownloadRing href={release.downloadUrl} label={downloadLabel} /> : null}
        {release.mirrorUrl ? (
          <a className="mq-tactile-link" href={release.mirrorUrl} rel="noopener noreferrer">
            المرآة
          </a>
        ) : null}
      </div>

      {release.downloadBlocked ? (
        <p className="m-0 text-sm text-pine dark:text-emerald">تم حجب رابط التحميل لأنه ليس HTTPS.</p>
      ) : null}
      {release.mirrorBlocked ? (
        <p className="m-0 text-sm text-pine dark:text-emerald">تم حجب رابط المرآة لأنه ليس HTTPS.</p>
      ) : null}

      <ChecksumPanel release={release} />
      {tab === "android" && qrDataUrl ? <ApkQr dataUrl={qrDataUrl} /> : null}
      <HistoryList rows={history} />
    </article>
  );
}

function IosGuidance() {
  return (
    <div className="flex flex-col gap-4">
      <p className="m-0 max-w-[68ch] text-base leading-relaxed text-foreground">
        مُقْتَرِن لا يوزّع تطبيق على آيفون. ثبّت v2raytun أو Streisand من App Store، ثم خد ملف
        الكونفج من بوابة العميل واستورده في التطبيق.
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {IOS_APP_STORE.map((client) => (
          <a
            key={client.id}
            className="mq-tactile-link"
            href={client.href}
            target="_blank"
            rel="noopener noreferrer"
          >
            فتح {client.name} في App Store
          </a>
        ))}
        <a className="mq-tactile-download" href={PORTAL_EXPORT_HREF}>
          <KeyRound aria-hidden size={24} strokeWidth={1.75} />
          <span>افتح الكونفج من بوابة العميل</span>
        </a>
      </div>
    </div>
  );
}

export function DownloadCenter({
  model,
  qrDataUrl,
}: {
  model: DownloadModel;
  qrDataUrl: string | null;
}) {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex max-w-[68ch] flex-col gap-3">
        <h1 className="m-0 text-3xl font-bold leading-tight text-foreground sm:text-4xl">
          مركز تحميل مُقْتَرِن
        </h1>
        <p className="m-0 text-base leading-relaxed text-muted-foreground">
          أحدث ملف منشور لأندرويد وويندوز، مع بصمة التحقق وأمر الفحص. لآيفون: ملف كونفج من
          البوابة. الروابط غير HTTPS لا تُعرض.
        </p>
      </div>

      {model.live ? null : (
        <p
          role="status"
          className="m-0 rounded-md border border-border bg-muted px-4 py-3 text-sm text-foreground"
        >
          تعذر قراءة سجل الإصدارات. لا نعرض روابط بدل البيانات المنشورة.
        </p>
      )}

      <Tabs defaultValue={model.initialTab}>
        <TabsList aria-label="اختر نظام الجهاز" className="flex h-auto w-full flex-wrap">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <TabsTrigger key={tab.id} value={tab.id} className="min-h-11 flex-1">
                <Icon aria-hidden size={24} strokeWidth={1.75} />
                <span>{tab.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {TABS.map((tab) => (
          <TabsContent key={tab.id} value={tab.id} className="rounded-md border border-border bg-card p-6">
            <div className="flex flex-col gap-8">
              {tab.id === "ios" ? <IosGuidance /> : null}
              <ReleaseFacts
                tab={tab.id}
                release={model.releases[tab.id]}
                history={model.history[tab.id]}
                qrDataUrl={qrDataUrl}
              />
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
