# Εβδ. 15 – Μέρα 4: Gesture Handler: tap, pan, pinch 👆

Οι **χειρονομίες** είναι αυτό που κάνει μια app να νιώθει «native»: σύρσιμο, τσίμπημα για zoom, διπλό πάτημα. Η **react-native-gesture-handler** τις αναγνωρίζει στο UI thread και δουλεύει πάντα μαζί με τη Reanimated.

## Στήσιμο
Υπάρχει ήδη στο πρότυπο του Expo. Τύλιξε όλη την app **μία φορά** στο root layout (αν δεν το έκανες για το bottom sheet):
```tsx
import { GestureHandlerRootView } from "react-native-gesture-handler";

<GestureHandlerRootView style={{ flex: 1 }}>
  <Stack />
</GestureHandlerRootView>
```

## Θεωρία (20')

### 1. Η βασική μορφή
```tsx
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";

const x = useSharedValue(0);
const y = useSharedValue(0);

const pan = Gesture.Pan()
  .onUpdate((e) => {
    x.value = e.translationX;   // πόσο έχει μετακινηθεί το δάχτυλο από την αρχή
    y.value = e.translationY;
  })
  .onEnd(() => {
    x.value = withSpring(0);    // όταν αφήσεις, επιστρέφει
    y.value = withSpring(0);
  });

const style = useAnimatedStyle(() => ({
  transform: [{ translateX: x.value }, { translateY: y.value }],
}));

<GestureDetector gesture={pan}>
  <Animated.View style={[styles.card, style]} />
</GestureDetector>
```
Οι callbacks (`onUpdate`, `onEnd`) είναι worklets: τρέχουν στο UI thread.

### 2. Να θυμάται πού το άφησες
```tsx
const start = useSharedValue({ x: 0, y: 0 });

const pan = Gesture.Pan()
  .onStart(() => {
    start.value = { x: x.value, y: y.value };
  })
  .onUpdate((e) => {
    x.value = start.value.x + e.translationX;
    y.value = start.value.y + e.translationY;
  });
```

### 3. Οι πιο χρήσιμες χειρονομίες
```tsx
Gesture.Tap().numberOfTaps(2).onEnd(() => { ... });   // διπλό πάτημα
Gesture.LongPress().minDuration(500).onStart(() => { ... });
Gesture.Pinch().onUpdate((e) => { scale.value = e.scale; });   // τσίμπημα
Gesture.Rotation().onUpdate((e) => { angle.value = e.rotation; });
Gesture.Fling().direction(Directions.RIGHT).onEnd(() => { ... });
```

### 4. Συνδυασμοί
```tsx
const pinch = Gesture.Pinch()...;
const pan = Gesture.Pan()...;

Gesture.Simultaneous(pinch, pan);   // μαζί (zoom και μετακίνηση φωτογραφίας)
Gesture.Exclusive(doubleTap, tap);  // ή το ένα ή το άλλο (πρώτα ελέγχει το διπλό)
Gesture.Race(pan, longPress);       // όποιο αναγνωριστεί πρώτο
```

### 5. Από worklet σε JavaScript
Για να καλέσεις κανονική function (π.χ. να βάλεις στα αγαπημένα) όταν τελειώσει μια χειρονομία:
```tsx
const doubleTap = Gesture.Tap()
  .numberOfTaps(2)
  .runOnJS(true)            // οι callbacks τρέχουν στο JS thread
  .onEnd(() => toggleFavorite(movie.id));
```

### 6. Οριακές τιμές
```tsx
import { clamp } from "react-native-reanimated";
scale.value = clamp(e.scale, 1, 4); // ανάμεσα σε 1x και 4x
```

## Άσκηση (40')

Στο `rn-lab` (οθόνη `animations.tsx`) και στο `movies-app`:

1. Μια κάρτα που σέρνεις οπουδήποτε και γυρίζει με spring στο κέντρο όταν την αφήνεις.
2. Παραλλαγή: θυμάται τη θέση όπου την άφησες.
3. Στη σελίδα λεπτομερειών: **διπλό πάτημα στην αφίσα = αγαπημένο** (όπως στο Instagram), με μια μεγάλη ❤️ που εμφανίζεται για λίγο στο κέντρο και σβήνει.
4. Πλήρης οθόνη αφίσας (νέο modal route): pinch για zoom (1x–4x) και pan για μετακίνηση όταν έχει zoom, με `Gesture.Simultaneous`. Διπλό πάτημα επαναφέρει στο 1x.
5. **Bonus:** σύρσιμο προς τα κάτω στην οθόνη πλήρους αφίσας την κλείνει (`router.back()`) αν περάσει τα 150px, αλλιώς επιστρέφει. Το φόντο ξεθωριάζει όσο σέρνεις (`interpolate`).

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 15 – Μέρα 4"`, `git push`.
