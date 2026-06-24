import { ChevronDown, Search } from "lucide-react";
import { cn } from "@/shared/lib/utils";

interface QueueToolbarProps {
  className?: string;
}

const filters = ["Все", "В очереди", "Идёт", "Готово", "Ошибка"];

export function QueueToolbar({ className }: QueueToolbarProps) {
  return (
    <div className={cn("flex flex-col gap-3 lg:flex-row lg:items-center", className)}>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">
        {filters.map((filter, index) => (
          <button
            key={filter}
            type="button"
            className={cn(
              "h-[34px] shrink-0 rounded-full px-3.5 text-[13px] font-medium transition-colors",
              index === 0
                ? "bg-[var(--c-accent)] text-white"
                : "border border-[var(--c-line)] bg-[var(--c-bg-1)] text-[var(--c-fg-dim)] hover:border-[var(--c-line-2)] hover:text-[var(--c-fg)]",
            )}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row lg:ml-2">
        <button
          type="button"
          className="inline-flex h-[34px] items-center justify-between gap-2 rounded-full border border-[var(--c-line)] bg-[var(--c-bg-1)] px-3.5 text-[13px] text-[var(--c-fg-dim)]"
        >
          <span>Сначала новые</span>
          <ChevronDown className="h-3.5 w-3.5 text-[var(--c-fg-mute)]" />
        </button>
        <label className="inline-flex h-[34px] min-w-0 items-center gap-2 rounded-full border border-[var(--c-line)] bg-[var(--c-bg-1)] px-3.5 text-[13px] text-[var(--c-fg-dim)] sm:w-[220px]">
          <Search className="h-3.5 w-3.5 shrink-0 text-[var(--c-fg-mute)]" />
          <input
            type="search"
            placeholder="Поиск по промпту"
            className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[var(--c-fg-mute)]"
          />
        </label>
      </div>
    </div>
  );
}
