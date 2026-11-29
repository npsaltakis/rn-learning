export type Movie = {
    readonly id: number;
    title: string;
    year: number;
    rating: number;
    genre: string;
    director: string;
    badgeLabel: string;
    badgeColor: string;
};

export const movies: Movie[] = [
    {
        id: 1,
        title: "Rocky",
        year: 1976,
        rating: 8.1,
        genre: "Drama",
        director: "John G. Avildsen",
        badgeLabel: "Classic",
        badgeColor: "goldenrod"
    },
    {
        id: 2,
        title: "The Dark Knight",
        year: 2008,
        rating: 9.0,
        genre: "Action",
        director: "Christopher Nolan",
        badgeLabel: "Top Rated",
        badgeColor: "green"
    },
    {
        id: 3,
        title: "Interstellar",
        year: 2014,
        rating: 8.7,
        genre: "Sci-Fi",
        director: "Christopher Nolan",
        badgeLabel: "Must Watch",
        badgeColor: "purple"
    },
    {
        id: 4,
        title: "Inception",
        year: 2010,
        rating: 8.8,
        genre: "Sci-Fi",
        director: "Christopher Nolan",
        badgeLabel: "Popular",
        badgeColor: "royalblue"
    },
    {
        id: 5,
        title: "Gladiator",
        year: 2000,
        rating: 8.5,
        genre: "Action",
        director: "Ridley Scott",
        badgeLabel: "Award Winning",
        badgeColor: "darkorange"
    },
    {
        id: 6,
        title: "The Matrix",
        year: 1999,
        rating: 8.7,
        genre: "Sci-Fi",
        director: "Lana Wachowski, Lilly Wachowski",
        badgeLabel: "Iconic",
        badgeColor: "crimson"
    }
];