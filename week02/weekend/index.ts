import { searchShows } from "./api.ts";
import { average, best } from "./stats.ts";
import formatLine from "./format.ts";
import type { SearchResult, ShowSummary } from "./types.ts";

// Βήμα 6: η λέξη από το terminal, αλλιώς "rocky"
const query = process.argv[2] ?? "rocky";

// SearchResult → ShowSummary (η παλιά clearResults, για ένα στοιχείο)
const toSummary = ({ show }: SearchResult): ShowSummary => {
  return {
    name: show.name,
    year: show.premiered?.slice(0, 4) ?? "—",
    rating: show.rating.average ?? 0,
    genres: show.genres,
  };
};

const results = await searchShows(query);

const shows: ShowSummary[] = results
  .map(toSummary)
  .filter((show) => show.rating > 0)
  .sort((a, b) => b.rating - a.rating);

console.log(`🔎 Αναζήτηση: "${query}" – ${shows.length} σειρές\n`);
console.log(shows.map(formatLine).join("\n"));

const top = best(shows);
console.log(`\nΜέσος όρος: ${average(shows).toFixed(1)}`);
if (top) {
  console.log(`Καλύτερη: ${top.name} ⭐ ${top.rating}`);
}