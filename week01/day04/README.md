# Εβδ. 1 – Μέρα 4: `reduce`, εξάσκηση με arrays

## Θεωρία (20')

### 1. `reduce`: «συμπυκνώνει» έναν πίνακα σε **μία** τιμή
Ένα άθροισμα, έναν μέσο όρο, ένα object… Παίρνει δύο πράγματα: μια function και μια **αρχική τιμή**.

```js
const numbers = [10, 20, 30];

const total = numbers.reduce((sum, n) => {
  return sum + n;
}, 0); // ← αρχική τιμή του sum

console.log(total); // 60
```

Βήμα βήμα:

| Γύρος | `sum` (πριν) | `n` | επιστρέφει |
|---|---|---|---|
| 1 | 0 | 10 | 10 |
| 2 | 10 | 20 | 30 |
| 3 | 30 | 30 | 60 |

Αυτό που επιστρέφεις σε κάθε γύρο γίνεται το `sum` του επόμενου.

### 2. Με objects
```js
const movies = [
  { title: "Rocky", minutes: 120, rating: 8.1 },
  { title: "Rambo", minutes: 93, rating: 7.7 },
  { title: "Creed", minutes: 133, rating: 7.6 },
];

const totalMinutes = movies.reduce((sum, movie) => {
  return sum + movie.minutes;
}, 0);
console.log(`${totalMinutes} λεπτά`); // 346 λεπτά
```

### 3. Ternary: `συνθήκη ? α : β`
Αν η συνθήκη ισχύει δίνει το `α`, αλλιώς το `β`. Θα το χρησιμοποιείς πολύ στο React.

```js
const label = movie.rating >= 8 ? "Αριστούργημα" : "Καλή";
```

### 4. Μέγιστο με `reduce`
```js
const best = movies.reduce((top, movie) => {
  return movie.rating > top.rating ? movie : top;
});
console.log(best.title); // Rocky
```
Χωρίς αρχική τιμή, το `top` ξεκινάει από το πρώτο στοιχείο.

### 5. Ταξινόμηση με `sort` (προσοχή!)
Το `sort` **αλλάζει** τον αρχικό πίνακα. Γι' αυτό κάνε πρώτα αντίγραφο με spread:

```js
const byRating = [...movies].sort((a, b) => {
  return b.rating - a.rating; // από το μεγαλύτερο στο μικρότερο
});
```
- `a - b`: αύξουσα σειρά
- `b - a`: φθίνουσα σειρά
- για strings: `a.title.localeCompare(b.title)`

## Άσκηση (40')

Στο `week01/day04/index.js` φτιάξε έναν πίνακα `cart` (καλάθι αγορών) με 4 προϊόντα, κάθε ένα με `name`, `price`, `qty`:

1. Με `reduce`: πόσα τεμάχια έχει συνολικά το καλάθι (άθροισμα `qty`).
2. Με `reduce`: συνολικό κόστος (`price * qty` για κάθε προϊόν). Τύπωσέ το με 2 δεκαδικά, π.χ. `"Σύνολο: 42.50 €"`. Υπόδειξη: `.toFixed(2)`.
3. Με `reduce`: το πιο ακριβό προϊόν (με βάση το `price`).
4. Με `sort` (σε αντίγραφο): ταξινόμησε κατά τιμή, από φθηνό σε ακριβό, και τύπωσε τα ονόματα με `map`.
5. Με ternary: για κάθε προϊόν τύπωσε `"ακριβό"` αν `price > 20`, αλλιώς `"φθηνό"`.
6. **Bonus:** με `filter` + `reduce`: το κόστος **μόνο** των προϊόντων με `qty > 1`.

```
node week01/day04/index.js
```

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 1 – Μέρα 4"`, `git push`.
