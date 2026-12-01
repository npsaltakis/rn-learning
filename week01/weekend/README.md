# Εβδ. 1 – Σαββατοκύριακο: Show Finder 🔎

Μικρό project που ενώνει **όλα** όσα έμαθες την εβδομάδα: `const`/`let`, arrow functions, template strings, destructuring, spread, `map`/`filter`/`find`/`reduce`, `async/await`, `fetch`.

**Χρόνος:** 1 ώρα. Αν δεν τελειώσεις, συνέχισε την άλλη μέρα.

🧭 Κόλλησες; Δες τον [οδηγό βημάτων](guide.html), με hints χωρίς έτοιμο κώδικα.

## Τι φτιάχνεις
Ένα script που ψάχνει σειρές στο TVmaze και τυπώνει μια όμορφη αναφορά στο terminal.

API: `https://api.tvmaze.com/search/shows?q=ΛΕΞΗ`

## Βήματα

Στο `week01/weekend/index.js`:

1. **Αναζήτηση:** μια `async` function `search(query)` που επιστρέφει τα αποτελέσματα, με `try/catch` και έλεγχο `response.ok`.
2. **Καθάρισμα:** με `map` και destructuring μετάτρεψε κάθε αποτέλεσμα σε απλό object `{ name, year, rating, genres }`.
   - `year`: από το `show.premiered`, που είναι π.χ. `"2008-01-20"`. Υπόδειξη: `premiered?.slice(0, 4)`.
   - `rating`: `show.rating?.average ?? 0`
3. **Φίλτρο:** κράτα μόνο όσες έχουν `rating > 0`.
4. **Ταξινόμηση:** κατά rating, φθίνουσα (σε αντίγραφο!).
5. **Εκτύπωση:** κάθε σειρά σε μια γραμμή:
   ```
   1. Breaking Bad (2008) ⭐ 9.2 – Drama, Crime, Thriller
   ```
   Υπόδειξη: `genres.join(", ")`. Για τον αριθμό: το `map` δίνει και δεύτερο όρισμα, τη θέση: `.map((show, index) => ...)`.
6. **Στατιστικά** με `reduce`: μέσος όρος rating και η καλύτερη σειρά.
7. **Bonus:** πάρε τη λέξη αναζήτησης από το terminal:
   ```js
   const query = process.argv[2] ?? "rocky";
   ```
   και τρέξε:
   ```
   node week01/weekend/index.js "the office"
   ```

## Κλείσιμο
Τσέκαρε «Το ολοκλήρωσα» στη σελίδα του Σ/Κ και κάνε `git add .`, `git commit -m "Εβδ. 1 – Show Finder"`, `git push`. 🎉 Τελείωσε η πρώτη εβδομάδα!
