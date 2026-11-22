# Εβδ. 13 – Μέρα 4: Error boundaries και Suspense

Τι γίνεται όταν ένα component **σκάσει** με σφάλμα; Χωρίς προστασία, ολόκληρη η app γίνεται λευκή (ή κρασάρει). Και πώς δείχνεις «φόρτωση» πιο κομψά;

## Θεωρία (20')

### 1. Error boundary: «δίχτυ ασφαλείας»
Ένα component που πιάνει σφάλματα **στα παιδιά του** κατά το render, και δείχνει εναλλακτικό UI αντί να πέσει η app.

Το React δεν έχει έτοιμο function component γι' αυτό (γράφεται μόνο με class). Γι' αυτό χρησιμοποιούμε τη μικρή βιβλιοθήκη **react-error-boundary**:
```
npm install react-error-boundary
```
```tsx
import { ErrorBoundary } from "react-error-boundary";

function ErrorFallback({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) {
  return (
    <View style={{ padding: 24 }}>
      <Text>😵 Κάτι πήγε στραβά</Text>
      <Text style={{ color: "gray" }}>{error.message}</Text>
      <AppButton title="Ξαναδοκίμασε" onPress={resetErrorBoundary} />
    </View>
  );
}

<ErrorBoundary FallbackComponent={ErrorFallback}>
  <MovieDetails />
</ErrorBoundary>
```

### 2. Τι **δεν** πιάνει
- Σφάλματα μέσα σε **event handlers** (`onPress`): τα πιάνεις με `try/catch`.
- Σφάλματα σε **async** κώδικα (`fetch`, `setTimeout`): τα χειρίζεσαι εσύ (ή το TanStack Query).
- Πιάνει: σφάλματα κατά το **render** (π.χ. `movie.cast.map` όταν το `cast` είναι `undefined`).

### 3. Πού τα βάζεις
- **Ένα** γύρω από όλη την app (τελευταία γραμμή άμυνας).
- **Επιπλέον** γύρω από κομμάτια που μπορεί να σκάσουν μόνα τους (ένα widget, μια ενότητα), ώστε να «πέφτει» μόνο αυτό το κομμάτι.

💡 Το Expo Router υποστηρίζει και `export function ErrorBoundary(...)` μέσα σε ένα αρχείο οθόνης: ισχύει για εκείνη την οθόνη. Δες «Error handling» στα docs του Expo Router.

### 4. Suspense: δηλωτική φόρτωση
Αντί για `if (isLoading) return <Spinner />` μέσα σε κάθε component:
```tsx
<Suspense fallback={<ActivityIndicator />}>
  <MovieDetails id={id} />
</Suspense>
```
Το `MovieDetails` «περιμένει» τα δεδομένα του, και όσο περιμένει το React δείχνει το `fallback`.

Με το TanStack Query:
```tsx
import { useSuspenseQuery } from "@tanstack/react-query";

function MovieDetails({ id }: { id: string }) {
  const { data } = useSuspenseQuery({ queryKey: ["movie", id], queryFn: () => getMovie(id) });
  // εδώ το data υπάρχει ΠΑΝΤΑ, χωρίς isPending, χωρίς undefined
  return <Text>{data.title}</Text>;
}
```

### 5. Μαζί: loading + error με δύο «περιτυλίγματα»
```tsx
<ErrorBoundary FallbackComponent={ErrorFallback}>
  <Suspense fallback={<Skeleton />}>
    <MovieDetails id={id} />
  </Suspense>
</ErrorBoundary>
```
Το component γράφει **μόνο** την επιτυχημένη περίπτωση. Τα υπόλοιπα τα αναλαμβάνουν οι «γονείς».

Για να ξαναδοκιμάσει και το query όταν πατηθεί «Ξαναδοκίμασε»: `QueryErrorResetBoundary` του TanStack Query (δες τα docs του, ενότητα «Suspense»).

### 6. Skeletons αντί για spinners
Αντί για ένα σκέτο spinner, γκρι «κουτιά» στο σχήμα του περιεχομένου που έρχεται. Η αναμονή φαίνεται πιο σύντομη.

## Άσκηση (40')

Στο `movies-app`:

1. Εγκατάστησε το `react-error-boundary` και φτιάξε ένα ωραίο `ErrorFallback`.
2. Τύλιξε όλη την app στο root layout.
3. Προκάλεσε επίτηδες σφάλμα σε ένα component (`throw new Error("Δοκιμή")` στο render) και δες το fallback. Μετά βάλ' το μέσα σε ένα `onPress`: το πιάνει; (Όχι!)
4. Στις λεπτομέρειες ταινίας: μετέτρεψε τα `useQuery` σε `useSuspenseQuery`, με `Suspense` + `ErrorBoundary` γύρω από την ενότητα «Ηθοποιοί» χωριστά από την υπόλοιπη σελίδα. Αν σκάσει μόνο αυτή, η υπόλοιπη σελίδα πρέπει να φαίνεται.
5. Φτιάξε ένα `MovieCardSkeleton` (γκρι κουτιά) και χρησιμοποίησέ το ως `fallback` στη λίστα.
6. **Bonus:** κάνε το «Ξαναδοκίμασε» να ξανατρέχει και το query, με `QueryErrorResetBoundary`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 13 – Μέρα 4"`, `git push`.
