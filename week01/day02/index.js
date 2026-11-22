let movie = {title: "Rocky Balboa", year: 1976, views: 0, Direction: "John G. Avildsen", cast: ["Sylvester Stallone", "Talia Shire", "Burt Young"]};

const destruct = ({title, year}) => {
  return `${title} - (${year})`;
}

const cast = ({cast}) => {
  const [firstActor] = cast;
  return firstActor;
}

const describe = ({title, year, Direction}) => {
  return `${title} (${year}) - σκηνοθεσία ${Direction}`;
}

const average = (... scores) => {
  const total = scores.reduce((acc, score) => acc + score, 0);
  return total / scores.length;
}

let movie2 = {title: "Rocky II", year: 1979, views: 0, Direction: "Sylvester Stallone", cast: ["Sylvester Stallone", "Talia Shire", "Burt Young"]};
let sequel = {...movie, title: "Rocky II", year: 1979};

const fullCast = [...movie.cast, "Carl Weathers"];

console.log(destruct(movie));
console.log(cast(movie));
console.log(describe(movie));
console.log(movie);
console.log(sequel);

console.log(fullCast);

console.log(movie.awards?.actors ?? "No award information available"); // undefined

console.log(average(8, 9, 7, 10));