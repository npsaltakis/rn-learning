# Εβδ. 1 – Μέρα 3: `map`, `filter`, `find`

Αυτές οι τρεις είναι **οι πιο σημαντικές** μέθοδοι για arrays. Στο React εμφανίζεις κάθε λίστα με `map`.

## Θεωρία (20')

Όλες παίρνουν μια function που τρέχει **για κάθε στοιχείο** του πίνακα. Καμία δεν αλλάζει τον αρχικό πίνακα.

```js
const movies = [
  { title: "Rocky", year: 1976, rating: 8.1 },
  { title: "Rambo", year: 1982, rating: 7.7 },
  { title: "Cliffhanger", year: 1993, rating: 6.5 },
  { title: "Creed", year: 2015, rating: 7.6 },
];
```

### 1. `map`: μετατρέπει κάθε στοιχείο σε κάτι άλλο
Παίρνεις **νέο πίνακα με το ίδιο μήκος**.

```js
const titles = movies.map((movie) => {
  return movie.title;
});
console.log(titles); // ["Rocky", "Rambo", "Cliffhanger", "Creed"]
```

### 2. `filter`: κρατάει μόνο όσα περνούν τον έλεγχο
Η function επιστρέφει `true` (κράτα το) ή `false` (πέτα το).

```js
const good = movies.filter((movie) => {
  return movie.rating >= 7.5;
});
console.log(good.length); // 3
```

### 3. `find`: βρίσκει το **πρώτο** που ταιριάζει
Επιστρέφει **ένα** στοιχείο (όχι πίνακα), ή `undefined` αν δεν βρει.

```js
const creed = movies.find((movie) => {
  return movie.title === "Creed";
});
console.log(creed.year); // 2015

const missing = movies.find((movie) => {
  return movie.title === "Alien";
});
console.log(missing?.year ?? "Δεν βρέθηκε"); // θυμάσαι τα ?. και ?? από χθες
```

### 4. Αλυσίδα (chaining)
Αφού `filter` και `map` επιστρέφουν πίνακα, μπορείς να τις βάλεις στη σειρά:

```js
const goodTitles = movies
  .filter((movie) => {
    return movie.rating >= 7.5;
  })
  .map((movie) => {
    return movie.title;
  });
console.log(goodTitles); // ["Rocky", "Rambo", "Creed"]
```

### 5. Βοηθητικά: `some`, `every`, `includes`
```js
movies.some((m) => { return m.year > 2010; });  // true: τουλάχιστον ένα
movies.every((m) => { return m.rating > 6; });  // true: όλα
["Rocky", "Rambo"].includes("Rocky");           // true
```

| Μέθοδος | Επιστρέφει |
|---|---|
| `map` | νέο πίνακα, ίδιο μήκος |
| `filter` | νέο πίνακα, ίσο ή μικρότερο |
| `find` | ένα στοιχείο ή `undefined` |

## Άσκηση (40')

Στο `week01/day03/index.js` αντέγραψε τον πίνακα `movies` από πάνω και πρόσθεσε 2 δικές σου ταινίες. Μετά:

1. Με `map` φτιάξε πίνακα μόνο με τις χρονιές.
2. Με `map` φτιάξε πίνακα με strings `"⭐ 8.1 – Rocky"`.
3. Με `filter` κράτα τις ταινίες μετά το 1990.
4. Με `find` βρες την ταινία `"Rambo"` και τύπωσε το rating της.
5. Με `find` ψάξε μια ταινία που **δεν** υπάρχει και τύπωσε `"Δεν βρέθηκε"` με `?.` και `??`.
6. Με αλυσίδα `filter` + `map`: τίτλοι ταινιών με rating κάτω από 7.
7. Με `some`: υπάρχει ταινία πριν το 1980; Τύπωσε `true`/`false`.
8. **Bonus:** με `map` φτιάξε **νέο** πίνακα όπου κάθε ταινία έχει επιπλέον πεδίο `age` (πόσα χρόνια έχει). Υπόδειξη: `{ ...movie, age: ... }`. Τύπωσε και τον αρχικό για να δεις ότι δεν άλλαξε.

```
node week01/day03/index.js
```

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 1 – Μέρα 3"`, `git push`.
