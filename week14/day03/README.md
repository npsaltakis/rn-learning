# Εβδ. 14 – Μέρα 3: Modals, bottom sheets, toasts

Τρεις τρόποι να δείξεις κάτι **πάνω** από την τρέχουσα οθόνη, χωρίς να φύγεις από αυτήν.

## Θεωρία (20')

### 1. Ποιο πότε

| Εργαλείο | Για | Παράδειγμα |
|---|---|---|
| `Alert.alert` | επιβεβαίωση ναι/όχι | «Διαγραφή;» |
| Modal οθόνη (Expo Router `presentation: "modal"`) | ολόκληρη ροή | «Νέα ταινία», «Ρυθμίσεις» |
| `<Modal>` component | μικρό παράθυρο μέσα στην οθόνη | επιλογή βαθμολογίας |
| **Bottom sheet** | επιλογές/φίλτρα από κάτω, χωρίς να χάνεις το πλαίσιο | «Ταξινόμηση», «Κοινοποίηση» |
| **Toast** | σύντομο μήνυμα που φεύγει μόνο του | «Προστέθηκε στα αγαπημένα ✓» |

Η ερώτηση που κάνεις για να διαλέξεις: **«Πόσο πρέπει να διακόψω τον χρήστη;»**
```
λιγότερη διακοπή ─────────────────────────────────────────────▶ περισσότερη
toast              bottom sheet         <Modal>             Alert           modal οθόνη
«έγινε ✓»          «διάλεξε από αυτά»   «μικρή ερώτηση»     «σίγουρα;»      «ολόκληρη εργασία»
(δεν σταματάει     (βλέπει ακόμα την    (σκοτεινιάζει       (πρέπει να       (νέα «σελίδα»)
 τίποτα)            οθόνη από πίσω)      το φόντο)           απαντήσει)
```
Ξεκίνα από τα αριστερά και πήγαινε δεξιά μόνο αν χρειάζεται.

### 2. Το `Modal` του React Native
```tsx
import { Modal } from "react-native";

const [open, setOpen] = useState(false);

<Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
  <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
    <Pressable style={styles.dialog} onPress={() => {}}>   {/* να μην κλείνει όταν πατάς μέσα */}
      <AppText variant="title">Βαθμολόγησε</AppText>
      <StarRating value={stars} onChange={setStars} />
      <AppButton title="OK" onPress={() => setOpen(false)} />
    </Pressable>
  </Pressable>
</Modal>

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center", padding: 24 },
  dialog: { backgroundColor: "#1b1b20", borderRadius: 16, padding: 20, gap: 16 },
});
```
Το `onRequestClose` χρειάζεται για το κουμπί «πίσω» του Android.

Τα κομμάτια:
- **`visible`**: το modal είναι **controlled** (εβδ. 4): φαίνεται όσο το state λέει `true`. Το React Native δεν το κλείνει μόνο του.
- **`transparent`**: χωρίς αυτό, το modal καλύπτει την οθόνη με λευκό φόντο. Με αυτό, βλέπεις από πίσω, και το «σκοτάδι» το βάζεις εσύ (`backdrop` με `rgba(0,0,0,0.6)`).
- **`animationType`**: `"fade"` (σβήνει/ανάβει), `"slide"` (ανεβαίνει από κάτω), `"none"`.

Το κόλπο με τα δύο `Pressable`:
```
backdrop (Pressable) → onPress: κλείσε        ← πατάς στο σκοτεινό φόντο → κλείνει ✅
   └─ dialog (Pressable) → onPress: τίποτα    ← πατάς μέσα στο παράθυρο → «σταματάει» εδώ,
                                                  δεν φτάνει στο backdrop → δεν κλείνει ✅
```
Χωρίς το εσωτερικό `Pressable`, ένα πάτημα στο παράθυρο θα «περνούσε» στο φόντο και θα το έκλεινε.

Συνήθως το βγάζεις σε δικό σου component, ώστε να μη γράφεις κάθε φορά backdrop + dialog:
```tsx
type DialogProps = PropsWithChildren<{ open: boolean; onClose: () => void }>;

export function Dialog({ open, onClose, children }: DialogProps) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.dialog}>{children}</Pressable>
      </Pressable>
    </Modal>
  );
}
```

### 3. Bottom sheet
Η πιο δημοφιλής βιβλιοθήκη είναι η **@gorhom/bottom-sheet** (χρειάζεται Reanimated και Gesture Handler, που θα δούμε την επόμενη εβδομάδα και που υπάρχουν ήδη στο πρότυπο του Expo):
```
npm install @gorhom/bottom-sheet
```
```tsx
import BottomSheet, { BottomSheetView } from "@gorhom/bottom-sheet";
import { GestureHandlerRootView } from "react-native-gesture-handler";

// στο root layout, μία φορά:
<GestureHandlerRootView style={{ flex: 1 }}>
  <Stack />
</GestureHandlerRootView>

// στην οθόνη:
const sheetRef = useRef<BottomSheet>(null);

<AppButton title="Ταξινόμηση" onPress={() => sheetRef.current?.expand()} />

<BottomSheet ref={sheetRef} index={-1} snapPoints={["40%"]} enablePanDownToClose>
  <BottomSheetView style={{ padding: 16, gap: 12 }}>
    <AppText variant="title">Ταξινόμηση</AppText>
    <SortOption label="Δημοφιλία" ... />
    <SortOption label="Βαθμολογία" ... />
  </BottomSheetView>
</BottomSheet>
```
- `index={-1}`: ξεκινάει κλειστό.
- `snapPoints`: σε ποια ύψη «κουμπώνει».

```
snapPoints={["25%", "60%"]}
index = -1 → κλειστό
index =  0 → ανοιχτό στο 25%   (π.χ. «προεπισκόπηση»)
index =  1 → ανοιχτό στο 60%   (σέρνεις προς τα πάνω)
```
Γιατί **ref** (εβδ. 5) και όχι state όπως στο `Modal`; Το sheet έχει **δική του** κίνηση: ο χρήστης το σέρνει με το δάχτυλο, και η θέση του αλλάζει χωρίς να περάσει από το React. Του δίνεις **εντολές** (`expand()`, `close()`, `snapToIndex(1)`) αντί να του λες «να είσαι ανοιχτό». Αν θες να ξέρεις πότε άλλαξε θέση: `onChange={(index) => …}`.

Το `GestureHandlerRootView` χρειάζεται **μία** φορά, γύρω από όλη την app: είναι αυτό που κάνει τις χειρονομίες (σύρσιμο, pinch) να δουλεύουν (εβδ. 15).
- Έλεγξε την τεκμηρίωσή της για την ακριβή έκδοση που ταιριάζει με το Expo σου.

💡 Μια απλή εναλλακτική χωρίς βιβλιοθήκη: οθόνη του Expo Router με `presentation: "formSheet"` και `sheetAllowedDetents: [0.4, 1]` (δες «Modals» στα docs του Expo Router).

### 4. Toasts
Δημοφιλής, απλή επιλογή: **sonner-native** ή **react-native-toast-message**.
```
npm install react-native-toast-message
```
```tsx
import Toast from "react-native-toast-message";

// στο τέλος του root layout:
<>
  <Stack />
  <Toast />
</>

// οπουδήποτε:
Toast.show({ type: "success", text1: "Προστέθηκε στα αγαπημένα ❤️" });
Toast.show({ type: "error", text1: "Κάτι πήγε στραβά", text2: "Δοκίμασε ξανά" });
```
Γιατί `<Toast />` στο τέλος του root layout: εκεί είναι «πάνω» από όλες τις οθόνες (ό,τι γράφεται αργότερα στο JSX ζωγραφίζεται από πάνω). Το `Toast.show(…)` είναι απλή function, όχι hook: μπορείς να την καλέσεις από **οπουδήποτε**, ακόμα και από ένα `onSuccess` του TanStack Query ή από το Zustand.
```ts
const addFavorite = useMutation({
  mutationFn: …,
  onSuccess: () => Toast.show({ type: "success", text1: "Προστέθηκε ❤️" }),
  onError: (e) => Toast.show({ type: "error", text1: userMessage(e) }),
});
```

### 5. Κανόνες καλής χρήσης
- **Μην** διακόπτεις τον χρήστη με Alert για πράγματα που δεν χρειάζονται απόφαση. Γι' αυτά υπάρχει το toast.
- Τα toasts **δεν** είναι για σημαντικά σφάλματα που ο χρήστης πρέπει να διαβάσει.
- Κάθε modal/sheet κλείνει με: κουμπί, πάτημα στο φόντο, σύρσιμο προς τα κάτω, κουμπί «πίσω» του Android.

### 6. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `<Modal>` χωρίς `onRequestClose` | το «πίσω» του Android δεν κλείνει τίποτα | `onRequestClose={() => setOpen(false)}` |
| `<Modal>` χωρίς `transparent` | λευκή οθόνη αντί για παράθυρο | `transparent` + δικό σου backdrop |
| πάτημα μέσα στο παράθυρο το κλείνει | λείπει το εσωτερικό `Pressable` | `Pressable` γύρω από το dialog |
| bottom sheet χωρίς `GestureHandlerRootView` | δεν σέρνεται / σφάλμα | γύρω από όλη την app |
| `Alert` για «αποθηκεύτηκε» | διακόπτει χωρίς λόγο | toast |
| toast για σοβαρό σφάλμα | φεύγει πριν το διαβάσει | μήνυμα στην οθόνη ή `Alert` |

## Άσκηση (40')

Στο `movies-app`:

1. Φτιάξε ένα ξαναχρησιμοποιήσιμο `Dialog` component πάνω στο `Modal` (props: `visible`, `onClose`, `title`, `children`). Χρησιμοποίησέ το για «Βαθμολόγησε την ταινία».
2. Εγκατάστησε το `@gorhom/bottom-sheet` και φτιάξε sheet «Ταξινόμηση» στην αρχική (δημοφιλία, βαθμολογία, χρονιά).
3. Δεύτερο sheet στις λεπτομέρειες: «Περισσότερα» με «Κοινοποίηση», «Αντιγραφή τίτλου», «Άνοιγμα στο TMDB».
4. Εγκατάστησε μια βιβλιοθήκη toast και δείξε toast όταν μπαίνει ή βγαίνει μια ταινία από τα αγαπημένα.
5. Αντικατέστησε τα `Alert` που δεν χρειάζονται απόφαση με toasts.
6. **Bonus:** δοκίμασε το `presentation: "formSheet"` του Expo Router για την οθόνη «Νέα ταινία» και σύγκρινε με το bottom sheet.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 14 – Μέρα 3"`, `git push`.
