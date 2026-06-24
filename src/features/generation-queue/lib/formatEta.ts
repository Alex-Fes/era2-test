export function formatEta(seconds?: number): string {
  if (!seconds) return "";
  if (seconds < 60) return `≈ ${seconds} сек`;
  const minutes = Math.round(seconds / 60);
  return `≈ ${minutes} мин`;
}

export function formatDuration(seconds?: number): string {
  if (!seconds) return "";
  if (seconds < 60) return `готово за ${seconds} сек`;
  const minutes = Math.round(seconds / 60);
  return `готово за ${minutes} мин`;
}

export function formatCredits(credits: number): string {
  return `${credits} cr`;
}
