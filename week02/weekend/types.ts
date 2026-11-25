// Μια σειρά όπως έρχεται από το TVmaze
export type Show = {
  name: string;
  premiered: string | null;
  rating: { average: number | null };
  genres: string[];
};

// Ένα στοιχείο από τον πίνακα που επιστρέφει το /search/shows
export type SearchResult = {
  score: number;
  show: Show;
};

// Το «καθαρό» object που φτιάχνεις εσύ με map
export type ShowSummary = {
  name: string;
  year: string;
  rating: number;
  genres: string[];
};