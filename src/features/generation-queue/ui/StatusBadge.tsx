import type { TaskStatus } from "@/entities/generation-task";
import { cn } from "@/shared/lib/utils";

const statusLabel: Record<TaskStatus, string> = {
  queued: "В очереди",
  running: "Идёт",
  done: "Готово",
  failed: "Ошибка",
  canceled: "Отменено",
};

const statusClassName: Record<TaskStatus, string> = {
  queued: "bg-[var(--c-bg-2)] text-[var(--c-fg-mute)]",
  running: "bg-[var(--c-accent-soft)] text-[var(--c-accent-2)]",
  done: "bg-emerald-500/15 text-emerald-400",
  failed: "bg-red-500/15 text-red-400",
  canceled: "bg-[var(--c-bg-2)] text-[var(--c-fg-low)]",
};

interface StatusBadgeProps {
  status: TaskStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex h-[26px] items-center rounded-[8px] px-2.5 text-xs font-medium",
        statusClassName[status],
        className,
      )}
    >
      {statusLabel[status]}
    </span>
  );
}
