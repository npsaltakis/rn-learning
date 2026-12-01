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

### 0. Ποιο πρόβλημα λύνει
Θυμήσου την εβδ. 7: η ταινία που πρόσθετες στο modal «Νέα ταινία» **δεν** εμφανιζόταν στη λίστα, γιατί το state ζούσε σε άλλη οθόνη. Και η ❤️ στις λεπτομέρειες δεν μπορεί να ενημερώσει το tab «Αγαπημένα».

Λύσεις που ξέρεις:
- **Lifting state up** (εβδ. 4): οι οθόνες του router δεν είναι «παιδιά» σου με props, άρα δεν βολεύει.
- **Context** (εβδ. 5): δουλεύει, αλλά θέλει Provider, `createContext`, custom hook, έλεγχο για `null`, και ξαναζωγραφίζει όλους όσοι το διαβάζουν σε κάθε αλλαγή.

Το **Zustand** είναι ένα «κοινό κουτί» έξω από όλα τα components. Όποιο component θέλει, διαβάζει από αυτό ή το αλλάζει, και ξαναζωγραφίζονται **μόνο** όσα επηρεάστηκαν.
```
        ┌──────── useFavorites (store) ────────┐
        │ ids: [1, 7]                           │
        │ toggle(id), clear()                   │
        └───────────────────────────────────────┘
          ▲ διαβάζει        ▲ toggle(7)       ▲ διαβάζει
   tab «Ταινίες»     οθόνη λεπτομερειών    tab «Αγαπημένα»
    (❤️ στις κάρτες)       (❤️ κουμπί)       (λίστα + badge)
```

Πού μπαίνει τι:

| Είδος state | Εργαλείο |
|---|---|
| ένα component μόνο (ανοιχτό μενού, κείμενο input) | `useState` |
| δεδομένα από server (σειρές, σχόλια) | TanStack Query |
| κοινό state της app (αγαπημένα, καλάθι, ρυθμίσεις) | **Zustand** |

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

Διάβασέ το κομμάτι-κομμάτι:
- `create<FavoritesState>()(…)` φτιάχνει το store και σου δίνει πίσω ένα **hook** (`useFavorites`). Οι διπλές παρενθέσεις `()(` είναι κόλπο για να δουλεύουν σωστά οι τύποι της TS. Απλώς γράψ' το έτσι.
- Η function `(set) => ({ … })` επιστρέφει την **αρχική κατάσταση**: τα δεδομένα (`ids: []`) **και** τις functions που τα αλλάζουν (`toggle`, `clear`), όλα μαζί σε ένα object.
- Το `set` είναι σαν το `setState`, με δύο μορφές:
```tsx
set({ ids: [] });                              // νέα τιμή κατευθείαν
set((state) => ({ ids: [...state.ids, 5] }));  // από την παλιά (σαν το prev)
```
- Το `set` **ενώνει** ό,τι του δίνεις με το υπόλοιπο state. Αν το store είχε και `sort: "az"`, το `set({ ids: [] })` αφήνει το `sort` όπως είναι. Δεν χρειάζεται `...state`.

Είναι σαν τον reducer της εβδ. 5: όλη η λογική σε ένα αρχείο. Η διαφορά είναι ότι αντί για `dispatch({ type: "toggle", id })` καλείς κατευθείαν `toggle(id)`.

Ένα ακόμα παράδειγμα, καλάθι:
```tsx
type CartItem = { id: number; title: string; qty: number };

type CartState = {
  items: CartItem[];
  add: (item: Omit<CartItem, "qty">) => void;
  remove: (id: number) => void;
};

export const useCart = create<CartState>()((set) => ({
  items: [],
  add: (item) =>
    set((s) => {
      const existing = s.items.find((i) => i.id === item.id);
      return existing
        ? { items: s.items.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i)) }
        : { items: [...s.items, { ...item, qty: 1 }] };
    }),
  remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
}));
```
Το `Omit<CartItem, "qty">` σημαίνει «ό,τι έχει το `CartItem`, εκτός από το `qty`» (utility types, εβδ. 12).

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

Ο selector είναι μια function που «διαλέγει» από όλο το store μόνο αυτό που χρειάζεσαι:
```tsx
const count = useFavorites((s) => s.ids.length);                // μόνο ο αριθμός
const isFav = useFavorites((s) => s.ids.includes(movie.id));    // μόνο true/false
```
Με το `isFav`, η κάρτα του Rocky ξαναζωγραφίζεται **μόνο** όταν αλλάζει το αν το Rocky είναι αγαπημένο. Αν πατήσεις ❤️ στο Alien, η κάρτα του Rocky δεν κουνιέται. Σε μια λίστα 100 ταινιών αυτό μετράει.

```tsx
const store = useFavorites();   // ⚠️ δουλεύει, αλλά ξαναζωγραφίζει σε ΚΑΘΕ αλλαγή του store
```

⚠️ Μην επιστρέφεις **νέο** πίνακα ή object από selector:
```tsx
useFavorites((s) => s.ids.filter((id) => id > 5));   // ❌ νέος πίνακας κάθε φορά → ατελείωτα renders
const ids = useFavorites((s) => s.ids);              // ✅ διάλεξε τα δεδομένα…
const big = ids.filter((id) => id > 5);              // …και υπολόγισε μετά, στο component
```
Θυμάσαι τη Μέρα 1 της εβδ. 4: το React (και το Zustand) συγκρίνει «είναι το ίδιο κουτί;». Ένας καινούριος πίνακας είναι πάντα «άλλο κουτί».

Με TanStack Query μαζί: το store κρατάει **μόνο τα ids**. Τα δεδομένα κάθε ταινίας τα φέρνει το Query:
```tsx
// (tabs)/favorites.tsx
const ids = useFavorites((s) => s.ids);
// για κάθε id, ένα <FavoriteRow id={id} /> που κάνει useQuery(["show", id])
```
Έτσι δεν κρατάς δύο αντίγραφα των ίδιων δεδομένων που μπορεί να «ξεσυγχρονιστούν».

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

Τι άλλαξε σε σχέση με πριν: το ίδιο `(set) => ({ … })` το «τυλίγεις» σε `persist(…, { επιλογές })`.
- `name`: το κλειδί στο AsyncStorage. Πρέπει να είναι **μοναδικό** για κάθε store.
- `storage`: πού σώζει. Χωρίς αυτό, θα προσπαθούσε να χρησιμοποιήσει το `localStorage`, που δεν υπάρχει στο κινητό.

Από εκεί και πέρα, σε **κάθε** `set` το store σώζεται μόνο του, και όταν ανοίγει η app φορτώνεται μόνο του. Για μια στιγμή στην αρχή το store έχει τις αρχικές τιμές (`ids: []`), μέχρι να διαβαστεί το AsyncStorage. Στις περισσότερες οθόνες δεν φαίνεται καν.

Αν θες να σώζονται μόνο **κάποια** πεδία (π.χ. όχι ένα προσωρινό `searchText`):
```tsx
{
  name: "favorites",
  storage: createJSONStorage(() => AsyncStorage),
  partialize: (s) => ({ ids: s.ids }),   // σώσε μόνο τα ids
}
```

### 5. Διάβασμα έξω από component
```tsx
const ids = useFavorites.getState().ids;
```
Τα hooks (`useFavorites(...)`) δουλεύουν **μόνο** μέσα σε components (κανόνες της εβδ. 5). Έξω από αυτά (σε μια απλή function, σε ένα αρχείο `api/`, σε έναν handler ειδοποίησης) χρησιμοποιείς το `getState()`:
```tsx
// api/favorites.ts
export const shareFavorites = async () => {
  const { ids } = useFavorites.getState();
  await Share.share({ message: `Τα αγαπημένα μου: ${ids.join(", ")}` });
};

useFavorites.getState().clear();   // και για να καλέσεις actions
```
⚠️ Το `getState()` διαβάζει την τιμή **εκείνης της στιγμής** και **δεν** ξαναζωγραφίζει τίποτα όταν αλλάξει. Μέσα σε component χρησιμοποίησε πάντα το hook.

### 6. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `state.ids.push(id)` μέσα στο `set` | η οθόνη δεν ενημερώνεται | `[...state.ids, id]` |
| `create<State>((set) => …)` | προβλήματα με τους τύπους | `create<State>()((set) => …)` |
| selector που επιστρέφει νέο πίνακα | ατελείωτα renders | διάλεξε, και υπολόγισε στο component |
| `getState()` μέσα στο JSX | δεν ενημερώνεται | `useFavorites((s) => …)` |
| ίδιο `name` σε δύο persist stores | το ένα γράφει πάνω στο άλλο | μοναδικό `name` |
| δεδομένα από API μέσα στο Zustand | διπλά αντίγραφα, χωρίς cache | API → TanStack Query, το store μόνο ids/ρυθμίσεις |

## Άσκηση (40')

Στο `rn-lab`:

1. Φτιάξε `stores/favorites.ts` με `persist` (εγκατέστησε το AsyncStorage αν δεν το έχεις στο `rn-lab`).
2. Καρδιά ❤️ / 🤍 σε κάθε κάρτα της λίστας **και** στις λεπτομέρειες. Πάτα στη μία οθόνη και δες την αλλαγή στην άλλη.
3. Tab «Αγαπημένα»: δείχνει μόνο τις αγαπημένες ταινίες, με `ListEmptyComponent`.
4. `tabBarBadge` στο tab με το πλήθος. Υπόδειξη: στο `(tabs)/_layout.tsx`, `const count = useFavorites((s) => s.ids.length);`.
5. Φτιάξε `stores/movies.ts` με τον πίνακα ταινιών και `addMovie(movie)`. Κάνε το modal «Νέα ταινία» να προσθέτει **πραγματικά** στη λίστα. 🎉
6. **Bonus:** κουμπί «Καθάρισε όλα» στο tab Αγαπημένα, με `Alert` επιβεβαίωσης.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 8 – Μέρα 4"`, `git push`.
