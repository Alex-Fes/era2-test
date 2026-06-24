import { FileText, Image, Music, Video } from "lucide-react";
import type { ComponentType } from "react";
import type { GenerationTask, GenType } from "@/entities/generation-task";
import { cn } from "@/shared/lib/utils";
import { formatCredits, formatDuration, formatEta } from "../lib/formatEta";
import { ProgressBar } from "./ProgressBar";
import { StatusBadge } from "./StatusBadge";
import { TaskActions } from "./TaskActions";

interface TaskRowProps {
  task: GenerationTask;
  onCancel?: () => void;
  onRetry?: () => void;
  onDelete?: () => void;
}

const typeIcon: Record<GenType, ComponentType<{ className?: string }>> = {
  text: FileText,
  image: Image,
  video: Video,
  audio: Music,
};

function getMeta(task: GenerationTask): string {
  if (task.status === "queued" && task.queuePosition) return `позиция ${task.queuePosition} в очереди · ${formatCredits(task.credits)}`;
  if (task.status === "done") return `${formatDuration(task.durationSeconds)} · ${formatCredits(task.credits)}`;
  if (task.status === "failed" && task.error) return task.error;
  if (task.status === "canceled") return "отменено пользователем";
  return `${formatEta(task.etaSeconds)} · ${formatCredits(task.credits)}`;
}

export function TaskRow({ task, onCancel, onRetry, onDelete }: TaskRowProps) {
  const Icon = typeIcon[task.type];
  const isRunning = task.status === "running";

  return (
    <article
      className={cn(
        "hidden min-h-[84px] items-center gap-4 rounded-[16px] border bg-[var(--c-bg-1)] px-4 py-3.5 md:flex",
        isRunning ? "border-[rgba(232,84,32,0.35)]" : "border-[var(--c-line)]",
      )}
    >
      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#3a1a0a] to-[var(--c-bg-2)] text-[var(--c-accent-2)]">
        <Icon className="h-5 w-5" />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[15px] font-medium leading-5 text-[var(--c-fg)]">
          {task.prompt}
        </h3>
        <div className="mt-[7px] flex min-w-0 items-center gap-2 text-xs text-[var(--c-fg-mute)]">
          <span className="inline-flex h-[22px] max-w-[180px] items-center gap-1.5 rounded-full bg-[var(--c-bg-2)] px-2 font-mono text-[12px] text-[var(--c-fg-dim)]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--c-accent)]" />
            <span className="truncate">{task.model}</span>
          </span>
          <span className="text-[var(--c-fg-low)]">·</span>
          <span className={cn("truncate", task.status === "failed" && "text-red-300/80")}>
            {getMeta(task)}
          </span>
        </div>
        {isRunning && <ProgressBar value={task.progress} className="mt-[7px]" />}
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {isRunning && (
          <span className="font-mono text-[13px] font-medium text-[var(--c-accent-2)]">
            {task.progress}%
          </span>
        )}
        <StatusBadge status={task.status} />
        <TaskActions status={task.status} onCancel={onCancel} onRetry={onRetry} onDelete={onDelete} />
      </div>
    </article>
  );
}
