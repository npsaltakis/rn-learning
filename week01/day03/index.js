const movies = [
  { title: "Rocky", year: 1976, rating: 8.1 },
  { title: "Rambo", year: 1982, rating: 7.7 },
  { title: "Cliffhanger", year: 1993, rating: 6.5 },
  { title: "Creed", year: 2015, rating: 7.6 },
];

const erotima1 = movies.map((movie) => {
    return movie.year;
});
console.log(erotima1);

const erotima2 = movies.map((movie) => {
    return `⭐ ${movie.rating} - ${movie.title}`;
});
console.log(erotima2);

const erotima3 = movies.filter((movie) => {
    return movie.year > 1990;
});
console.log(erotima3);

const erotima4 = movies.find((movie) => {
    return movie.title === "Rambo";
});
console.log(`⭐ ${erotima4.rating} - ${erotima4.title}`);

const erotima5 = movies.find((movie) => {
    return movie.title === "Creed2";
});
console.log(erotima5 ?? "Movie not found");

const erotima6 = movies
    .filter((movie) => {
        return movie.rating < 7;
    })
    .map((movie) => {
        return movie.title;
    });
console.log(erotima6);

const erotima7 = movies.some((movie) => {
    return movie.year < 1980;
});
console.log(erotima7); // true

const currentYear = new Date().getFullYear();

const erotima8 = movies.map((movie) => {
    return { ...movie, age: currentYear - movie.year };
});

console.log(erotima8);
console.log(movies);