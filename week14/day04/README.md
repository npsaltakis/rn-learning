# Εβδ. 14 – Μέρα 4: Πληκτρολόγιο και UX σε φόρμες

Οι φόρμες στο κινητό είναι το σημείο όπου οι περισσότερες apps φαίνονται «ερασιτεχνικές»: πληκτρολόγιο που κρύβει το κουμπί, Enter που δεν κάνει τίποτα, λάθος είδος πληκτρολογίου. Σήμερα τα φτιάχνεις όλα.

## Θεωρία (20')

### 1. Το σωστό πληκτρολόγιο και οι σωστές ρυθμίσεις
```tsx
<TextInput
  keyboardType="email-address"
  autoCapitalize="none"
  autoCorrect={false}
  autoComplete="email"          // συμπλήρωση από το κινητό
  textContentType="emailAddress" // iOS: προτάσεις email/κωδικών
  returnKeyType="next"
/>
```
| Πεδίο | Ρυθμίσεις |
|---|---|
| Email | `keyboardType="email-address"`, `autoCapitalize="none"`, `autoComplete="email"` |
| Κωδικός | `secureTextEntry`, `autoComplete="password"` (ή `"new-password"` στην εγγραφή) |
| Τηλέφωνο | `keyboardType="phone-pad"`, `autoComplete="tel"` |
| Αριθμός | `keyboardType="number-pad"` ή `"decimal-pad"` |
| Αναζήτηση | `returnKeyType="search"`, `clearButtonMode="while-editing"` (iOS) |

### 2. «Επόμενο» πεδίο με το Enter
```tsx
const passwordRef = useRef<TextInput>(null);

<TextInput returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()} submitBehavior="submit" />
<TextInput ref={passwordRef} returnKeyType="done" onSubmitEditing={handleSubmit(onSubmit)} />
```
Το `submitBehavior="submit"` κρατάει το πληκτρολόγιο ανοιχτό όταν πηγαίνεις στο επόμενο πεδίο.

### 3. Να μην κρύβει το πληκτρολόγιο τα πεδία
Το `KeyboardAvoidingView` (εβδ. 6) δουλεύει, αλλά συχνά «κολλάει». Η βιβλιοθήκη που χρησιμοποιούν οι περισσότεροι σήμερα:
```
npx expo install react-native-keyboard-controller
```
⚠️ Δεν δουλεύει στο Expo Go: χρειάζεται development build (εβδ. 19). Μέχρι τότε, χρησιμοποίησε:
```tsx
<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
  <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 12 }}>
    ...πεδία...
  </ScrollView>
</KeyboardAvoidingView>
```
Το `keyboardShouldPersistTaps="handled"` κάνει τα κουμπιά να πατιούνται με την **πρώτη** αφή, ενώ το πληκτρολόγιο είναι ανοιχτό.

### 4. Κλείσιμο πληκτρολογίου
```tsx
import { Keyboard, TouchableWithoutFeedback } from "react-native";

<TouchableWithoutFeedback onPress={Keyboard.dismiss}>
  <View style={{ flex: 1 }}>...</View>
</TouchableWithoutFeedback>
```
Σε `ScrollView`/`FlatList`: `keyboardDismissMode="on-drag"` (κλείνει όταν κάνεις scroll).

### 5. Μικρές λεπτομέρειες που κάνουν τη διαφορά
- **Label** πάνω από κάθε πεδίο (όχι μόνο placeholder, που εξαφανίζεται όταν γράφεις).
- Μήνυμα λάθους **κάτω** από το πεδίο, όταν φύγει ο χρήστης από αυτό (`onBlur`), όχι σε κάθε πλήκτρο. Με React Hook Form: `mode: "onTouched"`.
- Το κουμπί δείχνει «Περίμενε…» και είναι `disabled` όσο στέλνει.
- 👁️ Κουμπί εμφάνισης/απόκρυψης κωδικού.
- Μεγάλη περιοχή αφής: `hitSlop={8}` σε μικρά κουμπιά, ύψος πεδίων τουλάχιστον 44–48.
- Όταν ανοίγει η οθόνη, `autoFocus` στο πρώτο πεδίο (όχι πάντα, μόνο όταν η οθόνη υπάρχει **για** να γράψεις).

## Άσκηση (40')

Στο `movies-app`, πάρε την οθόνη σύνδεσης/εγγραφής και κάν' τη «επαγγελματική»:

1. Σωστά `keyboardType`, `autoComplete`, `textContentType`, `autoCapitalize` σε όλα τα πεδία.
2. Enter στο email → πάει στον κωδικό. Enter στον κωδικό → submit.
3. `KeyboardAvoidingView` + `ScrollView` με `keyboardShouldPersistTaps="handled"`. Δοκίμασε σε μικρή οθόνη ή σε οριζόντιο προσανατολισμό ότι φαίνεται το κουμπί.
4. Πάτημα έξω από τα πεδία κλείνει το πληκτρολόγιο.
5. 👁️ για εμφάνιση του κωδικού.
6. Λάθη με `mode: "onTouched"` του React Hook Form.
7. Φτιάξε ένα ξαναχρησιμοποιήσιμο `FormField` (label + input + error + θέμα) και χρησιμοποίησέ το παντού.
8. **Bonus:** στην αναζήτηση, `returnKeyType="search"` και `keyboardDismissMode="on-drag"` στη λίστα αποτελεσμάτων.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 14 – Μέρα 4"`, `git push`.
