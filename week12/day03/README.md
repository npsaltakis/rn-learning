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
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 12 – Μέρα 3"`, `git push`.
