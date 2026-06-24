import { useMemo } from "react";
import { generationTaskSeed, type GenerationTask, type GenType, type TaskStatus } from "@/entities/generation-task";
import { useQueueContext } from "./QueueProvider";
import {
  selectActiveTasks,
  selectAverageProgress,
  selectCounts,
  selectRunningTasks,
  selectVisibleTasks,
} from "./selectors";
import type { QueueFilters } from "./queueReducer";

export function useQueue() {
  const { state, dispatch, engine } = useQueueContext();

  const counts = useMemo(() => selectCounts(state.tasks), [state.tasks]);
  const activeTasks = useMemo(() => selectActiveTasks(state.tasks), [state.tasks]);
  const runningTasks = useMemo(() => selectRunningTasks(state.tasks), [state.tasks]);
  const averageProgress = useMemo(() => selectAverageProgress(state.tasks), [state.tasks]);
  const visibleTasks = useMemo(
    () => selectVisibleTasks(state.tasks, state.filters),
    [state.tasks, state.filters],
  );

  return {
    tasks: state.tasks,
    visibleTasks,
    counts,
    activeTasks,
    runningTasks,
    averageProgress,
    filters: state.filters,
    loading: state.loading,
    error: state.error,

    cancel(id: string) {
      engine?.cancelTask(id);
    },
    retry(id: string) {
      dispatch({ type: "RETRY", payload: { id } });
    },
    delete(id: string) {
      engine?.stopTimer(id);
      dispatch({ type: "DELETE", payload: { id } });
    },
    clearDone() {
      dispatch({ type: "CLEAR_DONE" });
    },
    retryInit() {
      dispatch({ type: "RETRY_INIT" });
    },
    resetToSeed() {
      engine?.destroy();
      const tasks = generationTaskSeed.map((t) =>
        t.status === "running" ? { ...t, status: "queued" as const, progress: 0 } : t,
      );
      dispatch({ type: "INITIALIZE", payload: tasks });
    },
    setFilterStatus(status: QueueFilters["status"] | TaskStatus) {
      dispatch({ type: "SET_FILTER_STATUS", payload: status as QueueFilters["status"] });
    },
    setFilterType(type: GenType | "all") {
      dispatch({ type: "SET_FILTER_TYPE", payload: type });
    },
    setSort(sort: QueueFilters["sort"]) {
      dispatch({ type: "SET_SORT", payload: sort });
    },
    setSearch(search: string) {
      dispatch({ type: "SET_SEARCH", payload: search });
    },
    restoreTasks(tasks: GenerationTask[]) {
      dispatch({ type: "RESTORE_TASKS", payload: tasks });
    },
  };
}