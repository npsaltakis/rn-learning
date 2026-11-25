import Card from "./Card";
import Badge from "./Badge";

type MovieCardProps = {
  title: string;
  year: number;
  director: string;
  rating?: number;
  badgeLabel: string;
  badgeColor: string;
};

const MovieCard = ({ title, year, director, rating, badgeLabel, badgeColor }: MovieCardProps) => {
  const displayRating = rating ?? "—";

  return (
    <Card>
      <h2>{title}</h2>
      <p>{year} · {director}</p>
      <p>Rating: {displayRating}</p>
      <Badge label={badgeLabel} color={badgeColor} />
    </Card>
  );
};

export default MovieCard;