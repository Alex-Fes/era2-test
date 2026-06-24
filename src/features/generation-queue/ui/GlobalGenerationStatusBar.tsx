import { ArrowRight, ChevronDown, FileText, Image, Music, Video } from "lucide-react";
import type { ComponentType } from "react";
import { useEffect, useState } from "react";
import { generationTaskSeed } from "@/entities/generation-task";
import type { GenerationTask, GenType } from "@/entities/generation-task";
import { useLocation, useNavigate } from "@/shared/routing";
import { ProgressBar } from "./ProgressBar";

interface GlobalGenerationStatusBarProps {
  tasks?: GenerationTask[];
  defaultCollapsed?: boolean;
}

const typeLabel: Record<GenType, string> = {
  text: "Генерация текста",
  image: "Генерация изображения",
  video: "Генерация видео",
  audio: "Генерация аудио",
};

const typeIcon: Record<GenType, ComponentType<{ className?: string }>> = {
  text: FileText,
  image: Image,
  video: Video,
  audio: Music,
};

function getActiveTasks(tasks: GenerationTask[]) {
  return tasks.filter((task) => task.status === "running" || task.status === "queued");
}

function getAverageProgress(tasks: GenerationTask[]) {
  if (tasks.length === 0) return 0;
  const total = tasks.reduce((sum, task) => sum + task.progress, 0);
  return Math.round(total / tasks.length);
}

function getShortPrompt(prompt: string) {
  return prompt.length > 28 ? `${prompt.slice(0, 28).trim()}...` : prompt;
}

function getGenerationLabel(count: number) {
  const mod10 = count % 10;
  const mod100 = count % 100;
  const word =
    mod10 === 1 && mod100 !== 11
      ? "генерация"
      : mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)
        ? "генерации"
        : "генераций";

  return `${count} ${word}`;
}

function GenerationProgressMark({ size = 18, compact = false }: { size?: 16 | 18; compact?: boolean }) {
  return (
    <span
      className="relative flex shrink-0 items-center justify-center text-[9px] font-bold text-[var(--c-accent-2)]"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 40 40">
        <circle
          cx="20"
          cy="20"
          r="17"
          fill="none"
          stroke="var(--c-line-2)"
          strokeWidth="2"
        />
        <circle
          cx="20"
          cy="20"
          r="17"
          fill="none"
          stroke="var(--c-accent)"
          strokeDasharray="107"
          strokeLinecap="round"
          strokeWidth="2"
          className="animate-progress-ring"
        />
      </svg>
      {!compact && "E"}
    </span>
  );
}

function MiniTaskRow({ task }: { task: GenerationTask }) {
  const Icon = typeIcon[task.type];
  const isQueued = task.status === "queued";

  return (
    <div className="flex h-7 min-w-0 items-center gap-2.5">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[8px] bg-gradient-to-br from-[#3a1a0a] to-[var(--c-bg-2)] text-[var(--c-accent-2)]">
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[12px] leading-4 text-[var(--c-fg-dim)]">
          {getShortPrompt(task.prompt)}
        </p>
        {!isQueued && <ProgressBar value={task.progress} className="mt-1 h-1" />}
      </div>
      <span className="shrink-0 font-mono text-[11px] font-medium leading-[14px] text-[var(--c-accent-2)]">
        {isQueued ? "в очереди" : `${task.progress}%`}
      </span>
    </div>
  );
}

export function GlobalGenerationStatusBar({
  tasks = generationTaskSeed,
  defaultCollapsed = false,
}: GlobalGenerationStatusBarProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const location = useLocation();
  const navigate = useNavigate();
  const activeTasks = getActiveTasks(tasks);
  const hasMultipleTasks = activeTasks.length > 1;
  const isWorkspaceMobileTarget = ["/text", "/design", "/video", "/audio", "/create"].includes(
    location.pathname,
  );

  useEffect(() => {
    const root = document.documentElement;

    if (activeTasks.length === 0) {
      root.style.removeProperty("--generation-statusbar-reserve");
      root.style.removeProperty("--generation-statusbar-mobile-reserve");
      root.style.removeProperty("--generation-statusbar-mobile-bottom");
      root.classList.remove("has-generation-statusbar");
      return;
    }

    const reserve = collapsed ? "61px" : hasMultipleTasks ? "235px" : "136px";
    const mobileReserve = collapsed ? "61px" : hasMultipleTasks ? "63px" : "136px";
    root.style.setProperty("--generation-statusbar-reserve", reserve);
    root.style.setProperty("--generation-statusbar-mobile-reserve", mobileReserve);
    root.classList.add("has-generation-statusbar");

    return () => {
      root.style.removeProperty("--generation-statusbar-reserve");
      root.style.removeProperty("--generation-statusbar-mobile-reserve");
      root.classList.remove("has-generation-statusbar");
    };
  }, [activeTasks.length, collapsed, hasMultipleTasks]);

  // On mobile workspace pages the composer is a sticky bottom panel of varying
  // height (its textarea auto-resizes). Track it so the status bar floats just
  // above the composer instead of overlapping it. Falls back to a 12px offset.
  useEffect(() => {
    const root = document.documentElement;
    const gap = 12;

    if (!isWorkspaceMobileTarget || activeTasks.length === 0) {
      root.style.removeProperty("--generation-statusbar-mobile-bottom");
      return;
    }

    const composer = document.querySelector<HTMLElement>("[data-workspace-composer]");
    const apply = () => {
      const height = composer?.offsetHeight ?? 0;
      root.style.setProperty("--generation-statusbar-mobile-bottom", `${height + gap}px`);
    };

    apply();
    if (!composer) return;

    const observer = new ResizeObserver(apply);
    observer.observe(composer);

    return () => {
      observer.disconnect();
      root.style.removeProperty("--generation-statusbar-mobile-bottom");
    };
  }, [isWorkspaceMobileTarget, activeTasks.length, location.pathname]);

  if (activeTasks.length === 0) return null;

  const averageProgress = getAverageProgress(activeTasks);
  const firstTask = activeTasks[0];

  const openQueue = () => navigate("/queue");
  const generationLabel = getGenerationLabel(activeTasks.length);
  const mobileBottomClass =
    "bottom-[calc(var(--generation-statusbar-mobile-bottom,12px)+env(safe-area-inset-bottom))]";

  if (hasMultipleTasks && collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className={`fixed right-3 ${mobileBottomClass} z-40 flex h-[37px] min-w-[180px] animate-statusbar-collapse items-center justify-center gap-2 rounded-full border border-[rgba(232,84,32,0.4)] bg-[var(--c-bg-2)] py-2.5 pr-4 pl-3.5 text-center shadow-[0_8px_24px_rgba(0,0,0,0.5)] transition-[border-color,box-shadow,transform] duration-200 hover:border-[rgba(255,122,61,0.65)] sm:right-6 sm:bottom-6`}
        aria-label="Развернуть статус генерации"
        aria-expanded="false"
      >
        <GenerationProgressMark size={16} compact />
        <span className="text-[13px] font-medium leading-[17px] text-[var(--c-fg)]">
          {generationLabel}
        </span>
        <span className="font-mono text-[13px] font-medium leading-[17px] text-[var(--c-accent-2)]">
          · {averageProgress}%
        </span>
      </button>
    );
  }

  if (activeTasks.length === 1 && firstTask) {
    const Icon = typeIcon[firstTask.type];

    return (
      <section
        className={`fixed inset-x-3 ${mobileBottomClass} z-40 animate-statusbar-expand overflow-hidden rounded-[18px] border border-[rgba(232,84,32,0.35)] bg-[var(--c-bg-2)] text-left shadow-[0_16px_40px_-4px_rgba(0,0,0,0.55),0_0_30px_-6px_rgba(232,84,32,0.18)] transition-[border-color,box-shadow,transform] duration-200 hover:border-[rgba(255,122,61,0.62)] sm:inset-auto sm:right-6 sm:bottom-6 sm:w-[300px]`}
        aria-label="Статус генерации"
      >
        <button
          type="button"
          onClick={openQueue}
          className="flex h-14 w-full items-center gap-2.5 px-3.5 py-3 text-left transition hover:bg-[rgba(255,122,61,0.04)]"
          aria-label="Открыть очередь генерации"
        >
          <GenerationProgressMark />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold leading-[17px] text-[var(--c-fg)]">
              {typeLabel[firstTask.type]}
            </p>
            <p className="mt-px truncate font-mono text-[11px] leading-[14px] text-[var(--c-fg-mute)]">
              {firstTask.model} · {firstTask.progress}%
            </p>
          </div>
          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--c-fg-mute)]" />
        </button>
        <div className="flex items-center gap-3 px-3.5 pb-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#3a1a0a] to-[var(--c-bg-2)] text-[var(--c-accent-2)]">
            <Icon className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-[12px] leading-4 text-[var(--c-fg-dim)]">
              {firstTask.prompt}
            </p>
            <ProgressBar value={firstTask.progress} className="mt-1.5 h-1" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className={`fixed inset-x-3 ${mobileBottomClass} z-39 animate-statusbar-expand overflow-hidden rounded-[14px] border border-[rgba(232,84,32,0.4)] bg-[var(--c-bg-2)] shadow-[0_6px_18px_rgba(0,0,0,0.4)] sm:inset-auto sm:right-6 sm:bottom-6 sm:w-[332px] sm:rounded-[18px] sm:border-[rgba(232,84,32,0.35)] sm:shadow-[0_16px_40px_-4px_rgba(0,0,0,0.55),0_0_30px_-6px_rgba(232,84,32,0.18)]`}
      aria-label="Статус генерации"
    >
      <button
        type="button"
        onClick={() => setCollapsed(true)}
        className="hidden w-full items-center gap-2.5 px-3.5 py-3 text-left transition hover:bg-[rgba(255,122,61,0.04)] sm:flex"
        aria-label="Свернуть статус генерации"
        aria-expanded="true"
      >
        <GenerationProgressMark />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold leading-[17px] text-[var(--c-fg)]">
            Генерации идут
          </p>
          <p className="mt-px truncate font-mono text-[11px] leading-[14px] text-[var(--c-fg-mute)]">
            {activeTasks.length} активны · {averageProgress}%
          </p>
        </div>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--c-fg-mute)]" />
      </button>

      <button
        type="button"
        onClick={openQueue}
        className="flex h-[52px] w-full items-center gap-2.5 px-3 py-2.5 text-left transition hover:bg-[rgba(255,122,61,0.04)] sm:hidden"
        aria-label="Открыть очередь генерации"
      >
        <GenerationProgressMark />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold leading-[17px] text-[var(--c-fg)]">
            Генерации идут
          </p>
          <p className="mt-px truncate font-mono text-[11px] leading-[14px] text-[var(--c-fg-mute)]">
            {activeTasks.length} активны · {averageProgress}%
          </p>
        </div>
        <ArrowRight className="h-4 w-4 shrink-0 text-[var(--c-accent-2)]" />
      </button>

      <ProgressBar value={averageProgress} className="h-[3px] rounded-none sm:hidden" />

      <div className="hidden space-y-2.5 px-3.5 pb-2.5 pt-0.5 sm:block">
        {activeTasks.slice(0, 3).map((task) => (
          <MiniTaskRow key={task.id} task={task} />
        ))}
      </div>

      <button
        type="button"
        onClick={openQueue}
        className="hidden h-[39px] w-full items-center justify-center gap-1.5 border-t border-[var(--c-line)] text-[13px] font-medium leading-[17px] text-[var(--c-accent-2)] transition hover:bg-[rgba(255,122,61,0.05)] sm:flex"
      >
        Открыть очередь
        <ArrowRight className="h-3.5 w-3.5" />
      </button>
    </section>
  );
}
