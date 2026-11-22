# 📖 Λεξικό όρων

Κάθε όρος: τι είναι, ένα μικρό παράδειγμα, και σε ποιο μάθημα το είδαμε (📍).

## JavaScript

### `const` / `let`
Δηλώνουν μεταβλητή. Το `const` δεν ξαναδέχεται τιμή, το `let` δέχεται. Προτιμάμε `const` και βάζουμε `let` μόνο όταν η τιμή αλλάζει. Το `var` δεν το χρησιμοποιούμε.
```js
const title = "Rocky";
let views = 0;
views = views + 1;
```
📍 [Εβδ. 1 · Μ1](week01/day01/README.md)

### Arrow function `=>`
Σύντομος τρόπος να γράψεις function. Με `{}` χρειάζεται `return`.
```js
const double = (n) => {
  return n * 2;
};
```
📍 [Εβδ. 1 · Μ1](week01/day01/README.md)

### Template string
String με backticks, μέσα στο οποίο βάζεις τιμές με `${}`.
```js
const text = `${title} (${year})`;
```
📍 [Εβδ. 1 · Μ1](week01/day01/README.md)

### Destructuring
Βγάζει τιμές από object ή πίνακα σε μεταβλητές.
```js
const { title, year } = movie;
const [first, second] = movies;
```
📍 [Εβδ. 1 · Μ2](week01/day02/README.md)

### Spread `...`
«Άπλωσε» τα περιεχόμενα ενός object ή πίνακα μέσα σε **νέο** object ή πίνακα. Χρησιμοποιείται για αντίγραφα χωρίς να αλλάξει το αρχικό.
```js
const sequel = { ...movie, title: "Rocky II" };
const more = [...cast, "Carl Weathers"];
```
📍 [Εβδ. 1 · Μ2](week01/day02/README.md)

### Rest `...`
Το ίδιο σύμβολο με το spread, αλλά **μαζεύει** τα υπόλοιπα, σε παραμέτρους ή σε destructuring. Ο κανόνας: αριστερά του `=` ή στις παραμέτρους είναι rest, αλλού είναι spread.
```js
const average = (...scores) => { /* scores είναι πίνακας */ };
const { password, ...safeUser } = user;
```
📍 [Εβδ. 1 · Μ2](week01/day02/README.md)

### Optional chaining `?.`
Διαβάζει ένα πεδίο **μόνο αν** υπάρχει αυτό που είναι αριστερά. Αλλιώς δίνει `undefined` αντί να σκάσει.
```js
movie.awards?.actors; // undefined, όχι σφάλμα
```
📍 [Εβδ. 1 · Μ2](week01/day02/README.md)

### Nullish coalescing `??`
Δίνει μια προεπιλεγμένη τιμή όταν αριστερά υπάρχει `null` ή `undefined`. Διαφέρει από το `||`, που αντικαθιστά και τα `0`, `""`, `false`.
```js
const name = found?.title ?? "Δεν βρέθηκε";
```
📍 [Εβδ. 1 · Μ2](week01/day02/README.md)

### `map`
Φτιάχνει **νέο πίνακα ίδιου μήκους**, μετατρέποντας κάθε στοιχείο. Στο React έτσι φτιάχνεται κάθε λίστα στην οθόνη.
```js
const titles = movies.map((m) => {
  return m.title;
});
```
📍 [Εβδ. 1 · Μ3](week01/day03/README.md)

### `filter`
Νέος πίνακας μόνο με τα στοιχεία που περνούν τον έλεγχο (`true`).
```js
const recent = movies.filter((m) => {
  return m.year > 1990;
});
```
📍 [Εβδ. 1 · Μ3](week01/day03/README.md)

### `find`
Επιστρέφει το **πρώτο** στοιχείο που ταιριάζει, ή `undefined` αν δεν βρει κανένα.
```js
const rambo = movies.find((m) => {
  return m.title === "Rambo";
});
```
📍 [Εβδ. 1 · Μ3](week01/day03/README.md)

### `some` / `every`
Το `some` ρωτά «υπάρχει **έστω ένα** που περνάει τον έλεγχο;» και το `every` «περνάνε **όλα**;». Και τα δύο επιστρέφουν `true` ή `false`.
```js
const hasOld = movies.some((m) => {
  return m.year < 1980;
});
```
📍 [Εβδ. 1 · Μ3](week01/day03/README.md)

### Chaining (αλυσίδα)
Μέθοδοι η μία μετά την άλλη. Η καθεμία δουλεύει πάνω στο αποτέλεσμα της προηγούμενης.
```js
movies.filter((m) => { return m.rating < 7; })
      .map((m) => { return m.title; });
```
📍 [Εβδ. 1 · Μ3](week01/day03/README.md)

### `reduce`
«Μαζεύει» έναν πίνακα σε **μία** τιμή (άθροισμα, object, κ.λπ.). Το `acc` είναι το αποτέλεσμα μέχρι στιγμής και το `0` η αρχική του τιμή.
```js
const total = scores.reduce((acc, s) => {
  return acc + s;
}, 0);
```
📍 [Εβδ. 1 · Μ4](week01/day04/README.md)

### Promise
Μια τιμή που θα έρθει **αργότερα**, π.χ. απάντηση από server. Είναι είτε fulfilled (ήρθε) είτε rejected (σφάλμα).
📍 [Εβδ. 1 · Μ5](week01/day05/README.md)

### `async` / `await`
Το `await` περιμένει ένα Promise χωρίς να «παγώνει» το πρόγραμμα, και μπαίνει μόνο μέσα σε `async` function. Τα σφάλματα πιάνονται με `try` / `catch`.
```js
const load = async () => {
  try {
    const res = await fetch(url);
    const data = await res.json();
  } catch (err) {
    console.log("Σφάλμα", err);
  }
};
```
📍 [Εβδ. 1 · Μ5](week01/day05/README.md)

### `fetch`
Κάνει αίτημα HTTP σε ένα API. Επιστρέφει Promise με την απάντηση. Το `res.ok` δείχνει αν πέτυχε.
📍 [Εβδ. 1 · Μ5](week01/day05/README.md)

### Scope
Πού «φαίνεται» μια μεταβλητή. Οι `const` / `let` ζουν μέσα στα `{}` όπου δηλώθηκαν.
📍 [Εβδ. 11 · Μ1](week11/day01/README.md)

### Closure
Μια function που «θυμάται» τις μεταβλητές του σημείου όπου φτιάχτηκε, ακόμα κι όταν αυτό έχει τελειώσει.
```js
const makeCounter = () => {
  let count = 0;
  return () => {
    count = count + 1;
    return count;
  };
};
```
📍 [Εβδ. 11 · Μ1](week11/day01/README.md)

### `this` και `class`
Το `class` είναι καλούπι για objects με δεδομένα και μεθόδους. Το `this` δείχνει το object πάνω στο οποίο καλείται η μέθοδος. Το `extends` δημιουργεί κληρονομικότητα.
📍 [Εβδ. 11 · Μ2](week11/day02/README.md)

### Event loop
Ο μηχανισμός με τον οποίο η JS (που τρέχει σε ένα thread) εκτελεί ασύγχρονο κώδικα. Πρώτα τρέχουν τα microtasks (Promises) και μετά οι timers (`setTimeout`).
📍 [Εβδ. 11 · Μ3](week11/day03/README.md)

### `Map` / `Set`
Το `Map` είναι ζεύγη κλειδί→τιμή, με κλειδί οποιονδήποτε τύπο. Το `Set` είναι συλλογή χωρίς διπλότυπα.
```js
const unique = [...new Set([1, 1, 2])]; // [1, 2]
```
📍 [Εβδ. 11 · Μ4](week11/day04/README.md)

### Immutability
Δεν αλλάζουμε τα υπάρχοντα δεδομένα. Φτιάχνουμε **νέα** με spread, `map` ή `filter`. Είναι απαραίτητο στο React. Για βαθύ αντίγραφο υπάρχει το `structuredClone`.
📍 [Εβδ. 11 · Μ4](week11/day04/README.md)

### `AbortController`
Ακυρώνει ένα `fetch` που τρέχει, π.χ. όταν ο χρήστης φύγει από την οθόνη.
📍 [Εβδ. 11 · Μ5](week11/day05/README.md)

## TypeScript

### Type / type inference
Ο τύπος λέει τι τιμή χωράει μια μεταβλητή. Συχνά το TypeScript τον **καταλαβαίνει μόνο του** (inference).
```ts
let views = 0;          // number, το βρήκε μόνο του
const title: string = "Rocky";
```
📍 [Εβδ. 2 · Μ1](week02/day01/README.md)

### `interface` / `type`
Περιγράφουν το σχήμα ενός object. Για objects κάνουν σχεδόν το ίδιο.
```ts
type Movie = { title: string; year: number; rating?: number };
```
📍 [Εβδ. 2 · Μ2](week02/day02/README.md)

### Union type `|`
Η τιμή μπορεί να είναι **ένα από** πολλά.
```ts
type Status = "loading" | "success" | "error";
```
📍 [Εβδ. 2 · Μ3](week02/day03/README.md)

### Optional πεδίο `?`
Πεδίο που μπορεί να λείπει. Ο τύπος του γίνεται `τύπος | undefined`.
📍 [Εβδ. 2 · Μ3](week02/day03/README.md)

### Generics `<T>`
Τύπος-«παράμετρος», ώστε η ίδια function να δουλεύει με πολλούς τύπους.
```ts
const first = <T,>(items: T[]): T | undefined => {
  return items[0];
};
```
📍 [Εβδ. 2 · Μ4](week02/day04/README.md) · [Εβδ. 12 · Μ4](week12/day04/README.md)

### `import` / `export`
Μοιράζουν κώδικα ανάμεσα σε αρχεία (modules). Για τύπους γράφουμε `import type`.
📍 [Εβδ. 2 · Μ5](week02/day05/README.md)

### Narrowing / type guard
Το TypeScript «στενεύει» τον τύπο μετά από έναν έλεγχο (`typeof`, `in`, `===`).
```ts
if (typeof id === "string") { /* εδώ το id είναι string */ }
```
📍 [Εβδ. 12 · Μ1](week12/day01/README.md)

### Utility types
Έτοιμοι τύποι που φτιάχνουν νέους: `Partial<T>`, `Pick<T, K>`, `Omit<T, K>`, `Record<K, V>`.
📍 [Εβδ. 12 · Μ2](week12/day02/README.md)

### `as const` / `satisfies`
Το `as const` κάνει τις τιμές readonly με ακριβή τύπο. Το `satisfies` ελέγχει ότι μια τιμή ταιριάζει σε έναν τύπο, χωρίς να χαθεί ο ακριβής τύπος της.
📍 [Εβδ. 12 · Μ3](week12/day03/README.md)

### Discriminated union
Union από objects με ένα κοινό πεδίο-«ετικέτα» (π.χ. `status`). Ελέγχοντάς το, το TypeScript ξέρει ποια είναι τα υπόλοιπα πεδία.
📍 [Εβδ. 12 · Μ3](week12/day03/README.md)

### `tsc --noEmit`
Ελέγχει τους τύπους χωρίς να βγάλει αρχεία. Στο repo τρέχει με `npm run check`.
📍 [Εβδ. 2 · Μ1](week02/day01/README.md)

## React

### Component
Μια function που επιστρέφει UI (JSX). Το όνομα ξεκινά με κεφαλαίο.
📍 [Εβδ. 3 · Μ1](week03/day01/README.md)

### JSX
HTML-όμοια σύνταξη μέσα στη JS. Οι τιμές μπαίνουν με `{}`.
```jsx
<h1>{movie.title}</h1>
```
📍 [Εβδ. 3 · Μ1](week03/day01/README.md)

### Vite
Εργαλείο που στήνει και τρέχει γρήγορα ένα project React για web.
📍 [Εβδ. 3 · Μ1](week03/day01/README.md)

### Props
Τα δεδομένα που περνάει ένας γονιός σε ένα component, όπως παράμετροι σε function. Είναι read-only.
```jsx
<MovieCard title="Rocky" year={1976} />
```
📍 [Εβδ. 3 · Μ2](week03/day02/README.md)

### Conditional rendering
Εμφάνιση στοιχείων υπό συνθήκη, με `&&` ή `? :`.
```jsx
{isLoading ? <Spinner /> : <List />}
```
📍 [Εβδ. 3 · Μ3](week03/day03/README.md)

### `key`
Μοναδικό αναγνωριστικό σε κάθε στοιχείο λίστας, ώστε το React να ξέρει ποιο άλλαξε. Βάζουμε id, όχι index.
```jsx
{movies.map((m) => { return <li key={m.id}>{m.title}</li>; })}
```
📍 [Εβδ. 3 · Μ4](week03/day04/README.md)

### `useState`
Τιμή που «θυμάται» το component. Όταν αλλάζει, η οθόνη ξαναζωγραφίζεται.
```jsx
const [count, setCount] = useState(0);
```
📍 [Εβδ. 3 · Μ5](week03/day05/README.md) · [Εβδ. 4 · Μ1](week04/day01/README.md)

### Event handler
Function που τρέχει σε ένα γεγονός (`onClick`, `onChange`, `onPress`).
📍 [Εβδ. 3 · Μ5](week03/day05/README.md)

### Lifting state up
Όταν δύο components χρειάζονται το ίδιο state, το μεταφέρουμε στον κοινό γονιό τους και το περνάμε κάτω με props.
📍 [Εβδ. 4 · Μ2](week04/day02/README.md)

### Controlled input
Input του οποίου την τιμή την ελέγχει το state (`value` + `onChange`).
📍 [Εβδ. 4 · Μ3](week04/day03/README.md)

### `useEffect`
Τρέχει κώδικα **μετά** το render, π.χ. fetch ή timers. Ο πίνακας `[]` (dependencies) λέει πότε ξανατρέχει.
```jsx
useEffect(() => {
  load();
}, [id]);
```
📍 [Εβδ. 4 · Μ4](week04/day04/README.md)

### `useRef`
Κρατάει μια τιμή που **δεν** προκαλεί re-render, ή μια αναφορά σε ένα στοιχείο της οθόνης.
📍 [Εβδ. 5 · Μ1](week05/day01/README.md)

### Custom hook
Δική σου function `useΚάτι` που ομαδοποιεί hooks για να ξαναχρησιμοποιείται.
📍 [Εβδ. 5 · Μ2](week05/day02/README.md)

### `useContext`
Μοιράζει δεδομένα σε όλο το δέντρο χωρίς να τα περνάς με props σε κάθε επίπεδο (prop drilling).
📍 [Εβδ. 5 · Μ3](week05/day03/README.md)

### `useReducer`
Το state αλλάζει μέσω «actions» σε μια function `reducer`. Βολεύει για σύνθετο state.
📍 [Εβδ. 5 · Μ4](week05/day04/README.md)

### Render / re-render
Το React καλεί ξανά το component όταν αλλάζει state, props ή context, και ενημερώνει μόνο ό,τι διαφέρει.
📍 [Εβδ. 13 · Μ1](week13/day01/README.md)

### `useMemo` / `useCallback` / `memo`
Αποφεύγουν περιττούς υπολογισμούς ή re-renders. Τα βάζουμε μόνο όταν υπάρχει πρόβλημα ταχύτητας.
📍 [Εβδ. 13 · Μ2](week13/day02/README.md)

### Composition / `children`
Χτίζουμε components βάζοντας άλλα **μέσα** τους, με το prop `children`.
📍 [Εβδ. 13 · Μ3](week13/day03/README.md)

### Error boundary
Component που «πιάνει» σφάλματα των παιδιών του και δείχνει εναλλακτική οθόνη αντί να σκάσει όλη η app.
📍 [Εβδ. 13 · Μ4](week13/day04/README.md)

### Suspense
Δείχνει ένα fallback (π.χ. spinner) όσο κάτι φορτώνει.
📍 [Εβδ. 13 · Μ4](week13/day04/README.md)

### `useOptimistic` / `useActionState` / `use`
Hooks του React 19. Το `useOptimistic` δείχνει το αποτέλεσμα πριν απαντήσει ο server. Το `useActionState` κρατά την κατάσταση μιας φόρμας. Το `use` διαβάζει Promise ή context.
📍 [Εβδ. 13 · Μ5](week13/day05/README.md)

## React Native & Expo

### React Native
React για κινητά: τα components γίνονται **πραγματικά native** στοιχεία Android και iOS.
📍 [Εβδ. 6 · Μ1](week06/day01/README.md)

### Expo / Expo Go
Το Expo είναι πλατφόρμα και εργαλεία πάνω στο React Native. Το Expo Go είναι app στο κινητό που τρέχει το project σου με QR code.
📍 [Εβδ. 6 · Μ1](week06/day01/README.md)

### `View` / `Text` / `Image`
Τα βασικά δομικά στοιχεία. Το `View` αντιστοιχεί στο `div`. Κάθε κείμενο πρέπει να είναι μέσα σε `Text`.
📍 [Εβδ. 6 · Μ2](week06/day02/README.md)

### `Pressable`
Οτιδήποτε πατιέται, με `onPress`. Αντικαθιστά το κουμπί.
📍 [Εβδ. 6 · Μ3](week06/day03/README.md)

### `TextInput`
Πεδίο κειμένου, με `value` και `onChangeText`.
📍 [Εβδ. 6 · Μ3](week06/day03/README.md)

### `StyleSheet`
Τα styles στο React Native: objects σε camelCase, χωρίς μονάδες (`px`).
```js
const styles = StyleSheet.create({ title: { fontSize: 20 } });
```
📍 [Εβδ. 6 · Μ4](week06/day04/README.md)

### Flexbox
Το σύστημα διάταξης. Στο React Native το `flexDirection` είναι από προεπιλογή `column`. Τα `justifyContent` και `alignItems` στοιχίζουν.
📍 [Εβδ. 6 · Μ4](week06/day04/README.md) · [Εβδ. 6 · Μ5](week06/day05/README.md)

### `FlatList`
Λίστα που ζωγραφίζει μόνο όσα φαίνονται. Είναι γρήγορη για μεγάλες λίστες.
📍 [Εβδ. 7 · Μ1](week07/day01/README.md)

### SafeArea
Κρατάει το περιεχόμενο μακριά από το notch και τις μπάρες συστήματος.
📍 [Εβδ. 7 · Μ2](week07/day02/README.md)

### `Platform`
Ξεχωριστός κώδικας ή styles για Android και iOS (`Platform.OS`).
📍 [Εβδ. 7 · Μ2](week07/day02/README.md)

### Expo Router
Πλοήγηση με βάση τα **αρχεία**: κάθε αρχείο στο `app/` είναι μια οθόνη.
📍 [Εβδ. 7 · Μ3](week07/day03/README.md)

### Stack
Οθόνες η μία πάνω στην άλλη, με κουμπί «πίσω».
📍 [Εβδ. 7 · Μ3](week07/day03/README.md)

### Tabs
Μπάρα με καρτέλες στο κάτω μέρος της οθόνης.
📍 [Εβδ. 7 · Μ4](week07/day04/README.md)

### Dynamic route `[id].tsx`
Οθόνη με παράμετρο στη διαδρομή. Τη διαβάζεις με `useLocalSearchParams()`.
📍 [Εβδ. 7 · Μ5](week07/day05/README.md)

### Protected routes
Οθόνες που φαίνονται μόνο σε συνδεδεμένους χρήστες (`Stack.Protected`).
📍 [Εβδ. 9 · Μ5](week09/day05/README.md)

### `app.json`
Οι ρυθμίσεις της app: όνομα, εικονίδιο, splash, άδειες, `package`.
📍 [Εβδ. 10 · Μ1](week10/day01/README.md)

### Deep link
Link που ανοίγει μια συγκεκριμένη οθόνη της app (π.χ. `myapp://movie/42`).
📍 [Εβδ. 16 · Μ3](week16/day03/README.md)

### Development build
Η δική σου εκδοχή του Expo Go, με όποια native modules χρειάζεσαι.
📍 [Εβδ. 19 · Μ1](week19/day01/README.md)

## Δεδομένα & state

### AsyncStorage
Απλή αποθήκευση κλειδί→τιμή (strings) στο κινητό, που μένει και μετά το κλείσιμο της app.
📍 [Εβδ. 8 · Μ1](week08/day01/README.md)

### TanStack Query
Φέρνει δεδομένα από servers με cache, loading, error και ανανέωση. Τα `useQuery` διαβάζουν, τα `useMutation` αλλάζουν.
📍 [Εβδ. 8 · Μ2](week08/day02/README.md) · [Εβδ. 8 · Μ3](week08/day03/README.md)

### `queryKey`
Το «όνομα» ενός query στην cache, π.χ. `["movie", id]`. Αν αλλάξει, το query ξανατρέχει.
📍 [Εβδ. 8 · Μ2](week08/day02/README.md)

### Zustand
Μικρή βιβλιοθήκη για **global state** (π.χ. αγαπημένα, ρυθμίσεις).
📍 [Εβδ. 8 · Μ4](week08/day04/README.md)

### React Hook Form + Zod
Το React Hook Form διαχειρίζεται φόρμες. Το Zod περιγράφει και ελέγχει τα δεδομένα (validation).
📍 [Εβδ. 8 · Μ5](week08/day05/README.md)

### Offline / NetInfo
Το NetInfo δείχνει αν υπάρχει internet. Μαζί με την cache του TanStack Query, η app δουλεύει και χωρίς σύνδεση.
📍 [Εβδ. 16 · Μ4](week16/day04/README.md)

### SecureStore
Κρυπτογραφημένη αποθήκευση για ευαίσθητα δεδομένα (tokens).
📍 [Εβδ. 16 · Μ5](week16/day05/README.md)

## Backend (Supabase)

### Supabase
Έτοιμο backend: βάση Postgres, χρήστες (auth), αρχεία (Storage), realtime.
📍 [Εβδ. 9 · Μ3](week09/day03/README.md)

### Auth / session
Σύνδεση και εγγραφή χρηστών. Η session αποδεικνύει ποιος είναι συνδεδεμένος.
📍 [Εβδ. 9 · Μ4](week09/day04/README.md)

### RLS (Row Level Security)
Κανόνες (policies) στη βάση για το **ποιος** βλέπει και αλλάζει κάθε γραμμή, π.χ. «μόνο τα δικά μου».
📍 [Εβδ. 9 · Μ4](week09/day04/README.md)

### Foreign key / join
Σύνδεση πινάκων με κλειδί (`references`). Με join φέρνεις δεδομένα από πολλούς πίνακες μαζί.
📍 [Εβδ. 17 · Μ1](week17/day01/README.md)

### Storage (bucket)
Αποθήκη αρχείων (εικόνες κ.λπ.) στο Supabase.
📍 [Εβδ. 17 · Μ2](week17/day02/README.md)

### Realtime
Ενημερώσεις «ζωντανά» όταν αλλάζει κάτι στη βάση, χωρίς ανανέωση.
📍 [Εβδ. 17 · Μ3](week17/day03/README.md)

### RPC / trigger
Το RPC είναι SQL function που την καλείς από την app. Το trigger είναι SQL function που τρέχει μόνη της σε insert, update ή delete.
📍 [Εβδ. 17 · Μ4](week17/day04/README.md)

### Edge Function
Κώδικας που τρέχει στον server του Supabase. Εκεί μπαίνουν τα μυστικά κλειδιά, όχι στην app.
📍 [Εβδ. 17 · Μ5](week17/day05/README.md)

## UI & animations

### Design tokens
Κεντρικά ορισμένα χρώματα, αποστάσεις και γραμματοσειρές, ώστε να αλλάζουν από ένα σημείο (και για dark mode).
📍 [Εβδ. 14 · Μ1](week14/day01/README.md)

### Modal / bottom sheet / toast
Το modal είναι παράθυρο πάνω από την οθόνη. Το bottom sheet ανεβαίνει από κάτω. Το toast είναι σύντομο μήνυμα που εξαφανίζεται μόνο του.
📍 [Εβδ. 14 · Μ3](week14/day03/README.md)

### Accessibility
Η app να δουλεύει και με αναγνώστη οθόνης ή μεγάλα γράμματα (`accessibilityLabel`, `accessibilityRole`).
📍 [Εβδ. 14 · Μ5](week14/day05/README.md)

### Reanimated / shared value
Βιβλιοθήκη για ομαλά animations. Η shared value είναι τιμή που αλλάζει χωρίς re-render, και την animάρεις με `withTiming` ή `withSpring`.
📍 [Εβδ. 15 · Μ1](week15/day01/README.md) · [Εβδ. 15 · Μ2](week15/day02/README.md)

### Layout animations
Έτοιμα εφέ όταν ένα στοιχείο εμφανίζεται ή εξαφανίζεται (`entering`, `exiting`).
📍 [Εβδ. 15 · Μ3](week15/day03/README.md)

### Gesture Handler
Χειρονομίες: tap, pan (σύρσιμο), pinch (ζουμ).
📍 [Εβδ. 15 · Μ4](week15/day04/README.md)

### Haptics
Μικρή δόνηση ως ανταπόκριση σε ενέργειες του χρήστη.
📍 [Εβδ. 16 · Μ2](week16/day02/README.md)

## Testing & ποιότητα

### Jest / unit test
Το Jest τρέχει tests. Το unit test ελέγχει μία μικρή μονάδα κώδικα (π.χ. μια function).
```js
test("double", () => {
  expect(double(2)).toBe(4);
});
```
📍 [Εβδ. 18 · Μ1](week18/day01/README.md)

### Testing Library
Tests για components: τα ζωγραφίζεις και ελέγχεις τι βλέπει ο χρήστης.
📍 [Εβδ. 18 · Μ2](week18/day02/README.md)

### Mock
Ψεύτικη εκδοχή ενός module ή API μέσα στα tests.
📍 [Εβδ. 18 · Μ3](week18/day03/README.md)

### ESLint / Prettier
Το ESLint βρίσκει πιθανά λάθη. Το Prettier μορφοποιεί τον κώδικα αυτόματα.
📍 [Εβδ. 18 · Μ4](week18/day04/README.md)

### E2E / Maestro
Το E2E (end-to-end) test ελέγχει μια ολόκληρη ροή στην πραγματική app. Το Maestro τα γράφει σε YAML.
📍 [Εβδ. 18 · Μ5](week18/day05/README.md)

## Build & production

### EAS Build
Υπηρεσία του Expo που φτιάχνει τα αρχεία της app (APK/AAB για Android, IPA για iOS) στο cloud.
📍 [Εβδ. 10 · Μ2](week10/day02/README.md) · [Εβδ. 10 · Μ3](week10/day03/README.md)

### TestFlight / Play Console
Οι πύλες για δοκιμές και δημοσίευση: TestFlight για iOS, Play Console για Android.
📍 [Εβδ. 10 · Μ3](week10/day03/README.md) · [Εβδ. 10 · Μ5](week10/day05/README.md)

### Push notifications
Ειδοποιήσεις από server, ακόμα κι όταν η app είναι κλειστή.
📍 [Εβδ. 9 · Μ2](week09/day02/README.md) · [Εβδ. 19 · Μ2](week19/day02/README.md)

### EAS Update
Στέλνει αλλαγές JS «στον αέρα», χωρίς νέο build στο store.
📍 [Εβδ. 19 · Μ3](week19/day03/README.md)

### Sentry
Καταγράφει τα crashes και τα σφάλματα των χρηστών σου.
📍 [Εβδ. 19 · Μ4](week19/day04/README.md)

### FlashList
Γρηγορότερη εναλλακτική του `FlatList` για μεγάλες λίστες.
📍 [Εβδ. 19 · Μ5](week19/day05/README.md)

## Εργαλεία

### Node.js
Τρέχει JavaScript έξω από τον browser: `node αρχείο.js`.
📍 [Εβδ. 1 · Μ1](week01/day01/README.md)

### npm / npx
Το npm εγκαθιστά πακέτα (`npm install`) και τρέχει scripts (`npm run …`). Το `npx` τρέχει ένα εργαλείο χωρίς να το εγκαταστήσεις.
📍 [Εβδ. 3 · Μ1](week03/day01/README.md)

### git add / commit / push
Το `add` ετοιμάζει αλλαγές, το `commit` τις αποθηκεύει τοπικά, το `push` τις ανεβάζει στο GitHub. Το `pull` φέρνει τις αλλαγές από το GitHub.
📍 [Εβδ. 1 · Μ1](week01/day01/README.md)

### DevTools
Εργαλεία για debugging: console, breakpoints, έλεγχος components.
📍 [Εβδ. 10 · Μ4](week10/day04/README.md)
