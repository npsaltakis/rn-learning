# Εβδ. 12 – Μέρα 3: `as const`, `satisfies`, discriminated unions

Τρία εργαλεία που κάνουν τον κώδικα **ασφαλή χωρίς να γράφεις πολλούς τύπους**.

## Θεωρία (20')

### 1. `as const`: «αυτές οι τιμές δεν αλλάζουν»
```ts
const genres = ["drama", "action", "comedy"];
// string[]: χάθηκαν οι συγκεκριμένες τιμές

const genres2 = ["drama", "action", "comedy"] as const;
// readonly ["drama", "action", "comedy"]

type Genre = (typeof genres2)[number]; // "drama" | "action" | "comedy"
```
Έτσι έχεις **μία** πηγή αλήθειας: τον πίνακα (για το UI, π.χ. κουμπιά φίλτρων) και τον τύπο (για τον έλεγχο), χωρίς να τα γράφεις δύο φορές.

Γιατί η TS «χάνει» τις τιμές χωρίς `as const`: ένας κανονικός πίνακας μπορεί να αλλάξει (`genres.push("horror")`), οπότε η TS υποθέτει το πιο γενικό: «πίνακας από οποιαδήποτε strings». Το `as const` λέει «δεν θα αλλάξει ποτέ», οπότε η TS κρατάει τις **ακριβείς** τιμές.

Το `(typeof genres2)[number]` διαβάζεται: «ο τύπος του `genres2`» → «τι υπάρχει σε **οποιαδήποτε** θέση (`[number]`)» → η ένωση όλων των στοιχείων.

Η πηγή αλήθειας στην πράξη:
```tsx
export const GENRES = ["drama", "action", "comedy"] as const;
export type Genre = (typeof GENRES)[number];

// UI: κουμπιά φίλτρων, από τον ίδιο πίνακα
{GENRES.map((g) => <Chip key={g} label={g} onPress={() => setGenre(g)} />)}

// τύπος: δέχεται μόνο έγκυρα είδη
const [genre, setGenre] = useState<Genre>("drama");
setGenre("horor");   // ❌ η TS το πιάνει
```
Πρόσθεσε `"horror"` στον πίνακα: εμφανίζεται κουμπί **και** γίνεται έγκυρος τύπος. Μία αλλαγή, σε ένα σημείο.

Το `as const` δουλεύει και σε objects: όλα γίνονται `readonly` με ακριβείς τιμές:
```ts
const config = { api: "https://api.tvmaze.com", retries: 3 } as const;
// { readonly api: "https://api.tvmaze.com"; readonly retries: 3 }
```

### 2. Αντί για `enum`
Η TS έχει `enum`, αλλά δεν δουλεύει με το «σκέτο» `node` και φτιάχνει παράξενο κώδικα. Το μοντέρνο μοτίβο:
```ts
const Status = {
  Idle: "idle",
  Loading: "loading",
  Error: "error",
} as const;

type Status = (typeof Status)[keyof typeof Status]; // "idle" | "loading" | "error"

let s: Status = Status.Loading;
```
Εδώ το ίδιο όνομα `Status` είναι **και** τιμή (το object) **και** τύπος. Η TS τα κρατάει χωριστά και καταλαβαίνει ποιο εννοείς από το πού το γράφεις:
```ts
Status.Loading       // τιμή: "loading"
let s: Status        // τύπος: "idle" | "loading" | "error"
```
Το `(typeof Status)[keyof typeof Status]` βήμα-βήμα:
```
typeof Status                → { readonly Idle: "idle"; readonly Loading: "loading"; readonly Error: "error" }
keyof typeof Status          → "Idle" | "Loading" | "Error"
(typeof Status)[ αυτά ]      → "idle" | "loading" | "error"   (οι τιμές)
```
Στην πράξη, οι περισσότεροι γράφουν απλώς την ένωση: `type Status = "idle" | "loading" | "error"`, και χρησιμοποιούν τα strings κατευθείαν (`setStatus("loading")`). Το object χρειάζεται μόνο αν θες και τη λίστα τιμών στην εκτέλεση.

### 3. `satisfies`: έλεγχος χωρίς να χάσεις την ακρίβεια
```ts
type Colors = Record<string, string>;

const palette1: Colors = { bg: "#111", text: "#fff" };
palette1.bgg; // ✅ η TS δεν διαμαρτύρεται, γιατί για αυτήν είναι απλώς Record<string, string>

const palette2 = { bg: "#111", text: "#fff" } satisfies Colors;
palette2.bgg; // ❌ Property 'bgg' does not exist
palette2.bg;  // ✅ και ξέρει ακριβώς ποια κλειδιά υπάρχουν
```
Με το `satisfies` η TS **ελέγχει** ότι η τιμή ταιριάζει στον τύπο, αλλά **κρατάει** τον ακριβή τύπο της. Ιδανικό για ρυθμίσεις, θέματα (themes), routes.

Τρεις τρόποι να «δώσεις τύπο» σε μια τιμή:

| Γράφεις | Ελέγχει ότι ταιριάζει; | Τι τύπο κρατάει η μεταβλητή |
|---|---|---|
| `const x: Colors = {…}` | ✅ | `Colors` (γενικό: χάνονται τα ακριβή κλειδιά) |
| `const x = {…} as Colors` | ❌ «πίστεψέ με» | `Colors` |
| `const x = {…} satisfies Colors` | ✅ | ο ακριβής τύπος της τιμής |

⚠️ Το `as` **δεν ελέγχει**: `{ bg: 5 } as Colors` περνάει, ενώ το `5` δεν είναι string. Χρησιμοποίησέ το μόνο όταν ξέρεις κάτι που η TS δεν μπορεί να ξέρει.

Ένα παράδειγμα όπου πιάνει πραγματικό λάθος:
```ts
type Route = { title: string; icon: string };

const tabs = {
  movies: { title: "Ταινίες", icon: "film" },
  favorites: { title: "Αγαπημένα", icon: "heart" },
  profile: { title: "Προφίλ", icn: "person" },   // ❌ satisfies: «icn» δεν υπάρχει στο Route
} satisfies Record<string, Route>;

tabs.movies.title;   // ✅ και η TS ξέρει ότι υπάρχει tabs.movies
```

```ts
const theme = {
  colors: { bg: "#111", text: "#fff", accent: "#e50914" },
  spacing: { s: 8, m: 16, l: 24 },
} as const satisfies { colors: Record<string, string>; spacing: Record<string, number> };
```

### 4. Discriminated unions σε βάθος
Το μοτίβο του `LoadState` (εβδ. 2) είναι το πιο χρήσιμο της TS. Ένα πεδίο-«ταμπέλα» (`type`, `status`, `kind`) που λέει ποια παραλλαγή είναι:
```ts
type Notification =
  | { kind: "newMovie"; movieId: number; title: string }
  | { kind: "reminder"; at: Date }
  | { kind: "friendRequest"; from: string };

const text = (n: Notification): string => {
  switch (n.kind) {
    case "newMovie": return `Νέα ταινία: ${n.title}`;
    case "reminder": return `Υπενθύμιση στις ${n.at.toLocaleTimeString("el-GR")}`;
    case "friendRequest": return `Αίτημα φιλίας από ${n.from}`;
  }
};
```
Ήδη το χρησιμοποίησες στα actions του `useReducer`.

Γιατί δουλεύει: το πεδίο `kind` έχει **διαφορετική** σταθερή τιμή σε κάθε παραλλαγή. Όταν η TS δει `case "reminder"`, ξέρει ότι από τις τρεις μόνο μία έχει `kind: "reminder"`, και άρα ότι υπάρχει `n.at`. Στα άλλα `case` το `n.at` **δεν** επιτρέπεται:
```ts
case "newMovie":
  n.at;      // ❌ το newMovie δεν έχει at
  n.title;   // ✅
```
Με το `never` της Μέρας 1 στο `default`, η TS σε ειδοποιεί αν προσθέσεις νέο `kind` και ξεχάσεις να το χειριστείς.

Το ίδιο μοτίβο σε component props:
```tsx
type BannerProps =
  | { variant: "info"; message: string }
  | { variant: "error"; message: string; onRetry: () => void };

const Banner = (props: BannerProps) => (
  <View>
    <Text>{props.message}</Text>
    {props.variant === "error" && <AppButton title="Ξανά" onPress={props.onRetry} />}
  </View>
);

<Banner variant="error" message="Σφάλμα" />          // ❌ λείπει το onRetry
<Banner variant="info" message="Αποθηκεύτηκε" />     // ✅
```

### 5. «Αδύνατες καταστάσεις» που δεν μπορείς καν να γράψεις
```ts
// ❌ επιτρέπει loading: true ΚΑΙ error ταυτόχρονα
type Bad = { loading: boolean; error?: string; data?: Movie[] };

// ✅ μόνο έγκυροι συνδυασμοί
type Good =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "success"; data: Movie[] };
```
Λέγεται «make impossible states impossible»: αν μια κατάσταση δεν πρέπει να υπάρχει, φτιάξε τον τύπο ώστε να μην μπορεί να γραφτεί.

Πόσοι συνδυασμοί επιτρέπονται:
```
Bad:   loading (2 τιμές) × error (υπάρχει/όχι) × data (υπάρχει/όχι) = 8 συνδυασμοί
       από αυτούς έχουν νόημα μόνο οι 3. Οι άλλοι 5 είναι bugs που περιμένουν να συμβούν:
       { loading: true, error: "x", data: [...] }  ← τι δείχνω εδώ;

Good:  ακριβώς 3. Τίποτα άλλο δεν γράφεται.
```
Και η χρήση γίνεται πιο απλή, γιατί η TS ξέρει τι υπάρχει σε κάθε περίπτωση:
```tsx
switch (state.status) {
  case "loading": return <ActivityIndicator />;
  case "error":   return <Text>{state.error}</Text>;        // εδώ υπάρχει σίγουρα error
  case "success": return <MovieList movies={state.data} />; // εδώ υπάρχει σίγουρα data
}
```
Το ίδιο ισχύει για πολλά states στην app: ένα modal «ανοιχτό με αυτή την ταινία» είναι καλύτερα `{ open: false } | { open: true; movie: Movie }` παρά `open: boolean` + `movie: Movie | null`.

### 6. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| πίνακας χωρίς `as const` | ο τύπος γίνεται `string[]` | `[…] as const` |
| `enum` με «σκέτο» node | δεν τρέχει | object `as const` ή ένωση strings |
| `as Type` για να «σωπάσει» η TS | κανένας έλεγχος | `satisfies` ή σωστός τύπος |
| πολλά `boolean` για μία κατάσταση | αδύνατοι συνδυασμοί | discriminated union |
| διαφορετικό όνομα «ταμπέλας» σε κάθε παραλλαγή | η TS δεν στενεύει | ίδιο πεδίο (`kind`/`status`) παντού |

## Άσκηση (40')

Στο `week12/day03/index.ts`:

1. `const GENRES = [...] as const` και `type Genre` από αυτό. Γράψε `isGenre(x: string): x is Genre`.
2. Αντικατέστησε ένα `enum` (γράψ' το πρώτα ως σχόλιο) με το μοτίβο `as const` object.
3. Φτιάξε ένα `theme` με `as const satisfies ...` και δείξε ότι η TS πιάνει λάθος όνομα χρώματος.
4. Φτιάξε `type PlayerState` (`idle`, `loading`, `playing` με `position`, `paused` με `position`, `error` με `message`) και ένα `reducer` με actions που μετακινεί ανάμεσα στις καταστάσεις. Η TS να μην σε αφήνει να διαβάσεις `position` στο `idle`.
5. Ξαναγράψε έναν «κακό» τύπο με 3 booleans (`isLoading`, `isError`, `isEmpty`) σε discriminated union.
6. **Bonus:** ένα `const ROUTES = { home: "/", movie: (id: number) => \`/movie/${id}\` } as const` και χρήση του.

```
npx tsc --noEmit
```

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 12 – Μέρα 3"`, `git push`.
