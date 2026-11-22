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
Για στυλ: `StyleProp<ViewStyle>`, `StyleProp<TextStyle>` από το `react-native`.

### 3. `children`
```tsx
import type { ReactNode, PropsWithChildren } from "react";

type CardProps = PropsWithChildren<{ title: string }>; // = { title: string; children?: ReactNode }
```

### 4. Props που είναι «ή αυτό ή εκείνο»
```tsx
type IconButtonProps =
  | { icon: string; label?: never; onPress: () => void }
  | { label: string; icon?: never; onPress: () => void };
```
Το `never` λέει «αυτό το prop δεν επιτρέπεται εδώ». Δεν μπορείς να δώσεις και τα δύο.

### 5. State και refs
```tsx
const [movie, setMovie] = useState<Movie | null>(null);
const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");
const inputRef = useRef<TextInput>(null);
const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
```
Το `ReturnType<typeof setTimeout>` δουλεύει σωστά και στον browser και στο κινητό.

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

### 8. Context χωρίς `null` ελέγχους παντού
```tsx
const Ctx = createContext<Value | null>(null);
export const useValue = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useValue: λείπει ο Provider");
  return v; // Value, όχι Value | null
};
```

## Άσκηση (40')

1. Ξαναγράψε το `AppButton` σου με `ComponentProps<typeof Pressable>` + `variant`, ώστε να δέχεται όλα τα props του Pressable.
2. Φτιάξε `Card` με `PropsWithChildren` και optional `style: StyleProp<ViewStyle>`.
3. Φτιάξε `IconButton` με το μοτίβο «ή icon ή label» (`never`). Δοκίμασε να δώσεις και τα δύο.
4. Φτιάξε το generic `List<T>` της χθεσινής θεωρίας για React Native (με `FlatList` μέσα) και χρησιμοποίησέ το για ταινίες και ηθοποιούς.
5. Βρες στο project σου όλα τα `any` (Ctrl+Shift+F, ψάξε `: any`) και αντικατέστησέ τα με σωστούς τύπους.
6. **Bonus:** φτιάξε `useAsync<T>(fn: () => Promise<T>)` που επιστρέφει discriminated union: `{ status: "loading" } | { status: "error"; error: Error } | { status: "success"; data: T }`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 12 – Μέρα 5"`, `git push`.
