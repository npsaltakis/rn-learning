# Εβδ. 3 – Μέρα 4: Λίστες και `key`

Εδώ ενώνεται ό,τι έμαθες: παίρνεις έναν **πίνακα δεδομένων** και τον κάνεις **πίνακα components** με το `map` της εβδομάδας 1.

## Θεωρία (20')

### 1. `map` → JSX
```tsx
const movies = [
  { id: 1, title: "Rocky", year: 1976 },
  { id: 2, title: "Rambo", year: 1982 },
  { id: 3, title: "Creed", year: 2015 },
];

const MovieList = () => {
  return (
    <ul>
      {movies.map((movie) => {
        return <li key={movie.id}>{movie.title} ({movie.year})</li>;
      })}
    </ul>
  );
};
```

### 2. Το `key`: υποχρεωτικό
Κάθε στοιχείο μιας λίστας χρειάζεται ένα **μοναδικό** και **σταθερό** `key`. Έτσι το React ξέρει ποιο στοιχείο είναι ποιο όταν η λίστα αλλάζει (προσθήκη, διαγραφή, ταξινόμηση).

- ✅ `key={movie.id}`: id από τα δεδομένα
- ⚠️ `key={index}`: μόνο αν η λίστα δεν αλλάζει ποτέ
- ❌ `key={Math.random()}`: ποτέ

Αν το ξεχάσεις, θα δεις στο Console του browser (F12): `Each child in a list should have a unique "key" prop`.

### 3. Λίστα από components
```tsx
{movies.map((movie) => {
  return <MovieCard key={movie.id} title={movie.title} year={movie.year} />;
})}
```
Το `key` μπαίνει στο **εξωτερικό** στοιχείο που επιστρέφει το `map`. Δεν είναι prop που διαβάζει το component.

Συντομία με spread: `<MovieCard key={movie.id} {...movie} />` (δίνει όλα τα πεδία σαν props).

### 4. Φίλτρο και ταξινόμηση πριν τη λίστα
```tsx
const goodMovies = movies.filter((m) => m.rating >= 7.5);

return (
  <>
    <h2>Καλές ταινίες ({goodMovies.length})</h2>
    {goodMovies.map((m) => <MovieCard key={m.id} {...m} />)}
  </>
);
```

### 5. Άδεια λίστα
```tsx
{movies.length === 0 ? (
  <p>Δεν υπάρχουν ταινίες</p>
) : (
  movies.map((m) => <MovieCard key={m.id} {...m} />)
)}
```

💡 Στο React Native θα χρησιμοποιείς το `FlatList` αντί για `map` σε μεγάλες λίστες. Το `key` όμως είναι ίδια ιδέα (`keyExtractor`).

## Άσκηση (40')

Στο `src/lessons/w03d04/`:

1. Φτιάξε `movies.ts` με `export type Movie` και `export const movies: Movie[]` (τουλάχιστον 6 ταινίες, με `id`, `title`, `year`, `rating`, `genre`).
2. Φτιάξε `MovieList.tsx` που δείχνει όλες τις ταινίες με το `MovieCard` της προηγούμενης μέρας (ή αντίγραφό του).
3. Πάνω από τη λίστα δείξε «Σύνολο: Χ ταινίες».
4. Δείξε μια δεύτερη λίστα «Top 3» με τις 3 καλύτερες. Υπόδειξη: `[...movies].sort(...).slice(0, 3)`.
5. Σβήσε επίτηδες το `key` και δες το μήνυμα στο Console (F12).
6. Δείξε μέσο όρο βαθμολογίας με `reduce`.
7. **Bonus:** ομαδοποίησε ανά είδος: για κάθε είδος ένας τίτλος `<h3>` και από κάτω οι ταινίες του. Υπόδειξη: πρώτα βρες τα μοναδικά είδη με `[...new Set(movies.map((m) => m.genre))]`.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 3 – Μέρα 4"`, `git push`.
