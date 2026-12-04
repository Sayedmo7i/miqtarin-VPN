import type { Metadata } from "next";
import { cookies } from "next/headers";
import Script from "next/script";
import { AppProviders, type ThemeMode } from "@/components/providers/app-providers";
import { getSiteUrl } from "@/lib/security-headers";
import "./globals.css";

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "مُقْتَرِن VPN | اتصال آمن ومشفر — MUQTAREN Digital Solutions",
    template: "%s | مُقْتَرِن VPN",
  },
  description:
    "منصة مُقْتَرِن VPN: اتصال مشفّر بضغطة واحدة، باقات ورصيد بالجنيه المصري، وتطبيقات أندرويد وويندوز مع ملف كونفج لآيفون.",
  openGraph: {
    type: "website",
    locale: "ar_EG",
    url: siteUrl,
    siteName: "مُقْتَرِن VPN",
    title: "مُقْتَرِن VPN | اتصال آمن ومشفر",
    description:
      "اتصال مشفّر بضغطة واحدة، شحن بالجنيه المصري عبر فودافون كاش وإنستاباي، وتطبيقات رسمية لأندرويد وويندوز مع ملف كونفج لآيفون.",
    images: [
      {
        url: "/assets/brand/logo-horizontal.png",
        width: 1200,
        height: 400,
        alt: "شعار مُقْتَرِن VPN",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "مُقْتَرِن VPN | اتصال آمن ومشفر",
    description:
      "اتصال مشفّر بضغطة واحدة مع شحن فودافون كاش وإنستاباي وملف كونفج لآيفون.",
    images: ["/assets/brand/logo-horizontal.png"],
  },
  icons: {
    icon: [
      { url: "/assets/brand/favicon.svg", type: "image/svg+xml" },
      { url: "/assets/brand/favicon.png", type: "image/png" },
    ],
    apple: [{ url: "/assets/brand/favicon.png" }],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const themeCookie = cookieStore.get("mq_theme")?.value;
  const initialTheme: ThemeMode = themeCookie === "light" ? "light" : "dark";

  return (
    <html
      lang="ar"
      dir="rtl"
      data-theme={initialTheme}
      className={initialTheme === "dark" ? "dark" : undefined}
      suppressHydrationWarning
    >
      <head>
        <link
          rel="preload"
          href="/fonts/tajawal/Tajawal-Regular.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/tajawal/Tajawal-Medium.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/tajawal/Tajawal-Bold.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/inter/inter-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/inter/inter-latin-ext.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <Script src="/theme-init.js" strategy="afterInteractive" />
      </head>
      <body className="min-h-dvh bg-background text-foreground antialiased">
        <AppProviders initialTheme={initialTheme}>{children}</AppProviders>
      </body>
    </html>
  );
}
