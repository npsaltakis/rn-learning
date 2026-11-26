import Header from "./lessons/w03d01/Header";
import MovieCard from "./lessons/w03d03/MovieCard";
import Footer from "./lessons/w03d01/Footer";
import StatusMessage from "./lessons/w03d03/StatusMessage";
import MoviesNumber from "./lessons/w03d03/MoviesNumber";

const App = () => {
  return (
    <div>
      <Header />
      <StatusMessage status="loading" />
      <StatusMessage status="error" />
      <StatusMessage status="empty" />
      <StatusMessage status="ready" />
      <MoviesNumber count={1} />
      <MovieCard title="Rocky 1" director="John G. Avildsen" year={2021} rating={10} isFavorite={true} badgeLabel="drama" badgeColor="green" />
      <MovieCard title="Rocky 1" director="John G. Avildsen" year={1976} badgeLabel="drama" badgeColor="blue" />
      <MovieCard title="Rocky 1" director="John G. Avildsen" year={1976} badgeLabel="comedy" badgeColor="red" />
      <Footer />
    </div>
  );
};

export default App;
