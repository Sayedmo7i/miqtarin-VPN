"use client";

import Image from "next/image";
import Link from "next/link";
import * as React from "react";
import {
  CalendarDays,
  Check,
  Download,
  FileCheck,
  FileDown,
  Gauge,
  Monitor,
  MonitorSmartphone,
  Smartphone,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import type { LandingCatalogView, PackageTeaser } from "@/components/landing/catalog-view";
import {
  AR_DAYS,
  AR_DEVICES,
  arCount,
  arDigits,
} from "@/components/landing/scroll-cinema/ar-digits";
import { CinemaOrbCanvas } from "@/components/landing/scroll-cinema/cinema-orb-canvas";
import {
  useCinemaScroll,
  useCinemaSpotlight,
} from "@/components/landing/scroll-cinema/use-cinema-scroll";
import type { AppReleasePlatform } from "@/lib/public-catalog";
import "./cinema.css";

interface PaymentMark {
  id: "vodafone_cash" | "instapay";
  name: string;
  src: string;
  alt: string;
  width: number;
}

const PAYMENT_MARKS: readonly PaymentMark[] = [
  {
    id: "vodafone_cash",
    name: "فودافون كاش",
    src: "/assets/payments/vodafone-cash.svg",
    alt: "فودافون كاش",
    width: 240,
  },
  {
    id: "instapay",
    name: "إنستاباي",
    src: "/assets/payments/instapay.svg",
    alt: "إنستاباي",
    width: 183,
  },
];

const PAYMENT_NAMES = PAYMENT_MARKS.map((mark) => mark.name).join(" أو ");

const HEADLINE = ["اتصال", "جاهز", "بضغطة", "واحدة"] as const;

const OPENING_FACTS: ReadonlyArray<{ Icon: LucideIcon; text: string }> = [
  { Icon: Wallet, text: `ادفع ب${PAYMENT_NAMES}` },
  { Icon: MonitorSmartphone, text: "أندرويد وويندوز وآيفون" },
  { Icon: FileCheck, text: "كونفج جاهز مع كل باقة" },
];

const MARQUEE_ITEMS = [
  ...PAYMENT_MARKS.map((mark) => mark.name),
  "رصيد بالجنيه",
  "أندرويد",
  "ويندوز",
  "آيفون بملف كونفج",
  "كونفج جاهز مع الباقة",
  "اتصال بضغطة واحدة",
] as const;

const MORPH_PAINS = [
  "رابط طويل يوصلك في شات وتنسخه بإيدك",
  "تلصقه في تطبيق تاني وتستنى يشتغل",
  "الإعدادات تتغير فتدوّر على رابط جديد",
] as const;

const MORPH_GAINS = [
  "تسجّل دخول في تطبيق مُقْتَرِن",
  "الكونفج بينزل من باقتك لوحده",
  "تضغط اتصال وخلاص",
] as const;

const SIGNAL_STEPS: ReadonlyArray<{ title: string; sub: string }> = [
  { title: "حساب", sub: "سجّل حسابك من التطبيق أو الموقع" },
  { title: "شحن", sub: `حوّل ب${PAYMENT_NAMES}، والرصيد يتضاف بالجنيه` },
  { title: "باقة", sub: "اختار السعة والمدة وعدد الأجهزة من رصيدك" },
  { title: "اتصال", sub: "اضغط اتصال في التطبيق، أو خد ملف الكونفج لآيفون" },
];

const PLATFORM_CARD: Record<AppReleasePlatform, { Icon: LucideIcon; blurb: string }> = {
  android: { Icon: Smartphone, blurb: "اتصال بضغطة من داخل التطبيق" },
  windows: { Icon: Monitor, blurb: "نفس حسابك على الكمبيوتر" },
  ios_guide: { Icon: FileDown, blurb: "ملف كونفج تفتحه في تطبيق اتصال على آيفون" },
};

function planFacts(teaser: PackageTeaser): ReadonlyArray<{ Icon: LucideIcon; label: string; value: string }> {
  const facts = [
    { Icon: Gauge, label: "السعة", value: `${arDigits(teaser.quotaGb)} جيجا` },
    { Icon: CalendarDays, label: "المدة", value: arCount(teaser.durationDays, AR_DAYS) },
  ];
  if (teaser.connections !== null) {
    facts.push({ Icon: MonitorSmartphone, label: "الأجهزة", value: arCount(teaser.connections, AR_DEVICES) });
  }
  return facts;
}

export function ScrollCinemaLanding({ catalog }: { catalog: LandingCatalogView }) {
  const rootRef = useCinemaScroll();
  const morphPanelRef = React.useRef<HTMLDivElement>(null);
  useCinemaSpotlight(morphPanelRef);

  const teasers = catalog.packages.teasers;
  const [selectedId, setSelectedId] = React.useState<number | null>(() => teasers[0]?.id ?? null);
  const selected = teasers.find((t) => t.id === selectedId) ?? teasers[0];

  return (
    <div ref={rootRef} className="scroll-cinema cinema-body">
      <div className="cinema-watermark" aria-hidden>
        <Image src="/assets/brand/muqtaren-symbol-white.svg" alt="" width={154} height={114} className="on-dark" />
        <Image src="/assets/brand/muqtaren-symbol.svg" alt="" width={154} height={114} className="on-light" />
      </div>

      <a className="skip-link" href="#chapter-signal">
        تخطّي العرض
      </a>

      <div className="cinema-progress" aria-hidden>
        <span className="cinema-progress__bar" id="scroll-progress" />
      </div>

      <header className="cinema-bar">
        <Link href="/" className="cinema-bar__brand" aria-label="مُقْتَرِن VPN">
          <Image
            src="/assets/brand/logo-horizontal-white.png"
            alt=""
            width={694}
            height={217}
            className="cinema-bar__logo on-dark"
            priority
          />
          <Image
            src="/assets/brand/logo-horizontal.png"
            alt=""
            width={694}
            height={218}
            className="cinema-bar__logo on-light"
            priority
          />
        </Link>
        <ThemeToggle />
      </header>

      <section
        className="chapter chapter--opening"
        id="chapter-opening"
        data-chapter="opening"
        aria-label="الافتتاح"
      >
        <CinemaOrbCanvas />
        <div className="chapter__vignette" aria-hidden />
        <div className="opening__stage">
          <div className="opening__hero">
            <h1 className="opening__headline" id="opening-headline">
              {HEADLINE.map((word) => (
                <span key={word} className="word" data-word>
                  {word}
                </span>
              ))}
            </h1>
            <p className="opening__sub">
              بدون نسخ روابط ولا لصق إعدادات. حساب واحد، رصيد بالجنيه، والكونفج جاهز مع باقتك.
            </p>
            <nav className="opening__cta" aria-label="إجراءات رئيسية">
              <Link href="#chapter-download" className="btn-cinema btn-cinema--shimmer" id="cta-download-top">
                <span className="btn-cinema__shine" aria-hidden />
                <Download size={22} strokeWidth={1.75} aria-hidden />
                حمّل التطبيق
              </Link>
              <Link href="#chapter-packages" className="btn-cinema btn-cinema--press btn-cinema--outline" id="cta-subscribe-top">
                اشترك الآن
              </Link>
            </nav>
            <ul className="opening__facts" aria-label="باختصار">
              {OPENING_FACTS.map(({ Icon, text }) => (
                <li key={text}>
                  <Icon size={20} strokeWidth={1.75} aria-hidden />
                  {text}
                </li>
              ))}
            </ul>
          </div>
          <p className="opening__scroll-hint" aria-hidden>
            مرّر لتشوف الخطوات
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
          <div className="morph-panel spotlight-panel" ref={morphPanelRef}>
            <div className="spotlight" aria-hidden />
            <h2 className="morph-title" id="morph-title">
              من فوضى اللصق إلى اتصال نظيف
            </h2>
            <div className="morph-panel__grid">
              <div className="morph-side morph-side--before" id="morph-before">
                <p className="morph-label">قبل</p>
                <div className="morph-card morph-card--mess">
                  <code className="morph-code" dir="ltr" aria-hidden>
                    a7f3••••-••••-4c1e@••••••••:443?••••=••••&amp;••••=••••&amp;••••…
                  </code>
                  <ul className="morph-list">
                    {MORPH_PAINS.map((text) => (
                      <li key={text}>
                        <X size={20} strokeWidth={1.75} aria-hidden />
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="morph-side morph-side--after" id="morph-after">
                <p className="morph-label morph-label--good">بعد</p>
                <div className="morph-card morph-card--clean">
                  <div className="connect-pulse">
                    <span className="connect-pulse__dot" aria-hidden />
                    متصل
                  </div>
                  <ul className="morph-list">
                    {MORPH_GAINS.map((text) => (
                      <li key={text} data-gain>
                        <Check size={20} strokeWidth={1.75} aria-hidden />
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            <p className="morph-define">
              <strong>يعني إيه كونفج؟</strong> هو إعدادات الاتصال الخاصة بباقتك. إحنا بنجهّزه ونحدّثه،
              وانت بتضغط اتصال بس.
            </p>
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
              <p className="eyebrow">الخطوات</p>
              <h2 id="signal-title">أربع خطوات وتكون متصل</h2>
              <p className="signal-lead">
                من التسجيل لحد ما تضغط اتصال. الدفع بالجنيه المصري، والكونفج بيوصلك جاهز.
              </p>
              <div className="pay-strip">
                <p className="pay-strip__label">اشحن رصيدك عن طريق</p>
                <ul className="pay-strip__marks" aria-label="طرق الدفع">
                  {PAYMENT_MARKS.map((mark) => (
                    <li key={mark.id} className="pay-strip__mark">
                      <Image src={mark.src} alt={mark.alt} width={mark.width} height={64} />
                    </li>
                  ))}
                </ul>
                <p className="pay-strip__note">الرصيد بيتضاف لحسابك بعد تأكيد التحويل.</p>
              </div>
            </div>
            <div className="tide-track">
              <span className="tide-track__rail" aria-hidden />
              <span className="tide-track__fill" id="signal-fill" aria-hidden />
              <ol className="tide-steps" aria-label="خطوات الاشتراك">
                {SIGNAL_STEPS.map((step, i) => (
                  <li key={step.title} className="tide-step">
                    <span className="tide-step__node" aria-hidden>
                      {arDigits(i + 1)}
                    </span>
                    <div>
                      <h3>{step.title}</h3>
                      <p>{step.sub}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section
        className="chapter chapter--packages"
        id="chapter-packages"
        data-chapter="packages"
        aria-labelledby="packages-title"
      >
        <div className="packages-stage shell">
          <div className="packages-head">
            <p className="eyebrow">الباقات</p>
            <h2 id="packages-title">اختر باقتك</h2>
            <p>الأسعار بالجنيه المصري من قائمة الباقات المنشورة، وكل باقة معاها الكونفج الخاص بيها.</p>
          </div>

          {catalog.packages.status === "offline" ? (
            <p className="packages-state">تعذّر الاتصال بقائمة الباقات.</p>
          ) : null}

          {catalog.packages.status === "empty" ? (
            <p className="packages-state">لا توجد باقات منشورة حالياً.</p>
          ) : null}

          {catalog.packages.status === "live" && selected ? (
            <>
              <div className="plan-picker" role="radiogroup" aria-label="الباقات المنشورة">
                {teasers.map((teaser) => {
                  const checked = selected.id === teaser.id;
                  return (
                    <label key={teaser.id} className="plan-card">
                      <input
                        type="radio"
                        name="plan"
                        className="plan-card__input"
                        checked={checked}
                        onChange={() => setSelectedId(teaser.id)}
                      />
                      <span className="plan-card__surface">
                        {checked ? <span className="border-beam" aria-hidden /> : null}
                        <span className="plan-card__name">{teaser.name}</span>
                        <span className="plan-card__price">
                          {arDigits(teaser.priceEgp)}
                          <span className="plan-card__currency">ج.م</span>
                        </span>
                        <span className="plan-card__facts">
                          {planFacts(teaser).map(({ Icon, label, value }) => (
                            <span key={label} className="plan-fact">
                              <Icon size={20} strokeWidth={1.75} aria-hidden />
                              <span className="plan-fact__label">{label}</span>
                              <span className="plan-fact__value">{value}</span>
                            </span>
                          ))}
                        </span>
                        {teaser.description ? (
                          <span className="plan-card__desc">{teaser.description}</span>
                        ) : null}
                        <span className="plan-card__config">
                          <Check size={20} strokeWidth={1.75} aria-hidden />
                          الكونفج جاهز مع الباقة
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              <p className="plan-summary" aria-live="polite">
                <span key={selected.id} className="plan-summary__text">
                  اخترت {selected.name}: {arDigits(selected.priceEgp)} ج.م لمدة{" "}
                  {arCount(selected.durationDays, AR_DAYS)}
                </span>
              </p>
              <Link href="/packages" className="btn-cinema btn-cinema--shimmer plan-cta" id="plan-cta">
                اشترك في {selected.name}
              </Link>
            </>
          ) : (
            <Link href="/packages" className="btn-cinema btn-cinema--shimmer plan-cta">
              افتح صفحة الباقات
            </Link>
          )}
        </div>
      </section>

      <section
        className="chapter chapter--download"
        id="chapter-download"
        data-chapter="download"
        aria-labelledby="download-title"
      >
        <div className="download-stage shell">
          <div className="download-copy">
            <p className="eyebrow">التطبيق</p>
            <h2 id="download-title">حمّل لجهازك</h2>
            <p>تطبيق رسمي لأندرويد وويندوز، وملف كونفج جاهز لآيفون. الروابط من آخر إصدار منشور.</p>
          </div>
          <ul className="download-grid" aria-label="روابط التحميل">
            {catalog.downloads.links.map((link) => {
              const { Icon, blurb } = PLATFORM_CARD[link.platform];
              return (
                <li key={link.platform}>
                  <article
                    className={`dl-card${link.external ? " dl-card--ready" : ""}`}
                    data-platform={link.platform}
                  >
                    <div className="dl-ring-wrap">
                      <svg className="dl-ring" viewBox="0 0 120 120" aria-hidden>
                        <circle className="dl-ring__track" cx="60" cy="60" r="52" />
                        <circle className="dl-ring__arc" cx="60" cy="60" r="52" />
                      </svg>
                      <Icon className="dl-card__icon" size={28} strokeWidth={1.75} aria-hidden />
                    </div>
                    <h3>{link.title}</h3>
                    <p className="dl-card__blurb">{blurb}</p>
                    <p className={`dl-status${link.external ? " dl-status--ok" : " dl-status--pending"}`}>
                      {link.note}
                      {link.sizeLabel ? ` · ${link.sizeLabel}` : ""}
                    </p>
                    {link.external ? (
                      <a
                        href={link.href}
                        className="btn-cinema btn-cinema--outline dl-card__action"
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.action}
                      </a>
                    ) : (
                      <Link href={link.href} className="btn-cinema btn-cinema--outline dl-card__action">
                        {link.action}
                      </Link>
                    )}
                  </article>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section
        className="chapter chapter--closing"
        id="chapter-closing"
        data-chapter="closing"
        aria-labelledby="closing-title"
      >
        <div className="closing-stage">
          <h2 id="closing-title">جاهز تتصل؟</h2>
          <p className="closing-lead">
            اشحن بالجنيه، اختار باقتك، والكونفج يوصلك جاهز. من غير لصق ولا إعداد.
          </p>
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
            مُقْتَرِن للحلول الرقمية · نربط الفكرة بالتنفيذ
          </p>
        </div>
      </section>
    </div>
  );
}
