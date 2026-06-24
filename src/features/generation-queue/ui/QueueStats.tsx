import type { TaskStatus } from "@/entities/generation-task";
import { cn } from "@/shared/lib/utils";

interface QueueStatsProps {
  counts: Pick<Record<TaskStatus, number>, "queued" | "running" | "done" | "failed">;
  className?: string;
}

const stats = [
  { key: "queued", label: "В очереди", dotClassName: "bg-[var(--c-fg-mute)]" },
  { key: "running", label: "Идёт", dotClassName: "bg-[var(--c-accent-2)]" },
  { key: "done", label: "Готово", dotClassName: "bg-emerald-400" },
  { key: "failed", label: "Ошибка", dotClassName: "bg-red-400" },
] as const;

export function QueueStats({ counts, className }: QueueStatsProps) {
  return (
    <section className={cn("grid grid-cols-2 gap-3 lg:grid-cols-4", className)}>
      {stats.map((stat) => (
        <article
          key={stat.key}
          className="min-h-[93px] rounded-[16px] border border-[var(--c-line)] bg-[var(--c-bg-1)] px-[18px] py-4"
        >
          <div className="flex items-center gap-2 text-[13px] text-[var(--c-fg-mute)]">
            <span className={cn("h-2 w-2 rounded-full", stat.dotClassName)} />
            <span>{stat.label}</span>
          </div>
          <div className="mt-2 font-mono text-3xl font-semibold leading-none text-[var(--c-fg)]">
            {counts[stat.key]}
          </div>
        </article>
      ))}
    </section>
  );
}
