"use client";

import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import type { LandingCatalogView } from "@/components/landing/catalog-view";
import type { PackageTeaser } from "@/components/landing/catalog-view";
import { arDigits } from "@/components/landing/scroll-cinema/ar-digits";
import { CinemaOrbCanvas } from "@/components/landing/scroll-cinema/cinema-orb-canvas";
import {
  useCinemaScroll,
  useCinemaSpotlight,
} from "@/components/landing/scroll-cinema/use-cinema-scroll";
import type { AppReleasePlatform } from "@/lib/public-catalog";
import "./cinema.css";

const MARQUEE_ITEMS = [
  "VLESS Reality",
  "فودافون كاش",
  "إنستاباي",
  "SHA-256",
  "Android",
  "Windows",
  "iOS Export",
  "محفظة EGP",
] as const;

const PLATFORM_AR: Record<AppReleasePlatform, string> = {
  android: "أندرويد",
  windows: "ويندوز",
  ios_guide: "iOS",
};

function planMeta(teaser: PackageTeaser): string {
  const parts = [`${teaser.quotaLabel.replace(" GB", " جيجا")}`];
  if (teaser.connectionsLabel) {
    const n = teaser.connectionsLabel.match(/^\d+/)?.[0];
    if (n) parts.push(`${arDigits(n)} ${Number(n) === 1 ? "جهاز" : "أجهزة"}`);
  }
  return parts.join(" · ");
}

function DownloadIcon({ platform }: { platform: AppReleasePlatform }) {
  if (platform === "android") {
    return (
      <svg className="icon dl-card__icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
        <rect width="14" height="20" x="5" y="2" rx="2" />
        <path d="M12 18h.01" />
      </svg>
    );
  }
  if (platform === "windows") {
    return (
      <svg className="icon dl-card__icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
        <rect width="18" height="18" x="3" y="3" rx="2" />
        <path d="M3 9h18M9 21V9" />
      </svg>
    );
  }
  return (
    <svg className="icon dl-card__icon" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
      <path d="M12 20.94c1.5 0 2.75 1.06 4 1.06 3 0 6-3 6-6.91 0-5.46-3.64-10.29-7.5-13.18" />
      <path d="M12 7c-1.1 0-2 .9-2 2v1h4V9c0-1.1-.9-2-2-2Z" />
    </svg>
  );
}

export function ScrollCinemaLanding({ catalog }: { catalog: LandingCatalogView }) {
  const rootRef = useCinemaScroll(true);
  const morphPanelRef = React.useRef<HTMLDivElement>(null);
  useCinemaSpotlight(morphPanelRef);

  const teasers = catalog.packages.teasers;
  const [selectedId, setSelectedId] = React.useState<number | null>(
    () => teasers[0]?.id ?? null,
  );
  const [flippingIds, setFlippingIds] = React.useState<Set<number>>(new Set());

  React.useEffect(() => {
    if (teasers.length && (selectedId === null || !teasers.some((t) => t.id === selectedId))) {
      setSelectedId(teasers[0]!.id);
    }
  }, [teasers, selectedId]);

  const selected = teasers.find((t) => t.id === selectedId) ?? teasers[0];
  const featuredIndex =
    teasers.length >= 2 ? 1 : teasers.length === 1 ? 0 : -1;

  const onPlanChange = (id: number) => {
    setSelectedId(id);
    setFlippingIds(new Set(teasers.map((t) => t.id)));
    window.setTimeout(() => setFlippingIds(new Set()), 400);
  };

  return (
    <div ref={rootRef} className="scroll-cinema cinema-body">
      <a className="skip-link" href="#chapter-signal">
        تخطّي العرض
      </a>

      <div className="cinema-progress" aria-hidden>
        <span className="cinema-progress__bar" id="scroll-progress" />
      </div>

      <section
        className="chapter chapter--opening"
        id="chapter-opening"
        data-chapter="opening"
        aria-label="الافتتاح"
      >
        <CinemaOrbCanvas />
        <div className="chapter__vignette" aria-hidden />
        <div className="chapter__inner opening__stage">
          <header className="opening__top">
            <Image
              src="/assets/brand/logo-horizontal-white.png"
              alt="مُقْتَرِن VPN"
              className="opening__logo"
              id="opening-logo"
              width={220}
              height={56}
              priority
            />
          </header>
          <div className="opening__hero">
            <p className="opening__eyebrow">مصر · جنيه · VLESS Reality</p>
            <h1 className="opening__headline" id="opening-headline">
              {["اتصال", "مُدار", "بضغطة", "واحدة"].map((word) => (
                <span key={word} className="word" data-word>
                  {word}
                </span>
              ))}
            </h1>
            <p className="opening__sub">
              بدون لصق روابط يدوي — حساب واحد، محفظة بالجنيه، بروفايل ضمن الباقة.
            </p>
            <nav className="opening__cta" aria-label="إجراءات رئيسية">
              <Link href="#chapter-download" className="btn-cinema btn-cinema--shimmer" id="cta-download-top">
                <span className="btn-cinema__shine" aria-hidden />
                <svg className="icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" x2="12" y1="15" y2="3" />
                </svg>
                حمّل التطبيق
              </Link>
              <Link href="#chapter-packages" className="btn-cinema btn-cinema--press btn-cinema--outline" id="cta-subscribe-top">
                اشترك الآن
              </Link>
            </nav>
          </div>
          <p className="opening__scroll-hint" aria-hidden>
            مرّر للأسفل · فيلم سكرول
          </p>
        </div>
      </section>

      <div className="marquee" aria-hidden>
        <div className="marquee__track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span key={`${item}-${i}`}>{item}</span>
          ))}
        </div>
      </div>

      <section
        className="chapter chapter--morph"
        id="chapter-morph"
        data-chapter="morph"
        aria-labelledby="morph-title"
      >
        <div className="morph-pin" id="morph-pin">
          <div className="morph-panel spotlight-panel" id="spotlight-panel" ref={morphPanelRef}>
            <div className="spotlight" aria-hidden />
            <div className="morph-panel__grid">
              <div className="morph-side morph-side--before" id="morph-before">
                <p className="morph-label">قبل</p>
                <div className="morph-card morph-card--mess">
                  <code className="morph-code">vless://uuid@host:443?type=tcp&amp;security=reality…</code>
                  <p className="morph-note">لصق يدوي، تحديثات متقطعة، أخطاء نسخ</p>
                </div>
              </div>
              <div className="morph-side morph-side--after" id="morph-after">
                <p className="morph-label morph-label--good">بعد</p>
                <div className="morph-card morph-card--clean">
                  <div className="connect-pulse">
                    <span className="connect-pulse__dot" aria-hidden />
                    اتصال
                  </div>
                  <p className="morph-note">ضغطة واحدة داخل التطبيق — البروفايل من حسابك</p>
                </div>
              </div>
            </div>
            <h2 className="morph-title" id="morph-title">
              من فوضى اللصق إلى اتصال نظيف
            </h2>
          </div>
        </div>
      </section>

      <section
        className="chapter chapter--signal"
        id="chapter-signal"
        data-chapter="signal"
        aria-labelledby="signal-title"
      >
        <div className="signal-pin" id="signal-pin">
          <div className="signal-stage">
            <div className="signal-copy">
              <p className="eyebrow">مسار الإشارة</p>
              <h2 id="signal-title">حساب → شحن → باقة → اتصال</h2>
              <p className="signal-lead">كل خطوة بالجنيه المصري — فودافون كاش أو إنستاباي عبر جسر SMS.</p>
            </div>
            <div className="tide-track" role="list" aria-label="خطوات الاشتراك">
              <svg className="tide-track__svg" viewBox="0 0 48 400" preserveAspectRatio="none" aria-hidden>
                <path className="tide-track__path-bg" d="M24 20 L24 380" />
                <path className="tide-track__path-draw" id="signal-path-draw" d="M24 20 L24 380" />
              </svg>
              {[
                { n: "١", title: "حساب", sub: "تسجيل برقم مصري" },
                { n: "٢", title: "شحن", sub: "محفظة بالجنيه" },
                { n: "٣", title: "باقة", sub: "سعة وأجهزة متزامنة" },
                { n: "٤", title: "اتصال", sub: "تطبيق أو تصدير iOS" },
              ].map((step, i) => (
                <article key={step.title} className="tide-step" role="listitem" data-step={i}>
                  <span className="tide-step__node">{step.n}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.sub}</p>
                  </div>
                </article>
              ))}
            </div>
            <p className="signal-beam-label" aria-hidden>
              VLESS Reality
            </p>
          </div>
        </div>
      </section>

      <section
        className="chapter chapter--packages"
        id="chapter-packages"
        data-chapter="packages"
        aria-labelledby="packages-title"
      >
        <div className="packages-pin" id="packages-pin">
          <div className="packages-stage shell">
            <div className="packages-head">
              <h2 id="packages-title">اختر باقتك</h2>
              <p>بالجنيه — تجديد ٣٠ يومًا · VLESS Reality ضمن كل باقة</p>
            </div>

            {catalog.packages.status === "offline" ? (
              <p className="signal-lead" style={{ textAlign: "center" }}>
                تعذّر الاتصال بقائمة الباقات.{" "}
                <Link href="/packages" className="btn-cinema btn-cinema--outline" style={{ display: "inline-flex", marginTop: "0.5rem" }}>
                  افتح صفحة الباقات
                </Link>
              </p>
            ) : null}

            {catalog.packages.status === "empty" ? (
              <p className="signal-lead" style={{ textAlign: "center" }}>
                لا توجد باقات منشورة حالياً.{" "}
                <Link href="/packages">صفحة الباقات</Link>
              </p>
            ) : null}

            {catalog.packages.status === "live" ? (
              <>
                <div className="plan-picker" role="radiogroup" aria-label="الباقات المنشورة">
                  {teasers.map((teaser, index) => {
                    const featured = index === featuredIndex;
                    const checked = selectedId === teaser.id;
                    return (
                      <label key={teaser.id} className={`plan-card origin-card${featured ? " plan-card--featured" : ""}`}>
                        <input
                          type="radio"
                          name="plan"
                          className="plan-card__input"
                          checked={checked}
                          onChange={() => onPlanChange(teaser.id)}
                          data-price={String(teaser.priceEgp)}
                          data-label={teaser.name}
                        />
                        <span className={`plan-card__surface${featured ? " border-beam-wrap" : ""}`}>
                          {featured ? <span className="border-beam" aria-hidden /> : null}
                          <span className={`badge-ui${featured ? " badge-ui--gold" : ""}`}>
                            {featured ? `${teaser.name} · الأكثر طلبًا` : teaser.name}
                          </span>
                          <span className="plan-card__price" aria-live="polite">
                            <span className={`odometer${flippingIds.has(teaser.id) ? " is-flipping" : ""}`} data-odometer>
                              {arDigits(teaser.priceEgp)}
                            </span>
                            <span className="plan-card__currency">ج.م</span>
                          </span>
                          <span className="plan-card__meta">{planMeta(teaser)}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
                <Link
                  href="/packages"
                  className="btn-cinema btn-cinema--shimmer plan-cta"
                  id="plan-cta"
                >
                  {selected ? `اشترك في ${selected.name}` : "اشترك الآن"}
                </Link>
              </>
            ) : (
              <Link href="/packages" className="btn-cinema btn-cinema--shimmer plan-cta">
                صفحة الباقات
              </Link>
            )}
          </div>
        </div>
      </section>

      <section
        className="chapter chapter--download"
        id="chapter-download"
        data-chapter="download"
        aria-labelledby="download-title"
      >
        <div className="download-pin" id="download-pin">
          <div className="download-stage shell">
            <div className="download-copy">
              <p className="eyebrow">التطبيق</p>
              <h2 id="download-title">حمّل لمنصتك</h2>
              <p>
                SHA-256 يُنشر مع الإصدار عند الإطلاق — الروابط أدناه من الكتالوج المنشور.
              </p>
            </div>
            <ul className="download-grid" aria-label="روابط التحميل" style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {catalog.downloads.links.map((link) => {
                const ready = link.external || link.platform === "ios_guide";
                const pending = !link.external && link.platform !== "ios_guide";
                const CardInner = (
                  <>
                    <div className="dl-ring-wrap">
                      <svg className="dl-ring" viewBox="0 0 120 120" aria-hidden>
                        <circle className="dl-ring__track" cx="60" cy="60" r="52" />
                        <circle
                          className={`dl-ring__arc${ready && link.platform === "ios_guide" ? " dl-ring__arc--full" : ""}`}
                          cx="60"
                          cy="60"
                          r="52"
                        />
                      </svg>
                      <DownloadIcon platform={link.platform} />
                    </div>
                    <h3>{PLATFORM_AR[link.platform]}</h3>
                    <p className={`dl-status${pending ? " dl-status--pending" : " dl-status--ok"}`}>
                      {link.note}
                      {link.sizeLabel ? ` · ${link.sizeLabel}` : ""}
                    </p>
                  </>
                );
                return (
                  <li key={link.platform}>
                    <article
                      className={`dl-card origin-card${ready ? " dl-card--ready" : ""}`}
                      data-platform={link.platform}
                    >
                      {link.external ? (
                        <a
                          href={link.href}
                          className="dl-card__link"
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ color: "inherit", textDecoration: "none" }}
                        >
                          {CardInner}
                          <span className="btn-cinema btn-cinema--outline" style={{ marginTop: "0.75rem", width: "100%" }}>
                            {link.action}
                          </span>
                        </a>
                      ) : (
                        <>
                          {CardInner}
                          <Link
                            href={link.href}
                            className="btn-cinema btn-cinema--outline"
                            style={{ marginTop: "0.75rem", width: "100%", display: "flex" }}
                          >
                            {link.action}
                          </Link>
                        </>
                      )}
                    </article>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <section
        className="chapter chapter--closing"
        id="chapter-closing"
        data-chapter="closing"
        aria-labelledby="closing-title"
      >
        <div className="closing-pin" id="closing-pin">
          <div className="closing-stage">
            <h2 id="closing-title">جاهز تربط الفكرة بالتنفيذ؟</h2>
            <p className="closing-lead">دفع محلي، بروفايل مُدار، بدون وعود مبالغ فيها عن الإصدارات.</p>
            <nav className="closing-rail" aria-label="إجراءات ختامية">
              <Link href="/download" className="btn-cinema btn-cinema--shimmer">
                <span className="btn-cinema__shine" aria-hidden />
                حمّل التطبيق
              </Link>
              <Link href="/packages" className="btn-cinema btn-cinema--press btn-cinema--gold">
                اشترك في الباقة
              </Link>
            </nav>
            <p className="closing-attrib">
              <Image src="/assets/brand/favicon.svg" alt="" width={20} height={20} />
              مُقْتَرِن للحلول الرقمية
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}