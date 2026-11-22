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

### 3. Άλλα events
```tsx
<Pressable onPress={...} onLongPress={() => alert("Παρατεταμένο πάτημα!")}>
```
Ολόκληρη κάρτα μπορεί να είναι `Pressable`, π.χ. πατάς την ταινία και ανοίγει η λεπτομέρεια.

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

### 7. Το πληκτρολόγιο κρύβει τα πεδία;
```tsx
import { KeyboardAvoidingView, Platform } from "react-native";

<KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
  ...
</KeyboardAvoidingView>
```

## Άσκηση (40')

1. Φτιάξε το `components/AppButton.tsx` με αλλαγή opacity όταν πατιέται και γκρι εμφάνιση όταν είναι `disabled`.
2. Ξαναφτιάξε τον μετρητή με το `AppButton` (−1, +1, Μηδενισμός).
3. Φτιάξε οθόνη «Νέα ταινία»: `TextInput` για τίτλο, `TextInput` με `keyboardType="numeric"` για χρονιά, και `AppButton` «Προσθήκη» που είναι `disabled` όσο ο τίτλος είναι κενός.
4. Με την προσθήκη, η ταινία μπαίνει σε λίστα από κάτω (state, spread) και τα πεδία καθαρίζουν.
5. Το Enter του πληκτρολογίου στο πεδίο του τίτλου να κάνει κι αυτό προσθήκη (`onSubmitEditing`).
6. **Bonus:** με `onLongPress` σε μια ταινία της λίστας, να διαγράφεται.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 6 – Μέρα 3"`, `git push`.
