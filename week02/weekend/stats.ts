import type { ShowSummary } from "./types.ts";

export const average = (items: ShowSummary[]): number => {
  if (items.length === 0) {
    return 0;
  }
  const total = items.reduce((sum, show) => sum + show.rating, 0);
  return total / items.length;
};

export const best = (items: ShowSummary[]): ShowSummary | undefined => {
  if (items.length === 0) {
    return undefined;
  }
  return items.reduce((best, show) => (show.rating > best.rating ? show : best));
};