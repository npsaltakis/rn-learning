//Erotima 1
type Movie = { id: number; title: string; year: number };

const first = <T,>(items: T[]): T | undefined => {
  return items[0];
};

const movies: Movie[] = [
  { id: 1, title: "Rocky", year: 1976 },
  { id: 2, title: "Rambo", year: 1982 },
];

const firstTitle = first(["Rocky", "Rambo"]); // string | undefined
const firstYear = first([1976, 1982]);        // number | undefined
const firstMovie = first(movies);             // Movie | undefined
console.log(firstTitle, firstYear, firstMovie?.title);

//Erotima 2
const last = <T,>(items: T[]): T | undefined => {
  return items[items.length - 1];
};
console.log(last(movies)?.title); // Rambo

//Erotima 3
type ApiResponse<T> = {
  data: T;
  error: string | null;
};

const titlesResponse: ApiResponse<string[]> = {
  data: ["Rocky", "Rambo"],
  error: null,
};
const movieResponse: ApiResponse<Movie> = {
  data: { id: 1, title: "Rocky", year: 1976 },
  error: null,
};

//Erotima 4
type Show = { name: string; language: string };
type SearchResult = { score: number; show: Show };

const search = async (q: string): Promise<SearchResult[]> => {
  const response = await fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`);
  const data: SearchResult[] = await response.json();
  return data;
};

const results = await search("office");
console.log(results.map((r) => r.show.name));

//Erotima 5
type NewMovie = Omit<Movie, "id">; // { title: string; year: number }

const addMovie = (movies: Movie[], draft: NewMovie): Movie[] => {
  return [...movies, { ...draft, id: movies.length + 1 }];
};

const updated = addMovie(movies, { title: "Creed", year: 2015 });
console.log(updated.length, movies.length); // 3 2

//Erotima 6
const updateMovie = (movie: Movie, changes: Partial<Movie>): Movie => {
  return { ...movie, ...changes };
};

console.log(updateMovie(movies[0], { year: 1977 })); // { id: 1, title: 'Rocky', year: 1977 }