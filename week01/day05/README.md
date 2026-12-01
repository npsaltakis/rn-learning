# Εβδ. 1 – Μέρα 5: Promises, `async/await`, `fetch`

Κάθε app μιλάει με κάποιο API (ταινίες, καιρός, login…). Η απάντηση αργεί, οπότε ο κώδικας πρέπει να **περιμένει**.

## Θεωρία (20')

### 1. Τι είναι το Promise
Μια «υπόσχεση» ότι κάποια στιγμή θα έρθει μια τιμή (ή ένα σφάλμα). Έχει 3 καταστάσεις:
- **pending**: περιμένει
- **fulfilled**: ήρθε η τιμή
- **rejected**: έγινε σφάλμα

```js
const wait = (ms) => {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
};
```

### 2. `async` / `await`
- `async` μπροστά από μια function: της επιτρέπει να περιμένει.
- `await` μπροστά από ένα Promise: «περίμενε μέχρι να έρθει».

```js
const run = async () => {
  console.log("Ξεκινάω…");
  await wait(2000);
  console.log("Πέρασαν 2 δευτερόλεπτα");
};

run();
```

### 3. `fetch`: δεδομένα από ένα API
```js
const loadShows = async () => {
  const response = await fetch("https://api.tvmaze.com/search/shows?q=rocky");
  const data = await response.json(); // και αυτό είναι Promise!
  console.log(data.length);
  console.log(data[0].show.name);
};

loadShows();
```
Δύο `await`: ένα για να έρθει η απάντηση και ένα για να διαβαστεί το JSON.

💡 Άνοιξε πρώτα το URL στον browser για να δεις πώς είναι τα δεδομένα.

### 4. Σφάλματα με `try / catch`
```js
const loadShows = async () => {
  try {
    const response = await fetch("https://api.tvmaze.com/search/shows?q=rocky");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const data = await response.json();
    console.log(data[0].show.name);
  } catch (error) {
    console.log("Κάτι πήγε στραβά:", error.message);
  }
};
```
⚠️ Το `fetch` **δεν** πετάει σφάλμα σε 404/500. Γι' αυτό ελέγχεις μόνος σου το `response.ok`.

### 5. Πολλά μαζί με `Promise.all`
```js
const [a, b] = await Promise.all([
  fetch("https://api.tvmaze.com/shows/1").then((r) => r.json()),
  fetch("https://api.tvmaze.com/shows/2").then((r) => r.json()),
]);
console.log(a.name, b.name);
```
Τρέχουν **παράλληλα**, όχι το ένα μετά το άλλο.

## Άσκηση (40')

Στο `week01/day05/index.js`:

1. Γράψε τη `wait(ms)` και μια `async` function που τυπώνει `3… 2… 1… Πάμε!` με 1 δευτερόλεπτο ανάμεσα.
2. Γράψε `searchShows(query)` που κάνει fetch στο `https://api.tvmaze.com/search/shows?q=${query}` και **επιστρέφει** τα δεδομένα.
3. Κάλεσέ την με `"star wars"` και τύπωσε **με `map`** τα ονόματα των σειρών.
4. Τύπωσε για την πρώτη σειρά: όνομα, γλώσσα και rating. Για το `show.rating.average` χρησιμοποίησε `?.` και `??`, γιατί μερικές φορές είναι `null`.
5. Βάλε `try/catch` και έλεγχο `response.ok`. Δοκίμασε ένα λάθος URL για να δεις το μήνυμα σφάλματος.
6. **Bonus:** με `Promise.all` ψάξε ταυτόχρονα `"rocky"` και `"rambo"` και τύπωσε πόσα αποτελέσματα έφερε το καθένα.

```
node week01/day05/index.js
```

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 1 – Μέρα 5"`, `git push`.
