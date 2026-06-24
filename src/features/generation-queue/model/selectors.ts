import type { GenerationTask, TaskStatus } from "@/entities/generation-task";
import type { QueueFilters, QueueState } from "./queueReducer";

export interface QueueCounts {
  queued: number;
  running: number;
  done: number;
  failed: number;
}

export function selectCounts(tasks: GenerationTask[]): QueueCounts {
  const counts: QueueCounts = { queued: 0, running: 0, done: 0, failed: 0 };
  for (const t of tasks) {
    if (t.status in counts) counts[t.status as keyof QueueCounts] += 1;
  }
  return counts;
}

export function selectActiveTasks(tasks: GenerationTask[]): GenerationTask[] {
  return tasks.filter((t) => t.status === "running" || t.status === "queued");
}

export function selectRunningTasks(tasks: GenerationTask[]): GenerationTask[] {
  return tasks.filter((t) => t.status === "running");
}

export function selectQueuedTasks(tasks: GenerationTask[]): GenerationTask[] {
  return tasks
    .filter((t) => t.status === "queued")
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
}

export function selectAverageProgress(tasks: GenerationTask[]): number {
  const active = tasks.filter((t) => t.status === "running" || t.status === "queued");
  if (active.length === 0) return 0;
  const sum = active.reduce((acc, t) => acc + t.progress, 0);
  return Math.round(sum / active.length);
}

export function selectVisibleTasks(tasks: GenerationTask[], filters: QueueFilters): GenerationTask[] {
  let result = tasks;

  if (filters.status !== "all") {
    result = result.filter((t) => t.status === (filters.status as TaskStatus));
  }

  if (filters.type !== "all") {
    result = result.filter((t) => t.type === filters.type);
  }

  if (filters.search.trim()) {
    const q = filters.search.trim().toLowerCase();
    result = result.filter((t) => t.prompt.toLowerCase().includes(q));
  }

  result = [...result].sort((a, b) => {
    const diff = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    return filters.sort === "newest" ? diff : -diff;
  });

  return result;
}

export function selectQueuePositions(state: QueueState): QueueState {
  let pos = 1;
  const tasks = state.tasks.map((t) => {
    if (t.status === "queued") {
      return { ...t, queuePosition: pos++ };
    }
    return t;
  });
  return { ...state, tasks };
}