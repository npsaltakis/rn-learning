# Εβδ. 8 – Μέρα 4: Zustand

Στην εβδ. 7 το modal «Νέα ταινία» δεν μπορούσε να βάλει την ταινία στη λίστα, γιατί το state ζούσε σε άλλη οθόνη. Και τα «Αγαπημένα» πρέπει να φαίνονται σε 3 μέρη (λίστα, λεπτομέρειες, tab). Το **Zustand** είναι ένα μικρό, απλό «global store».

## Πότε τι χρησιμοποιείς

| Είδος state | Εργαλείο |
|---|---|
| Μέσα σε ένα component | `useState` / `useReducer` |
| Δεδομένα από **server / API** | **TanStack Query** |
| Δεδομένα της **app** που μοιράζονται πολλές οθόνες (αγαπημένα, ρυθμίσεις, καλάθι) | **Zustand** |
| Σπάνια αλλαγή, «όλη η app» (θέμα, γλώσσα) | Context ή Zustand |

## Θεωρία (20')

### 1. Εγκατάσταση
```
npm install zustand
```

### 2. Δημιουργία store: `stores/favorites.ts`
```tsx
import { create } from "zustand";

type FavoritesState = {
  ids: number[];
  toggle: (id: number) => void;
  clear: () => void;
};

export const useFavorites = create<FavoritesState>()((set) => ({
  ids: [],
  toggle: (id) =>
    set((state) => ({
      ids: state.ids.includes(id) ? state.ids.filter((x) => x !== id) : [...state.ids, id],
    })),
  clear: () => set({ ids: [] }),
}));
```
- Το `set` αλλάζει το state. Δίνεις **μόνο τα πεδία που αλλάζουν**.
- Ίδιος κανόνας με το React: νέος πίνακας, όχι `push`.
- Χωρίς Provider! Απλώς κάνεις import το hook.

### 3. Χρήση: οπουδήποτε
```tsx
import { useFavorites } from "@/stores/favorites";

// μόνο ό,τι χρειάζεσαι (selector)
const ids = useFavorites((s) => s.ids);
const toggle = useFavorites((s) => s.toggle);

const isFav = useFavorites((s) => s.ids.includes(movie.id));

<Pressable onPress={() => toggle(movie.id)}>
  <Ionicons name={isFav ? "heart" : "heart-outline"} size={24} color="red" />
</Pressable>
```
Με τον selector `(s) => s.ids`, το component ξαναζωγραφίζεται **μόνο** όταν αλλάζει αυτό που διάλεξε.

### 4. Αποθήκευση με `persist`
Τα αγαπημένα πρέπει να μένουν και όταν κλείσει η app:
```tsx
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const useFavorites = create<FavoritesState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) => set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id] })),
      clear: () => set({ ids: [] }),
    }),
    {
      name: "favorites",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
```
Δύο γραμμές, και γλιτώνεις όλο τον κώδικα με τα `loaded` της Δευτέρας.

### 5. Διάβασμα έξω από component
```tsx
const ids = useFavorites.getState().ids;
```

## Άσκηση (40')

Στο `rn-lab`:

1. Φτιάξε `stores/favorites.ts` με `persist` (εγκατέστησε το AsyncStorage αν δεν το έχεις στο `rn-lab`).
2. Καρδιά ❤️ / 🤍 σε κάθε κάρτα της λίστας **και** στις λεπτομέρειες. Πάτα στη μία οθόνη και δες την αλλαγή στην άλλη.
3. Tab «Αγαπημένα»: δείχνει μόνο τις αγαπημένες ταινίες, με `ListEmptyComponent`.
4. `tabBarBadge` στο tab με το πλήθος. Υπόδειξη: στο `(tabs)/_layout.tsx`, `const count = useFavorites((s) => s.ids.length);`.
5. Φτιάξε `stores/movies.ts` με τον πίνακα ταινιών και `addMovie(movie)`. Κάνε το modal «Νέα ταινία» να προσθέτει **πραγματικά** στη λίστα. 🎉
6. **Bonus:** κουμπί «Καθάρισε όλα» στο tab Αγαπημένα, με `Alert` επιβεβαίωσης.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 8 – Μέρα 4"`, `git push`.
