"use client";

import { Button } from "@/components/ui/button";

export default function PackagesError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 py-12 sm:px-8">
      <h1 className="text-3xl font-bold text-foreground">تعذّر فتح الباقات</h1>
      <p className="max-w-[68ch] text-base text-muted-foreground">
        حصل خطأ أثناء تحميل الصفحة. حاول مرة أخرى.
      </p>
      <div>
        <Button type="button" variant="interactive" onClick={reset}>
          حاول مرة أخرى
        </Button>
      </div>
    </main>
  );
}
