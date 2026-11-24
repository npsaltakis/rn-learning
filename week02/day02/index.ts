type Actor = {
    name: string;
    born: number;
};

type Movie = {
    readonly id: number;
    title: string;
    year: number;
    rating: number;
    cast: Actor[];
};


let movies: Movie[] = [
    {
        id: 1,
        title: "Inception",
        year: 2010,
        rating: 8.8,
        cast: [
            { name: "Leonardo DiCaprio", born: 1974 },
            { name: "Joseph Gordon-Levitt", born: 1981 },
            { name: "Elliot Page", born: 1987 }
        ]
    },
    {
        id: 2,
        title: "Interstellar",
        year: 2014,
        rating: 8.7,
        cast: [
            { name: "Matthew McConaughey", born: 1969 },
            { name: "Anne Hathaway", born: 1982 },
            { name: "Jessica Chastain", born: 1977 }
        ]
    },
    {
        id: 3,
        title: "The Dark Knight",
        year: 2008,
        rating: 9.0,
        cast: [
            { name: "Christian Bale", born: 1974 },
            { name: "Heath Ledger", born: 1979 },
            { name: "Gary Oldman", born: 1958 }
        ]
    }
];

const describeMovie = [... movies.map(movie => {
    const castNames = movie.cast.map(actor => actor.name).join(", ");
    return `${movie.title} (${movie.year}) - ${castNames}`;
})];

const findById = (movies: Movie[], id: number) => {
    return movies.find(movie => movie.id === id);
}

console.log(describeMovie)

console.log(findById(movies, 2))