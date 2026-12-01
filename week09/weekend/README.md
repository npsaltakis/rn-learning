# Εβδ. 9 – Σαββατοκύριακο: Αγαπημένα στο cloud ☁️❤️

Τα αγαπημένα του Movies App μέχρι τώρα ζούσαν στο Zustand + AsyncStorage (μόνο σε αυτό το κινητό). Σήμερα τα μεταφέρεις στο **Supabase**: συνδέεσαι από άλλο κινητό και είναι εκεί.

**Χρόνος:** 1 ώρα.

🧭 Κόλλησες; Δες τον [οδηγό βημάτων](guide.html), με hints χωρίς έτοιμο κώδικα.

## Βήματα

1. **`api/favorites.ts`** με τρεις functions:
   - `getFavorites()`: `select("*")`
   - `addFavorite(movie)`: `insert({ movie_id, title, poster_path })`
   - `removeFavorite(movieId)`: `delete().eq("movie_id", movieId)`
2. **`hooks/useFavorites.ts`:**
   - `useFavorites()`: `useQuery` με key `["favorites", userId]`
   - `useToggleFavorite()`: `useMutation` που προσθέτει ή αφαιρεί, και στο `onSuccess` κάνει `invalidateQueries({ queryKey: ["favorites"] })`
   - `useIsFavorite(movieId)`: χρησιμοποιεί τα δεδομένα του `useFavorites()` και επιστρέφει `true`/`false`
3. Αντικατέστησε το παλιό Zustand store αγαπημένων με τα νέα hooks, στις κάρτες, στις λεπτομέρειες και στο tab.
4. Η καρδιά δείχνει `ActivityIndicator` όσο γίνεται η αλλαγή (`isPending` του mutation).
5. Μην αφήνεις να μπει η ίδια ταινία δύο φορές. Στο Supabase πρόσθεσε **unique constraint** στις στήλες `(user_id, movie_id)`, στο SQL Editor:
   ```sql
   alter table favorites add constraint favorites_user_movie_unique unique (user_id, movie_id);
   ```
6. Δοκίμασε: πρόσθεσε αγαπημένα, άνοιξε το **Table Editor** στο Supabase και δες τις εγγραφές να εμφανίζονται.
7. **Bonus, optimistic update:** η καρδιά γεμίζει **αμέσως**, πριν απαντήσει ο server, και αν αποτύχει, επιστρέφει πίσω. Ψάξε «optimistic updates» στην τεκμηρίωση του TanStack Query (`onMutate`, `setQueryData`).

## Κλείσιμο
Τσέκαρε «Το ολοκλήρωσα» στη σελίδα του Σ/Κ και κάνε `git add .`, `git commit -m "Εβδ. 9 – Αγαπημένα στο Supabase"`, `git push`.

🎉 Έχεις πλέον μια **full-stack** εφαρμογή: UI, API, βάση δεδομένων και χρήστες. Την τελευταία εβδομάδα τη βγάζεις στον κόσμο.
