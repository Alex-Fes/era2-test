import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { GenerationTask } from "@/entities/generation-task";
import type { QueueAction } from "./queueReducer";
import { QueueEngine } from "./queueEngine";

function makeTask(overrides: Partial<GenerationTask> = {}): GenerationTask {
  return {
    id: "t1",
    type: "text",
    prompt: "test",
    model: "GPT-4o",
    status: "queued",
    progress: 0,
    createdAt: new Date().toISOString(),
    credits: 10,
    ...overrides,
  };
}

describe("QueueEngine", () => {
  let actions: QueueAction[];
  let engine: QueueEngine;

  beforeEach(() => {
    vi.useFakeTimers();
    actions = [];
    engine = new QueueEngine((action) => actions.push(action));
  });

  afterEach(() => {
    engine.destroy();
    vi.useRealTimers();
  });

  it("starts a queued task immediately on tick", () => {
    engine.tick([makeTask({ id: "t1", status: "queued" })]);
    expect(actions).toContainEqual({ type: "START", payload: { id: "t1" } });
  });

  it("enforces MAX_CONCURRENT = 2: does not start a third task", () => {
    const tasks = [
      makeTask({ id: "t1", status: "running" }),
      makeTask({ id: "t2", status: "running" }),
      makeTask({ id: "t3", status: "queued" }),
    ];
    engine.tick(tasks);
    const startActions = actions.filter((a) => a.type === "START");
    expect(startActions).toHaveLength(0);
  });

  it("starts up to 2 queued tasks when slots are free", () => {
    const tasks = [
      makeTask({ id: "t1", status: "queued", createdAt: "2026-01-01T00:00:00.000Z" }),
      makeTask({ id: "t2", status: "queued", createdAt: "2026-01-01T00:01:00.000Z" }),
      makeTask({ id: "t3", status: "queued", createdAt: "2026-01-01T00:02:00.000Z" }),
    ];
    engine.tick(tasks);
    const startActions = actions.filter((a) => a.type === "START");
    expect(startActions).toHaveLength(2);
  });

  it("starts tasks FIFO by createdAt", () => {
    const tasks = [
      makeTask({ id: "newer", status: "queued", createdAt: "2026-01-01T00:02:00.000Z" }),
      makeTask({ id: "oldest", status: "queued", createdAt: "2026-01-01T00:00:00.000Z" }),
      makeTask({ id: "middle", status: "queued", createdAt: "2026-01-01T00:01:00.000Z" }),
    ];
    engine.tick(tasks);
    const started = actions.filter((a) => a.type === "START").map((a) => (a as { type: "START"; payload: { id: string } }).payload.id);
    expect(started).toEqual(["oldest", "middle"]);
  });

  it("dispatches TICK actions as time passes", () => {
    engine.tick([makeTask({ id: "t1", status: "queued" })]);
    actions = [];
    vi.advanceTimersByTime(1500);
    const ticks = actions.filter((a) => a.type === "TICK");
    expect(ticks.length).toBeGreaterThan(0);
  });

  it("dispatches COMPLETE when progress reaches 100", () => {
    // Force willFail = false: needs value >= FAIL_PROBABILITY (0.15)
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    engine.tick([makeTask({ id: "t1", status: "queued", type: "text" })]);
    actions = [];
    // text duration is 8000ms — advance past it
    vi.advanceTimersByTime(10_000);
    const complete = actions.find((a) => a.type === "COMPLETE");
    expect(complete).toBeTruthy();
    vi.restoreAllMocks();
  });

  it("cancelTask stops ticks immediately and dispatches CANCEL", () => {
    engine.tick([makeTask({ id: "t1", status: "queued" })]);
    engine.cancelTask("t1");
    // CANCEL was already dispatched — verify it before resetting
    expect(actions).toContainEqual({ type: "CANCEL", payload: { id: "t1" } });
    actions = [];
    vi.advanceTimersByTime(2000);
    const ticks = actions.filter((a) => a.type === "TICK");
    expect(ticks).toHaveLength(0);
  });

  it("stopTimer prevents further ticks for that task", () => {
    engine.tick([makeTask({ id: "t1", status: "queued" })]);
    engine.stopTimer("t1");
    actions = [];
    vi.advanceTimersByTime(2000);
    const ticks = actions.filter((a) => a.type === "TICK");
    expect(ticks).toHaveLength(0);
  });

  it("destroy clears all timers", () => {
    engine.tick([
      makeTask({ id: "t1", status: "queued", createdAt: "2026-01-01T00:00:00.000Z" }),
      makeTask({ id: "t2", status: "queued", createdAt: "2026-01-01T00:01:00.000Z" }),
    ]);
    engine.destroy();
    actions = [];
    vi.advanceTimersByTime(5000);
    expect(actions.filter((a) => a.type === "TICK")).toHaveLength(0);
  });

  it("does not start a task already running (no duplicate timer)", () => {
    const task = makeTask({ id: "t1", status: "running" });
    engine.tick([makeTask({ id: "t1", status: "queued" })]);
    actions = [];
    // Simulate second tick with the task now running
    engine.tick([{ ...task, status: "running" }]);
    const starts = actions.filter((a) => a.type === "START");
    expect(starts).toHaveLength(0);
  });
});
