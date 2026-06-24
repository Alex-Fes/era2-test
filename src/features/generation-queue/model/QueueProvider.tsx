import { createContext, useContext, useEffect, useReducer, useRef, type ReactNode } from "react";
import { generationTaskSeed } from "@/entities/generation-task";
import type { GenerationTask } from "@/entities/generation-task";
import { QueueEngine } from "./queueEngine";
import { initialState, queueReducer, type QueueAction, type QueueState } from "./queueReducer";

const STORAGE_KEY = "era2:generation-queue:v1";
const INIT_DELAY_MS = 600;
const INIT_FAIL_PROBABILITY = 0.05;

interface QueueContextValue {
  state: QueueState;
  dispatch: (action: QueueAction) => void;
  engine: QueueEngine | null;
}

const QueueContext = createContext<QueueContextValue | null>(null);

function loadFromStorage(): GenerationTask[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: GenerationTask[] = JSON.parse(raw);
    // Return null for empty arrays so the seed is used instead
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    // Restore running tasks as queued — client-side state cannot be safely resumed
    return parsed.map((t) => (t.status === "running" ? { ...t, status: "queued", progress: 0 } : t));
  } catch {
    return null;
  }
}

function saveToStorage(tasks: GenerationTask[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Storage might be full or unavailable — silently ignore
  }
}

export function QueueProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(queueReducer, initialState);
  const engineRef = useRef<QueueEngine | null>(null);

  // Initialize engine once
  if (engineRef.current === null) {
    console.log("QueueProvider: initializing QueueEngine");
    engineRef.current = new QueueEngine(dispatch);
  }

  // Simulate initial load
  useEffect(() => {
    const timer = setTimeout(() => {
      if (Math.random() < INIT_FAIL_PROBABILITY) {
        dispatch({ type: "INIT_ERROR", payload: "Не удалось загрузить очередь. Проверьте соединение." });
        return;
      }
      const saved = loadFromStorage();
      // Normalize: engine always starts tasks from queued state, never mid-run
      const normalize = (list: GenerationTask[]) =>
        list.map((t) => (t.status === "running" ? { ...t, status: "queued" as const, progress: 0 } : t));
      dispatch({ type: "INITIALIZE", payload: normalize(saved ?? generationTaskSeed) });
    }, INIT_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  // Re-initialize on retry
  useEffect(() => {
    if (!state.loading || state.error !== null) return;
    // Already handled by init effect on mount; this handles RETRY_INIT
    const isRetry = !state.loading && state.error === null;
    if (!isRetry) return;
  }, [state.loading, state.error]);

  // Handle retry
  const retryInitRef = useRef(false);
  useEffect(() => {
    if (state.loading && retryInitRef.current) {
      retryInitRef.current = false;
      const timer = setTimeout(() => {
        const saved = loadFromStorage();
        const normalize = (list: GenerationTask[]) =>
          list.map((t) => (t.status === "running" ? { ...t, status: "queued" as const, progress: 0 } : t));
        dispatch({ type: "INITIALIZE", payload: normalize(saved ?? generationTaskSeed) });
      }, INIT_DELAY_MS);
      return () => clearTimeout(timer);
    }
  }, [state.loading]);

  // Override dispatch to track retries
  const wrappedDispatch = (action: QueueAction) => {
    if (action.type === "RETRY_INIT") {
      retryInitRef.current = true;
    }
    dispatch(action);
  };

  // Run engine tick whenever tasks change
  useEffect(() => {
    if (!state.loading && engineRef.current) {
      engineRef.current.tick(state.tasks);
    }
  }, [state.tasks, state.loading]);

  // Persist tasks to localStorage
  useEffect(() => {
    if (!state.loading) {
      saveToStorage(state.tasks);
    }
  }, [state.tasks, state.loading]);

  // Cleanup engine on unmount
  useEffect(() => {
    return () => {
      engineRef.current?.destroy();
    };
  }, []);

  return (
    <QueueContext.Provider value={{ state, dispatch: wrappedDispatch, engine: engineRef.current }}>
      {children}
    </QueueContext.Provider>
  );
}

export function useQueueContext(): QueueContextValue {
  const ctx = useContext(QueueContext);
  if (!ctx) throw new Error("useQueueContext must be used inside QueueProvider");
  return ctx;
}