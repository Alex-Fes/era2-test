import { Download, MoreHorizontal, RefreshCw, X } from "lucide-react";
import type { ReactNode } from "react";
import type { TaskStatus } from "@/entities/generation-task";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { cn } from "@/shared/lib/utils";

interface TaskActionsProps {
  status: TaskStatus;
  onCancel?: () => void;
  onRetry?: () => void;
  onDelete?: () => void;
  className?: string;
}

function IconButton({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex h-[34px] w-[34px] items-center justify-center rounded-[8px] border border-[var(--c-line)] bg-[var(--c-bg-1)] text-[var(--c-fg-mute)] transition-colors hover:border-[var(--c-line-2)] hover:text-[var(--c-fg)] md:h-8 md:w-8"
    >
      {children}
    </button>
  );
}

export function TaskActions({ status, onCancel, onRetry, onDelete, className }: TaskActionsProps) {
  const primaryAction =
    status === "done" ? (
      <IconButton label="Скачать">
        <Download className="h-3.5 w-3.5" />
      </IconButton>
    ) : status === "failed" || status === "canceled" ? (
      <button
        type="button"
        aria-label="Повторить"
        onClick={onRetry}
        className="flex h-[34px] w-[34px] items-center justify-center rounded-[8px] border border-[var(--c-line)] bg-[var(--c-bg-1)] text-[var(--c-fg-mute)] transition-colors hover:border-[var(--c-line-2)] hover:text-[var(--c-fg)] md:h-8 md:w-8"
      >
        <RefreshCw className="h-3.5 w-3.5 text-[var(--c-accent-2)]" />
      </button>
    ) : (
      <button
        type="button"
        aria-label="Отменить"
        onClick={onCancel}
        className="flex h-[34px] w-[34px] items-center justify-center rounded-[8px] border border-[var(--c-line)] bg-[var(--c-bg-1)] text-[var(--c-fg-mute)] transition-colors hover:border-[var(--c-line-2)] hover:text-[var(--c-fg)] md:h-8 md:w-8"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    );

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      {primaryAction}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label="Дополнительные действия"
            className="flex h-[34px] w-[34px] items-center justify-center rounded-[8px] border border-[var(--c-line)] bg-[var(--c-bg-1)] text-[var(--c-fg-mute)] transition-colors hover:border-[var(--c-line-2)] hover:text-[var(--c-fg)] md:h-8 md:w-8"
          >
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="border-[var(--c-line)] bg-[var(--c-bg-2)]">
          <DropdownMenuItem onClick={onDelete}>Удалить</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
