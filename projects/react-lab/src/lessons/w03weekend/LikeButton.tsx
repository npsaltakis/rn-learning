import { useState } from "react";

type LikeButtonProps = {
    onToggle?: (liked: boolean) => void;
};

const LikeButton = ({ onToggle }: LikeButtonProps) => {
    const [liked, setLiked] = useState(false);

    const handleClick = () => {
        const next = !liked;
        setLiked(next);
        onToggle?.(next);
    };

    return (
        <button onClick={handleClick} style={{ border: "none", background: "none", fontSize: 20, cursor: "pointer" }}>
            {liked ? "❤️" : "🤍"}
        </button>
    );
};

export default LikeButton;
