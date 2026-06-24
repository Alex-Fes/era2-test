import { FileText, Image, Music, Video } from "lucide-react";
import type { ComponentType } from "react";
import type { GenerationTask, GenType } from "@/entities/generation-task";
import { cn } from "@/shared/lib/utils";
import { formatCredits, formatDuration, formatEta } from "../lib/formatEta";
import { ProgressBar } from "./ProgressBar";
import { StatusBadge } from "./StatusBadge";
import { TaskActions } from "./TaskActions";

interface TaskCardProps {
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

export function TaskCard({ task, onCancel, onRetry, onDelete }: TaskCardProps) {
  const Icon = typeIcon[task.type];
  const isRunning = task.status === "running";

  return (
    <article
      className={cn(
        "rounded-[16px] border bg-[var(--c-bg-1)] p-3.5 md:hidden",
        isRunning ? "border-[rgba(232,84,32,0.35)]" : "border-[var(--c-line)]",
      )}
    >
      <div className="flex items-start gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] bg-gradient-to-br from-[#3a1a0a] to-[var(--c-bg-2)] text-[var(--c-accent-2)]">
          <Icon className="h-[18px] w-[18px]" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 text-sm font-medium leading-5 text-[var(--c-fg)]">
            {task.prompt}
          </h3>
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-[var(--c-fg-mute)]">
            <span className="inline-flex h-[22px] max-w-full items-center gap-1.5 rounded-full bg-[var(--c-bg-2)] px-2 font-mono text-[12px] text-[var(--c-fg-dim)]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--c-accent)]" />
              <span className="truncate">{task.model}</span>
            </span>
            <span className={cn("min-w-0", task.status === "failed" && "text-red-300/80")}>
              {getMeta(task)}
            </span>
          </div>
        </div>
      </div>

      {isRunning && (
        <>
          <div className="mt-3">
            <ProgressBar value={task.progress} />
          </div>
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <StatusBadge status={task.status} />
              <span className="font-mono text-xs font-medium text-[var(--c-accent-2)]">
                {task.progress}%
              </span>
            </div>
            <TaskActions status={task.status} onCancel={onCancel} onRetry={onRetry} onDelete={onDelete} />
          </div>
        </>
      )}

      {!isRunning && (
        <div className="mt-3 flex items-center justify-between gap-3">
          <StatusBadge status={task.status} />
          <TaskActions status={task.status} onCancel={onCancel} onRetry={onRetry} onDelete={onDelete} />
        </div>
      )}
    </article>
  );
}
