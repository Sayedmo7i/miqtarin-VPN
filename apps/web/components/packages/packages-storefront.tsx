"use client";

import * as React from "react";
import Link from "next/link";
import type { PublicPackage } from "@/lib/public-catalog";
import { ComparisonMatrix } from "@/components/packages/comparison-matrix";
import { FilterTabs } from "@/components/packages/filter-tabs";
import {
  DEVICE_SCALE,
  DEVICE_BANDS,
  GB_STEPS,
  INITIAL_FINDER,
  USAGE_TIERS,
  featuredPackage,
  finderReducer,
  packageMatchesFinder,
  recommendedPackage,
  visiblePackages,
  type FinderState,
} from "@/components/packages/model";
import { NumberTicker } from "@/components/packages/number-ticker";
import { OdometerStepper } from "@/components/packages/odometer-stepper";
import { PackageCard } from "@/components/packages/package-card";
import { PlanPicker } from "@/components/packages/plan-picker";
import { Button } from "@/components/ui/button";

export interface PackagesStorefrontProps {
  packages: PublicPackage[];
  live: boolean;
  signedIn: boolean;
}

function CatalogMessage({
  title,
  body,
  children,
}: {
  title: string;
  body: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex max-w-[68ch] flex-col gap-4 rounded-md border border-border bg-card p-6" role="status">
      <h2 className="text-xl font-bold text-foreground">{title}</h2>
      <p className="text-base leading-relaxed text-muted-foreground">{body}</p>
      {children}
    </div>
  );
}

export function PackagesStorefront({
  packages,
  live,
  signedIn,
}: PackagesStorefrontProps) {
  const [state, dispatch] = React.useReducer(finderReducer, INITIAL_FINDER);

  if (!live) {
    return (
      <CatalogMessage
        title="تعذّر جلب الباقات"
        body="تعذّر جلب الباقات من الخادم. حدّث الصفحة. لو الحساب جاهز، سجّل الدخول وكمّل من البوابة."
      >
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="interactive">
            <Link href="/packages">حدّث الصفحة</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/login">سجّل الدخول</Link>
          </Button>
        </div>
      </CatalogMessage>
    );
  }

  if (packages.length === 0) {
    return (
      <CatalogMessage
        title="مفيش باقات مفعّلة دلوقتي"
        body="حمّل التطبيق وجهّز الحساب، والباقات تظهر هنا لما تتفعّل."
      >
        <Button asChild variant="interactive">
          <Link href="/download">حمّل التطبيق</Link>
        </Button>
      </CatalogMessage>
    );
  }

  return (
    <Finder
      packages={packages}
      signedIn={signedIn}
      state={state}
      onDevices={(devices) => dispatch({ type: "set-devices", devices })}
      onStepDevices={(direction) => dispatch({ type: "step-devices", direction })}
      onGb={(monthlyGb) => dispatch({ type: "set-gb", monthlyGb })}
      onStepGb={(direction) => dispatch({ type: "step-gb", direction })}
      onUsage={(usageTier) => dispatch({ type: "set-usage", usageTier })}
      onBand={(deviceBand) => dispatch({ type: "set-band", deviceBand })}
      onFocus={(id) => dispatch({ type: "focus", id })}
      onReset={() => dispatch({ type: "reset" })}
    />
  );
}

function Finder({
  packages,
  signedIn,
  state,
  onDevices,
  onStepDevices,
  onGb,
  onStepGb,
  onUsage,
  onBand,
  onFocus,
  onReset,
}: {
  packages: PublicPackage[];
  signedIn: boolean;
  state: FinderState;
  onDevices: (devices: number) => void;
  onStepDevices: (direction: -1 | 1) => void;
  onGb: (monthlyGb: number) => void;
  onStepGb: (direction: -1 | 1) => void;
  onUsage: (usageTier: FinderState["usageTier"]) => void;
  onBand: (deviceBand: FinderState["deviceBand"]) => void;
  onFocus: (id: number) => void;
  onReset: () => void;
}) {
  const visible = visiblePackages(packages, state);
  const recommended = recommendedPackage(packages, state);
  const featured = featuredPackage(packages, state);
  const visibleMatches = visible.filter((pkg) => packageMatchesFinder(pkg, state)).length;

  return (
    <div className="flex flex-col gap-12">
      <section aria-labelledby="package-finder-heading" className="flex flex-col gap-6">
        <h2 id="package-finder-heading" className="text-2xl font-bold text-foreground">
          كم جهاز عندك، وكام جيجا في الشهر؟
        </h2>
        <div className="flex flex-wrap gap-8">
          <OdometerStepper
            label="عدد الأجهزة المتزامنة"
            value={state.devices}
            scale={DEVICE_SCALE}
            onStep={onStepDevices}
            onChange={onDevices}
            decrementLabel="قلّل عدد الأجهزة"
            incrementLabel="زود عدد الأجهزة"
          />
          <OdometerStepper
            label="الاستهلاك في الشهر"
            value={state.monthlyGb}
            scale={GB_STEPS}
            onStep={onStepGb}
            onChange={onGb}
            decrementLabel="قلّل الجيجا"
            incrementLabel="زود الجيجا"
          />
        </div>
        <FilterTabs
          label="حجم الباقة"
          value={state.usageTier}
          options={USAGE_TIERS}
          onChange={onUsage}
          layoutId="package-usage-tabs"
        />
        <FilterTabs
          label="حد الاتصالات"
          value={state.deviceBand}
          options={DEVICE_BANDS}
          onChange={onBand}
          layoutId="package-device-tabs"
        />
        <PlanPicker
          packages={visible}
          selectedId={featured?.id ?? null}
          onSelect={onFocus}
        />
        <p className="max-w-[68ch] text-base text-foreground" aria-live="polite">
          {recommended ? (
            <>
              الباقة الأنسب لهذا الاختيار هي {recommended.name}، بـ{" "}
              <NumberTicker value={recommended.traffic_quota_gb} className="font-bold" /> جيجا
              و <NumberTicker value={recommended.price_egp} className="font-bold" /> ج.م.
            </>
          ) : (
            "الباقات الظاهرة لا تغطي العدد والاستهلاك اللي اخترتهم."
          )}
        </p>
        {visible.length > 0 ? (
          <p className="text-sm text-muted-foreground">
            {visibleMatches} من {visible.length} باقات ظاهرة تغطي الاختيار الحالي.
          </p>
        ) : null}
      </section>

      {visible.length === 0 ? (
        <div className="flex flex-col items-start gap-4" role="status">
          <p className="max-w-[68ch] text-base text-foreground">
            مفيش باقة في التصفية دي. ارجع لكل الباقات أو وسّع عدد الأجهزة.
          </p>
          <Button type="button" variant="outline" onClick={onReset}>
            اعرض كل الباقات
          </Button>
        </div>
      ) : (
        <section aria-labelledby="package-list-heading" className="flex flex-col gap-4">
          <h2 id="package-list-heading" className="text-2xl font-bold text-foreground">
            الباقات المتاحة
          </h2>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {visible.map((pkg) => (
              <PackageCard
                key={pkg.id}
                pkg={pkg}
                matches={packageMatchesFinder(pkg, state)}
                featured={featured?.id === pkg.id}
                recommended={recommended?.id === pkg.id}
                signedIn={signedIn}
              />
            ))}
          </div>
        </section>
      )}

      {visible.length > 0 ? (
        <ComparisonMatrix
          packages={visible}
          matches={(pkg) => packageMatchesFinder(pkg, state)}
        />
      ) : null}
    </div>
  );
}
