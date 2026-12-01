# Εβδ. 12 – Μέρα 5: Τύποι σε React components και hooks

Σήμερα εφαρμόζεις όλη την TS της εβδομάδας στο React (και στο React Native). Ασκήσεις στο `projects/rn-lab` ή στο `movies-app`.

## Θεωρία (20')

### 1. Props: `type` και destructuring
```tsx
type MovieCardProps = {
  movie: Movie;
  variant?: "compact" | "full";
  onPress?: (id: number) => void;
};

export function MovieCard({ movie, variant = "full", onPress }: MovieCardProps) { ... }
```
- Το `?` κάνει ένα prop **προαιρετικό**. Στο destructuring δίνεις προεπιλογή (`variant = "full"`), και μέσα στο component το `variant` είναι σίγουρα `"compact" | "full"`, χωρίς `undefined`.
- Ένα προαιρετικό callback (`onPress?`) το καλείς με `?.`: `onPress?.(movie.id)` (θυμάσαι το `LikeButton` της εβδ. 3).
- Ένωση από strings (`"compact" | "full"`) αντί για `string`: η TS δεν δέχεται `variant="compcat"`, και ο editor σου προτείνει τις επιλογές.

Συνήθειες ονομασίας: `ComponentNameProps` για τον τύπο, `on…` για callbacks, `is…`/`has…` για booleans (`isFavorite`, `hasPoster`).

### 2. Επέκταση των props ενός έτοιμου component
Θες ένα `AppButton` που δέχεται **όλα** τα props του `Pressable`, συν τα δικά σου:
```tsx
import type { ComponentProps } from "react";
import { Pressable } from "react-native";

type AppButtonProps = ComponentProps<typeof Pressable> & {
  title: string;
  variant?: "primary" | "ghost";
};

export function AppButton({ title, variant = "primary", style, ...rest }: AppButtonProps) {
  return (
    <Pressable {...rest} style={...}>
      <Text>{title}</Text>
    </Pressable>
  );
}
```
Τώρα το `<AppButton title="OK" onLongPress={...} disabled hitSlop={8} />` δουλεύει χωρίς να δηλώσεις τίποτα από αυτά.

Κομμάτι-κομμάτι:
- **`ComponentProps<typeof Pressable>`**: «όλα τα props που δέχεται το `Pressable`». Δεν τα γράφεις με το χέρι (είναι δεκάδες).
- **`& { … }`**: «**και** αυτά τα δικά μου». Το `&` ενώνει δύο τύπους σε έναν (intersection).
- **`...rest`**: στο destructuring, «ό,τι δεν πήρα με όνομα, μάζεψέ το εδώ» (rest της εβδ. 1).
- **`{...rest}`**: τα «απλώνεις» όλα πάνω στο `Pressable`.

```
<AppButton title="OK" variant="ghost" disabled hitSlop={8} onPress={save} />
              │          │            └────────── rest ──────────────┘
              └ δικό μου ┘                 → <Pressable disabled hitSlop={8} onPress={save} />
```
Το `style` το βγάζουμε χωριστά γιατί θέλουμε να το **συνδυάσουμε** με τα δικά μας στυλ αντί να τα σβήσει:
```tsx
<Pressable {...rest} style={[styles.base, variant === "ghost" && styles.ghost, style]} />
```
(Αν το `style` του `Pressable` είναι function `({ pressed }) => …`, ο συνδυασμός θέλει λίγη ακόμα δουλειά. Για αρχή, δέξου μόνο απλό στυλ.)
Για στυλ: `StyleProp<ViewStyle>`, `StyleProp<TextStyle>` από το `react-native`.

### 3. `children`
```tsx
import type { ReactNode, PropsWithChildren } from "react";

type CardProps = PropsWithChildren<{ title: string }>; // = { title: string; children?: ReactNode }
```
`children` είναι ό,τι γράφεις **ανάμεσα** στα tags:
```tsx
<Card title="Rocky">
  <Text>1976</Text>          ← αυτό είναι το children
  <Image … />                ← κι αυτό
</Card>

const Card = ({ title, children }: CardProps) => (
  <View style={styles.card}>
    <Text style={styles.title}>{title}</Text>
    {children}               ← εδώ «μπαίνουν»
  </View>
);
```
Το `ReactNode` σημαίνει «οτιδήποτε μπορεί να ζωγραφιστεί»: JSX, κείμενο, αριθμός, `null`, πίνακας από αυτά. Αν το `children` είναι **υποχρεωτικό**, γράψ' το ρητά: `{ title: string; children: ReactNode }`.

### 4. Props που είναι «ή αυτό ή εκείνο»
```tsx
type IconButtonProps =
  | { icon: string; label?: never; onPress: () => void }
  | { label: string; icon?: never; onPress: () => void };
```
Το `never` λέει «αυτό το prop δεν επιτρέπεται εδώ». Δεν μπορείς να δώσεις και τα δύο.

```tsx
<IconButton icon="heart" onPress={like} />                  // ✅
<IconButton label="Μου αρέσει" onPress={like} />            // ✅
<IconButton icon="heart" label="Μου αρέσει" onPress={like} />  // ❌ και τα δύο
<IconButton onPress={like} />                                // ❌ κανένα
```
Είναι το «make impossible states impossible» της Μέρας 3, για props. Χωρίς το `never`, η TS θα δεχόταν και τα δύο μαζί (ένα object με **περισσότερα** πεδία «ταιριάζει» και στις δύο παραλλαγές).

### 5. State και refs
```tsx
const [movie, setMovie] = useState<Movie | null>(null);
const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
const inputRef = useRef<TextInput>(null);
const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
```
Το `ReturnType<typeof setTimeout>` δουλεύει σωστά και στον browser και στο κινητό.

Ο κανόνας της Μέρας 4: γράψε τον τύπο **μόνο** όταν η αρχική τιμή δεν τον «δείχνει».

| Δήλωση | Γιατί |
|---|---|
| `useState(0)` | φαίνεται: number |
| `useState<Movie \| null>(null)` | από το `null` δεν φαίνεται τι θα έρθει |
| `useState<"idle" \| "loading" \| "done">("idle")` | αλλιώς θα γινόταν `string`, και θα δεχόταν `"lodaing"` |
| `useRef<TextInput>(null)` | ref σε στοιχείο: πες ποιο |
| `useRef(0)` | μετρητής: φαίνεται |

### 6. Events
- Web: `ChangeEvent<HTMLInputElement>`, `FormEvent<HTMLFormElement>`.
- React Native: τα περισσότερα events σου δίνουν κατευθείαν τιμές (`onChangeText: (text: string) => void`). Για τα υπόλοιπα, `GestureResponderEvent`, `NativeSyntheticEvent<...>`.
💡 Κόλπο: πέρνα το ποντίκι πάνω από το prop (π.χ. `onScroll`) για να δεις τον τύπο που περιμένει.

### 7. Τύποι για custom hooks
```tsx
export function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn((v) => !v), []);
  return [on, toggle] as const; // tuple, όχι (boolean | () => void)[]
}
```
Αν επιστρέφεις πολλά, προτίμησε **object** (`{ data, isLoading, refresh }`): η σειρά δεν μετράει.

Τι γίνεται χωρίς το `as const`:
```ts
return [on, toggle];            // τύπος: (boolean | (() => void))[]
const [isOpen, toggleOpen] = useToggle();
toggleOpen();                   // ❌ «μπορεί να είναι boolean», δεν καλείται
if (isOpen) …                   // και το isOpen «μπορεί να είναι function»

return [on, toggle] as const;   // τύπος: readonly [boolean, () => void]  ✅ κάθε θέση ξέρει τι είναι
```
Ένα hook με δικό του γενικό τύπο (Μέρα 4 + εβδ. 8):
```ts
export function useStoredState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  …
  return [value, setValue] as const;
}

const [favs, setFavs] = useStoredState<number[]>("favs", []);   // favs: number[]
```

### 8. Context χωρίς `null` ελέγχους παντού
```tsx
const Ctx = createContext<Value | null>(null);
export const useValue = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useValue: λείπει ο Provider");
  return v; // Value, όχι Value | null
};
```
Είναι το μοτίβο της εβδ. 5. Τώρα καταλαβαίνεις **γιατί** δουλεύει: το `if (!v) throw` είναι narrowing (Μέρα 1). Μετά από αυτό, η TS ξέρει ότι το `v` δεν είναι `null`.

### 9. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `props: any` | χάνεις αυτόματη συμπλήρωση και ελέγχους | `type …Props` |
| ξαναγράφεις τα props του `Pressable` | ελλιπή, ξεσυγχρονίζονται | `ComponentProps<typeof Pressable> & …` |
| `{...rest}` **μετά** από δικά σου props | τα σβήνει | `{...rest}` πρώτα, μετά τα δικά σου |
| hook που επιστρέφει πίνακα χωρίς `as const` | ανακατεμένοι τύποι | `as const` ή object |
| `React.FC<Props>` (θα το δεις σε παλιό κώδικα) | λειτουργεί, αλλά δεν χρειάζεται | `({ … }: Props) =>` |
| `variant: string` | δέχεται λάθη | ένωση: `"compact" \| "full"` |

## Άσκηση (40')

1. Ξαναγράψε το `AppButton` σου με `ComponentProps<typeof Pressable>` + `variant`, ώστε να δέχεται όλα τα props του Pressable.
2. Φτιάξε `Card` με `PropsWithChildren` και optional `style: StyleProp<ViewStyle>`.
3. Φτιάξε `IconButton` με το μοτίβο «ή icon ή label» (`never`). Δοκίμασε να δώσεις και τα δύο.
4. Φτιάξε το generic `List<T>` της χθεσινής θεωρίας για React Native (με `FlatList` μέσα) και χρησιμοποίησέ το για ταινίες και ηθοποιούς.
5. Βρες στο project σου όλα τα `any` (Ctrl+Shift+F, ψάξε `: any`) και αντικατέστησέ τα με σωστούς τύπους.
6. **Bonus:** φτιάξε `useAsync<T>(fn: () => Promise<T>)` που επιστρέφει discriminated union: `{ status: "loading" } | { status: "error"; error: Error } | { status: "success"; data: T }`.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 12 – Μέρα 5"`, `git push`.
