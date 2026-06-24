import { RotateCcw } from "lucide-react";
import { Button } from "@/shared/ui/button";

interface ErrorStateProps {
  onRetry?: () => void;
}

export function ErrorState({ onRetry }: ErrorStateProps) {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/5 px-6 text-center">
      <h2 className="text-xl font-semibold text-[var(--c-fg)]">Не удалось загрузить очередь</h2>
      <p className="mt-1.5 max-w-[360px] text-sm text-[var(--c-fg-mute)]">
        Попробуйте повторить загрузку. Данные пока эмулируются на клиенте.
      </p>
      <Button type="button" variant="outline" size="sm" className="mt-5" onClick={onRetry}>
        <RotateCcw className="h-3.5 w-3.5" />
        Повторить
      </Button>
    </div>
  );
}
