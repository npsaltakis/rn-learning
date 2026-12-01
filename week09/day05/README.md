# Εβδ. 9 – Μέρα 5: Protected routes

Κάποιες οθόνες είναι **μόνο για συνδεδεμένους**. Αν δεν έχεις συνδεθεί, η app σε στέλνει στη σύνδεση. Αν έχεις συνδεθεί, δεν βλέπεις ξανά την οθόνη σύνδεσης.

## Θεωρία (20')

### 1. `Stack.Protected`
Το Expo Router έχει έτοιμο τρόπο: οθόνες που υπάρχουν **μόνο** όταν ισχύει μια συνθήκη (`guard`).

`app/_layout.tsx`:
```tsx
import { Stack } from "expo-router";
import { useAuth } from "@/stores/auth";

export default function RootLayout() {
  const session = useAuth((s) => s.session);
  const initialized = useAuth((s) => s.initialized);

  if (!initialized) {
    return null; // ή ένα splash/ActivityIndicator όσο διαβάζει τη session
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Stack>
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="movie/[id]" />
        </Stack.Protected>

        <Stack.Protected guard={!session}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </QueryClientProvider>
  );
}
```
- Συνδεδεμένος: υπάρχουν μόνο τα tabs και οι λεπτομέρειες. Το `login` «δεν υπάρχει».
- Αποσυνδεδεμένος: υπάρχει μόνο το `login`.
- Μόλις αλλάξει η session (σύνδεση ή αποσύνδεση), το Expo Router σε μεταφέρει **μόνο του** στη σωστή οθόνη. Δεν χρειάζεσαι `router.replace`.

Το `!!session` μετατρέπει το object σε `true`/`false`.

Σκέψου κάθε `Stack.Protected` σαν **πόρτα με κλειδαριά**: οι οθόνες μέσα του υπάρχουν μόνο όσο το `guard` είναι `true`.

| Κατάσταση | `!!session` | `!session` | Οθόνες που υπάρχουν |
|---|---|---|---|
| δεν έχει διαβαστεί ακόμα | — | — | καμία (`return null`) |
| συνδεδεμένος | `true` | `false` | `(tabs)`, `movie/[id]` |
| αποσυνδεδεμένος | `false` | `true` | `login` |

Τι γίνεται στον χρόνο:
```
η app ανοίγει → initialized = false → return null (μαύρη οθόνη για κλάσματα του δευτ.)
getSession()  → initialized = true
   ├─ υπάρχει session → guard={!!session} true → εμφανίζονται τα tabs
   └─ δεν υπάρχει     → guard={!session} true  → εμφανίζεται το login

στο login πατάει «Σύνδεση» → onAuthStateChange → session στο store
   → το RootLayout ξαναζωγραφίζεται → το login «εξαφανίζεται», τα tabs «εμφανίζονται»
   → ο router μεταφέρει τον χρήστη μόνος του στα tabs ✅

στο Προφίλ πατάει «Αποσύνδεση» → session = null → αντίστροφα, πίσω στο login ✅
```
Είναι η ίδια ιδέα με όλη την εβδ. 3–4: **η οθόνη είναι αποτέλεσμα του state**. Δεν λες «πήγαινε στο login», λες «χωρίς session, υπάρχει μόνο το login».

Γιατί το `if (!initialized) return null`; Χωρίς αυτό, στην αρχή `session` είναι `null` (δεν έχει διαβαστεί), άρα θα εμφανιζόταν για μια στιγμή το login, και μετά θα «πηδούσε» στα tabs. Αντί για `null` μπορείς να δείξεις κάτι πιο ωραίο:
```tsx
if (!initialized) {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#111" }}>
      <ActivityIndicator size="large" color="#e50914" />
    </View>
  );
}
```
(Την εβδ. 10 θα δεις το splash screen, που κάνει ακριβώς αυτό πιο κομψά.)

⚠️ Το `QueryClientProvider` (και όποιος άλλος Provider) πρέπει να είναι **έξω** από τα `Stack.Protected`, ώστε να ισχύει για όλες τις οθόνες.

### 2. Εναλλακτικό μοντέλο: «μερικώς» προστατευμένη app
Μπορεί να θες η αρχική και η αναζήτηση να είναι ανοιχτές σε όλους, και μόνο τα αγαπημένα να θέλουν σύνδεση. Τότε δεν κλειδώνεις όλη την app, αλλά μέσα στο tab:
```tsx
export default function Favorites() {
  const session = useAuth((s) => s.session);
  if (!session) {
    return (
      <View>
        <Text>Συνδέσου για να βλέπεις τα αγαπημένα σου</Text>
        <Link href="/login">Σύνδεση</Link>
      </View>
    );
  }
  ...
}
```
**Εσύ αποφασίζεις** ποιο μοντέλο ταιριάζει στην app σου.

| Μοντέλο | Πότε ταιριάζει | Παράδειγμα |
|---|---|---|
| όλη η app κλειδωμένη | χωρίς λογαριασμό η app δεν έχει νόημα | τράπεζα, chat, εταιρική app |
| μερικώς κλειδωμένη | ο χρήστης μπορεί να «χαζέψει» πριν γραφτεί | e-shop, εφαρμογή ταινιών, ειδήσεις |

Με το μερικώς κλειδωμένο, το `login` συνήθως ανοίγει ως **modal** πάνω από την οθόνη που ήσουν. Μόλις συνδεθείς, το κλείνεις και επιστρέφεις εκεί που ήσουν:
```tsx
// app/login.tsx
const onSubmit = async ({ email, password }: AuthForm) => {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return Alert.alert("Σφάλμα", error.message);
  router.back();   // κλείσε το modal, γύρνα στα Αγαπημένα, που τώρα δείχνουν τα δεδομένα
};
```
Στο μοντέλο αυτό **δεν** κάνεις `Stack.Protected` γύρω από τα tabs, αλλά ελέγχεις τη session μέσα σε κάθε οθόνη που τη χρειάζεται. Αν είναι πολλές, βγάλε τον έλεγχο σε ένα component (π.χ. `<RequireAuth>…</RequireAuth>`) για να μην τον επαναλαμβάνεις.

### 3. Δεδομένα ανά χρήστη με TanStack Query
Βάλε το id του χρήστη στο `queryKey`. Έτσι, αν αλλάξει χρήστης, δεν βλέπει τα δεδομένα του προηγούμενου από την cache:
```ts
const userId = useAuth((s) => s.session?.user.id);

useQuery({
  queryKey: ["favorites", userId],
  queryFn: async () => {
    const { data, error } = await supabase.from("favorites").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
  enabled: !!userId,
});
```
Και στην αποσύνδεση, καθάρισε την cache:
```ts
await supabase.auth.signOut();
queryClient.clear();
```
Γιατί και τα δύο:
- Ο Νίκος βλέπει τα αγαπημένα του → στην cache υπάρχει `["favorites", "nikos-id"]` με τα δικά του.
- Αποσυνδέεται, συνδέεται η Μαρία στο **ίδιο** κινητό.
- Χωρίς το `userId` στο key, το query `["favorites"]` θα έδειχνε για μια στιγμή τα αγαπημένα **του Νίκου** από την cache, μέχρι να έρθουν τα δικά της. ❌
- Με `["favorites", userId]`, η Μαρία έχει άλλο «συρτάρι». Και με το `queryClient.clear()` στην αποσύνδεση, τα δεδομένα του Νίκου φεύγουν τελείως από τη μνήμη.

Το `enabled: !!userId` (εβδ. 8) λέει «μην κάνεις fetch αν δεν ξέρουμε ποιος είναι συνδεδεμένος».

Για να έχεις το `queryClient` στην οθόνη του Προφίλ, πάρ' το με το hook:
```tsx
const queryClient = useQueryClient();

const logout = async () => {
  await supabase.auth.signOut();
  queryClient.clear();
};
```

Αν χρησιμοποιείς Zustand με persist για στοιχεία του χρήστη (π.χ. avatar), καθάρισέ τα κι αυτά στην αποσύνδεση.

### 4. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| χωρίς `if (!initialized)` | «αναβοσβήνει» το login στην εκκίνηση | περίμενε την πρώτη ανάγνωση |
| `router.replace("/")` μετά το login | διπλή πλοήγηση, ή σφάλμα «screen doesn't exist» | άσε το `guard` να το κάνει |
| οθόνη έξω από κάθε `Stack.Protected` | προσβάσιμη και χωρίς σύνδεση | βάλ' τη στο σωστό group (εκτός αν το θες) |
| Provider μέσα σε `Stack.Protected` | δεν υπάρχει στις άλλες οθόνες | Providers γύρω από όλο το `<Stack>` |
| `queryKey` χωρίς `userId` | δεδομένα του προηγούμενου χρήστη | `["favorites", userId]` |
| ξεχνάς το `queryClient.clear()` | η cache κρατάει ξένα δεδομένα | στην αποσύνδεση |

⚠️ Το `Stack.Protected` προστατεύει **οθόνες**, όχι **δεδομένα**. Την πραγματική ασφάλεια την κάνουν τα RLS policies της βάσης (χθες). Ακόμα κι αν κάποιος «παρακάμψει» την app, η βάση δεν θα του δώσει ξένα δεδομένα.

## Άσκηση (40')

Στο `movies-app`:

1. Διάλεξε μοντέλο: **όλη η app κλειδωμένη** ή **μόνο τα αγαπημένα**. Γράψε σε ένα σχόλιο στο `_layout.tsx` γιατί το διάλεξες.
2. Υλοποίησέ το με `Stack.Protected` (ή με τον έλεγχο μέσα στο tab).
3. Όσο διαβάζεται η session στην αρχή, δείξε ένα `ActivityIndicator` στο κέντρο, όχι κενή οθόνη.
4. Δοκίμασε τη ροή: αποσύνδεση → login → σύνδεση → tabs → κλείσιμο app → άνοιγμα (πρέπει να πάει κατευθείαν στα tabs).
5. Στην αποσύνδεση: `queryClient.clear()`.
6. **Bonus:** συνδέσου με τον δεύτερο λογαριασμό και βεβαιώσου ότι δεν βλέπεις τίποτα από τον πρώτο.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 9 – Μέρα 5"`, `git push`.
