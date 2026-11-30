import { useState } from "react";
import MovieRow from "./MovieRow";

export type MovieProps = {
    id: number,
    title: string,
    watched: boolean
}

const MoovieLists: MovieProps[] = [
    {
        id: 1,
        title: "Rocky",
        watched: true
    },
    {
        id: 2,
        title: "The Dark Knight",
        watched: true
    },
    {
        id: 3,
        title: "Interstellar",
        watched: false
    },
    {
        id: 4,
        title: "Inception",
        watched: false
    },
    {
        id: 5,
        title: "Gladiator",
        watched: true
    },
    {
        id: 6,
        title: "The Matrix",
        watched: true
    }
];



const WatchList = () => {
    const [movies, setMovies] = useState<MovieProps[]>(MoovieLists);
    const [highlight, setHighlight] = useState(false);

    const ShowNotWatched = () => {
        setHighlight(true);
    }

    const switchedWatched = (movie: MovieProps) => {
        setMovies((prev) => prev.map((m) =>
            m.id === movie.id ? { ...m, watched: !m.watched } : m
        ));
    }

    const deleteMovie = (movie: MovieProps) => {
        setMovies((prev) => prev.filter((m) =>
            m.id !== movie.id
        ));
    }

    const ShowAll = () => {
        setHighlight(false);
    }

    return (
        <div style={{ maxWidth: 520, margin: "24px auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
                <h2>🎬 Movie Picker</h2>
            </div>

            <hr />

            {movies.map((movie) => (
                <div
                    key={movie.id}
                    style={{
                        textDecoration: highlight && movie.watched
                            ? "line-through"
                            : "none"
                    }}
                >
                    <MovieRow movie={movie} switchedWatched={switchedWatched} deleteMovie={deleteMovie}/>
                </div>
            ))}

            <hr />

            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <button onClick={ShowAll} disabled={!highlight}>
                    Δείξε όλες τις ταινίες 🎲
                </button>
                <button onClick={ShowNotWatched} disabled={highlight}>
                    Ταινίες που δεν έχω δει 🎲
                </button>
            </div>
        </div>
    );
}

export default WatchList;