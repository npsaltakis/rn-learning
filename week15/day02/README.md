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

Η διαφορά:
```
withTiming(1.2, { duration: 300 })      withSpring(1.2)
1.2 ┤      ╭────                         1.25┤    ╭╮
    │    ╭─╯                             1.2 ┤   ╱  ╰─╮╭──── σταθεροποιείται
    │  ╭─╯                                   │  ╱      ╰╯
1.0 ┼──╯                                 1.0 ┼─╯
    └── ακριβώς 300 ms ──▶                   └── όσο χρειαστεί η «φυσική» ──▶
```
- Το **timing** ξέρει **πόσο** θα κρατήσει. Ιδανικό όταν θες ακρίβεια (fade, μετάβαση).
- Το **spring** δεν έχει διάρκεια: υπολογίζει σαν πραγματικό ελατήριο, με ταχύτητα και ορμή. Γι' αυτό μπορεί να «ξεπεράσει» λίγο τον στόχο και να επιστρέψει. Νιώθεται «ζωντανό».

Πλεονέκτημα του spring: αν αλλάξεις στόχο **στη μέση** (π.χ. ο χρήστης αφήνει το δάχτυλο νωρίτερα), συνεχίζει ομαλά από την τρέχουσα ταχύτητα, χωρίς απότομη «αλλαγή πορείας».

| Ρύθμιση | Μικρή τιμή | Μεγάλη τιμή |
|---|---|---|
| `stiffness` | αργό, «μαλακό» | γρήγορο, «σφιχτό» |
| `damping` | πολλά σκαμπανεβάσματα | καθόλου σκαμπανεβάσματα |
| `mass` | ελαφρύ, γρήγορο | βαρύ, αργό |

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
Είναι σαν «τουβλάκια» που φωλιάζουν: κάθε `with…` παίρνει **μέσα** του άλλα animations.

| Function | Τι κάνει |
|---|---|
| `withSequence(a, b, c)` | πρώτα το `a`, μετά το `b`, μετά το `c` |
| `withDelay(ms, a)` | περίμενε `ms`, μετά το `a` |
| `withRepeat(a, φορές, reverse)` | επανέλαβε το `a`. `-1` = για πάντα. `true` = πάει-έρχεται |

Το «κούνημα» βήμα-βήμα:
```
x: 0 ─(50ms)→ -10 ─(100ms)→ 10 ─→ -10 ─→ 10 ─→ -10 ─(50ms)→ 0
     withTiming    └──────── withRepeat(…, 4, true) ───────┘  withTiming
```
Ο παλμός της καρδιάς είναι το πιο απλό: `withSequence(withSpring(1.4), withSpring(1))`: μεγαλώνει και επιστρέφει, σαν «χτύπος».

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

Σκέψου το `interpolate` σαν **μετατροπέα μονάδων**: όπως οι βαθμοί Κελσίου μετατρέπονται σε Φαρενάιτ, μια τιμή από ένα «εύρος εισόδου» αντιστοιχίζεται σε ένα «εύρος εξόδου»:
```
interpolate(progress, [0, 1], [50, 0])

progress:    0     0.25    0.5    0.75    1
translateY:  50    37.5    25     12.5    0
```
Το μεγάλο κέρδος: **ένα** shared value «οδηγεί» πολλά πράγματα μαζί, και μένουν πάντα συγχρονισμένα. Αντί για 4 animations (opacity, θέση, περιστροφή, χρώμα), ένα `progress` από 0 σε 1.

Μπορείς να βάλεις και περισσότερα σημεία:
```tsx
interpolate(x.value, [-100, 0, 100], [-15, 0, 15])   // αριστερά γέρνει αριστερά, δεξιά δεξιά
```
Και τι κάνει το `CLAMP`: αν το `progress` βγει **έξω** από το `[0, 1]` (π.χ. 1.3 από ένα spring), χωρίς clamp το `translateY` θα πήγαινε στο -15 (συνεχίζει τη «γραμμή»). Με clamp μένει στο 0.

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

Εδώ η «οδηγός» τιμή είναι η **θέση του scroll**, όχι ένα animation:
```
scrollY:          0          75         150        300
header opacity:   0          0.5        1          1 (clamp)
```
Το `useAnimatedScrollHandler` γράφει το `scrollY` **στο UI thread**, σε κάθε κίνηση του δαχτύλου, χωρίς να περάσει από το React. Γι' αυτό ακολουθεί το δάχτυλο τέλεια. Με κανονικό `onScroll` + `useState` θα είχες ένα render σε κάθε pixel scroll.

Το `scrollEventThrottle={16}` λέει «στείλε μου τη θέση κάθε ~16 ms» (ένα καρέ). Χωρίς αυτό, στο iOS έρχεται πιο αραιά και το εφέ «κόβει».

Ένα ακόμα κλασικό, το backdrop που «μεγαλώνει» όταν τραβάς προς τα κάτω στην κορυφή:
```tsx
const backdropStyle = useAnimatedStyle(() => ({
  transform: [{ scale: interpolate(scrollY.value, [-200, 0], [1.5, 1], Extrapolation.CLAMP) }],
}));
```

### 6. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `withRepeat(…, -1)` χωρίς τέλος, σε component που φεύγει | συνεχίζει άσκοπα | `cancelAnimation(sv)` στο cleanup |
| `rotate: interpolate(…)` χωρίς `"deg"` | σφάλμα / δεν περιστρέφεται | `` `${…}deg` `` |
| `onScroll` + `useState` για εφέ | «κολλάει» | `useAnimatedScrollHandler` |
| ξεχνάς `scrollEventThrottle` | «κόβει» στο iOS | `scrollEventThrottle={16}` |
| χωρίς `CLAMP` σε opacity | τιμές < 0 ή > 1, παράξενα αποτελέσματα | `Extrapolation.CLAMP` |
| spring με πολύ μικρό `damping` | «τρέμει» για πολλή ώρα | `damping` 10–20 |

## Άσκηση (40')

Στο `movies-app`:

1. Φτιάξε ένα `PressableScale` component (Pressable + scale spring στο πάτημα) και τύλιξε με αυτό τις κάρτες ταινιών.
2. Η καρδιά των αγαπημένων κάνει «παλμό» (`withSequence`) όταν γίνεται αγαπημένη.
3. Στη φόρμα σύνδεσης, αν ο κωδικός είναι λάθος, η φόρμα κάνει «κούνημα».
4. Το `Skeleton` σου «αναπνέει» (`withRepeat` στο opacity).
5. Στις λεπτομέρειες ταινίας: το backdrop κάνει **parallax** (κινείται πιο αργά από το scroll: `translateY: scrollY * 0.5`) και μεγαλώνει όταν τραβάς προς τα κάτω. Υπόδειξη: `interpolate(scrollY.value, [-200, 0], [1.5, 1], Extrapolation.CLAMP)` για το scale.
6. **Bonus:** μια μικρή κεφαλίδα με τον τίτλο που εμφανίζεται (fade) όταν το backdrop έχει φύγει από την οθόνη.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 15 – Μέρα 2"`, `git push`.
