# Εβδ. 16 – Μέρα 5: Secure storage και βιομετρικά 🔐

Το AsyncStorage **δεν** είναι κρυπτογραφημένο. Για tokens, κλειδιά και ευαίσθητα δεδομένα υπάρχει ο «θησαυροφύλακας» του κινητού. Και για να «κλειδώνεις» την app: δακτυλικό αποτύπωμα ή Face ID.

## Θεωρία (20')

### 1. `expo-secure-store`
```
npx expo install expo-secure-store
```
```tsx
import * as SecureStore from "expo-secure-store";

await SecureStore.setItemAsync("api_token", token);
const token = await SecureStore.getItemAsync("api_token"); // string | null
await SecureStore.deleteItemAsync("api_token");
```
Χρησιμοποιεί το **Keychain** στο iOS και το **Keystore** στο Android: κρυπτογραφημένα, ανά app.

| Αποθήκευση | Για | Κρυπτογραφημένο |
|---|---|---|
| AsyncStorage | ρυθμίσεις, cache, αγαπημένα | ❌ |
| SecureStore | tokens, κλειδιά, μικρά μυστικά | ✅ |
| SQLite | πολλά δομημένα δεδομένα | ❌ (εκτός αν το ρυθμίσεις) |

⚠️ Το SecureStore έχει όριο μεγέθους ανά τιμή (περίπου 2KB). Για μικρά πράγματα μόνο.

### 2. Η session του Supabase στο SecureStore
Η session του Supabase είναι συνήθως **μεγαλύτερη** από 2KB, οπότε δεν χωράει κατευθείαν. Η τεκμηρίωση του Supabase προτείνει ένα μοτίβο: κρυπτογραφείς τη session με ένα κλειδί, σώζεις το **κλειδί** στο SecureStore και τα **κρυπτογραφημένα δεδομένα** στο AsyncStorage. Ψάξε «Supabase Expo LargeSecureStore» για τον έτοιμο κώδικα.

Για μια app μάθησης, το AsyncStorage που έχεις είναι αποδεκτό. Για app με ευαίσθητα δεδομένα (υγεία, χρήματα), κάν' το σωστά.

### 3. Βιομετρικά
```
npx expo install expo-local-authentication
```
```tsx
import * as LocalAuthentication from "expo-local-authentication";

const unlock = async () => {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync(); // έχει βάλει δαχτυλικό/Face ID;
  if (!hasHardware || !enrolled) return true; // δεν υποστηρίζεται: μην κλειδώνεις τον χρήστη έξω!

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: "Ξεκλείδωσε το CineList",
    fallbackLabel: "Χρήση κωδικού",
  });
  return result.success;
};
```
Για Face ID στο τελικό build, βάλε περιγραφή στο `app.json`:
```json
"plugins": [["expo-local-authentication", { "faceIDPermission": "Για να ξεκλειδώνεις την εφαρμογή με Face ID." }]]
```
⚠️ Στο Expo Go στο iOS το Face ID δεν δουλεύει πλήρως. Το δαχτυλικό στο Android δουλεύει.

### 4. Κλείδωμα όταν η app πάει στο παρασκήνιο
```tsx
useEffect(() => {
  const sub = AppState.addEventListener("change", (state) => {
    if (state === "background") setLocked(true);
  });
  return () => sub.remove();
}, []);
```
Και όσο είναι `locked`, δείχνεις οθόνη ξεκλειδώματος πάνω από όλα.

### 5. Βασικοί κανόνες ασφάλειας σε mobile app
- **Τίποτα μυστικό** μέσα στον κώδικα ή στο `EXPO_PUBLIC_*`: όποιος έχει την app μπορεί να το βρει.
- Η ασφάλεια των δεδομένων γίνεται στον **server** (RLS στο Supabase), όχι στην app.
- Tokens στο SecureStore, όχι σε `console.log`.
- HTTPS παντού.
- Στην αποσύνδεση: σβήσε tokens **και** cache.

## Άσκηση (40')

Στο `movies-app`:

1. Ρύθμιση στο Προφίλ: «🔒 Κλείδωμα με βιομετρικά» (on/off, αποθηκευμένο στο settings store).
2. Αν είναι ενεργό: όταν η app ανοίγει **ή** επιστρέφει από το παρασκήνιο, δείχνει οθόνη κλειδώματος με κουμπί «Ξεκλείδωμα».
3. Αν το κινητό δεν υποστηρίζει βιομετρικά, η ρύθμιση είναι κρυφή ή απενεργοποιημένη με εξήγηση.
4. Σώσε ένα δοκιμαστικό «μυστικό» στο SecureStore και διάβασέ το μετά από επανεκκίνηση της app.
5. Ψάξε στον κώδικά σου για `console.log` που τυπώνουν session, token ή email, και σβήσε τα.
6. **Bonus:** υλοποίησε το μοτίβο «LargeSecureStore» της τεκμηρίωσης του Supabase για τη session.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 16 – Μέρα 5"`, `git push`.
