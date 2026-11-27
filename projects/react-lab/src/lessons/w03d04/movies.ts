export type Movie = {
    readonly id: number;
    title: string;
    year: number;
    rating: number;
    genre: "Drama" | "Action" | "Sci-Fi";
}

export const movies: Movie[] = [
    {
        id: 1,
        title: "Rocky",
        year: 1976,
        rating: 8.1,
        genre: "Drama"
    },
    {
        id: 2,
        title: "The Dark Knight",
        year: 2008,
        rating: 9.0,
        genre: "Action"
    },
    {
        id: 3,
        title: "Interstellar",
        year: 2014,
        rating: 8.7,
        genre: "Sci-Fi"
    },
    {
        id: 4,
        title: "Inception",
        year: 2010,
        rating: 8.8,
        genre: "Sci-Fi"
    },
    {
        id: 5,
        title: "Gladiator",
        year: 2000,
        rating: 8.5,
        genre: "Action"
    },
    {
        id: 6,
        title: "The Matrix",
        year: 1999,
        rating: 8.7,
        genre: "Sci-Fi"
    }
];