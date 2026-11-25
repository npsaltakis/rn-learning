import type { SearchResult } from "./type.ts";

export const searchShows = async (q: string): Promise<SearchResult[]> => {
  const response = await fetch(
    `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`
  );
  const data: SearchResult[] = await response.json();
  return data;
};