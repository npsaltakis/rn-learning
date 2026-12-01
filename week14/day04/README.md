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

Γιατί μετράει: κάθε λάθος πληκτρολόγιο είναι **επιπλέον πατήματα** για τον χρήστη. Για ένα email με κανονικό πληκτρολόγιο, πρέπει να ψάξει το @ σε δεύτερη σελίδα, να σβήσει το κεφαλαίο που μπήκε μόνο του, και να «παλέψει» με την αυτόματη διόρθωση που αλλάζει το `nick` σε `Nick` ή σε `nice`.

Τα `autoComplete` / `textContentType` λένε στο κινητό **τι είδους** πεδίο είναι. Έτσι μπορεί να προτείνει το email του χρήστη πάνω από το πληκτρολόγιο, ή να συμπληρώσει τον αποθηκευμένο κωδικό από τον password manager. Για τον χρήστη είναι η διαφορά ανάμεσα σε «γράφω 30 χαρακτήρες» και «πατάω μία φορά».

| `keyboardType` | Πληκτρολόγιο |
|---|---|
| `"default"` | κανονικό |
| `"number-pad"` | μόνο 0–9 (ποσότητα, PIN) |
| `"decimal-pad"` | 0–9 και υποδιαστολή (τιμή, βάρος) |
| `"phone-pad"` | αριθμοί, `+`, `*`, `#` |
| `"email-address"` | με `@` και `.` κατευθείαν |
| `"url"` | με `/` και `.com` |

### 2. «Επόμενο» πεδίο με το Enter
```tsx
const passwordRef = useRef<TextInput>(null);

<TextInput returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()} submitBehavior="submit" />
<TextInput ref={passwordRef} returnKeyType="done" onSubmitEditing={handleSubmit(onSubmit)} />
```
Το `submitBehavior="submit"` κρατάει το πληκτρολόγιο ανοιχτό όταν πηγαίνεις στο επόμενο πεδίο.

Η ροή σε μια φόρμα login:
```
[ email ]     Enter («Επόμενο») → passwordRef.focus()  → ο κέρσορας πάει στον κωδικό
[ κωδικός ]   Enter («Τέλος»)   → handleSubmit(onSubmit) → σύνδεση
```
Ο χρήστης συμπληρώνει **όλη** τη φόρμα χωρίς να σηκώσει το δάχτυλο από το πληκτρολόγιο για να πατήσει πεδία ή κουμπιά.

Είναι το `useRef` της εβδ. 5 (focus σε στοιχείο) + το `onSubmitEditing` της εβδ. 6. Με το React Hook Form (εβδ. 8), το ref το δίνεις στο `TextInput` μέσα στο `Controller`:
```tsx
render={({ field: { value, onChange, onBlur } }) => (
  <TextInput ref={passwordRef} value={value} onChangeText={onChange} onBlur={onBlur} … />
)}
```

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

Χωρίς αυτό, συμβαίνει κάτι πολύ ενοχλητικό:
```
πληκτρολόγιο ανοιχτό → πατάς «Σύνδεση»
   χωρίς "handled": το 1ο πάτημα ΜΟΝΟ κλείνει το πληκτρολόγιο → πρέπει να ξαναπατήσεις 😤
   με "handled":    το πάτημα φτάνει στο κουμπί → σύνδεση ✅
```
Γιατί `ScrollView` μέσα στο `KeyboardAvoidingView`: σε μικρά κινητά, όταν ανοίξει το πληκτρολόγιο, ο διαθέσιμος χώρος μπορεί να μη χωράει όλη τη φόρμα. Με `ScrollView`, ο χρήστης μπορεί τουλάχιστον να κάνει scroll μέχρι το πεδίο ή το κουμπί.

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

Ένα πεδίο με όλα τα παραπάνω:
```tsx
<View style={{ gap: 4 }}>
  <AppText variant="caption">Κωδικός</AppText>                       {/* label */}
  <View style={{ flexDirection: "row", alignItems: "center" }}>
    <TextInput
      value={value}
      onChangeText={onChange}
      onBlur={onBlur}
      secureTextEntry={!show}
      autoComplete="password"
      style={[styles.input, { flex: 1 }, error && styles.inputError]}
    />
    <Pressable hitSlop={8} onPress={() => setShow((s) => !s)}>         {/* 👁️ */}
      <Ionicons name={show ? "eye-off" : "eye"} size={20} />
    </Pressable>
  </View>
  {error && <AppText variant="caption" style={{ color: colors.danger }}>{error}</AppText>}
</View>
```
Γιατί το λάθος στο `onBlur` και όχι σε κάθε πλήκτρο: αν ο χρήστης γράφει το email του και, μετά το πρώτο γράμμα, βλέπει «Μη έγκυρο email» με κόκκινο, νιώθει ότι η app τον «μαλώνει» πριν καν τελειώσει.

### 6. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| email χωρίς `autoCapitalize="none"` | `Nick@…` αντί για `nick@…` | `autoCapitalize="none"` |
| μόνο placeholder, χωρίς label | ο χρήστης ξεχνάει τι γράφει | label πάνω από το πεδίο |
| λάθη σε κάθε πλήκτρο | «μάλωμα» πριν τελειώσει | `onBlur` (`mode: "onTouched"`) |
| χωρίς `keyboardShouldPersistTaps` | διπλό πάτημα στα κουμπιά | `"handled"` |
| πεδία κάτω από το πληκτρολόγιο | ο χρήστης δεν βλέπει τι γράφει | `KeyboardAvoidingView` + `ScrollView` |
| κουμπί ενεργό όσο στέλνει | διπλή υποβολή | `disabled` + «Περίμενε…» |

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
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 14 – Μέρα 4"`, `git push`.
