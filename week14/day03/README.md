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

### 5. Κανόνες καλής χρήσης
- **Μην** διακόπτεις τον χρήστη με Alert για πράγματα που δεν χρειάζονται απόφαση. Γι' αυτά υπάρχει το toast.
- Τα toasts **δεν** είναι για σημαντικά σφάλματα που ο χρήστης πρέπει να διαβάσει.
- Κάθε modal/sheet κλείνει με: κουμπί, πάτημα στο φόντο, σύρσιμο προς τα κάτω, κουμπί «πίσω» του Android.

## Άσκηση (40')

Στο `movies-app`:

1. Φτιάξε ένα ξαναχρησιμοποιήσιμο `Dialog` component πάνω στο `Modal` (props: `visible`, `onClose`, `title`, `children`). Χρησιμοποίησέ το για «Βαθμολόγησε την ταινία».
2. Εγκατάστησε το `@gorhom/bottom-sheet` και φτιάξε sheet «Ταξινόμηση» στην αρχική (δημοφιλία, βαθμολογία, χρονιά).
3. Δεύτερο sheet στις λεπτομέρειες: «Περισσότερα» με «Κοινοποίηση», «Αντιγραφή τίτλου», «Άνοιγμα στο TMDB».
4. Εγκατάστησε μια βιβλιοθήκη toast και δείξε toast όταν μπαίνει ή βγαίνει μια ταινία από τα αγαπημένα.
5. Αντικατέστησε τα `Alert` που δεν χρειάζονται απόφαση με toasts.
6. **Bonus:** δοκίμασε το `presentation: "formSheet"` του Expo Router για την οθόνη «Νέα ταινία» και σύγκρινε με το bottom sheet.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 14 – Μέρα 3"`, `git push`.
