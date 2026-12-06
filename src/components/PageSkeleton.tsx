export function PageSkeleton() {
  return (
    <div className="space-y-4 px-4 pt-6 pb-28">
      <div className="h-4 w-28 animate-pulse rounded-full bg-stone-200" />
      <div className="h-8 w-52 animate-pulse rounded-2xl bg-stone-200" />
      <div className="h-32 w-full animate-pulse rounded-3xl bg-white shadow-xs" />
      <div className="h-24 w-full animate-pulse rounded-3xl bg-white shadow-xs" />
      <div className="space-y-2.5">
        <div className="h-18 w-full animate-pulse rounded-2xl bg-white shadow-xs" />
        <div className="h-18 w-full animate-pulse rounded-2xl bg-white shadow-xs" />
        <div className="h-18 w-full animate-pulse rounded-2xl bg-white shadow-xs" />
      </div>
    </div>
  );
}
