import { useState } from "react";
import { movies, type Movie } from "./movies";
import MovieRow from "./MovieRow";

const MoviePicker = () => {
    const [picked, setPicked] = useState<Movie | null>(null);
    const [likes, setLikes] = useState(0);

    const pickRandom = () => {
        setPicked(movies[Math.floor(Math.random() * movies.length)]);
    };

    const handleLikeToggle = (liked: boolean) => {
        setLikes((prev) => (liked ? prev + 1 : prev - 1));
    };

    return (
        <div style={{ maxWidth: 520, margin: "24px auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
                <h2>🎬 Movie Picker</h2>
                <h3>❤️ Αγαπημένα: {likes}</h3>
            </div>
            <hr />

            {movies.map((movie) => (
                <MovieRow key={movie.id} movie={movie} onLikeToggle={handleLikeToggle} />
            ))}

            <hr />
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <button onClick={pickRandom}>Τυχαία πρόταση 🎲</button>
                {picked ? (
                    <span>
                        → Απόψε δες: <strong>{picked.title}</strong>!
                    </span>
                ) : (
                    <span>Πάτα το 🎲 για πρόταση</span>
                )}
            </div>
        </div>
    );
};

export default MoviePicker;
