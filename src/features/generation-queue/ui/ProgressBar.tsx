import { cn } from "@/shared/lib/utils";

interface ProgressBarProps {
  value: number;
  className?: string;
}

export function ProgressBar({ value, className }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div
      className={cn("h-[5px] w-full overflow-hidden rounded-full bg-[var(--c-bg-3)]", className)}
      aria-hidden="true"
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-[var(--c-accent)] to-[var(--c-accent-2)] transition-[width] duration-300"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
