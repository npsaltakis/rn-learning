import Card from "./Card";
import Badge from "./Badge";

type MovieCardProps = {
  title: string;
  year: number;
  director: string;
  rating?: number;
  isFavorite?: boolean;
  badgeLabel: string;
  badgeColor: string;
};

const MovieCard = ({ title, year, director, rating, isFavorite, badgeLabel, badgeColor }: MovieCardProps) => {
  const displayRating: number | string = rating ?? "—";
  const ratingColor: string = rating !== undefined && rating >= 8 ? "green" : "orange";

  return (
    <Card>
      <h2>{isFavorite && "⭐"} {title}</h2>
      {year > 2020 && <Badge label="ΝΕΟ" color="purple" />}
      <p>{year} · {director}</p>
      <p style={{ color: ratingColor }}>Rating: {displayRating}</p>
      <Badge label={badgeLabel} color={badgeColor} />
    </Card>
  );
};

export default MovieCard;