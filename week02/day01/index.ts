const title: string = "Rocky Balboa";
const year: number = 1976;
let views: number = 0;
let stars: number = 5;

let movies = ["Rocky Balboa", "The Godfather", "Pulp Fiction", "Inception", "The Dark Knight"];

const movieAge = (year: number) => {
  const currentYear: number = new Date().getFullYear();
  return currentYear - year;
}

const addView = () => {
  views = views + 1;
}

const describe = (title: string, year: number) => {
  return `${title} (${year}). ${movieAge(year)} χρόνια πριν`;
}

const rating = () => {
  return "⭐".repeat(stars);
}

const formatPrice = (price: number, currency: string) => {
  return `${price.toFixed(2)} ${currency}`;
}

addView();
addView();
addView();
console.log(describe(title, year));
console.log(rating());
console.log(`Views: ${views}`);
console.log(`Price: ${formatPrice(10, "€")}`);