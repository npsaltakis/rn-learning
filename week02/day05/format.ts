import type { Show } from "./type.ts";

const formatShow = (show: Show): string => {
  return `📺 ${show.name} (${show.language})`;
};

export const formatRating = (rating: number | null): string => {
  return rating === null ? "χωρίς βαθμολογία" : `⭐ ${rating}/10`;
};

export default formatShow;
