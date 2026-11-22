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

### 2. Σύνδεση
```ts
const { error } = await supabase.auth.signInWithPassword({ email, password });
```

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

### 5. Ενημέρωση όταν αλλάζει
```ts
supabase.auth.onAuthStateChange((event, session) => {
  // event: "SIGNED_IN", "SIGNED_OUT", "TOKEN_REFRESHED"…
});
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

### 7. Ανανέωση token όταν η app επιστρέφει στο προσκήνιο
Το προτείνει η τεκμηρίωση του Supabase για React Native (βάλ' το στο `lib/supabase.ts`):
```ts
import { AppState } from "react-native";

AppState.addEventListener("change", (state) => {
  if (state === "active") supabase.auth.startAutoRefresh();
  else supabase.auth.stopAutoRefresh();
});
```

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
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 9 – Μέρα 4"`, `git push`.
