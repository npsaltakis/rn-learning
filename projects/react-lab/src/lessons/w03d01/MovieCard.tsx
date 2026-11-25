// @ts-nocheck
const MovieCard = () => {
  const title = "Rocky";
  const year = 1976;
  const director = "John G. Avildsen";

  return (
    <div
      style={{
        padding: 16,
        backgroundColor: "#eeeeee",
        borderRadius: 8,
        marginBottom: 12,
      }}
    >
      <h2>{title}</h2>
      <p>Χρονιά: {year}</p>
      <p>Πριν από {2026 - year} χρόνια</p>
      <p>Σκηνοθέτης: {director}</p>
    </div>
  );
};

export default MovieCard;
