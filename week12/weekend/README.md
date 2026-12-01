# Εβδ. 12 – Σαββατοκύριακο: Strict TypeScript στο Movies App 🛡️

Περνάς όλο το `movies-app` από «έλεγχο ποιότητας» TypeScript: αυστηρότερες ρυθμίσεις, τύποι από τη βάση, έλεγχος δεδομένων από το API.

**Χρόνος:** 1 ώρα.

🧭 Κόλλησες; Δες τον [οδηγό βημάτων](guide.html), με hints χωρίς έτοιμο κώδικα.

## Βήματα

### 1. Αυστηρότερο `tsconfig.json`
Στο `projects/movies-app/tsconfig.json`, μέσα στο `compilerOptions`, πρόσθεσε:
```json
"strict": true,
"noUncheckedIndexedAccess": true,
"noImplicitReturns": true,
"noFallthroughCasesInSwitch": true
```
Το `noUncheckedIndexedAccess` κάνει το `movies[0]` να είναι `Movie | undefined`, γιατί στ' αλήθεια μπορεί να μην υπάρχει!

Τρέξε:
```
npx tsc --noEmit
```
και διόρθωσε **όλα** τα σφάλματα. Μην τα «κλείσεις» με `as any` ή `!`. Βρες τη σωστή λύση (narrowing, `?.`, `??`, type guards).

### 2. Τύποι από τη βάση του Supabase
Αντί να γράφεις με το χέρι τους τύπους των πινάκων:
```
npx supabase login
```
```
npx supabase gen types typescript --project-id ΤΟ_PROJECT_ID > types/database.ts
```
(Το project id είναι στο URL: `https://ΤΟ_PROJECT_ID.supabase.co`.)

Και στο `lib/supabase.ts`:
```ts
import type { Database } from "@/types/database";
export const supabase = createClient<Database>(url, key, { ... });
```
Τώρα το `supabase.from("favorites").select("*")` ξέρει ακριβώς τα πεδία, και το `.from("favorits")` βγάζει σφάλμα. Βολικοί τύποι:
```ts
type Favorite = Database["public"]["Tables"]["favorites"]["Row"];
type NewFavorite = Database["public"]["Tables"]["favorites"]["Insert"];
```

### 3. Έλεγχος δεδομένων TMDB με Zod
Στο `api/tmdb.ts`, για τις 2 πιο σημαντικές κλήσεις (λίστα ταινιών, λεπτομέρειες), φτιάξε Zod schemas και κάνε `.parse()` στην απάντηση. Βγάλε τον τύπο με `z.infer` και σβήσε τον χειροποίητο.

### 4. Ένα `npm` script
Στο `package.json` του movies-app:
```json
"scripts": { "typecheck": "tsc --noEmit" }
```

### 5. Bonus
Βάλε `as const satisfies` στο αρχείο με τα χρώματα/θέμα της app.

## Κλείσιμο
Τσέκαρε «Το ολοκλήρωσα» στη σελίδα του Σ/Κ και κάνε `git add .`, `git commit -m "Εβδ. 12 – Strict TS"`, `git push`.
