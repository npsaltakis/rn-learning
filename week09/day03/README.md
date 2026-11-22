# Εβδ. 9 – Μέρα 3: Supabase: setup και queries 🗄️

Μέχρι τώρα τα δεδομένα σου ζούσαν **μόνο στο κινητό**. Αν άλλαζες κινητό, χάνονταν. Το **Supabase** σου δίνει έτοιμο backend: βάση δεδομένων (PostgreSQL), login χρηστών και αποθήκευση αρχείων, με δωρεάν πλάνο.

## 1. Λογαριασμός και project (μία φορά, 10')
1. Κάνε λογαριασμό στο [supabase.com](https://supabase.com) (μπορείς με το GitHub σου).
2. **New project**: όνομα `movies-app`, κράτα κάπου τον κωδικό της βάσης, και διάλεξε region στην Ευρώπη (π.χ. Frankfurt).
3. Μόλις ετοιμαστεί: **Project Settings → API**. Θα χρειαστείς:
   - **Project URL**
   - **Publishable key** (σε παλιότερα projects λέγεται **anon public key**)

Στο `projects/movies-app/.env` πρόσθεσε:
```
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=το_publishable_key
```
💡 Το publishable/anon key **επιτρέπεται** να είναι μέσα στην app. Την ασφάλεια την κάνουν οι κανόνες της βάσης (RLS, παρακάτω). **Ποτέ** όμως δεν βάζεις στην app το `service_role` / `secret` key.

## Θεωρία (20')

### 1. Εγκατάσταση
```
npx expo install @supabase/supabase-js @react-native-async-storage/async-storage react-native-url-polyfill
```

### 2. Ο client: `lib/supabase.ts`
```ts
import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_KEY!,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);
```
Το `!` λέει στην TS «ξέρω ότι υπάρχει, μην ανησυχείς».

### 3. Πίνακας στη βάση
Στο Supabase: **Table Editor → New table**:
- Όνομα: `quotes`
- Στήλες: `id` (υπάρχει ήδη), `created_at` (υπάρχει ήδη), `text` (text), `movie` (text), `year` (int8)
- ✅ **Enable Row Level Security (RLS)**

Πρόσθεσε 5 ατάκες από ταινίες με **Insert row**.

### 4. RLS: ποιος βλέπει τι
Με ενεργό RLS, **κανείς** δεν βλέπει τίποτα, μέχρι να βάλεις κανόνες (policies). Στο **Authentication → Policies** (ή στο SQL Editor):
```sql
create policy "Όλοι διαβάζουν τις ατάκες"
on quotes for select
using (true);
```
Αύριο θα γράψουμε κανόνες «ο καθένας βλέπει **μόνο τα δικά του**».

### 5. Queries
```ts
// όλα
const { data, error } = await supabase.from("quotes").select("*");

// με φίλτρο και ταξινόμηση
const { data } = await supabase
  .from("quotes")
  .select("id, text, movie")
  .eq("movie", "Rocky")
  .order("year", { ascending: false })
  .limit(10);

// εισαγωγή
await supabase.from("quotes").insert({ text: "...", movie: "Rocky", year: 1976 });

// διαγραφή
await supabase.from("quotes").delete().eq("id", 5);
```
Πάντα ελέγχεις το `error`:
```ts
if (error) throw error;
```

### 6. Μαζί με TanStack Query
```ts
export const useQuotes = () =>
  useQuery({
    queryKey: ["quotes"],
    queryFn: async () => {
      const { data, error } = await supabase.from("quotes").select("*").order("year");
      if (error) throw error;
      return data;
    },
  });
```

### 7. Τύποι από τη βάση (προαιρετικό)
Το Supabase μπορεί να βγάλει αυτόματα τύπους TypeScript για τους πίνακές σου (`npx supabase gen types`). Προς το παρόν γράψε τους με το χέρι.

## Άσκηση (40')

1. Φτιάξε το project, τον πίνακα `quotes` με 5+ εγγραφές και την policy ανάγνωσης.
2. Στο `movies-app`: εγκατάσταση, `lib/supabase.ts`, και το `.env`.
3. Στην αρχική, πάνω από τις ταινίες: μια κάρτα «💬 Ατάκα της ημέρας» με τυχαία ατάκα από τη βάση (με `useQuotes`).
4. Πατώντας την κάρτα, έρχεται άλλη τυχαία ατάκα.
5. Σβήσε προσωρινά την policy από το Supabase. Τι επιστρέφει τώρα το query; (Άδειο πίνακα, όχι σφάλμα! Αυτό είναι το RLS.) Μετά ξαναφτιάξ' την.
6. **Bonus:** οθόνη με όλες τις ατάκες και φίλτρο ανά ταινία με `.eq()` ή `.ilike("movie", "%rocky%")`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 9 – Μέρα 3"`, `git push`.
Θυμήσου: το `.env` δεν ανεβαίνει. Στη δουλειά πρόσθεσε τις δύο γραμμές με το χέρι.
