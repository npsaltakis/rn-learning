# Εβδ. 15 – Μέρα 5: Swipe-to-delete και κάρτες που σέρνονται

Σήμερα ενώνεις animations και χειρονομίες σε δύο μοτίβα που βλέπεις σε κάθε app: **σύρσιμο για διαγραφή** (όπως στο email) και **κάρτες τύπου Tinder** («ναι / όχι» με σύρσιμο).

## Θεωρία (20')

### 1. Swipe-to-delete: η λογική
1. Η γραμμή σέρνεται οριζόντια (μόνο προς τα αριστερά).
2. Από πίσω φαίνεται κόκκινο φόντο με 🗑.
3. Αν την αφήσεις μετά από ένα όριο (π.χ. 35% του πλάτους), φεύγει από την οθόνη και διαγράφεται.
4. Αλλιώς επιστρέφει στη θέση της.

```tsx
const { width } = useWindowDimensions();
const THRESHOLD = -width * 0.35;
const x = useSharedValue(0);

const pan = Gesture.Pan()
  .activeOffsetX([-10, 10])        // ενεργοποιείται μόνο με οριζόντια κίνηση (για να δουλεύει και το κάθετο scroll!)
  .onUpdate((e) => {
    x.value = Math.min(0, e.translationX); // μόνο προς τα αριστερά
  })
  .onEnd(() => {
    if (x.value < THRESHOLD) {
      x.value = withTiming(-width, { duration: 200 }, () => {
        runOnJS(onDelete)(item.id); // (Reanimated 4: scheduleOnRN(onDelete, item.id))
      });
    } else {
      x.value = withSpring(0);
    }
  });

const rowStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
const iconStyle = useAnimatedStyle(() => ({
  opacity: interpolate(x.value, [0, THRESHOLD], [0, 1], Extrapolation.CLAMP),
}));

return (
  <View>
    <Animated.View style={[styles.deleteBg, iconStyle]}>
      <Ionicons name="trash" size={24} color="white" />
    </Animated.View>
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.row, rowStyle]}>
        <TodoItem todo={item} />
      </Animated.View>
    </GestureDetector>
  </View>
);
```
Το `deleteBg` είναι `position: "absolute"` και γεμίζει τη γραμμή, με το εικονίδιο δεξιά.

Όλα όσα έμαθες αυτή την εβδομάδα, σε ένα component:

| Κομμάτι | Από |
|---|---|
| `useSharedValue`, `useAnimatedStyle` | Μέρα 1 |
| `withSpring` (επιστροφή), `withTiming` (φεύγει), `interpolate` (εικονίδιο) | Μέρα 2 |
| `Gesture.Pan`, `onUpdate`/`onEnd` | Μέρα 4 |
| `runOnJS` για τη διαγραφή | Μέρα 1 |
| (και `layout` για να «κλείσει» το κενό στη λίστα) | Μέρα 3 |

Η ροή, βήμα-βήμα:
```
σέρνεις αριστερά  → x: 0 → -40 → -120 …  (μόνο ≤ 0, χάρη στο Math.min)
                     εικονίδιο opacity: 0 → 0.3 → 0.9 … (interpolate)
αφήνεις στο -80   → -80 > THRESHOLD (-131 σε κινητό 375) → withSpring(0) → γυρίζει πίσω
αφήνεις στο -200  → -200 < THRESHOLD → withTiming(-375) → φεύγει από την οθόνη
                     → όταν τελειώσει: runOnJS(onDelete)(id) → σβήνεται από το state (JS)
                     → layout animation: οι από κάτω γλιστράνε πάνω
```
Γιατί το `activeOffsetX([-10, 10])` είναι τόσο σημαντικό: η γραμμή είναι μέσα σε λίστα που κάνει **κάθετο** scroll. Χωρίς αυτό, η χειρονομία pan θα «άρπαζε» κάθε άγγιγμα, και η λίστα δεν θα έκανε scroll ποτέ. Με αυτό λες: «γίνομαι ενεργή **μόνο** αν το δάχτυλο κινηθεί πάνω από 10 οριζόντια». Αν κινηθεί πρώτα κάθετα, το scroll της λίστας κερδίζει.

Γιατί η διαγραφή γίνεται **μετά** το `withTiming`: αν σβήσεις αμέσως το στοιχείο από το state, το React το αφαιρεί πριν προλάβει να «φύγει» από την οθόνη, και ο χρήστης δεν βλέπει την κίνηση.

💡 Η Gesture Handler έχει και έτοιμο component `ReanimatedSwipeable`, για όταν δεν θες να το γράψεις από το μηδέν. Είναι όμως πολύ καλή άσκηση να το γράψεις μία φορά μόνος σου.

### 2. Κάρτες τύπου Tinder: η λογική
- Η κάρτα σέρνεται ελεύθερα, και **γέρνει** ανάλογα με την οριζόντια θέση:
  ```tsx
  rotate: interpolate(x.value, [-width, 0, width], [-15, 0, 15]) + "deg"
  ```
- Ετικέτες «👍 ΘΕΛΩ» / «👎 ΟΧΙ» εμφανίζονται όσο σέρνεις δεξιά/αριστερά (opacity με `interpolate`).
- Αν ξεπεράσεις το όριο: η κάρτα «πετάει» έξω (`withTiming(±width * 1.5)`) και περνάς στην επόμενη.
- Η επόμενη κάρτα είναι από κάτω, λίγο μικρότερη (`scale: 0.95`), και μεγαλώνει όσο σέρνεις την πάνω.
- Το `velocityX` του `onEnd` σε αφήνει να «πετάξεις» την κάρτα και με γρήγορη κίνηση, ακόμα κι αν δεν πέρασες το όριο.

Ένα σχέδιο με όλα τα «οδηγούμενα» από το ίδιο `x`:
```
x:              -width        0         +width
rotate:          -15°         0°         +15°
«👎 ΟΧΙ»:         1            0           0
«👍 ΘΕΛΩ»:        0            0           1
κάρτα από κάτω:  scale 1     0.95       scale 1
```
Είναι η δύναμη του `interpolate` (Μέρα 2): ένα shared value, πέντε εφέ, πάντα συγχρονισμένα.

Η απόφαση στο `onEnd`, με ταχύτητα:
```tsx
.onEnd((e) => {
  const shouldGo = Math.abs(x.value) > width * 0.4 || Math.abs(e.velocityX) > 800;
  if (shouldGo) {
    const dir = Math.sign(x.value || e.velocityX);           // -1 αριστερά, +1 δεξιά
    x.value = withTiming(dir * width * 1.5, { duration: 250 }, () => runOnJS(onSwipe)(dir));
  } else {
    x.value = withSpring(0);
  }
});
```
Το `velocityX` είναι pixel ανά δευτερόλεπτο. Ένα γρήγορο «τίναγμα» έχει μεγάλη ταχύτητα ακόμα κι αν το δάχτυλο διάνυσε λίγη απόσταση: ο χρήστης περιμένει η κάρτα να «πετάξει».

### 3. Haptics: η «αίσθηση»
Μια μικρή δόνηση όταν περνάς το όριο κάνει τεράστια διαφορά. Θα τα δούμε αναλυτικά την επόμενη εβδομάδα, αλλά ήδη:
```
npx expo install expo-haptics
```
```tsx
import * as Haptics from "expo-haptics";
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
```
Το κόλπο είναι η δόνηση να γίνει **τη στιγμή** που περνάς το όριο, μία φορά, ώστε ο χρήστης να «νιώσει» ότι αν αφήσει τώρα θα σβηστεί. Επειδή το `Haptics` είναι JS function και το `onUpdate` worklet, χρειάζεται `runOnJS`, και μια σημαία για να μη δονείται σε κάθε pixel:
```tsx
const passed = useSharedValue(false);

.onUpdate((e) => {
  x.value = Math.min(0, e.translationX);
  const now = x.value < THRESHOLD;
  if (now !== passed.value) {           // μόλις πέρασε (ή γύρισε πίσω) το όριο
    passed.value = now;
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
  }
})
```

### 4. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| χωρίς `activeOffsetX` | η λίστα δεν κάνει κάθετο scroll | `.activeOffsetX([-10, 10])` |
| `onDelete` αμέσως, πριν το animation | το στοιχείο εξαφανίζεται «απότομα» | στο callback του `withTiming` |
| `onDelete(id)` μέσα σε worklet | crash | `runOnJS(onDelete)(id)` |
| δόνηση σε κάθε `onUpdate` | συνεχές βουητό | σημαία «πέρασε το όριο» |
| όριο σε σταθερά pixel (π.χ. 120) | διαφορετική αίσθηση σε tablet | ποσοστό του `width` |
| αγνοείς την ταχύτητα | ένα γρήγορο «τίναγμα» δεν «πετάει» την κάρτα | `velocityX` στο `onEnd` |

## Άσκηση (40')

1. **Swipe-to-delete** στο `todo-app`, όπως στη θεωρία, μαζί με τα layout animations της Τετάρτης (οι υπόλοιπες γλιστράνε). Δοκίμασε ότι δουλεύει ακόμα το κάθετο scroll της λίστας.
2. Το ίδιο στα αγαπημένα του `movies-app`.
3. **«Τι να δω απόψε;»**: νέα οθόνη στο `movies-app` με στοίβα καρτών από τις δημοφιλείς ταινίες. Δεξιά = στα αγαπημένα, αριστερά = προσπέρασε. Με κλίση, ετικέτες και την επόμενη κάρτα από κάτω.
4. Δόνηση (`expo-haptics`) τη στιγμή που ξεπερνάς το όριο.
5. Δύο κουμπιά κάτω (👎 / 👍) που κάνουν το ίδιο με κίνηση.
6. **Bonus:** «Αναίρεση» της τελευταίας κάρτας.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 15 – Μέρα 5"`, `git push`.
