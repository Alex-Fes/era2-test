import { Check, ChevronDown, FileText, Image, Music, Search, Video } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { GenType } from "@/entities/generation-task";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { cn } from "@/shared/lib/utils";
import type { QueueFilters } from "../model/queueReducer";

interface QueueToolbarProps {
  filters: QueueFilters;
  onFilterStatus: (status: QueueFilters["status"]) => void;
  onFilterType: (type: GenType | "all") => void;
  onSort: (sort: QueueFilters["sort"]) => void;
  onSearch: (search: string) => void;
  className?: string;
}

const STATUS_CHIPS: { key: QueueFilters["status"]; label: string }[] = [
  { key: "all", label: "Все" },
  { key: "queued", label: "В очереди" },
  { key: "running", label: "Идёт" },
  { key: "done", label: "Готово" },
  { key: "failed", label: "Ошибка" },
];

const TYPE_FILTERS: { key: GenType | "all"; label: string; Icon?: React.ComponentType<{ className?: string }> }[] = [
  { key: "all", label: "Все типы" },
  { key: "text", label: "Текст", Icon: FileText },
  { key: "image", label: "Изображение", Icon: Image },
  { key: "video", label: "Видео", Icon: Video },
  { key: "audio", label: "Аудио", Icon: Music },
];

const SORT_OPTIONS: { key: QueueFilters["sort"]; label: string }[] = [
  { key: "newest", label: "Сначала новые" },
  { key: "oldest", label: "Сначала старые" },
];

export function QueueToolbar({ filters, onFilterStatus, onFilterType, onSort, onSearch, className }: QueueToolbarProps) {
  const [localSearch, setLocalSearch] = useState(filters.search);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleSearchChange(value: string) {
    setLocalSearch(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => onSearch(value), 300);
  }

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const activeType = TYPE_FILTERS.find((t) => t.key === filters.type);

  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      {/* Status chips */}
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:px-0">
        {STATUS_CHIPS.map((chip) => (
          <button
            key={chip.key}
            type="button"
            aria-pressed={filters.status === chip.key}
            onClick={() => onFilterStatus(chip.key)}
            className={cn(
              "h-[34px] shrink-0 rounded-full px-3.5 text-[13px] font-medium transition-colors",
              filters.status === chip.key
                ? "bg-[var(--c-accent)] text-white"
                : "border border-[var(--c-line)] bg-[var(--c-bg-1)] text-[var(--c-fg-dim)] hover:border-[var(--c-line-2)] hover:text-[var(--c-fg)]",
            )}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Type filter + sort + search */}
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        {/* Type filter icons */}
        <div className="flex gap-1.5">
          {TYPE_FILTERS.map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              aria-pressed={filters.type === key}
              onClick={() => onFilterType(key)}
              title={label}
              className={cn(
                "flex h-[34px] items-center gap-1.5 rounded-full px-3 text-[12px] font-medium transition-colors",
                filters.type === key
                  ? "bg-[var(--c-bg-3)] text-[var(--c-fg)]"
                  : "text-[var(--c-fg-mute)] hover:text-[var(--c-fg-dim)]",
              )}
            >
              {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
              <span className={cn(Icon ? "hidden sm:inline" : "")}>{label}</span>
            </button>
          ))}
        </div>

        {/* Sort + search */}
        <div className="grid gap-2 md:flex md:gap-2">
          <label className="inline-flex h-10 min-w-0 items-center gap-2 rounded-full border border-[var(--c-line)] bg-[var(--c-bg-1)] px-3.5 text-[13px] text-[var(--c-fg-dim)] md:hidden">
            <Search className="h-3.5 w-3.5 shrink-0 text-[var(--c-fg-mute)]" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Поиск по промпту"
              className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[var(--c-fg-mute)]"
            />
          </label>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex h-10 w-full items-center justify-between gap-2 rounded-full border border-[var(--c-line)] bg-[var(--c-bg-1)] px-3.5 text-[13px] text-[var(--c-fg-dim)] outline-none transition-colors hover:border-[var(--c-line-2)] hover:text-[var(--c-fg)] data-[state=open]:border-[var(--c-line-2)] data-[state=open]:text-[var(--c-fg)] md:h-[34px] md:w-auto"
              >
                <span>{SORT_OPTIONS.find((o) => o.key === filters.sort)?.label}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--c-fg-mute)] transition-transform duration-150 [[data-state=open]_&]:rotate-180" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="min-w-[var(--radix-dropdown-menu-trigger-width)] rounded-[12px] border border-[var(--c-line)] bg-[var(--c-bg-2)] p-1 shadow-[0_8px_24px_rgba(0,0,0,0.4)] md:min-w-[160px]"
            >
              {SORT_OPTIONS.map((opt) => (
                <DropdownMenuItem
                  key={opt.key}
                  onClick={() => onSort(opt.key)}
                  className="flex cursor-pointer items-center justify-between gap-3 rounded-[8px] px-3 py-2 text-[13px] text-[var(--c-fg-dim)] transition-colors focus:bg-[var(--c-bg-1)] focus:text-[var(--c-fg)] hover:bg-[var(--c-bg-1)] hover:text-[var(--c-fg)]"
                >
                  {opt.label}
                  {filters.sort === opt.key && (
                    <Check className="h-3.5 w-3.5 text-[var(--c-accent-2)]" />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <label className="hidden h-[34px] min-w-0 items-center gap-2 rounded-full border border-[var(--c-line)] bg-[var(--c-bg-1)] px-3.5 text-[13px] text-[var(--c-fg-dim)] lg:inline-flex lg:w-[220px]">
            <Search className="h-3.5 w-3.5 shrink-0 text-[var(--c-fg-mute)]" />
            <input
              type="search"
              value={localSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Поиск по промпту"
              className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-[var(--c-fg-mute)]"
            />
          </label>
        </div>
      </div>
    </div>
  );
}
