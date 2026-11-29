import { useState } from "react";

type StarRatingProps = {
    initial?: number;
};

const StarRating = ({ initial = 0 }: StarRatingProps) => {
    const [rating, setRating] = useState(initial);

    return (
        <span>
            {[1, 2, 3, 4, 5].map((star) => (
                <span
                    key={star}
                    onClick={() => setRating(star)}
                    style={{ cursor: "pointer", color: "goldenrod", fontSize: 20 }}
                >
                    {star <= rating ? "★" : "☆"}
                </span>
            ))}
        </span>
    );
};

export default StarRating;
