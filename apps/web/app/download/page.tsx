import type { Metadata } from "next";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { DownloadCenter } from "@/components/download/download-center";
import { buildDownloadModel, EMPTY_RELEASES } from "@/components/download/model";
import { CustomerChrome } from "@/components/layout/customer-chrome";
import { fetchPublicReleases } from "@/lib/public-catalog";

export const metadata: Metadata = {
  title: "مركز التحميل",
  description:
    "حمّل تطبيق مُقْتَرِن لأندرويد وويندوز مع بصمة التحقق، ولآيفون ثبّت v2raytun أو Streisand وخد ملف الكونفج من بوابة العميل.",
};

export const dynamic = "force-dynamic";

async function qrDataUrlFor(url: string | null, enabled: boolean): Promise<string | null> {
  if (!enabled || !url) return null;
  try {
    return await QRCode.toDataURL(url, {
      margin: 1,
      width: 168,
      errorCorrectionLevel: "M",
      color: { dark: "#0F4C3A", light: "#FFFFFF" },
    });
  } catch {
    return null;
  }
}

export default async function DownloadPage({
  searchParams,
}: {
  searchParams: Promise<{ catalog?: string }>;
}) {
  const params = await searchParams;
  const headerStore = await headers();
  const userAgent = headerStore.get("user-agent") ?? "";
  const useEmptyFixture =
    process.env.DOWNLOAD_CATALOG_FIXTURE === "1" && params.catalog === "empty";
  const catalog = useEmptyFixture
    ? { data: EMPTY_RELEASES, live: true }
    : await fetchPublicReleases();
  const model = buildDownloadModel({
    payload: catalog.data,
    live: catalog.live,
    userAgent,
  });
  const qrDataUrl = await qrDataUrlFor(model.apkUrl, model.showAndroidQr);

  return (
    <CustomerChrome>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-10 sm:px-8">
        <DownloadCenter model={model} qrDataUrl={qrDataUrl} />
      </main>
    </CustomerChrome>
  );
}
