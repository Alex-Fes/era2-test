import { Inbox, RotateCcw } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";

interface EmptyStateProps {
  filtered?: boolean;
  onReset?: () => void;
  title?: string;
  description?: string;
  className?: string;
}

export function EmptyState({
  filtered = false,
  onReset,
  title,
  description,
  className,
}: EmptyStateProps) {
  const resolvedTitle = title ?? (filtered ? "Ничего не найдено" : "Здесь пока пусто");
  const resolvedDescription =
    description ??
    (filtered
      ? "Попробуйте изменить фильтр или поисковый запрос."
      : "Задачи появятся здесь, когда вы отправите генерацию.");
  return (
    <div
      className={cn(
        "flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-[var(--c-line)] bg-[var(--c-bg-1)] px-6 text-center",
        className,
      )}
    >
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[rgba(232,84,32,0.25)] bg-[rgba(232,84,32,0.08)] text-[var(--c-accent-2)]">
        <Inbox className="h-6 w-6" />
      </div>
      <h2 className="text-xl font-semibold text-[var(--c-fg)]">{resolvedTitle}</h2>
      <p className="mt-1.5 max-w-[360px] text-sm text-[var(--c-fg-mute)]">{resolvedDescription}</p>
      {!filtered && onReset && (
        <Button type="button" variant="outline" size="sm" className="mt-5" onClick={onReset}>
          <RotateCcw className="h-3.5 w-3.5" />
          Запустить демо снова
        </Button>
      )}
    </div>
  );
}
