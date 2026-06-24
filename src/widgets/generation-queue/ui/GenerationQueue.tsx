import { RotateCcw, Undo2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { GenerationTask } from "@/entities/generation-task";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  QueueStats,
  QueueToolbar,
  TaskCard,
  TaskRow,
  useQueue,
} from "@/features/generation-queue";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";

const UNDO_TIMEOUT_MS = 5000;

interface UndoPending {
  label: string;
  tasks: GenerationTask[];
}

export function GenerationQueue() {
  const queue = useQueue();
  const {
    counts,
    visibleTasks,
    tasks,
    filters,
    loading,
    error,
    cancel,
    retry,
    delete: deleteTask,
    clearDone,
    retryInit,
    resetToSeed,
    restoreTasks,
    setFilterStatus,
    setFilterType,
    setSort,
    setSearch,
  } = queue;

  const [undoPending, setUndoPending] = useState<UndoPending | null>(null);
  const undoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function scheduleUndo(pending: UndoPending) {
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setUndoPending(pending);
    undoTimerRef.current = setTimeout(() => setUndoPending(null), UNDO_TIMEOUT_MS);
  }

  function handleUndo() {
    if (!undoPending) return;
    restoreTasks(undoPending.tasks);
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setUndoPending(null);
  }

  function handleDelete(task: GenerationTask) {
    deleteTask(task.id);
    scheduleUndo({ label: `Задача удалена`, tasks: [task] });
  }

  function handleClearDone() {
    const done = tasks.filter((t) => t.status === "done");
    if (done.length === 0) return;
    clearDone();
    scheduleUndo({ label: `Удалено готовых: ${done.length}`, tasks: done });
  }

  useEffect(() => {
    return () => {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-var(--header-height,64px))] bg-[var(--c-bg)]">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 pb-12 pt-6 md:gap-6 md:px-8 md:pb-20 md:pt-10 lg:px-20 xl:px-40">
          <LoadingState />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[calc(100vh-var(--header-height,64px))] bg-[var(--c-bg)]">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 pb-12 pt-6 md:gap-6 md:px-8 md:pb-20 md:pt-10 lg:px-20 xl:px-40">
          <ErrorState onRetry={retryInit} />
        </div>
      </div>
    );
  }

  const hasTasks = tasks.length > 0;
  const hasVisibleTasks = visibleTasks.length > 0;
  const isFiltered = filters.status !== "all" || filters.type !== "all" || filters.search.trim() !== "";

  return (
    <div className="min-h-[calc(100vh-var(--header-height,64px))] bg-[var(--c-bg)]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 pb-12 pt-6 md:gap-6 md:px-8 md:pb-20 md:pt-10 lg:px-20 xl:px-40">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-[26px] font-bold leading-tight tracking-normal text-[var(--c-fg)] md:text-[30px]">
              Очередь генераций
            </h1>
            <p className="mt-1 text-sm text-[var(--c-fg-mute)] md:text-[15px]">
              Все ваши задачи в реальном времени
            </p>
          </div>
          <div className="hidden items-center gap-2 sm:flex">
            <Button
              type="button"
              variant="outline"
              onClick={resetToSeed}
              className="h-10 w-fit rounded-full border-[var(--c-line)] px-4 text-sm text-[var(--c-fg-dim)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Демо
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleClearDone}
              disabled={counts.done === 0}
              className="h-10 w-fit rounded-full border-[var(--c-line)] px-4 text-sm text-[var(--c-fg-dim)]"
            >
              Очистить готовые
            </Button>
          </div>
        </div>
        <div className="flex gap-2 sm:hidden">
          <Button
            type="button"
            variant="outline"
            onClick={resetToSeed}
            className="h-10 flex-1 rounded-full border-[var(--c-line)] text-sm text-[var(--c-fg-dim)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Демо
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleClearDone}
            disabled={counts.done === 0}
            className="h-10 flex-1 rounded-full border-[var(--c-line)] text-sm text-[var(--c-fg-dim)]"
          >
            Очистить готовые
          </Button>
        </div>

        <QueueStats counts={counts} />
        <QueueToolbar
          filters={filters}
          onFilterStatus={setFilterStatus}
          onFilterType={setFilterType}
          onSort={setSort}
          onSearch={setSearch}
        />

        {!hasTasks ? (
          <EmptyState onReset={resetToSeed} />
        ) : !hasVisibleTasks ? (
          <EmptyState filtered={isFiltered} />
        ) : (
          <div className="space-y-2.5">
            {visibleTasks.map((task) => (
              <div key={task.id}>
                <TaskRow
                  task={task}
                  onCancel={() => cancel(task.id)}
                  onRetry={() => retry(task.id)}
                  onDelete={() => handleDelete(task)}
                />
                <TaskCard
                  task={task}
                  onCancel={() => cancel(task.id)}
                  onRetry={() => retry(task.id)}
                  onDelete={() => handleDelete(task)}
                />
              </div>
            ))}
          </div>
        )}

        {/* Undo toast */}
        <div
          aria-live="polite"
          aria-atomic="true"
          className={cn(
            "fixed bottom-6 left-1/2 z-50 flex w-max -translate-x-1/2 items-center gap-3 rounded-full border border-[var(--c-line-2)] bg-[var(--c-bg-2)] px-4 py-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.4)] transition-all duration-300 motion-reduce:transition-none",
            undoPending
              ? "translate-y-0 opacity-100"
              : "pointer-events-none translate-y-3 opacity-0",
          )}
        >
          <span className="whitespace-nowrap text-[13px] text-[var(--c-fg-dim)]">{undoPending?.label}</span>
          <button
            type="button"
            onClick={handleUndo}
            className="flex items-center gap-1.5 rounded-full bg-[var(--c-bg-3)] px-3 py-1 text-[12px] font-medium text-[var(--c-fg)] transition-colors hover:bg-[var(--c-line-2)]"
          >
            <Undo2 className="h-3 w-3" />
            Отменить
          </button>
        </div>
      </div>
    </div>
  );
}
