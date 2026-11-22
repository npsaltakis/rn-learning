# Εβδ. 15 – Μέρα 1: Reanimated: shared values, `withTiming` ✨

Τα animations κάνουν μια app να «ζωντανεύει». Στο React Native το standard είναι η **Reanimated**: τρέχει τα animations στο **UI thread**, όχι στο νήμα της JavaScript, οπότε μένουν ομαλά (60/120 fps) ακόμα κι όταν η JS είναι απασχολημένη. Θυμάσαι το event loop της εβδ. 11;

## Στήσιμο
Η Reanimated είναι **ήδη** στο πρότυπο του `create-expo-app`. Έλεγξε στο `package.json` ότι υπάρχει το `react-native-reanimated`. Αν όχι:
```
npx expo install react-native-reanimated react-native-worklets
```
Δουλεύει στο Expo Go.

## Θεωρία (20')

### 1. Τα 3 βασικά κομμάτια
```tsx
import Animated, { useSharedValue, useAnimatedStyle, withTiming } from "react-native-reanimated";

export default function Box() {
  const offset = useSharedValue(0);                 // 1. τιμή που «ζει» στο UI thread

  const style = useAnimatedStyle(() => ({           // 2. στυλ που εξαρτάται από αυτήν
    transform: [{ translateX: offset.value }],
  }));

  return (
    <>
      <Animated.View style={[styles.box, style]} />  {/* 3. Animated component */}
      <AppButton title="Πήγαινε" onPress={() => (offset.value = withTiming(200))} />
      <AppButton title="Γύρνα" onPress={() => (offset.value = withTiming(0))} />
    </>
  );
}
```
- **`useSharedValue`**: σαν `useRef`, αλλά τη «βλέπει» και το UI thread. Αλλάζει με `.value = ...` και **δεν** προκαλεί React render.
- **`useAnimatedStyle`**: function που ξανατρέχει στο UI thread όποτε αλλάζει ένα shared value.
- **`Animated.View`**, `Animated.Text`, `Animated.Image`, `Animated.ScrollView`, `Animated.FlatList`.

### 2. `withTiming`: από Α σε Β σε συγκεκριμένο χρόνο
```tsx
import { Easing } from "react-native-reanimated";

offset.value = withTiming(200, { duration: 400, easing: Easing.out(Easing.cubic) });
```
Το **easing** λέει πώς αλλάζει η ταχύτητα:
- `Easing.linear`: σταθερή
- `Easing.out(...)`: γρήγορα στην αρχή, φρενάρει στο τέλος (το πιο φυσικό για UI)
- `Easing.inOut(...)`: αργά-γρήγορα-αργά

### 3. Τι μπορείς να «κινήσεις»
Οτιδήποτε αριθμητικό στο στυλ: `opacity`, `transform` (`translateX/Y`, `scale`, `rotate`), `width`, `height`, `borderRadius`, και χρώματα (`backgroundColor`).

⚡ Προτίμησε `transform` και `opacity`: είναι τα πιο «φθηνά». Το `width`/`height` αναγκάζει το layout να ξαναϋπολογιστεί.

### 4. Fade + scale όταν εμφανίζεται
```tsx
const visible = useSharedValue(0);

const style = useAnimatedStyle(() => ({
  opacity: visible.value,
  transform: [{ scale: 0.9 + visible.value * 0.1 }],
}));

useEffect(() => {
  visible.value = withTiming(1, { duration: 300 });
}, []);
```

### 5. Περιστροφή
```tsx
const rotation = useSharedValue(0);
const style = useAnimatedStyle(() => ({
  transform: [{ rotate: rotation.value + "deg" }],
}));
// σε κάθε πάτημα:
rotation.value = withTiming(rotation.value + 360, { duration: 600 });
```

### 6. Worklets και callbacks
Οι functions μέσα στο `useAnimatedStyle` λέγονται **worklets**: τρέχουν στο UI thread. Μέσα τους **δεν** καλείς ελεύθερα JS functions και δεν διαβάζεις React state. Διαβάζεις μόνο shared values.

Callback όταν τελειώσει ένα animation:
```tsx
offset.value = withTiming(200, { duration: 300 }, (finished) => {
  // τρέχει στο UI thread
});
```
Για να καλέσεις από εκεί μια κανονική JS function (π.χ. `setState`), χρειάζεται `runOnJS(fn)()` (στη Reanimated 4: `scheduleOnRN(fn)` από το `react-native-worklets`).

## Άσκηση (40')

Στο `rn-lab`, νέα οθόνη `app/animations.tsx`:

1. Ένα κουτί που πηγαίνει δεξιά/αριστερά με δύο κουμπιά (`withTiming`).
2. Τρία κουτιά δίπλα δίπλα με διαφορετικό easing (linear, out cubic, inOut quad) που ξεκινάνε μαζί. Ποιο φαίνεται πιο «φυσικό»;
3. Ένα κουμπί «👁️» που κάνει fade in/out μια κάρτα (`opacity`).
4. Ένα κουτί που γυρίζει 360° σε κάθε πάτημα.
5. Μια κάρτα που, όταν ανοίγει η οθόνη, «ανεβαίνει» από κάτω (translateY από 40 σε 0) με ταυτόχρονο fade in.
6. **Bonus:** μια μπάρα προόδου που γεμίζει από 0 σε 100% με `width` σε ποσοστό. Μετά ξαναγράψ' την με `transform: [{ scaleX }]` και σύγκρινε.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 15 – Μέρα 1"`, `git push`.
