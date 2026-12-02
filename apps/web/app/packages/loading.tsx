import { Skeleton } from "@/components/ui/skeleton";

export default function PackagesLoading() {
  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-12 sm:px-8">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-24 w-full max-w-3xl" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
    </main>
  );
}
