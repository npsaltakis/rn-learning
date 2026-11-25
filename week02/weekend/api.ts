import type { SearchResult } from "./types.ts";                      // ① import τύπου

export const searchShows = async (q: string): Promise<SearchResult[]> => {  // ② export + τύποι
  try {
    const response = await fetch(
      `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`,     // ③ encodeURIComponent
    );
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data: SearchResult[] = await response.json();
    return data;
  } catch (error) {
    if (error instanceof Error) {                                        // ④ narrowing του unknown
      console.log("Κάτι πήγε στραβά:", error.message);
    }
    return [];
  }
};