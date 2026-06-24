import { RotateCcw } from "lucide-react";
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
    setFilterStatus,
    setSort,
    setSearch,
  } = queue;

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
  const isFiltered = filters.status !== "all" || filters.search.trim() !== "";

  return (
    <div className="min-h-[calc(100vh-var(--header-height,64px))] bg-[var(--c-bg)]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5 px-4 pb-12 pt-6 md:gap-6 md:px-8 md:pb-20 md:pt-10 lg:px-20 xl:px-40">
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
              onClick={clearDone}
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
            onClick={clearDone}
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
                  onDelete={() => deleteTask(task.id)}
                />
                <TaskCard
                  task={task}
                  onCancel={() => cancel(task.id)}
                  onRetry={() => retry(task.id)}
                  onDelete={() => deleteTask(task.id)}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}