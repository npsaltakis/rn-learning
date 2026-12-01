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

Γιατί έχει σημασία: το AsyncStorage είναι ένα απλό αρχείο μέσα στον φάκελο της app. Σε ένα κινητό με «root»/«jailbreak», ή με ένα backup του κινητού, κάποιος μπορεί να το διαβάσει σαν κείμενο. Ένα token εκεί είναι σαν **κλειδί σπιτιού κάτω από το χαλάκι**.

Το Keychain / Keystore είναι το **χρηματοκιβώτιο** του κινητού: κρυπτογραφημένο με κλειδιά που φυλάει το ίδιο το σύστημα (συχνά σε ξεχωριστό, ειδικό chip), και κάθε app βλέπει **μόνο** τα δικά της.

Το API μοιάζει πολύ με το AsyncStorage (εβδ. 8), άρα και οι ίδιοι κανόνες: ασύγχρονο (`await`), μόνο strings, `null` όταν δεν υπάρχει.
```tsx
await SecureStore.setItemAsync("pin", JSON.stringify({ hash: "…", tries: 0 }));
const raw = await SecureStore.getItemAsync("pin");
const pin = raw ? JSON.parse(raw) : null;
```
⚠️ Τα κλειδιά (τα ονόματα) επιτρέπουν μόνο γράμματα, αριθμούς, `.`, `-` και `_`. Το `"user:token"` αποτυγχάνει.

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

Τι **είναι** στην πραγματικότητα: η app **δεν** βλέπει ποτέ το δαχτυλικό ή το πρόσωπο. Ρωτάει το σύστημα «είναι ο ιδιοκτήτης;», και το σύστημα απαντάει μόνο **ναι/όχι**:
```
app: authenticateAsync() ──▶ σύστημα: δείχνει το δικό του παράθυρο (Face ID / δαχτυλικό)
                                         ελέγχει στο ασφαλές chip
app: { success: true } ◀──── μόνο αυτό επιστρέφει
```
Τα `hasHardwareAsync` και `isEnrolledAsync` είναι για να **μην κλειδώσεις έξω** κάποιον:

| Κινητό | `hasHardware` | `isEnrolled` | Τι κάνεις |
|---|---|---|---|
| χωρίς αισθητήρα | false | — | μην κλειδώνεις (ή PIN) |
| με αισθητήρα, χωρίς δαχτυλικό | true | false | μην κλειδώνεις, πρότεινε να το ρυθμίσει |
| όλα έτοιμα | true | true | ζήτα ξεκλείδωμα |

Το `fallbackLabel` είναι η επιλογή «χρήση κωδικού κινητού», αν αποτύχει το πρόσωπο (μάσκα, σκοτάδι). Χωρίς fallback, ένας χρήστης με κρυωμένα δάχτυλα δεν μπαίνει στην app του.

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

Οι καταστάσεις του `AppState` (εβδ. 9):
```
active      → ο χρήστης κοιτάει την app
inactive    → (iOS) «μισή» κατάσταση: τράβηξε το κέντρο ελέγχου, ήρθε κλήση, εναλλαγή εφαρμογών
background  → η app δεν φαίνεται
```
Γιατί `"background"` και όχι `"inactive"`: στο iOS, το `inactive` γίνεται και όταν απλώς τραβάς το κέντρο ελέγχου. Αν κλείδωνες εκεί, ο χρήστης θα έπρεπε να ξεκλειδώνει κάθε φορά που κοιτάει την ώρα.

💡 Στην προεπισκόπηση των εφαρμογών (εναλλαγή εφαρμογών) το κινητό δείχνει ένα «στιγμιότυπο» της οθόνης. Για εφαρμογές με ευαίσθητα δεδομένα, δείξε μια ουδέτερη οθόνη (π.χ. το λογότυπο) όταν η κατάσταση γίνει `inactive`/`background`, για να μη φαίνονται στοιχεία εκεί.

### 5. Βασικοί κανόνες ασφάλειας σε mobile app
- **Τίποτα μυστικό** μέσα στον κώδικα ή στο `EXPO_PUBLIC_*`: όποιος έχει την app μπορεί να το βρει.
- Η ασφάλεια των δεδομένων γίνεται στον **server** (RLS στο Supabase), όχι στην app.
- Tokens στο SecureStore, όχι σε `console.log`.
- HTTPS παντού.
- Στην αποσύνδεση: σβήσε tokens **και** cache.

Το βασικό που πρέπει να θυμάσαι: **η app σου είναι στα χέρια του χρήστη**. Οτιδήποτε μέσα της (κώδικας, `EXPO_PUBLIC_` μεταβλητές, αρχεία) μπορεί να το «ανοίξει» και να το διαβάσει κάποιος με λίγη γνώση. Γι' αυτό:
```
❌ «η app δεν δείχνει το κουμπί "διαγραφή" στους απλούς χρήστες» → κάποιος στέλνει το request μόνος του
✅ «η βάση δεν αφήνει απλούς χρήστες να διαγράψουν» (RLS, εβδ. 9)
```
Η app κάνει την εμπειρία **ευχάριστη**. Ο server κάνει τα δεδομένα **ασφαλή**.

### 6. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| token στο AsyncStorage | διαβάζεται σε rooted κινητό / backup | SecureStore |
| μεγάλο JSON στο SecureStore | αποτυχία (όριο ~2KB) | μόνο μικρά μυστικά (ή LargeSecureStore) |
| `"user:token"` ως κλειδί | σφάλμα | `"user_token"` |
| βιομετρικά χωρίς `isEnrolled` | ο χρήστης κλειδώνεται έξω | έλεγξε πρώτα, αλλιώς μην κλειδώνεις |
| κλείδωμα στο `inactive` | ξεκλείδωμα σε κάθε κέντρο ελέγχου | `background` |
| `console.log(token)` | το token στα logs | ποτέ |
| μυστικό σε `EXPO_PUBLIC_` | όποιος έχει την app το βρίσκει | μόνο στον server |

## Άσκηση (40')

Στο `movies-app`:

1. Ρύθμιση στο Προφίλ: «🔒 Κλείδωμα με βιομετρικά» (on/off, αποθηκευμένο στο settings store).
2. Αν είναι ενεργό: όταν η app ανοίγει **ή** επιστρέφει από το παρασκήνιο, δείχνει οθόνη κλειδώματος με κουμπί «Ξεκλείδωμα».
3. Αν το κινητό δεν υποστηρίζει βιομετρικά, η ρύθμιση είναι κρυφή ή απενεργοποιημένη με εξήγηση.
4. Σώσε ένα δοκιμαστικό «μυστικό» στο SecureStore και διάβασέ το μετά από επανεκκίνηση της app.
5. Ψάξε στον κώδικά σου για `console.log` που τυπώνουν session, token ή email, και σβήσε τα.
6. **Bonus:** υλοποίησε το μοτίβο «LargeSecureStore» της τεκμηρίωσης του Supabase για τη session.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 16 – Μέρα 5"`, `git push`.
