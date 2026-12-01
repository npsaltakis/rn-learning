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

Κομμάτι-κομμάτι:
- **`react-native-url-polyfill/auto`**: το Supabase χρησιμοποιεί το `URL` του browser, που στο React Native δεν υπάρχει ολόκληρο. Αυτό το import το «συμπληρώνει». Πρέπει να είναι το **πρώτο** import.
- **`createClient(url, key, …)`**: φτιάχνει τη «σύνδεση» με το project σου. Τη φτιάχνεις **μία** φορά, εδώ, και την κάνεις import όπου χρειάζεται (`import { supabase } from "@/lib/supabase"`).
- **`process.env.EXPO_PUBLIC_…`**: οι τιμές έρχονται από το `.env`. Το Expo βάζει στην app **μόνο** μεταβλητές που ξεκινάνε με `EXPO_PUBLIC_`. Μετά από αλλαγή στο `.env`, ξεκίνα ξανά το `npx expo start`.
- **`auth: { storage: AsyncStorage, … }`**: πού θα κρατάει τη σύνδεση του χρήστη (αύριο).

#### Το key δεν είναι μυστικό;
Το **publishable (anon) key** είναι φτιαγμένο για να μπαίνει μέσα στην app: όποιος κατεβάσει την app μπορεί να το βρει. Αυτό είναι εντάξει, γιατί η πραγματική προστασία είναι οι κανόνες **RLS** της βάσης (§4). Το key λέει μόνο «αυτή η app μιλάει με αυτό το project».

⚠️ Υπάρχει και το **secret (service_role) key**, που παρακάμπτει όλους τους κανόνες. Αυτό **ποτέ** σε app ή σε git.

Το `.env` μπαίνει στο `.gitignore` (για να μη μπαίνουν κλειδιά στο git από συνήθεια). Αν θες να ξέρουν οι άλλοι τι μεταβλητές χρειάζονται, φτιάξε ένα `.env.example` με κενές τιμές.

### 3. Πίνακας στη βάση
Στο Supabase: **Table Editor → New table**:
- Όνομα: `quotes`
- Στήλες: `id` (υπάρχει ήδη), `created_at` (υπάρχει ήδη), `text` (text), `movie` (text), `year` (int8)
- ✅ **Enable Row Level Security (RLS)**

Πρόσθεσε 5 ατάκες από ταινίες με **Insert row**.

Ένας πίνακας μοιάζει με φύλλο Excel: κάθε **στήλη** είναι ένα πεδίο με συγκεκριμένο τύπο, κάθε **γραμμή** είναι μία εγγραφή.
```
quotes
┌────┬─────────────────────┬────────────────────────────┬──────────┬──────┐
│ id │ created_at          │ text                       │ movie    │ year │
├────┼─────────────────────┼────────────────────────────┼──────────┼──────┤
│ 1  │ 2026-12-01 10:00:00 │ Yo, Adrian!                │ Rocky    │ 1976 │
│ 2  │ 2026-12-01 10:01:00 │ I'll be back.              │ Terminator│ 1984 │
└────┴─────────────────────┴────────────────────────────┴──────────┴──────┘
```
Από το Supabase στην app, κάθε γραμμή έρχεται ως **object** και ο πίνακας ως **πίνακας από objects**, όπως οι ταινίες στο `movies.ts`:
```ts
[{ id: 1, created_at: "2026-12-01T10:00:00", text: "Yo, Adrian!", movie: "Rocky", year: 1976 }, …]
```

Οι τύποι στηλών που θα χρησιμοποιείς:

| Τύπος Supabase | Στη JS/TS |
|---|---|
| `text` | `string` |
| `int8` / `int4` | `number` |
| `bool` | `boolean` |
| `timestamptz` | `string` (ημερομηνία ως κείμενο) |
| `uuid` | `string` (π.χ. `"3b24…"`) |

### 4. RLS: ποιος βλέπει τι
Με ενεργό RLS, **κανείς** δεν βλέπει τίποτα, μέχρι να βάλεις κανόνες (policies). Στο **Authentication → Policies** (ή στο SQL Editor):
```sql
create policy "Όλοι διαβάζουν τις ατάκες"
on quotes for select
using (true);
```
Αύριο θα γράψουμε κανόνες «ο καθένας βλέπει **μόνο τα δικά του**».

Γιατί όλο αυτό; Το key είναι μέσα στην app (§2), άρα **οποιοσδήποτε** μπορεί να στείλει requests στη βάση σου, με ή χωρίς την app σου. Το RLS είναι ο «πορτιέρης» της βάσης: για κάθε γραμμή, ελέγχει αν αυτός που ρωτάει έχει δικαίωμα.

Διάβασε το policy σαν πρόταση:
```sql
create policy "Όλοι διαβάζουν τις ατάκες"   -- ένα όνομα, για σένα
on quotes                                   -- σε ποιον πίνακα
for select                                  -- για ποια ενέργεια (select = διάβασμα)
using (true);                               -- ποιες γραμμές: true = όλες
```
Οι ενέργειες είναι `select` (διάβασμα), `insert` (προσθήκη), `update` (αλλαγή), `delete` (διαγραφή). Εδώ επιτρέψαμε **μόνο** το διάβασμα. Αν η app προσπαθήσει να κάνει `insert`, η βάση θα αρνηθεί.

⚠️ Το πιο συχνό «γιατί δεν μου έρχεται τίποτα;» της μέρας: ενεργό RLS **χωρίς** policy. Το query δεν βγάζει σφάλμα, απλώς επιστρέφει **άδειο** πίνακα `[]`.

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
Το query χτίζεται σαν αλυσίδα, και διαβάζεται σχεδόν σαν πρόταση:
```
from("quotes")             από τον πίνακα quotes
  .select("id, text, movie")   φέρε αυτές τις στήλες
  .eq("movie", "Rocky")        όπου movie = "Rocky"
  .order("year", …)            ταξινόμησε κατά χρονιά, νεότερα πρώτα
  .limit(10)                   το πολύ 10
```
Είναι σαν τα `filter`, `sort`, `slice` που κάνεις σε πίνακες, μόνο που γίνονται **στον server**: στο κινητό έρχονται μόνο οι 10 γραμμές, όχι όλη η βάση.

Περισσότερα φίλτρα:

| Supabase | Σημαίνει | Σαν… |
|---|---|---|
| `.eq("year", 1976)` | ίσο | `===` |
| `.neq("year", 1976)` | διάφορο | `!==` |
| `.gt("year", 2000)` / `.gte` | μεγαλύτερο / ή ίσο | `>` / `>=` |
| `.lt("year", 2000)` / `.lte` | μικρότερο / ή ίσο | `<` / `<=` |
| `.ilike("text", "%adrian%")` | περιέχει (χωρίς κεφαλαία/πεζά) | `includes` |
| `.in("movie", ["Rocky", "Alien"])` | ένα από | `["…"].includes(x)` |

Με τα `insert`, `update`, `delete` οι αλλαγές **δεν** επιστρέφουν τις γραμμές, εκτός αν το ζητήσεις:
```ts
const { data, error } = await supabase
  .from("quotes")
  .insert({ text: "Yo, Adrian!", movie: "Rocky", year: 1976 })
  .select()          // «και δώσε μου πίσω τη γραμμή που μπήκε»
  .single();         // «είναι μία, όχι πίνακας»
```

Το Supabase **δεν πετάει** σφάλματα μόνο του: επιστρέφει `{ data, error }`. Γι' αυτό το `if (error) throw error`, ώστε τα σφάλματα να φτάνουν σε `try/catch` ή στο `error` του TanStack Query.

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
Είναι η ίδια συνταγή με το TVmaze της εβδ. 8: μια `queryFn` που ή επιστρέφει δεδομένα ή πετάει σφάλμα. Αλλάζει μόνο **από πού** έρχονται.

Και για προσθήκη, ένα mutation που ανανεώνει τη λίστα:
```ts
export const useAddQuote = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (quote: { text: string; movie: string; year: number }) => {
      const { error } = await supabase.from("quotes").insert(quote);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["quotes"] }),
  });
};
```
(Για να δουλέψει, ο πίνακας χρειάζεται και policy `for insert`.)

### 7. Τύποι από τη βάση (προαιρετικό)
Το Supabase μπορεί να βγάλει αυτόματα τύπους TypeScript για τους πίνακές σου (`npx supabase gen types`). Προς το παρόν γράψε τους με το χέρι.

```ts
type Quote = { id: number; created_at: string; text: string; movie: string; year: number };

const getQuotes = async (): Promise<Quote[]> => {
  const { data, error } = await supabase.from("quotes").select("*");
  if (error) throw error;
  return data;   // επιστρέφεται ως Quote[], οπότε όλη η app ξέρει τι έχει
};
```

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| RLS χωρίς policy | `data` είναι `[]`, χωρίς σφάλμα | policy `for select` |
| μεταβλητή χωρίς `EXPO_PUBLIC_` | `undefined` στην app | `EXPO_PUBLIC_SUPABASE_URL` |
| άλλαξες το `.env` και δεν άλλαξε τίποτα | το Expo διαβάζει το `.env` στην εκκίνηση | ξεκίνα ξανά το `npx expo start` |
| δεν ελέγχεις το `error` | σιωπηλά «δεν δουλεύει» | `if (error) throw error` |
| service_role key στην app | όποιος το βρει έχει πλήρη πρόσβαση | μόνο το publishable/anon key |
| λάθος όνομα στήλης στο `select` | σφάλμα «column does not exist» | ίδιο όνομα με τη βάση |

## Άσκηση (40')

1. Φτιάξε το project, τον πίνακα `quotes` με 5+ εγγραφές και την policy ανάγνωσης.
2. Στο `movies-app`: εγκατάσταση, `lib/supabase.ts`, και το `.env`.
3. Στην αρχική, πάνω από τις ταινίες: μια κάρτα «💬 Ατάκα της ημέρας» με τυχαία ατάκα από τη βάση (με `useQuotes`).
4. Πατώντας την κάρτα, έρχεται άλλη τυχαία ατάκα.
5. Σβήσε προσωρινά την policy από το Supabase. Τι επιστρέφει τώρα το query; (Άδειο πίνακα, όχι σφάλμα! Αυτό είναι το RLS.) Μετά ξαναφτιάξ' την.
6. **Bonus:** οθόνη με όλες τις ατάκες και φίλτρο ανά ταινία με `.eq()` ή `.ilike("movie", "%rocky%")`.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 9 – Μέρα 3"`, `git push`.
Θυμήσου: το `.env` δεν ανεβαίνει. Στη δουλειά πρόσθεσε τις δύο γραμμές με το χέρι.
