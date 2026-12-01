# Εβδ. 9 – Μέρα 4: Supabase: auth (σύνδεση χρηστών) 🔐

Εγγραφή, σύνδεση και αποσύνδεση με email και κωδικό. Το Supabase κάνει όλη τη δύσκολη δουλειά (ασφαλής αποθήκευση κωδικών, tokens, ανανέωση συνεδρίας).

## Ρύθμιση για τη μάθηση (μία φορά)
Από προεπιλογή, το Supabase στέλνει email επιβεβαίωσης σε κάθε εγγραφή. Για να δοκιμάζεις γρήγορα:
**Authentication → Sign In / Providers → Email** → απενεργοποίησε το **Confirm email**.
(Σε πραγματική app το ξανανάβεις.)

## Θεωρία (20')

### 1. Εγγραφή
```ts
const { data, error } = await supabase.auth.signUp({
  email: "nick@example.com",
  password: "τουλάχιστον6",
});
if (error) Alert.alert("Σφάλμα", error.message);
```
Το Supabase κάνει όλη τη δύσκολη δουλειά: κρατάει τους κωδικούς **κρυπτογραφημένους** (ούτε εσύ δεν τους βλέπεις), ελέγχει αν το email υπάρχει ήδη, και φτιάχνει για κάθε χρήστη ένα μοναδικό `id`. Τους χρήστες σου τους βλέπεις στο **Authentication → Users**.

⚠️ Από προεπιλογή, το Supabase στέλνει **email επιβεβαίωσης** και ο χρήστης δεν μπορεί να συνδεθεί πριν πατήσει τον σύνδεσμο. Για δοκιμές μπορείς να το κλείσεις: **Authentication → Sign In / Providers → Email → Confirm email** (off). Στην τελική app το ανοίγεις ξανά.

Μαζί με τη φόρμα της εβδ. 8:
```ts
const authSchema = z.object({
  email: z.string().email("Μη έγκυρο email"),
  password: z.string().min(6, "Τουλάχιστον 6 χαρακτήρες"),
});

const onSubmit = async ({ email, password }: z.infer<typeof authSchema>) => {
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) {
    Alert.alert("Σφάλμα", error.message);
    return;
  }
  Alert.alert("Έτοιμο!", "Έλεγξε το email σου για επιβεβαίωση.");
};
```

### 2. Σύνδεση
```ts
const { error } = await supabase.auth.signInWithPassword({ email, password });
```
Αν ο κωδικός είναι λάθος, το `error.message` είναι «Invalid login credentials». Σκόπιμα **δεν** λέει αν φταίει το email ή ο κωδικός, για να μη μαθαίνει κάποιος ποια emails έχουν λογαριασμό.

Μια οθόνη login συνήθως κάνει και τα δύο, με έναν διακόπτη:
```tsx
const [mode, setMode] = useState<"signIn" | "signUp">("signIn");

const onSubmit = async ({ email, password }: AuthForm) => {
  const { error } =
    mode === "signIn"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password });
  if (error) Alert.alert("Σφάλμα", error.message);
};

<Pressable onPress={() => setMode(mode === "signIn" ? "signUp" : "signIn")}>
  <Text>{mode === "signIn" ? "Δεν έχεις λογαριασμό; Εγγραφή" : "Έχεις ήδη λογαριασμό; Σύνδεση"}</Text>
</Pressable>
```
Πρόσεξε ότι μετά την επιτυχία **δεν** κάνεις `router.replace(...)`. Η session αλλάζει, το store (§6) ενημερώνεται, και η πλοήγηση γίνεται μόνη της (αύριο).

### 3. Αποσύνδεση
```ts
await supabase.auth.signOut();
```

### 4. Η «συνεδρία» (session)
Όταν ο χρήστης συνδεθεί, το Supabase κρατάει μια **session** (με το `user` μέσα). Χάρη στο `persistSession` + AsyncStorage του client σου, μένει συνδεδεμένος και αφού κλείσει την app.

```ts
const { data: { session } } = await supabase.auth.getSession();
session?.user.email;
session?.user.id; // το μοναδικό id του χρήστη (uuid)
```
Σκέψου τη session σαν **βραχιολάκι** σε φεστιβάλ: δείχνεις μία φορά εισιτήριο (email + κωδικός) και παίρνεις βραχιολάκι. Από εκεί και πέρα, σε κάθε request το Supabase βλέπει το βραχιολάκι (ένα **token**) και ξέρει ποιος είσαι, χωρίς να ξαναδώσεις κωδικό.

```
signInWithPassword ──▶ Supabase ──▶ session { access_token, refresh_token, user }
                                        │
                                        ├─ σώζεται στο AsyncStorage (persistSession)
                                        └─ μπαίνει αυτόματα σε ΚΑΘΕ query: supabase.from(…)
```
- Το `access_token` λήγει (συνήθως σε 1 ώρα) για ασφάλεια. Το `refresh_token` φέρνει καινούριο, και αυτό γίνεται μόνο του (`autoRefreshToken`).
- Το `getSession()` διαβάζει την αποθηκευμένη session. Αν ο χρήστης δεν έχει συνδεθεί ποτέ (ή αποσυνδέθηκε), είναι `null`. Γι' αυτό το `?.`.

### 5. Ενημέρωση όταν αλλάζει
```ts
supabase.auth.onAuthStateChange((event, session) => {
  // event: "SIGNED_IN", "SIGNED_OUT", "TOKEN_REFRESHED"…
});
```
Είναι listener, όπως τα `addEventListener`: «όποτε αλλάξει κάτι στη σύνδεση, κάλεσέ με». Έτσι δεν χρειάζεται να ρωτάς συνέχεια «είναι συνδεδεμένος;». Η app **ειδοποιείται**:
```
ο χρήστης πατάει «Σύνδεση» → signInWithPassword → onAuthStateChange("SIGNED_IN", session)
ο χρήστης πατάει «Έξοδος»  → signOut            → onAuthStateChange("SIGNED_OUT", null)
μετά από 1 ώρα             → νέο token         → onAuthStateChange("TOKEN_REFRESHED", session)
```

### 6. Ένα store για τη session: `stores/auth.ts`
```ts
import { create } from "zustand";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

type AuthState = {
  session: Session | null;
  initialized: boolean;
};

export const useAuth = create<AuthState>()(() => ({ session: null, initialized: false }));

// μία φορά, όταν φορτώσει το αρχείο:
supabase.auth.getSession().then(({ data }) => {
  useAuth.setState({ session: data.session, initialized: true });
});

supabase.auth.onAuthStateChange((_event, session) => {
  useAuth.setState({ session });
});
```
Οπουδήποτε στην app:
```ts
const session = useAuth((s) => s.session);
const user = session?.user;
```
Τι κάνει αυτό το αρχείο:
- Φτιάχνει ένα store Zustand (εβδ. 8) **χωρίς** actions: μόνο δεδομένα. Οι αλλαγές γίνονται απ' έξω, με `useAuth.setState(...)`.
- Τρέχει **δύο** πράγματα **μία** φορά, όταν φορτωθεί το αρχείο (όχι σε component):
  1. Διαβάζει την αποθηκευμένη session και γράφει `initialized: true` («ξέρω πλέον αν είναι συνδεδεμένος»).
  2. Στήνει τον listener, ώστε κάθε σύνδεση/αποσύνδεση να γράφεται στο store.
- Κάθε component που κάνει `useAuth((s) => s.session)` ξαναζωγραφίζεται μόνο του όταν αλλάζει.

Γιατί το `initialized`; Στην αρχή το `session` είναι `null` για δύο **διαφορετικούς** λόγους: είτε «δεν έχω διαβάσει ακόμα» είτε «διάβασα, και δεν είναι συνδεδεμένος». Χωρίς το `initialized`, η app θα έδειχνε για μια στιγμή την οθόνη login σε κάποιον που **είναι** συνδεδεμένος. Το χρησιμοποιούμε αύριο.

Ένα κουμπί αποσύνδεσης στο Προφίλ:
```tsx
const email = useAuth((s) => s.session?.user.email);

<Text>Συνδεδεμένος ως {email}</Text>
<AppButton title="Αποσύνδεση" onPress={() => supabase.auth.signOut()} />
```

### 7. Ανανέωση token όταν η app επιστρέφει στο προσκήνιο
Το προτείνει η τεκμηρίωση του Supabase για React Native (βάλ' το στο `lib/supabase.ts`):
```ts
import { AppState } from "react-native";

AppState.addEventListener("change", (state) => {
  if (state === "active") supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
});
```
Το `AppState` λέει αν η app είναι στο **προσκήνιο** (`"active"`, ο χρήστης την κοιτάει) ή στο **παρασκήνιο** (πάτησε home, άνοιξε άλλη app). Στο παρασκήνιο τα κινητά «παγώνουν» τις apps, οπότε δεν έχει νόημα να ανανεώνεται το token. Όταν επιστρέψει, ξεκινάει πάλι, ώστε το πρώτο query να έχει έγκυρο token.

### 8. Κανόνες «μόνο τα δικά μου»
Τώρα που υπάρχουν χρήστες, φτιάξε πίνακα `favorites` (στήλες: `id`, `created_at`, `user_id` uuid με default `auth.uid()`, `movie_id` int8, `title` text, `poster_path` text), με RLS, και στο **SQL Editor**:
```sql
create policy "Βλέπω τα δικά μου" on favorites
  for select using (auth.uid() = user_id);

create policy "Προσθέτω στα δικά μου" on favorites
  for insert with check (auth.uid() = user_id);

create policy "Σβήνω τα δικά μου" on favorites
  for delete using (auth.uid() = user_id);
```
Τώρα ο καθένας βλέπει **μόνο** τα δικά του αγαπημένα, και δεν χρειάζεται καν `.eq("user_id", ...)` στα queries. Το φιλτράρισμα το κάνει η βάση.

Το `auth.uid()` είναι μια function της βάσης που επιστρέφει το id του χρήστη **από το token του request**. Δεν μπορεί να το «πειράξει» η app: ακόμα κι αν κάποιος γράψει δικό του κώδικα, το token του λέει ποιος είναι.

Δύο λέξεις, δύο έλεγχοι:
- **`using (...)`**: ποιες **υπάρχουσες** γραμμές μπορεί να δει/σβήσει. «Μόνο όσες έχουν το δικό μου `user_id`».
- **`with check (...)`**: τι επιτρέπεται να **γράψει**. «Μόνο γραμμές με το δικό μου `user_id`». Έτσι κανείς δεν μπορεί να βάλει αγαπημένα στον λογαριασμό κάποιου άλλου.

Παράδειγμα, με δύο χρήστες:
```
favorites
┌────┬───────────┬──────────┬────────┐
│ id │ user_id   │ movie_id │ title  │
├────┼───────────┼──────────┼────────┤
│ 1  │ nikos…    │ 1366     │ Rocky  │   ← ο Νίκος βλέπει μόνο αυτή
│ 2  │ maria…    │ 348      │ Alien  │   ← η Μαρία μόνο αυτή
└────┴───────────┴──────────┴────────┘

supabase.from("favorites").select("*")   (ίδιος κώδικας και για τους δύο)
  Νίκος → [Rocky]
  Μαρία → [Alien]
```
Και η προσθήκη, χωρίς `user_id`, αφού το βάζει το `default auth.uid()`:
```ts
await supabase.from("favorites").insert({ movie_id: 1366, title: "Rocky", poster_path: "…" });
```

### 9. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| «Email not confirmed» | ο χρήστης δεν πάτησε τον σύνδεσμο | επιβεβαίωσε, ή κλείσε το «Confirm email» για δοκιμές |
| `router.replace` μετά το login | διπλή πλοήγηση | άσε τη session να αποφασίσει (αύριο) |
| ελέγχεις μόνο `session` στην αρχή | για μια στιγμή φαίνεται το login | περίμενε το `initialized` |
| insert χωρίς policy `with check` | «new row violates row-level security policy» | πρόσθεσε το policy για insert |
| `user_id` χωρίς default | πρέπει να το στέλνεις εσύ (και μπορεί να λάθει) | default `auth.uid()` |
| κωδικός σε `useState` χωρίς `secureTextEntry` | φαίνεται στην οθόνη | `secureTextEntry` στο `TextInput` |

## Άσκηση (40')

Στο `movies-app`:

1. Φτιάξε το `stores/auth.ts` και πρόσθεσε το `AppState` στο `lib/supabase.ts`.
2. Οθόνη `app/login.tsx` με δύο λειτουργίες, «Σύνδεση» και «Εγγραφή» (εναλλαγή με κουμπί). Χρησιμοποίησε τη φόρμα **React Hook Form + Zod** της εβδ. 8.
3. Μηνύματα λάθους από το Supabase με `Alert` (λάθος κωδικός, email που υπάρχει ήδη…).
4. Όσο γίνεται η κλήση, το κουμπί δείχνει «Περίμενε…» και είναι `disabled`.
5. Στο Προφίλ: «Συνδεδεμένος ως nick@…» και κουμπί «Αποσύνδεση». Αν δεν είναι συνδεδεμένος: κουμπί «Σύνδεση» που ανοίγει το `login`.
6. Φτιάξε τον πίνακα `favorites` με τις 3 policies.
7. Κλείσε εντελώς την app και άνοιξέ την ξανά: είσαι ακόμα συνδεδεμένος;
8. **Bonus:** στο Supabase, **Authentication → Users**: δες τον χρήστη σου. Φτιάξε και δεύτερο λογαριασμό.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 9 – Μέρα 4"`, `git push`.
