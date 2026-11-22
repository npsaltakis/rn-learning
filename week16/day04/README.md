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

### 5. Ενέργειες χωρίς σύνδεση
Αν ο χρήστης πατήσει ❤️ χωρίς internet:
- **Απλό:** απενεργοποίησε το κουμπί και εξήγησε γιατί.
- **Καλύτερο:** δείξε την αλλαγή αμέσως (optimistic) και στείλ' την όταν επανέλθει η σύνδεση. Το TanStack Query κρατάει τα mutations σε αναμονή (paused) όσο είναι offline.

### 6. Εικόνες
Το `expo-image` με `cachePolicy="memory-disk"` κρατάει τις εικόνες στον δίσκο, οπότε φαίνονται και offline.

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
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 16 – Μέρα 4"`, `git push`.
