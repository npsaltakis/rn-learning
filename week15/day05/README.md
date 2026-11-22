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

### 3. Haptics: η «αίσθηση»
Μια μικρή δόνηση όταν περνάς το όριο κάνει τεράστια διαφορά. Θα τα δούμε αναλυτικά την επόμενη εβδομάδα, αλλά ήδη:
```
npx expo install expo-haptics
```
```tsx
import * as Haptics from "expo-haptics";
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
```

## Άσκηση (40')

1. **Swipe-to-delete** στο `todo-app`, όπως στη θεωρία, μαζί με τα layout animations της Τετάρτης (οι υπόλοιπες γλιστράνε). Δοκίμασε ότι δουλεύει ακόμα το κάθετο scroll της λίστας.
2. Το ίδιο στα αγαπημένα του `movies-app`.
3. **«Τι να δω απόψε;»**: νέα οθόνη στο `movies-app` με στοίβα καρτών από τις δημοφιλείς ταινίες. Δεξιά = στα αγαπημένα, αριστερά = προσπέρασε. Με κλίση, ετικέτες και την επόμενη κάρτα από κάτω.
4. Δόνηση (`expo-haptics`) τη στιγμή που ξεπερνάς το όριο.
5. Δύο κουμπιά κάτω (👎 / 👍) που κάνουν το ίδιο με κίνηση.
6. **Bonus:** «Αναίρεση» της τελευταίας κάρτας.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 15 – Μέρα 5"`, `git push`.
