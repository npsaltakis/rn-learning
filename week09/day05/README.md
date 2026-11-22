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

## Άσκηση (40')

Στο `movies-app`:

1. Διάλεξε μοντέλο: **όλη η app κλειδωμένη** ή **μόνο τα αγαπημένα**. Γράψε σε ένα σχόλιο στο `_layout.tsx` γιατί το διάλεξες.
2. Υλοποίησέ το με `Stack.Protected` (ή με τον έλεγχο μέσα στο tab).
3. Όσο διαβάζεται η session στην αρχή, δείξε ένα `ActivityIndicator` στο κέντρο, όχι κενή οθόνη.
4. Δοκίμασε τη ροή: αποσύνδεση → login → σύνδεση → tabs → κλείσιμο app → άνοιγμα (πρέπει να πάει κατευθείαν στα tabs).
5. Στην αποσύνδεση: `queryClient.clear()`.
6. **Bonus:** συνδέσου με τον δεύτερο λογαριασμό και βεβαιώσου ότι δεν βλέπεις τίποτα από τον πρώτο.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 9 – Μέρα 5"`, `git push`.
