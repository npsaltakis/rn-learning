# Εβδ. 15 – Μέρα 1: Reanimated: shared values, `withTiming` ✨

Τα animations κάνουν μια app να «ζωντανεύει». Στο React Native το standard είναι η **Reanimated**: τρέχει τα animations στο **UI thread**, όχι στο νήμα της JavaScript, οπότε μένουν ομαλά (60/120 fps) ακόμα κι όταν η JS είναι απασχολημένη. Θυμάσαι το event loop της εβδ. 11;

## Στήσιμο
Η Reanimated είναι **ήδη** στο πρότυπο του `create-expo-app`. Έλεγξε στο `package.json` ότι υπάρχει το `react-native-reanimated`. Αν όχι:
```
npx expo install react-native-reanimated react-native-worklets
```
Δουλεύει στο Expo Go.

## Θεωρία (20')

### 0. Γιατί χρειάζεται ειδική βιβλιοθήκη
Θα μπορούσες να κάνεις animation με `useState` και `setInterval`: κάθε 16 ms αλλάζεις μια τιμή, και το React ξαναζωγραφίζει. Το πρόβλημα:
```
JS thread (ο «μάγειρας» της εβδ. 11):  render · render · fetch · render · ΒΑΡΥ φίλτρο · render …
                                                               ↑ εδώ το animation «κολλάει»
```
Το React render και ό,τι άλλο κάνει η app σου μοιράζονται **ένα** νήμα. Αν κάτι το απασχολήσει για 50 ms, το animation χάνει 3 καρέ και «σκαλώνει».

Η **Reanimated** τρέχει τα animations σε **άλλο νήμα**, το **UI thread**, που ασχολείται μόνο με το να ζωγραφίζει την οθόνη:
```
JS thread:   ό,τι θέλει (renders, fetch, υπολογισμοί)
UI thread:   ▶ καρέ ▶ καρέ ▶ καρέ ▶ καρέ ▶ καρέ   ← 60 (ή 120) τη στιγμή, πάντα ομαλά
```
Το JS thread λέει **μία** φορά «πήγαινε στο 200 σε 400 ms», και από εκεί και πέρα το UI thread κάνει όλη τη δουλειά μόνο του, ακόμα κι αν το JS είναι απασχολημένο.

💡 Η Reanimated έρχεται ήδη εγκατεστημένη στο πρότυπο του Expo.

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

Τι γίνεται όταν πατάς «Πήγαινε»:
```
onPress (JS)  → offset.value = withTiming(200)       ← «ξεκίνα ένα animation προς το 200»
UI thread:    offset: 0 → 12 → 31 → 58 → … → 200     ← κάθε καρέ, νέα τιμή
              σε κάθε καρέ ξανατρέχει το useAnimatedStyle → translateX: 12, 31, 58…
React:        κανένα render ✅
```
Σύγκριση με όσα ξέρεις:

| | `useState` | `useRef` | `useSharedValue` |
|---|---|---|---|
| Αλλαγή | `setX(…)` | `ref.current = …` | `sv.value = …` |
| Προκαλεί React render | ✅ | ❌ | ❌ |
| Το βλέπει το UI thread | ❌ | ❌ | ✅ |
| Για | ό,τι δείχνει το JSX | κρυφές τιμές | **κίνηση** |

⚠️ Γράφεις `.value` **και** όταν διαβάζεις **και** όταν αλλάζεις: `offset.value`, όχι σκέτο `offset`.

⚠️ Στο `style` ενός **κανονικού** `View`, το animated στυλ δεν κάνει τίποτα. Πρέπει να είναι `Animated.View`.

### 2. `withTiming`: από Α σε Β σε συγκεκριμένο χρόνο
```tsx
import { Easing } from "react-native-reanimated";

offset.value = withTiming(200, { duration: 400, easing: Easing.out(Easing.cubic) });
```
Το **easing** λέει πώς αλλάζει η ταχύτητα:
- `Easing.linear`: σταθερή
- `Easing.out(...)`: γρήγορα στην αρχή, φρενάρει στο τέλος (το πιο φυσικό για UI)
- `Easing.inOut(...)`: αργά-γρήγορα-αργά

```
θέση
 200 ┤            ┌──── linear: σταθερή ταχύτητα, «ρομποτικό»
     │         ╱  ╭──── out: «φρενάρει» στο τέλος, σαν αντικείμενο που σταματάει
     │      ╱   ╭─╯
     │   ╱   ╭──╯
   0 ┼──────────────▶ χρόνος
```
Στον πραγματικό κόσμο τίποτα δεν κινείται με σταθερή ταχύτητα και δεν σταματάει «μαχαίρι». Γι' αυτό το `Easing.out` φαίνεται φυσικό και το `linear` μηχανικό.

Οι διάρκειες που «νιώθονται» σωστές:

| Τι | Διάρκεια |
|---|---|
| μικρό feedback (πάτημα, toggle) | 100–200 ms |
| εμφάνιση/εξαφάνιση στοιχείου | 200–300 ms |
| μεγάλη μετακίνηση, αλλαγή οθόνης | 300–500 ms |

Πάνω από 500 ms ο χρήστης αρχίζει να **περιμένει** το animation, αντί να το απολαμβάνει.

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

Φαντάσου τα δύο νήματα σαν **δύο δωμάτια** με ένα παραθυράκι ανάμεσα:
```
JS thread                         UI thread
(React, state, fetch, stores)     (worklets: useAnimatedStyle, callbacks animation)
          │                              │
          │ ── sv.value = … ──────────▶  │   ← το shared value «περνάει» και στα δύο
          │                              │
          │ ◀── runOnJS(setDone)(true) ─ │   ← για κανονική function, «στείλ' τη» πίσω
```
Ο worklet μπορεί να διαβάσει **μόνο** ό,τι υπάρχει στο δωμάτιό του: shared values, και «αντίγραφα» σταθερών τιμών που είχε όταν φτιάχτηκε (closure, εβδ. 11). Το React state **δεν** το βλέπει ζωντανά.

```tsx
const [done, setDone] = useState(false);

offset.value = withTiming(200, {}, (finished) => {
  setDone(true);              // ❌ κρασάρει: το setDone ζει στο JS thread
  runOnJS(setDone)(true);     // ✅ «στείλε αυτή την κλήση στο JS thread»
});
```

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `offset = withTiming(200)` | δεν κάνει τίποτα (ή σφάλμα) | `offset.value = withTiming(200)` |
| animated στυλ σε κανονικό `View` | δεν κινείται | `Animated.View` |
| `useState` για τιμή που κινείται | renders σε κάθε καρέ, «σκαλώνει» | `useSharedValue` |
| React state μέσα σε `useAnimatedStyle` | παλιά τιμή / δεν ενημερώνεται | shared value |
| `setState` μέσα σε callback animation | crash | `runOnJS(setState)(…)` |
| animation σε `width`/`height` | πιο βαρύ | `transform: scale` / `translate` όπου γίνεται |

## Άσκηση (40')

Στο `rn-lab`, νέα οθόνη `app/animations.tsx`:

1. Ένα κουτί που πηγαίνει δεξιά/αριστερά με δύο κουμπιά (`withTiming`).
2. Τρία κουτιά δίπλα δίπλα με διαφορετικό easing (linear, out cubic, inOut quad) που ξεκινάνε μαζί. Ποιο φαίνεται πιο «φυσικό»;
3. Ένα κουμπί «👁️» που κάνει fade in/out μια κάρτα (`opacity`).
4. Ένα κουτί που γυρίζει 360° σε κάθε πάτημα.
5. Μια κάρτα που, όταν ανοίγει η οθόνη, «ανεβαίνει» από κάτω (translateY από 40 σε 0) με ταυτόχρονο fade in.
6. **Bonus:** μια μπάρα προόδου που γεμίζει από 0 σε 100% με `width` σε ποσοστό. Μετά ξαναγράψ' την με `transform: [{ scaleX }]` και σύγκρινε.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 15 – Μέρα 1"`, `git push`.
