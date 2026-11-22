const title = "Rocky Balboa";
const year = 1976;
let views = 0;
let stars = 5;

const movieAge = (year) => {
  const currentYear = new Date().getFullYear();
  return currentYear - year;
}

const addView = () => {
  views = views + 1;
}

const describe = (title, year) => {
  return `${title} (${year}). ${movieAge(year)} χρόνια πριν`;
}

const rating = () => {
  return "⭐".repeat(stars);
}

addView();
addView();
addView();
console.log(describe(title, year));
console.log(rating());
console.log(`Views: ${views}`);