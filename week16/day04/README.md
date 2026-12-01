# Εβδ. 16 – Μέρα 4: Offline: NetInfo, cache, persist 📴

Στο μετρό, στο αεροπλάνο, στο χωριό. Μια καλή app **δεν σπάει** χωρίς internet: δείχνει ό,τι έχει ήδη δει ο χρήστης και του λέει ήρεμα τι συμβαίνει.

## Θεωρία (20')

### 1. Υπάρχει σύνδεση;
```
npx expo install @react-native-community/netinfo
```
```tsx
import NetInfo, { useNetInfo } from "@react-native-community/netinfo";

const { isConnected, isInternetReachable, type } = useNetInfo();
// type: "wifi" | "cellular" | "none" | …
```
- `isConnected`: συνδεδεμένο σε δίκτυο
- `isInternetReachable`: το δίκτυο έχει **πραγματικά** internet (π.χ. Wi-Fi ξενοδοχείου χωρίς login = `false`)
- Στην αρχή μπορεί να είναι `null` (δεν ξέρει ακόμα).

Γιατί offline: στο κινητό, η σύνδεση **χάνεται συχνά**: μετρό, ασανσέρ, αεροπλάνο, χωριό. Μια app που δείχνει κόκκινη οθόνη σφάλματος κάθε φορά φαίνεται «χαλασμένη». Μια app που δείχνει ό,τι είδες τελευταία φορά με μια διακριτική μπάρα «χωρίς σύνδεση» φαίνεται «επαγγελματική».

Τρεις τιμές, τρεις καταστάσεις:

| `isInternetReachable` | Σημαίνει | Τι δείχνεις |
|---|---|---|
| `null` | δεν ξέρουμε ακόμα (μόλις άνοιξε η app) | τίποτα: μην «τρομάζεις» τον χρήστη |
| `true` | υπάρχει internet | τίποτα |
| `false` | δεν υπάρχει internet | μπάρα «Χωρίς σύνδεση» |

Γι' αυτό η μπάρα ελέγχει `!== false` και όχι `!isInternetReachable`: το `!null` είναι `true`, και η μπάρα θα «αναβόσβηνε» σε κάθε άνοιγμα της app.

Το `useNetInfo` είναι hook (ξαναζωγραφίζει όταν αλλάζει η σύνδεση). Το `NetInfo.addEventListener` είναι listener για χρήση έξω από components (§3). Και τα δύο ενημερώνονται **μόνα** τους.

### 2. Μπάρα «Χωρίς σύνδεση»
```tsx
export function OfflineBanner() {
  const { isInternetReachable } = useNetInfo();
  if (isInternetReachable !== false) return null;
  return (
    <Animated.View entering={SlideInUp} exiting={SlideOutUp} style={styles.banner}>
      <Text style={styles.text}>📴 Χωρίς σύνδεση: βλέπεις αποθηκευμένα δεδομένα</Text>
    </Animated.View>
  );
}
```

### 3. Το TanStack Query ξέρει από offline
Ενημέρωσέ το για τη σύνδεση και για το πότε η app έρχεται στο προσκήνιο:
```tsx
import { onlineManager, focusManager } from "@tanstack/react-query";
import { AppState } from "react-native";

onlineManager.setEventListener((setOnline) =>
  NetInfo.addEventListener((state) => setOnline(!!state.isConnected))
);

AppState.addEventListener("change", (s) => focusManager.setFocused(s === "active"));
```
Τώρα:
- Χωρίς internet, τα queries **περιμένουν** αντί να αποτυγχάνουν.
- Όταν επανέλθει η σύνδεση, ξαναφέρνουν μόνα τους τα δεδομένα.
- Όταν ο χρήστης επιστρέφει στην app, φρεσκάρει ό,τι είναι «παλιό».

Στον browser, το TanStack Query ακούει μόνο του αν υπάρχει σύνδεση και αν η καρτέλα είναι ενεργή. Στο React Native δεν έχει «browser» να ρωτήσει, οπότε του λες εσύ, **μία** φορά, στο root (π.χ. στο `lib/query.ts`, έξω από components):
```
NetInfo: «χάθηκε η σύνδεση»  → onlineManager: offline → τα queries «παγώνουν» (δεν σπαταλάνε retries)
NetInfo: «ήρθε η σύνδεση»    → onlineManager: online  → ό,τι περίμενε ξαναφέρνει μόνο του
AppState: «active»            → focusManager: focused → ό,τι είναι stale (εβδ. 8) φρεσκάρει
```
Ο χρήστης βγαίνει από το μετρό, ανοίγει την app, και τα δεδομένα ενημερώνονται χωρίς να κάνει τίποτα.

### 4. Cache που επιβιώνει όταν κλείσει η app
Από προεπιλογή, το cache του TanStack Query ζει μόνο στη μνήμη. Με **persist** σώζεται στο κινητό:
```
npm install @tanstack/react-query-persist-client @tanstack/query-async-storage-persister
```
```tsx
import { PersistQueryClientProvider } from "@tanstack/react-query-persist-client";
import { createAsyncStoragePersister } from "@tanstack/query-async-storage-persister";

const queryClient = new QueryClient({
  defaultOptions: { queries: { gcTime: 1000 * 60 * 60 * 24 } }, // κράτα 24 ώρες
});
const persister = createAsyncStoragePersister({ storage: AsyncStorage });

<PersistQueryClientProvider client={queryClient} persistOptions={{ persister }}>
  ...
</PersistQueryClientProvider>
```
Ανοίγεις την app σε λειτουργία πτήσης και βλέπεις τις ταινίες της τελευταίας φοράς. 🎉

Τι αλλάζει:
```
χωρίς persist:   cache στη ΜΝΗΜΗ   → κλείνεις την app → χάνεται → ανοίγεις: όλα από την αρχή
με persist:      cache στη ΜΝΗΜΗ + αντίγραφο στο AsyncStorage (εβδ. 8)
                 → κλείνεις → ανοίγεις: φορτώνει το αντίγραφο ΑΜΕΣΩΣ, και φρεσκάρει αν υπάρχει σύνδεση
```
Το `gcTime` («garbage collection time») είναι πόσο κρατάει η cache δεδομένα που **δεν** χρησιμοποιεί καμία οθόνη. Η προεπιλογή είναι 5 λεπτά, άρα χωρίς να το μεγαλώσεις, το persist θα έσωζε σχεδόν τίποτα.

`staleTime` και `gcTime` μπερδεύονται εύκολα:

| | Ερώτηση | Προεπιλογή |
|---|---|---|
| `staleTime` (εβδ. 8) | «πόσο καιρό τα θεωρώ **φρέσκα** (χωρίς fetch);» | 0 |
| `gcTime` | «πόσο καιρό τα **κρατάω** αν δεν τα κοιτάει κανείς;» | 5 λεπτά |

⚠️ Μη σώζεις έτσι ευαίσθητα δεδομένα (το AsyncStorage δεν είναι κρυπτογραφημένο, αύριο). Με `dehydrateOptions` διαλέγεις ποια queries θα σωθούν.

### 5. Ενέργειες χωρίς σύνδεση
Αν ο χρήστης πατήσει ❤️ χωρίς internet:
- **Απλό:** απενεργοποίησε το κουμπί και εξήγησε γιατί.
- **Καλύτερο:** δείξε την αλλαγή αμέσως (optimistic) και στείλ' την όταν επανέλθει η σύνδεση. Το TanStack Query κρατάει τα mutations σε αναμονή (paused) όσο είναι offline.

### 6. Εικόνες
Το `expo-image` με `cachePolicy="memory-disk"` κρατάει τις εικόνες στον δίσκο, οπότε φαίνονται και offline.

### 7. Τι να ελέγξεις
1. Άνοιξε την app με internet, πέρνα από 2–3 οθόνες.
2. Βάλε το κινητό σε **λειτουργία πτήσης**.
3. Κλείσε **τελείως** την app και ξανάνοιξέ την. Βλέπεις δεδομένα; Αφίσες; Τη μπάρα «χωρίς σύνδεση»;
4. Πάτα ❤️. Τι γίνεται;
5. Κλείσε τη λειτουργία πτήσης. Εξαφανίζεται η μπάρα; Ενημερώνονται μόνα τους τα δεδομένα; Στάλθηκε το ❤️;

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `if (!isInternetReachable)` | η μπάρα αναβοσβήνει στην εκκίνηση (`null`) | `=== false` |
| χωρίς `onlineManager` στο RN | retries χωρίς νόημα offline, κόκκινα σφάλματα | `onlineManager.setEventListener` |
| persist χωρίς μεγάλο `gcTime` | σώζεται ελάχιστη cache | `gcTime` π.χ. 24 ώρες |
| persist σε ευαίσθητα δεδομένα | αποθηκεύονται ακρυπτογράφητα | `dehydrateOptions` για να τα εξαιρέσεις |
| σφάλμα σε όλη την οθόνη όταν υπάρχουν παλιά δεδομένα | ο χρήστης χάνει ό,τι είχε | δείξε τα δεδομένα + μικρό μήνυμα |

## Άσκηση (40')

Στο `movies-app`:

1. Εγκατάστησε το NetInfo και φτιάξε το `OfflineBanner` στην κορυφή της app.
2. Σύνδεσε το `onlineManager` και το `focusManager` του TanStack Query.
3. Πρόσθεσε το persist με AsyncStorage.
4. Δοκιμή: άνοιξε μερικές ταινίες, βάλε **λειτουργία πτήσης**, κλείσε εντελώς την app και άνοιξέ την. Τι βλέπεις;
5. Χωρίς σύνδεση, η αναζήτηση δείχνει «Η αναζήτηση χρειάζεται internet» αντί για spinner που δεν τελειώνει ποτέ.
6. Το κουμπί ❤️ χωρίς σύνδεση: διάλεξε μία από τις δύο προσεγγίσεις της θεωρίας και υλοποίησέ την.
7. **Bonus:** δείξε «Τελευταία ενημέρωση: πριν από 2 ώρες» στην αρχική, με το `dataUpdatedAt` του query.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 16 – Μέρα 4"`, `git push`.
