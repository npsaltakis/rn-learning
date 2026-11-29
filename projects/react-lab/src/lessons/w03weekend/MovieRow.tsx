import type { Movie } from "./movies";
import StarRating from "./StarRating";
import LikeButton from "./LikeButton";

type MovieRowProps = {
    movie: Movie;
    onLikeToggle?: (liked: boolean) => void;
};

const MovieRow = ({ movie, onLikeToggle }: MovieRowProps) => {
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
                {movie.title} ({movie.year})
            </span>
            <StarRating initial={Math.round(movie.rating / 2)} />
            <LikeButton onToggle={onLikeToggle} />
        </div>
    );
};

export default MovieRow;
