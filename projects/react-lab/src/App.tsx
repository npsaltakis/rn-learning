import Header from "./lessons/w03d01/Header";
import MovieCard from "./lessons/w03d02/MovieCard";
import Footer from "./lessons/w03d01/Footer";

const App = () => {
  return (
    <div>
      <Header />
      <MovieCard title="Rocky 1" director="John G. Avildsen" year={1976} rating={10} badgeLabel="drama" badgeColor="green"/>
      <MovieCard title="Rocky 1" director="John G. Avildsen" year={1976} badgeLabel="drama" badgeColor="blue"/>
      <MovieCard title="Rocky 1" director="John G. Avildsen" year={1976} badgeLabel="comedy" badgeColor="red"/>
      <Footer />
    </div>
  );
};

export default App;
