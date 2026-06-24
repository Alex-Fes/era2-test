import { Skeleton } from "@/shared/ui/skeleton";

export function LoadingState() {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <Skeleton key={index} className="h-[93px] rounded-[16px] bg-[var(--c-bg-1)]" />
        ))}
      </div>
      <Skeleton className="h-[34px] w-full max-w-[560px] rounded-full bg-[var(--c-bg-1)]" />
      {Array.from({ length: 5 }).map((_, index) => (
        <Skeleton key={index} className="h-[84px] rounded-[16px] bg-[var(--c-bg-1)]" />
      ))}
    </div>
  );
}
