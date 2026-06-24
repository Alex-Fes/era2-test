import { useMemo } from "react";
import { generationTaskSeed, type TaskStatus } from "@/entities/generation-task";
import {
  EmptyState,
  QueueStats,
  QueueToolbar,
  TaskCard,
  TaskRow,
} from "@/features/generation-queue";
import { Button } from "@/shared/ui/button";

function getCounts() {
  const counts: Pick<Record<TaskStatus, number>, "queued" | "running" | "done" | "failed"> = {
    queued: 0,
    running: 0,
    done: 0,
    failed: 0,
  };

  for (const task of generationTaskSeed) {
    if (task.status in counts) {
      counts[task.status as keyof typeof counts] += 1;
    }
  }

  return counts;
}

export function GenerationQueue() {
  const counts = useMemo(() => getCounts(), []);
  const hasTasks = generationTaskSeed.length > 0;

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
          <Button
            type="button"
            variant="outline"
            className="hidden h-10 w-fit rounded-full border-[var(--c-line)] px-4 text-sm text-[var(--c-fg-dim)] sm:inline-flex"
          >
            Очистить готовые
          </Button>
        </div>
        <Button
          type="button"
          variant="outline"
          className="h-10 w-full rounded-full border-[var(--c-line)] text-sm text-[var(--c-fg-dim)] sm:hidden"
        >
          Очистить готовые
        </Button>

        <QueueStats counts={counts} />
        <QueueToolbar />

        {hasTasks ? (
          <div className="space-y-2.5">
            {generationTaskSeed.slice(0, 6).map((task) => (
              <div key={task.id}>
                <TaskRow task={task} />
                <TaskCard task={task} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  );
}
