# Εβδ. 6 – Μέρα 3: `Pressable`, `TextInput`

Πώς ο χρήστης **αλληλεπιδρά**: πατάει και γράφει.

## Θεωρία (20')

### 1. `Pressable`: οτιδήποτε πατιέται
Το `<Button>` του React Native δεν παίρνει στυλ. Στην πράξη φτιάχνεις κουμπιά με `Pressable`:
```tsx
import { Pressable, Text } from "react-native";

<Pressable
  onPress={() => setCount(count + 1)}
  style={{ backgroundColor: "#e50914", padding: 14, borderRadius: 10 }}
>
  <Text style={{ color: "white", fontWeight: "bold", textAlign: "center" }}>+1</Text>
</Pressable>
```

Το `Pressable` είναι σαν ένα `View` που **πατιέται**. Δεν έχει δικό του κείμενο ή εμφάνιση: ό,τι βάλεις μέσα του, αυτό φαίνεται. Γι' αυτό:
- το κείμενο μπαίνει σε `<Text>` **μέσα** στο `Pressable`,
- το φόντο, το padding και οι γωνίες μπαίνουν στο `style` του `Pressable`,
- το χρώμα και το μέγεθος γραμμάτων μπαίνουν στο `style` του `Text`.

Σύγκριση με το `Button`:
```tsx
<Button title="+1" onPress={inc} color="#e50914" />   // γρήγορο, αλλά σχεδόν καμία επιλογή εμφάνισης
<Pressable onPress={inc} style={…}><Text>+1</Text></Pressable>  // ό,τι θες: εικονίδιο, 2 γραμμές, εικόνα…
```

Μέσα σε `Pressable` μπορεί να μπει οτιδήποτε:
```tsx
<Pressable onPress={() => setLiked(!liked)} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
  <Text style={{ fontSize: 22 }}>{liked ? "❤️" : "🤍"}</Text>
  <Text style={{ color: "white" }}>{liked ? "Αγαπημένο" : "Πρόσθεσε"}</Text>
</Pressable>
```

### 2. Αλλαγή εμφάνισης όταν είναι πατημένο
Το `style` μπορεί να είναι function που παίρνει `{ pressed }`:
```tsx
<Pressable
  onPress={handlePress}
  style={({ pressed }) => ({
    backgroundColor: "#e50914",
    padding: 14,
    borderRadius: 10,
    opacity: pressed ? 0.6 : 1,
  })}
>
```
Στο κινητό δεν υπάρχει «hover» με ποντίκι. Ο χρήστης πρέπει να **βλέπει** ότι το δάχτυλό του έπιασε το κουμπί, αλλιώς νομίζει ότι δεν πατήθηκε και ξαναπατάει.

Διάφορα «εφέ» πατήματος:
```tsx
style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}                      // ξεθωριάζει
style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.96 : 1 }] })}      // «βουλιάζει»
style={({ pressed }) => ({ backgroundColor: pressed ? "#b00710" : "#e50914" })} // σκουραίνει
```
Στο Android υπάρχει και το κλασικό «κύμα»:
```tsx
<Pressable android_ripple={{ color: "rgba(255,255,255,0.2)" }} onPress={…}>
```

### 3. Άλλα events
```tsx
<Pressable onPress={...} onLongPress={() => alert("Παρατεταμένο πάτημα!")}>
```
Ολόκληρη κάρτα μπορεί να είναι `Pressable`, π.χ. πατάς την ταινία και ανοίγει η λεπτομέρεια.

| Event | Πότε |
|---|---|
| `onPress` | κανονικό πάτημα |
| `onLongPress` | κρατάς πατημένο ~0,5 δευτ. (π.χ. μενού, διαγραφή) |
| `onPressIn` | τη στιγμή που ακουμπάει το δάχτυλο |
| `onPressOut` | τη στιγμή που φεύγει το δάχτυλο |

💡 Το `alert(...)` δουλεύει, αλλά το «σωστό» για κινητά είναι το `Alert.alert("Τίτλος", "Μήνυμα")` από το `react-native`, που δείχνει native παράθυρο. Δέχεται και κουμπιά:
```tsx
import { Alert } from "react-native";

Alert.alert("Διαγραφή", "Να σβηστεί η ταινία;", [
  { text: "Άκυρο", style: "cancel" },
  { text: "Διαγραφή", style: "destructive", onPress: () => remove(id) },
]);
```

#### Μικρό κουμπί, μεγάλη περιοχή αφής
Ένα εικονίδιο 20×20 είναι δύσκολο να το πετύχει το δάχτυλο. Το `hitSlop` μεγαλώνει την περιοχή που «πιάνει» το πάτημα χωρίς να αλλάζει την εμφάνιση:
```tsx
<Pressable hitSlop={12} onPress={close}>
  <Text>✕</Text>
</Pressable>
```

### 4. Δικό σου κουμπί
```tsx
// components/AppButton.tsx
type Props = { title: string; onPress: () => void; disabled?: boolean };

export default function AppButton({ title, onPress, disabled = false }: Props) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={({ pressed }) => ({ ... })}>
      <Text>{title}</Text>
    </Pressable>
  );
}
```
Γιατί αξίζει: αν έχεις 20 κουμπιά στην app και αποφασίσεις να αλλάξεις το χρώμα, το αλλάζεις σε **ένα** σημείο. Είναι η ίδια ιδέα με τα components της εβδ. 3.

Με `disabled`, το `Pressable` δεν καλεί το `onPress`. Το αν θα **φαίνεται** απενεργοποιημένο (γκρι) όμως το αποφασίζεις εσύ στο `style`:
```tsx
style={({ pressed }) => ({
  backgroundColor: disabled ? "#555" : "#e50914",
  opacity: pressed ? 0.6 : 1,
})}
```

Χρήση:
```tsx
<AppButton title="Προσθήκη" onPress={handleAdd} disabled={title.trim() === ""} />
```

### 5. `TextInput`
```tsx
import { TextInput } from "react-native";

const [query, setQuery] = useState("");

<TextInput
  value={query}
  onChangeText={setQuery}
  placeholder="Αναζήτηση ταινίας…"
  placeholderTextColor="#888"
  style={{ borderWidth: 1, borderColor: "#444", borderRadius: 8, padding: 12, color: "white" }}
/>
```
- `onChangeText` σου δίνει **κατευθείαν το κείμενο** (όχι event όπως στο web).
- Χωρίς `style` είναι αόρατο! Βάλε πάντα border ή φόντο.

Είναι το controlled input της εβδ. 4, μέρα 3, μόνο πιο σύντομο:
```tsx
// Web
<input value={query} onChange={(e) => setQuery(e.target.value)} />

// React Native
<TextInput value={query} onChangeText={setQuery} />
```
Το `onChangeText={setQuery}` δουλεύει γιατί το `setQuery` είναι function που παίρνει ένα string, και το `onChangeText` καλεί ακριβώς αυτό: μια function με το νέο κείμενο.

#### Αριθμοί
Όπως στο web, το κείμενο είναι **πάντα string**, ακόμα και με αριθμητικό πληκτρολόγιο:
```tsx
const [year, setYear] = useState("");          // κρατάς string όσο γράφει

<TextInput value={year} onChangeText={setYear} keyboardType="numeric" />

const yearNumber = Number(year);               // μετατροπή όταν τον χρειαστείς
const valid = year !== "" && !Number.isNaN(yearNumber);
```
Συνήθως κρατάς string στο state και μετατρέπεις στο τέλος (στο submit). Αν το κρατάς ως `number`, δεν μπορεί ο χρήστης να σβήσει τελείως το πεδίο.

#### Φόρμα με «υποβολή»
Δεν υπάρχει `<form>` στο RN. Το «submit» είναι απλώς μια function που καλείς από το κουμπί **και** από το Enter:
```tsx
const handleAdd = () => {
  if (title.trim() === "") return;
  setMovies((prev) => [...prev, { id: Date.now(), title: title.trim() }]);
  setTitle("");
};

<TextInput value={title} onChangeText={setTitle} onSubmitEditing={handleAdd} returnKeyType="done" />
<AppButton title="Προσθήκη" onPress={handleAdd} />
```
Δεν χρειάζεται `e.preventDefault()`: δεν υπάρχει σελίδα να ξαναφορτώσει.

### 6. Χρήσιμα props του `TextInput`

| Prop | Τι κάνει |
|---|---|
| `keyboardType="numeric"` | αριθμητικό πληκτρολόγιο |
| `keyboardType="email-address"` | πληκτρολόγιο με @ |
| `secureTextEntry` | κωδικός (τελείες) |
| `autoCapitalize="none"` | χωρίς κεφαλαίο στην αρχή (για email) |
| `onSubmitEditing={fn}` | όταν πατηθεί το «Enter» του πληκτρολογίου |
| `returnKeyType="search"` | αλλάζει το κουμπί Enter σε «Αναζήτηση» |
| `multiline` | πολλές γραμμές |

Μερικά ακόμα:

| Prop | Τι κάνει |
|---|---|
| `autoFocus` | παίρνει focus μόλις εμφανιστεί (ανοίγει το πληκτρολόγιο) |
| `autoCorrect={false}` | χωρίς αυτόματη διόρθωση (για ονόματα, κωδικούς) |
| `maxLength={50}` | μέγιστοι χαρακτήρες |
| `editable={false}` | μόνο για ανάγνωση |
| `clearButtonMode="while-editing"` | ✕ για καθάρισμα (μόνο iOS) |

Ένα πεδίο email όπως πρέπει:
```tsx
<TextInput
  value={email}
  onChangeText={setEmail}
  placeholder="email@example.com"
  keyboardType="email-address"
  autoCapitalize="none"
  autoCorrect={false}
  style={styles.input}
/>
```

Και για να πας από ένα πεδίο στο επόμενο με το Enter, θυμήσου το `useRef` της εβδ. 5:
```tsx
const yearRef = useRef<TextInput>(null);

<TextInput returnKeyType="next" onSubmitEditing={() => yearRef.current?.focus()} … />
<TextInput ref={yearRef} keyboardType="numeric" … />
```

### 7. Το πληκτρολόγιο κρύβει τα πεδία;
```tsx
import { KeyboardAvoidingView, Platform } from "react-native";

<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
  ...
</KeyboardAvoidingView>
```
Όταν ανοίγει το πληκτρολόγιο, πιάνει το κάτω μισό της οθόνης. Αν τα πεδία σου είναι εκεί, ο χρήστης δεν βλέπει τι γράφει. Το `KeyboardAvoidingView` «σπρώχνει» το περιεχόμενο προς τα πάνω.
- Το `Platform.OS` είναι `"ios"` ή `"android"`. Τα δύο συστήματα θέλουν διαφορετική συμπεριφορά (περισσότερα την εβδ. 7).
- Για να κλείσει το πληκτρολόγιο όταν πατάς έξω από το πεδίο:
```tsx
import { Keyboard, Pressable } from "react-native";

<Pressable style={{ flex: 1 }} onPress={Keyboard.dismiss}>
  …πεδία…
</Pressable>
```

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| κείμενο σκέτο μέσα σε `Pressable` | κόκκινη οθόνη | `<Pressable><Text>…</Text></Pressable>` |
| `onClick` | δεν κάνει τίποτα | `onPress` |
| `onChange={(e) => setX(e.target.value)}` | δεν υπάρχει `target.value` | `onChangeText={setX}` |
| `TextInput` χωρίς στυλ | αόρατο | border ή φόντο |
| `color` στο `Pressable` | δεν αλλάζει το κείμενο | `color` στο `Text` μέσα του |
| `disabled` χωρίς αλλαγή εμφάνισης | ο χρήστης δεν καταλαβαίνει γιατί δεν πατιέται | γκρι χρώμα όταν `disabled` |

## Άσκηση (40')

1. Φτιάξε το `components/AppButton.tsx` με αλλαγή opacity όταν πατιέται και γκρι εμφάνιση όταν είναι `disabled`.
2. Ξαναφτιάξε τον μετρητή με το `AppButton` (−1, +1, Μηδενισμός).
3. Φτιάξε οθόνη «Νέα ταινία»: `TextInput` για τίτλο, `TextInput` με `keyboardType="numeric"` για χρονιά, και `AppButton` «Προσθήκη» που είναι `disabled` όσο ο τίτλος είναι κενός.
4. Με την προσθήκη, η ταινία μπαίνει σε λίστα από κάτω (state, spread) και τα πεδία καθαρίζουν.
5. Το Enter του πληκτρολογίου στο πεδίο του τίτλου να κάνει κι αυτό προσθήκη (`onSubmitEditing`).
6. **Bonus:** με `onLongPress` σε μια ταινία της λίστας, να διαγράφεται.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 6 – Μέρα 3"`, `git push`.
