# Εβδ. 15 – Μέρα 2: `withSpring`, `interpolate`, sequences

Τα animations με **ελατήριο** μοιάζουν πιο φυσικά από τα «χρονομετρημένα». Και με το `interpolate` ένα animation μπορεί να οδηγεί πολλά πράγματα μαζί.

## Θεωρία (20')

### 1. `withSpring`
Αντί για διάρκεια, ορίζεις τη «φυσική» του ελατηρίου:
```tsx
import { withSpring } from "react-native-reanimated";

scale.value = withSpring(1.2);                                   // προεπιλογές
scale.value = withSpring(1, { damping: 12, stiffness: 180 });    // πιο «νευρικό»
```
- `stiffness`: πόσο σκληρό (μεγαλύτερο = πιο γρήγορο)
- `damping`: πόσο «φρενάρει» (μικρότερο = περισσότερα σκαμπανεβάσματα)
- `mass`: βάρος

Για πατήματα, καρδιές, κάρτες που «πηδάνε»: spring. Για fade και αλλαγές οθόνης: timing.

### 2. Το κλασικό «πάτημα που βουλιάζει»
```tsx
const scale = useSharedValue(1);
const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

<Pressable
  onPressIn={() => (scale.value = withSpring(0.95))}
  onPressOut={() => (scale.value = withSpring(1))}
  onPress={onPress}
>
  <Animated.View style={[styles.card, style]}>...</Animated.View>
</Pressable>
```
Με αυτό μόνο, κάθε κάρτα της app σου «νιώθει» πολύ πιο ποιοτική.

### 3. Sequences, delays, repeats
```tsx
import { withSequence, withDelay, withRepeat } from "react-native-reanimated";

// «παλμός» της καρδιάς: μεγάλη → κανονική
scale.value = withSequence(withSpring(1.4), withSpring(1));

// «κούνημα» (π.χ. λάθος κωδικός)
x.value = withSequence(
  withTiming(-10, { duration: 50 }),
  withRepeat(withTiming(10, { duration: 100 }), 4, true), // 4 φορές, πάει-έρχεται
  withTiming(0, { duration: 50 })
);

// ξεκινάει μετά από 300ms
opacity.value = withDelay(300, withTiming(1));

// για πάντα (π.χ. skeleton που «αναπνέει")
opacity.value = withRepeat(withTiming(0.4, { duration: 800 }), -1, true);
```

### 4. `interpolate`: μία τιμή → πολλά αποτελέσματα
```tsx
import { interpolate, Extrapolation, interpolateColor } from "react-native-reanimated";

const progress = useSharedValue(0); // 0 → 1

const style = useAnimatedStyle(() => ({
  opacity: interpolate(progress.value, [0, 1], [0.3, 1]),
  transform: [
    { translateY: interpolate(progress.value, [0, 1], [50, 0]) },
    { rotate: interpolate(progress.value, [0, 1], [-10, 0]) + "deg" },
  ],
  backgroundColor: interpolateColor(progress.value, [0, 1], ["#333", "#e50914"]),
}));
```
«Όταν το `progress` πάει από 0 σε 1, το `translateY` πάει από 50 σε 0». Με `Extrapolation.CLAMP` δεν βγαίνει έξω από τα όρια.

### 5. Animation με βάση το scroll
```tsx
import { useAnimatedScrollHandler } from "react-native-reanimated";

const scrollY = useSharedValue(0);
const onScroll = useAnimatedScrollHandler((e) => {
  scrollY.value = e.contentOffset.y;
});

const headerStyle = useAnimatedStyle(() => ({
  opacity: interpolate(scrollY.value, [0, 150], [0, 1], Extrapolation.CLAMP),
}));

<Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16}>...</Animated.ScrollView>
```
Έτσι γίνεται το εφέ «η κεφαλίδα εμφανίζεται όσο κάνεις scroll» στις σελίδες ταινιών.

## Άσκηση (40')

Στο `movies-app`:

1. Φτιάξε ένα `PressableScale` component (Pressable + scale spring στο πάτημα) και τύλιξε με αυτό τις κάρτες ταινιών.
2. Η καρδιά των αγαπημένων κάνει «παλμό» (`withSequence`) όταν γίνεται αγαπημένη.
3. Στη φόρμα σύνδεσης, αν ο κωδικός είναι λάθος, η φόρμα κάνει «κούνημα».
4. Το `Skeleton` σου «αναπνέει» (`withRepeat` στο opacity).
5. Στις λεπτομέρειες ταινίας: το backdrop κάνει **parallax** (κινείται πιο αργά από το scroll: `translateY: scrollY * 0.5`) και μεγαλώνει όταν τραβάς προς τα κάτω. Υπόδειξη: `interpolate(scrollY.value, [-200, 0], [1.5, 1], Extrapolation.CLAMP)` για το scale.
6. **Bonus:** μια μικρή κεφαλίδα με τον τίτλο που εμφανίζεται (fade) όταν το backdrop έχει φύγει από την οθόνη.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 15 – Μέρα 2"`, `git push`.
