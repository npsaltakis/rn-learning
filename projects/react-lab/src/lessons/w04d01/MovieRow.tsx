import type { MovieProps } from "./WatchList";

type MovieRowProps = {
    movie: MovieProps;
    switchedWatched: (movie: MovieProps) => void;
    deleteMovie: (movie: MovieProps) => void;
};

const MovieRow = ({ movie, switchedWatched, deleteMovie }: MovieRowProps) => {
    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                padding: "8px 12px",
                border: "1px solid #ccc",
                borderRadius: 8,
                marginBottom: 8,
            }}
        >
            <span style={{ flex: 1 }}>
                {movie.title}
            </span>
            <button onClick={() => switchedWatched(movie)}>
                {movie.watched ? "✅" : "⬜"}
            </button>
            <button onClick={() => deleteMovie(movie)}>
                🗑
            </button>
        </div>
    );
};

export default MovieRow;
