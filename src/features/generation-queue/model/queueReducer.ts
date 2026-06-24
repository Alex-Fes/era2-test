import type { GenerationTask, GenType, TaskStatus } from "@/entities/generation-task";

export interface QueueFilters {
  status: TaskStatus | "all";
  type: GenType | "all";
  sort: "newest" | "oldest";
  search: string;
}

export interface QueueState {
  tasks: GenerationTask[];
  filters: QueueFilters;
  loading: boolean;
  error: string | null;
}

export type QueueAction =
  | { type: "INITIALIZE"; payload: GenerationTask[] }
  | { type: "INIT_ERROR"; payload: string }
  | { type: "RETRY_INIT" }
  | { type: "TICK"; payload: { id: string; progress: number } }
  | { type: "COMPLETE"; payload: { id: string; durationSeconds: number } }
  | { type: "FAIL"; payload: { id: string; error: string } }
  | { type: "START"; payload: { id: string } }
  | { type: "CANCEL"; payload: { id: string } }
  | { type: "RETRY"; payload: { id: string } }
  | { type: "DELETE"; payload: { id: string } }
  | { type: "CLEAR_DONE" }
  | { type: "SET_FILTER_STATUS"; payload: QueueFilters["status"] }
  | { type: "SET_FILTER_TYPE"; payload: QueueFilters["type"] }
  | { type: "SET_SORT"; payload: QueueFilters["sort"] }
  | { type: "SET_SEARCH"; payload: string }
  | { type: "RESTORE_TASKS"; payload: GenerationTask[] };

export const initialState: QueueState = {
  tasks: [],
  filters: { status: "all", type: "all", sort: "newest", search: "" },
  loading: true,
  error: null,
};

export function queueReducer(state: QueueState, action: QueueAction): QueueState {
  switch (action.type) {
    case "INITIALIZE":
      return { ...state, tasks: action.payload, loading: false, error: null };

    case "INIT_ERROR":
      return { ...state, loading: false, error: action.payload };

    case "RETRY_INIT":
      return { ...state, loading: true, error: null };

    case "TICK":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id && t.status === "running"
            ? { ...t, progress: action.payload.progress }
            : t,
        ),
      };

    case "START":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id && t.status === "queued"
            ? { ...t, status: "running", progress: 0, queuePosition: undefined }
            : t,
        ),
      };

    case "COMPLETE":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id && t.status === "running"
            ? {
                ...t,
                status: "done",
                progress: 100,
                durationSeconds: action.payload.durationSeconds,
                etaSeconds: undefined,
              }
            : t,
        ),
      };

    case "FAIL":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id && t.status === "running"
            ? { ...t, status: "failed", error: action.payload.error }
            : t,
        ),
      };

    case "CANCEL":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id && (t.status === "running" || t.status === "queued")
            ? { ...t, status: "canceled", progress: 0 }
            : t,
        ),
      };

    case "RETRY":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload.id && (t.status === "failed" || t.status === "canceled")
            ? {
                ...t,
                status: "queued",
                progress: 0,
                error: undefined,
                createdAt: new Date().toISOString(),
              }
            : t,
        ),
      };

    case "DELETE":
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.payload.id) };

    case "CLEAR_DONE":
      return { ...state, tasks: state.tasks.filter((t) => t.status !== "done") };

    case "SET_FILTER_STATUS":
      return { ...state, filters: { ...state.filters, status: action.payload } };

    case "SET_FILTER_TYPE":
      return { ...state, filters: { ...state.filters, type: action.payload } };

    case "SET_SORT":
      return { ...state, filters: { ...state.filters, sort: action.payload } };

    case "SET_SEARCH":
      return { ...state, filters: { ...state.filters, search: action.payload } };

    case "RESTORE_TASKS": {
      const existingIds = new Set(state.tasks.map((t) => t.id));
      const toRestore = action.payload.filter((t) => !existingIds.has(t.id));
      return { ...state, tasks: [...state.tasks, ...toRestore] };
    }

    default:
      return state;
  }
}