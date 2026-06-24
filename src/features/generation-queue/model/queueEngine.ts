import type { GenerationTask } from "@/entities/generation-task";
import type { QueueAction } from "./queueReducer";

const MAX_CONCURRENT = 2;

const FAIL_PROBABILITY = 0.15;

const FAIL_MESSAGES = [
  "Недостаточно кредитов",
  "Превышено время ожидания",
  "Модель временно недоступна",
];

const TYPE_DURATION_MS: Record<string, number> = {
  text: 8_000,
  image: 12_000,
  audio: 20_000,
  video: 30_000,
};

const TICK_INTERVAL_MS = 500;

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

export class QueueEngine {
  private timers = new Map<string, ReturnType<typeof setInterval>>();
  private dispatch: (action: QueueAction) => void;
  private startedAt = new Map<string, number>();

  constructor(dispatch: (action: QueueAction) => void) {
    this.dispatch = dispatch;
  }

  tick(tasks: GenerationTask[]) {
    const running = tasks.filter((t) => t.status === "running");
    const queued = tasks
      .filter((t) => t.status === "queued")
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

    // Clean up stale timers BEFORE starting new ones.
    // runningIds is built from the current snapshot — tasks dispatched as START
    // this tick aren't in it yet, but they also don't have timers yet, so they
    // are safe: the loop only stops timers that are already in this.timers.
    const runningIds = new Set(running.map((t) => t.id));
    for (const [id] of this.timers) {
      if (!runningIds.has(id)) {
        this.stopTimer(id);
      }
    }

    // Start new tasks if slots are available
    const slots = MAX_CONCURRENT - running.length;
    for (let i = 0; i < slots && i < queued.length; i++) {
      this.startTask(queued[i]);
    }
  }

  private startTask(task: GenerationTask) {
    if (this.timers.has(task.id)) return;

    this.dispatch({ type: "START", payload: { id: task.id } });
    this.startedAt.set(task.id, Date.now());

    const duration = TYPE_DURATION_MS[task.type] ?? 10_000;
    const willFail = Math.random() < FAIL_PROBABILITY;
    const failAt = willFail ? Math.floor(randomBetween(20, 85)) : 101;

    const interval = setInterval(() => {
      const elapsed = Date.now() - (this.startedAt.get(task.id) ?? Date.now());
      const rawProgress = Math.min(100, Math.round((elapsed / duration) * 100));
      // Add small random jitter so ticks feel organic
      const progress = Math.min(100, rawProgress + Math.round(randomBetween(-1, 2)));

      if (willFail && progress >= failAt) {
        this.stopTimer(task.id);
        const msg = FAIL_MESSAGES[Math.floor(Math.random() * FAIL_MESSAGES.length)];
        this.dispatch({ type: "FAIL", payload: { id: task.id, error: msg } });
        return;
      }

      if (progress >= 100) {
        const startedAt = this.startedAt.get(task.id) ?? Date.now();
        this.stopTimer(task.id);
        const durationSeconds = Math.round((Date.now() - startedAt) / 1000);
        this.dispatch({ type: "COMPLETE", payload: { id: task.id, durationSeconds } });
        return;
      }

      this.dispatch({ type: "TICK", payload: { id: task.id, progress } });
    }, TICK_INTERVAL_MS);

    this.timers.set(task.id, interval);
  }

  stopTimer(id: string) {
    const timer = this.timers.get(id);
    if (timer !== undefined) {
      clearInterval(timer);
      this.timers.delete(id);
      this.startedAt.delete(id);
    }
  }

  cancelTask(id: string) {
    this.stopTimer(id);
    this.dispatch({ type: "CANCEL", payload: { id } });
  }

  destroy() {
    for (const [id] of this.timers) {
      this.stopTimer(id);
    }
  }
}