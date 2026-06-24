import { describe, expect, it } from "vitest";
import type { GenerationTask } from "@/entities/generation-task";
import { initialState, queueReducer } from "./queueReducer";

function makeTask(overrides: Partial<GenerationTask> = {}): GenerationTask {
  return {
    id: "t1",
    type: "text",
    prompt: "test prompt",
    model: "GPT-4o",
    status: "queued",
    progress: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    credits: 10,
    ...overrides,
  };
}

const withTasks = (tasks: GenerationTask[]) => ({ ...initialState, tasks, loading: false });

describe("queueReducer — status transitions", () => {
  it("INITIALIZE sets tasks and clears loading", () => {
    const tasks = [makeTask()];
    const next = queueReducer(initialState, { type: "INITIALIZE", payload: tasks });
    expect(next.tasks).toEqual(tasks);
    expect(next.loading).toBe(false);
    expect(next.error).toBeNull();
  });

  it("INIT_ERROR sets error and clears loading", () => {
    const next = queueReducer(initialState, { type: "INIT_ERROR", payload: "oops" });
    expect(next.error).toBe("oops");
    expect(next.loading).toBe(false);
  });

  it("RETRY_INIT resets loading and clears error", () => {
    const state = { ...initialState, loading: false, error: "oops" };
    const next = queueReducer(state, { type: "RETRY_INIT" });
    expect(next.loading).toBe(true);
    expect(next.error).toBeNull();
  });

  it("START transitions queued → running", () => {
    const state = withTasks([makeTask({ id: "t1", status: "queued" })]);
    const next = queueReducer(state, { type: "START", payload: { id: "t1" } });
    expect(next.tasks[0].status).toBe("running");
    expect(next.tasks[0].progress).toBe(0);
    expect(next.tasks[0].queuePosition).toBeUndefined();
  });

  it("START ignores non-queued tasks", () => {
    const state = withTasks([makeTask({ id: "t1", status: "running", progress: 50 })]);
    const next = queueReducer(state, { type: "START", payload: { id: "t1" } });
    expect(next.tasks[0].status).toBe("running");
    expect(next.tasks[0].progress).toBe(50);
  });

  it("TICK updates progress only for running tasks", () => {
    const state = withTasks([makeTask({ id: "t1", status: "running", progress: 10 })]);
    const next = queueReducer(state, { type: "TICK", payload: { id: "t1", progress: 55 } });
    expect(next.tasks[0].progress).toBe(55);
  });

  it("TICK ignores non-running tasks", () => {
    const state = withTasks([makeTask({ id: "t1", status: "queued", progress: 0 })]);
    const next = queueReducer(state, { type: "TICK", payload: { id: "t1", progress: 55 } });
    expect(next.tasks[0].progress).toBe(0);
  });

  it("COMPLETE transitions running → done", () => {
    const state = withTasks([makeTask({ id: "t1", status: "running", progress: 80 })]);
    const next = queueReducer(state, { type: "COMPLETE", payload: { id: "t1", durationSeconds: 12 } });
    expect(next.tasks[0].status).toBe("done");
    expect(next.tasks[0].progress).toBe(100);
    expect(next.tasks[0].durationSeconds).toBe(12);
    expect(next.tasks[0].etaSeconds).toBeUndefined();
  });

  it("FAIL transitions running → failed with error", () => {
    const state = withTasks([makeTask({ id: "t1", status: "running" })]);
    const next = queueReducer(state, { type: "FAIL", payload: { id: "t1", error: "Нет кредитов" } });
    expect(next.tasks[0].status).toBe("failed");
    expect(next.tasks[0].error).toBe("Нет кредитов");
  });

  it("CANCEL transitions running → canceled", () => {
    const state = withTasks([makeTask({ id: "t1", status: "running", progress: 40 })]);
    const next = queueReducer(state, { type: "CANCEL", payload: { id: "t1" } });
    expect(next.tasks[0].status).toBe("canceled");
    expect(next.tasks[0].progress).toBe(0);
  });

  it("CANCEL transitions queued → canceled", () => {
    const state = withTasks([makeTask({ id: "t1", status: "queued" })]);
    const next = queueReducer(state, { type: "CANCEL", payload: { id: "t1" } });
    expect(next.tasks[0].status).toBe("canceled");
  });

  it("RETRY transitions failed → queued and resets progress", () => {
    const state = withTasks([makeTask({ id: "t1", status: "failed", progress: 30, error: "err" })]);
    const next = queueReducer(state, { type: "RETRY", payload: { id: "t1" } });
    expect(next.tasks[0].status).toBe("queued");
    expect(next.tasks[0].progress).toBe(0);
    expect(next.tasks[0].error).toBeUndefined();
  });

  it("RETRY transitions canceled → queued", () => {
    const state = withTasks([makeTask({ id: "t1", status: "canceled" })]);
    const next = queueReducer(state, { type: "RETRY", payload: { id: "t1" } });
    expect(next.tasks[0].status).toBe("queued");
  });

  it("DELETE removes the task", () => {
    const state = withTasks([makeTask({ id: "t1" }), makeTask({ id: "t2" })]);
    const next = queueReducer(state, { type: "DELETE", payload: { id: "t1" } });
    expect(next.tasks).toHaveLength(1);
    expect(next.tasks[0].id).toBe("t2");
  });

  it("CLEAR_DONE removes only done tasks", () => {
    const state = withTasks([
      makeTask({ id: "t1", status: "done" }),
      makeTask({ id: "t2", status: "queued" }),
      makeTask({ id: "t3", status: "done" }),
    ]);
    const next = queueReducer(state, { type: "CLEAR_DONE" });
    expect(next.tasks).toHaveLength(1);
    expect(next.tasks[0].id).toBe("t2");
  });

  it("RESTORE_TASKS merges tasks back without duplicates", () => {
    const existing = makeTask({ id: "t1", status: "queued" });
    const restored = makeTask({ id: "t2", status: "done" });
    const state = withTasks([existing]);
    const next = queueReducer(state, { type: "RESTORE_TASKS", payload: [existing, restored] });
    expect(next.tasks).toHaveLength(2);
    expect(next.tasks.find((t) => t.id === "t1")).toBeTruthy();
    expect(next.tasks.find((t) => t.id === "t2")).toBeTruthy();
  });
});

describe("queueReducer — filters", () => {
  it("SET_FILTER_STATUS updates status filter", () => {
    const next = queueReducer(initialState, { type: "SET_FILTER_STATUS", payload: "running" });
    expect(next.filters.status).toBe("running");
  });

  it("SET_FILTER_TYPE updates type filter", () => {
    const next = queueReducer(initialState, { type: "SET_FILTER_TYPE", payload: "video" });
    expect(next.filters.type).toBe("video");
  });

  it("SET_SORT updates sort", () => {
    const next = queueReducer(initialState, { type: "SET_SORT", payload: "oldest" });
    expect(next.filters.sort).toBe("oldest");
  });

  it("SET_SEARCH updates search", () => {
    const next = queueReducer(initialState, { type: "SET_SEARCH", payload: "кот" });
    expect(next.filters.search).toBe("кот");
  });
});
