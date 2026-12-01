# Εβδ. 13 – Σαββατοκύριακο: Αρχιτεκτονική φακέλων ανά feature 🏗️

Όσο μεγαλώνει μια app, ο φάκελος `components/` γίνεται χάος με 50 αρχεία. Οι μεγάλες ομάδες οργανώνουν τον κώδικα **ανά λειτουργία (feature)**, όχι ανά είδος αρχείου.

**Χρόνος:** 1 ώρα.

🧭 Κόλλησες; Δες τον [οδηγό βημάτων](guide.html), με hints χωρίς έτοιμο κώδικα.

## Πριν (ανά είδος)
```
components/  MovieCard, MovieRow, FavoriteButton, LoginForm, Avatar, …
hooks/       useMovies, useFavorites, useAuth, …
api/         tmdb, favorites, …
stores/      auth, profile, …
```
Για να αλλάξεις κάτι στα «αγαπημένα», ανοίγεις 4 φακέλους.

## Μετά (ανά feature)
```
app/                      ← ΜΟΝΟ οθόνες/routes, λεπτές: παίρνουν από features και ζωγραφίζουν
src/
├── features/
│   ├── movies/
│   │   ├── api.ts        ← κλήσεις TMDB
│   │   ├── hooks.ts      ← useTrending, useMovie, …
│   │   ├── types.ts
│   │   ├── components/   ← MovieCard, MovieRow, MovieDetailsView
│   │   └── index.ts      ← τι «εξάγει» το feature προς τα έξω
│   ├── favorites/
│   │   ├── api.ts  hooks.ts  components/FavoriteButton.tsx  index.ts
│   ├── auth/
│   │   ├── store.ts  components/LoginForm.tsx  index.ts
│   └── profile/
├── components/ui/        ← γενικά, χωρίς λογική εφαρμογής: AppButton, Card, Tabs, Skeleton
├── lib/                  ← supabase.ts, queryClient.ts
└── theme/                ← χρώματα, spacing, typography
```

## Κανόνες
1. Κάθε feature έχει ένα `index.ts` που εξάγει **μόνο** ό,τι χρειάζονται οι άλλοι:
   ```ts
   export { FavoriteButton } from "./components/FavoriteButton";
   export { useFavorites, useToggleFavorite } from "./hooks";
   ```
   Οι άλλοι κάνουν `import { FavoriteButton } from "@/src/features/favorites";`, και ποτέ από τα «εσωτερικά» του.
2. Τα `components/ui` **δεν** κάνουν import από `features`. (Είναι γενικά, δεν ξέρουν τι είναι «ταινία».)
3. Τα αρχεία στο `app/` είναι **λεπτά**: λίγες γραμμές, συνδέουν hooks με views.
4. Ό,τι χρησιμοποιείται από **ένα** feature μένει μέσα σε αυτό. Ανεβαίνει στα κοινά μόνο όταν το χρειαστούν δύο.

## Βήματα
1. Φτιάξε τη νέα δομή στο `movies-app` και μετακίνησε τα αρχεία. Το VS Code ενημερώνει τα imports αν μετακινείς από το Explorer (σύρσιμο), και ρωτάει «Update imports?» → **Yes**.
2. Φτιάξε τα `index.ts` για κάθε feature.
3. Κάνε τις οθόνες στο `app/` όσο πιο λεπτές γίνεται.
4. `npx tsc --noEmit`: κανένα σφάλμα.
5. Έλεγξε ότι η app δουλεύει ακριβώς όπως πριν.
6. **Bonus:** γράψε στο `projects/movies-app/ARCHITECTURE.md` μια σύντομη περιγραφή της δομής και των κανόνων, όπως θα την έδινες σε έναν νέο συνάδελφο.

## Κλείσιμο
Τσέκαρε «Το ολοκλήρωσα» στη σελίδα του Σ/Κ και κάνε `git add .`, `git commit -m "Εβδ. 13 – Αρχιτεκτονική"`, `git push`.
