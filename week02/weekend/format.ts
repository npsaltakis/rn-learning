import type { ShowSummary } from "./types.ts";

const formatLine = (show: ShowSummary, index: number): string => {
  const { name, year, rating, genres } = show;
  return `${index + 1}. ${name} (${year}) ⭐ ${rating} – ${genres.join(", ")}`;
};

export default formatLine;