# Εβδ. 13 – Μέρα 4: Error boundaries και Suspense

Τι γίνεται όταν ένα component **σκάσει** με σφάλμα; Χωρίς προστασία, ολόκληρη η app γίνεται λευκή (ή κρασάρει). Και πώς δείχνεις «φόρτωση» πιο κομψά;

## Θεωρία (20')

### 0. Τι γίνεται χωρίς αυτά
Ένα σφάλμα **κατά το render** οποιουδήποτε component (π.χ. `movie.cast.map` όταν το `cast` είναι `undefined`) ρίχνει **όλη** την app: στο development βλέπεις κόκκινη οθόνη, στην τελική έκδοση η app απλώς **κλείνει**. Ένα μικρό λάθος σε ένα widget παίρνει μαζί του τα πάντα.

Και η φόρτωση: σε κάθε component γράφεις `if (isPending) return <Spinner />`, `if (error) return …`, και μετά το «κανονικό» κομμάτι. Ο ίδιος κώδικας, ξανά και ξανά.

Σήμερα: δύο «περιτυλίγματα» που αναλαμβάνουν αυτά τα δύο από **έξω**.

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
Δουλεύει σαν `try/catch`, αλλά για το **δέντρο** των components:
```
<ErrorBoundary>            ← «try»
  <MovieDetails>
    <CastList>             ← 💥 σφάλμα στο render
                           → ανεβαίνει μέχρι το πρώτο ErrorBoundary από πάνω
→ ό,τι ήταν μέσα στο ErrorBoundary αντικαθίσταται από το ErrorFallback   ← «catch»
→ ό,τι είναι ΕΞΩ από το ErrorBoundary (κεφαλίδα, tabs) συνεχίζει κανονικά ✅
```
Το `resetErrorBoundary` λέει «ξαναδοκίμασε να ζωγραφίσεις τα παιδιά». Αν το πρόβλημα ήταν προσωρινό, δουλεύουν πάλι.

Μπορείς να «καταγράφεις» τα σφάλματα, π.χ. για το Sentry (εβδ. 19):
```tsx
<ErrorBoundary FallbackComponent={ErrorFallback} onError={(error) => console.error("Boundary:", error)}>
```

### 2. Τι **δεν** πιάνει
- Σφάλματα μέσα σε **event handlers** (`onPress`): τα πιάνεις με `try/catch`.
- Σφάλματα σε **async** κώδικα (`fetch`, `setTimeout`): τα χειρίζεσαι εσύ (ή το TanStack Query).
- Πιάνει: σφάλματα κατά το **render** (π.χ. `movie.cast.map` όταν το `cast` είναι `undefined`).

Γιατί όχι τα handlers: το σφάλμα σε ένα `onPress` γίνεται **αφού** έχει τελειώσει το render, όταν ο χρήστης πατάει. Το React δεν είναι «μέσα» σε αυτή τη ροή. Εκεί το χειρίζεσαι εσύ:
```tsx
const handleSave = async () => {
  try {
    await save();
  } catch (e) {
    Alert.alert("Αποτυχία", userMessage(e));   // εβδ. 11
  }
};
```
Αν θες ένα σφάλμα από handler ή από async κώδικα να **καταλήξει** στο boundary, το `react-error-boundary` δίνει το hook `useErrorBoundary`, με `showBoundary(error)`.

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

Σκέψου το `Suspense` σαν **κουρτίνα θεάτρου**: όσο οι ηθοποιοί (τα components από κάτω) δεν είναι έτοιμοι, βλέπεις την κουρτίνα (`fallback`). Όταν **όλοι** είναι έτοιμοι, η κουρτίνα ανοίγει.

Η διαφορά στον κώδικα:
```tsx
// χωρίς Suspense: κάθε component ελέγχει μόνο του
function MovieDetails({ id }: { id: string }) {
  const { data, isPending, error } = useQuery(…);
  if (isPending) return <ActivityIndicator />;
  if (error) return <Text>Σφάλμα</Text>;
  return <Text>{data.title}</Text>;
}

// με Suspense: το component γράφει μόνο την «καλή» περίπτωση
function MovieDetails({ id }: { id: string }) {
  const { data } = useSuspenseQuery(…);
  return <Text>{data.title}</Text>;
}
```
Αν μέσα σε ένα `Suspense` υπάρχουν **δύο** components που περιμένουν, η κουρτίνα μένει μέχρι να είναι έτοιμα και τα δύο. Αν θες να εμφανίζονται χωριστά, βάλε δύο `Suspense`.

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

```
spinner:            skeleton:
┌──────────────┐    ┌──────────────┐
│              │    │ ▓▓▓▓▓▓▓▓▓▓▓▓ │  ← αφίσα
│      ◌       │    │ ▓▓▓▓▓▓▓▓▓▓▓▓ │
│              │    │ ▓▓▓▓▓▓▓      │  ← τίτλος
│              │    │ ▓▓▓▓         │  ← χρονιά
└──────────────┘    └──────────────┘
```
Ο χρήστης βλέπει από πριν **πού** θα έρθει τι, και όταν έρθουν τα δεδομένα η οθόνη δεν «πηδάει».
```tsx
const SkeletonBox = ({ width, height }: { width: DimensionValue; height: number }) => (
  <View style={{ width, height, backgroundColor: "#2a2a2a", borderRadius: 6 }} />
);

const MovieSkeleton = () => (
  <View style={{ gap: 8, padding: 16 }}>
    <SkeletonBox width="100%" height={300} />
    <SkeletonBox width="70%" height={24} />
    <SkeletonBox width="30%" height={16} />
  </View>
);
```
(Με λίγο animation αδιαφάνειας, εβδ. 15, «αναπνέει» και μοιάζει ζωντανό.)

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| boundary μόνο γύρω από όλη την app | ένα λάθος «σβήνει» όλη την οθόνη | και γύρω από επιμέρους κομμάτια |
| περιμένεις το boundary να πιάσει σφάλμα σε `onPress` | δεν το πιάνει | `try/catch` ή `showBoundary` |
| `useSuspenseQuery` χωρίς `Suspense` από πάνω | σφάλμα / κολλάει | `<Suspense fallback={…}>` |
| ένα `Suspense` για όλη την οθόνη | περιμένει το πιο αργό κομμάτι | χωριστά `Suspense` ανά ενότητα |
| το fallback δείχνει το τεχνικό μήνυμα στον χρήστη | δεν καταλαβαίνει τι να κάνει | φιλικό μήνυμα + «Ξαναδοκίμασε» |

## Άσκηση (40')

Στο `movies-app`:

1. Εγκατάστησε το `react-error-boundary` και φτιάξε ένα ωραίο `ErrorFallback`.
2. Τύλιξε όλη την app στο root layout.
3. Προκάλεσε επίτηδες σφάλμα σε ένα component (`throw new Error("Δοκιμή")` στο render) και δες το fallback. Μετά βάλ' το μέσα σε ένα `onPress`: το πιάνει; (Όχι!)
4. Στις λεπτομέρειες ταινίας: μετέτρεψε τα `useQuery` σε `useSuspenseQuery`, με `Suspense` + `ErrorBoundary` γύρω από την ενότητα «Ηθοποιοί» χωριστά από την υπόλοιπη σελίδα. Αν σκάσει μόνο αυτή, η υπόλοιπη σελίδα πρέπει να φαίνεται.
5. Φτιάξε ένα `MovieCardSkeleton` (γκρι κουτιά) και χρησιμοποίησέ το ως `fallback` στη λίστα.
6. **Bonus:** κάνε το «Ξαναδοκίμασε» να ξανατρέχει και το query, με `QueryErrorResetBoundary`.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 13 – Μέρα 4"`, `git push`.
