import { movies } from "./movies";
import MovieCard from "./MovieCard";

const MovieList = () => {
    const top3 = [...movies].sort((a, b) => {
        return b.rating - a.rating;
    }).slice(0, 3);
    const athroisma = movies.reduce((sum, movie) => {
        return sum + movie.rating;
    }, 0);
    const average = athroisma / movies.length;
    const genres = [...new Set(movies.map((m) => m.genre))];
    return (
        <div>
            <p>
                Σύνολο: {movies.length} ταινίες
            </p>
            {movies.map((movie) => (
                <MovieCard
                    key={movie.id}
                    title={movie.title}
                    year={movie.year}
                    rating={movie.rating}
                    director={movie.director}
                    badgeLabel={movie.badgeLabel}
                    badgeColor={movie.badgeColor}
                />
            ))}
            <p>
                Top 3
            </p>
            {top3.map((movie) => (
                <MovieCard
                    key={movie.id}
                    title={movie.title}
                    year={movie.year}
                    rating={movie.rating}
                    director={movie.director}
                    badgeLabel={movie.badgeLabel}
                    badgeColor={movie.badgeColor}
                />
            ))}
            {genres.map((genre) => (
                <div key={genre}>
                    <h3>{genre}</h3>
                    {movies
                        .filter((movie) => movie.genre === genre)
                        .map((movie) => (
                            <MovieCard
                                key={movie.id}
                                title={movie.title}
                                year={movie.year}
                                rating={movie.rating}
                                director={movie.director}
                                badgeLabel={movie.badgeLabel}
                                badgeColor={movie.badgeColor}
                            />
                        ))}
                </div>
            ))}
            <p>Μεσος Όρος Βαθμολογίας {average.toFixed(2)}</p>
        </div>
    );
};

export default MovieList;