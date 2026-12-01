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

Γιατί όχι `Pressable` ή `onTouchMove`; Αυτά τρέχουν στο JS thread: κάθε κίνηση του δαχτύλου περνάει από τη JavaScript, και αν αυτή είναι απασχολημένη, η κάρτα «μένει πίσω» από το δάχτυλο. Η Gesture Handler αναγνωρίζει τη χειρονομία **στο native κομμάτι** και δίνει τις τιμές κατευθείαν στο UI thread της Reanimated: η κάρτα «κολλάει» στο δάχτυλο.

Η ζωή μιας χειρονομίας:
```
ακουμπάς   → onBegin   (ακούμπησε, αλλά δεν ξέρουμε ακόμα αν είναι pan)
κινείσαι   → onStart   (αναγνωρίστηκε: «ναι, είναι pan»)
           → onUpdate  (σε κάθε κίνηση: translationX/Y, velocityX/Y…)
           → onUpdate …
αφήνεις    → onEnd     (με την τελική ταχύτητα: «πετάχτηκε» ή «αφέθηκε»;)
           → onFinalize (πάντα στο τέλος, ακόμα κι αν ακυρώθηκε)
```
Το `e.translationX` είναι πόσο μετακινήθηκε το δάχτυλο **από εκεί που ξεκίνησε η χειρονομία**, όχι από την άκρη της οθόνης. Γι' αυτό η κάρτα «ξέρει» να ακολουθεί το δάχτυλο όπου κι αν την έπιασες.

⚠️ Για να δουλέψουν οι χειρονομίες, όλη η app πρέπει να είναι μέσα σε `GestureHandlerRootView` (εβδ. 14). Στο Expo Router πρότυπο υπάρχει συνήθως ήδη.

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
Γιατί χρειάζεται το `start`: το `translationX` ξεκινάει από **0** σε κάθε νέα χειρονομία.
```
1η: σέρνεις 100 δεξιά → x = 0 + 100 = 100 → αφήνεις, η κάρτα μένει στο 100
2η: σέρνεις 30 δεξιά
    χωρίς start: x = 30         → η κάρτα «πηδάει» πίσω στο 30 😕
    με start:    x = 100 + 30   → 130 ✅ (συνεχίζει από εκεί που ήταν)
```
Στο `onStart` «φωτογραφίζεις» πού είναι τώρα, και στο `onUpdate` προσθέτεις την κίνηση πάνω σε αυτό.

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
Γιατί `Exclusive(doubleTap, tap)` με αυτή τη σειρά: όταν ακουμπάς μία φορά, η app δεν ξέρει ακόμα αν θα ακολουθήσει δεύτερο πάτημα. Με το `Exclusive`, περιμένει λίγο: αν έρθει δεύτερο, τρέχει το `doubleTap` (π.χ. ❤️ σαν στο Instagram), αλλιώς το `tap` (π.χ. άνοιξε τη φωτογραφία). Αν τα έβαζες ανάποδα, το `tap` θα κέρδιζε πάντα και το διπλό δεν θα αναγνωριζόταν ποτέ.

Μια φωτογραφία με zoom που κινείται:
```
δύο δάχτυλα: pinch (scale) ┐
                           ├─ Simultaneous: ζουμάρεις ΚΑΙ μετακινείς ταυτόχρονα
ένα/δύο δάχτυλα: pan (x,y) ┘
διπλό πάτημα: tap → scale = withSpring(scale > 1 ? 1 : 2)   (μεγέθυνση / επαναφορά)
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
Το `clamp(τιμή, min, max)` «κόβει» μια τιμή μέσα σε όρια: κάτω από το 1 γίνεται 1, πάνω από το 4 γίνεται 4. Χωρίς αυτό, με pinch προς τα μέσα η εικόνα θα γινόταν μικροσκοπική (ή και ανάποδη, με αρνητικό scale).

Το ίδιο για να μη «φύγει» μια κάρτα από την οθόνη:
```tsx
x.value = clamp(start.value.x + e.translationX, -maxX, maxX);
```

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| χωρίς `GestureHandlerRootView` | οι χειρονομίες δεν ανταποκρίνονται | γύρω από όλη την app |
| `GestureDetector` γύρω από κανονικό `View` με animated στυλ | δεν κινείται | `Animated.View` |
| `x.value = e.translationX` χωρίς `start` | «πηδάει» πίσω σε κάθε νέο σύρσιμο | `start.value.x + e.translationX` |
| κλήση JS function (setState, router) από worklet | crash | `.runOnJS(true)` ή `runOnJS(fn)()` |
| `Exclusive(tap, doubleTap)` | το διπλό δεν αναγνωρίζεται ποτέ | `Exclusive(doubleTap, tap)` |
| `pinch` χωρίς όρια | μικροσκοπική / ανάποδη εικόνα | `clamp` |

## Άσκηση (40')

Στο `rn-lab` (οθόνη `animations.tsx`) και στο `movies-app`:

1. Μια κάρτα που σέρνεις οπουδήποτε και γυρίζει με spring στο κέντρο όταν την αφήνεις.
2. Παραλλαγή: θυμάται τη θέση όπου την άφησες.
3. Στη σελίδα λεπτομερειών: **διπλό πάτημα στην αφίσα = αγαπημένο** (όπως στο Instagram), με μια μεγάλη ❤️ που εμφανίζεται για λίγο στο κέντρο και σβήνει.
4. Πλήρης οθόνη αφίσας (νέο modal route): pinch για zoom (1x–4x) και pan για μετακίνηση όταν έχει zoom, με `Gesture.Simultaneous`. Διπλό πάτημα επαναφέρει στο 1x.
5. **Bonus:** σύρσιμο προς τα κάτω στην οθόνη πλήρους αφίσας την κλείνει (`router.back()`) αν περάσει τα 150px, αλλιώς επιστρέφει. Το φόντο ξεθωριάζει όσο σέρνεις (`interpolate`).

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 15 – Μέρα 4"`, `git push`.
