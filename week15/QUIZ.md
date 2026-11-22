# 📝 Κουίζ · Εβδ. 15: Animations και χειρονομίες

## Ποια είναι τα τρία βασικά κομμάτια ενός animation με Reanimated;
- [ ] `useState`, `useEffect`, `setInterval`
- [x] `useSharedValue`, `useAnimatedStyle`, `Animated.View`
- [ ] `Animated.Value`, `Animated.timing`, `View`
- [ ] `keyframes`, `transition`, `className`
> Η shared value κρατάει τον αριθμό, το animated style τον μετατρέπει σε στυλ, και το `Animated.View` το εφαρμόζει.

## Οι shared values αλλάζουν χωρίς να ξαναζωγραφίζεται το component.
- [x] Σωστό
- [ ] Λάθος
> Γι' αυτό τα animations τρέχουν ομαλά στα 60/120 fps: δεν περνάνε από τον κύκλο render του React.

## Ποια είναι η διαφορά του `withSpring` από το `withTiming`;
- [ ] Το `withSpring` είναι πιο αργό
- [x] Το `withTiming` πάει σε συγκεκριμένο χρόνο, ενώ το `withSpring` κινείται σαν ελατήριο, με φυσική αίσθηση
- [ ] Το `withSpring` δουλεύει μόνο σε iOS
- [ ] Είναι το ίδιο
> Το spring ταιριάζει σε πατήματα και χειρονομίες, το timing σε fade και αλλαγές με σταθερή διάρκεια.

## Τι κάνει το `interpolate(scrollY.value, [0, 200], [1, 0])`;
- [ ] Μετακινεί τη λίστα 200 pixel
- [x] Μετατρέπει το scroll από 0–200 σε τιμή από 1 έως 0, π.χ. για opacity που σβήνει
- [ ] Ελέγχει αν το scroll είναι ανάμεσα στο 0 και το 200
- [ ] Κάνει animation διάρκειας 200 ms
> Μία τιμή εισόδου, πολλά αποτελέσματα: opacity, scale, θέση.

## Πώς κάνεις ένα στοιχείο να εμφανίζεται με fade όταν μπαίνει στην οθόνη;
- [ ] Με `useEffect` και `setTimeout`
- [x] `<Animated.View entering={FadeIn}>`
- [ ] `style={{ animation: "fade" }}`
- [ ] Δεν γίνεται χωρίς shared value
> Layout animations: `entering`, `exiting` και `layout`, χωρίς χειροκίνητες τιμές.

## Τι είναι ένα worklet;
- [ ] Ένα μικρό component
- [x] Μια function που τρέχει στο UI thread, για να μην εξαρτάται το animation από το JavaScript thread
- [ ] Ένας τύπος TypeScript
- [ ] Ένα hook για fetch
> Γι' αυτό, για να καλέσεις κανονική JavaScript από worklet (π.χ. `setState`), θέλεις `runOnJS` (ή `scheduleOnRN` στις νεότερες εκδόσεις).

## Ποια χειρονομία χρησιμοποιείς για να σέρνεις μια κάρτα με το δάχτυλο;
- [ ] `Gesture.Tap()`
- [x] `Gesture.Pan()`
- [ ] `Gesture.Pinch()`
- [ ] `Gesture.LongPress()`
> Το `Pan` σου δίνει `translationX`/`translationY` όσο σέρνεις. Το `Pinch` είναι για ζουμ με δύο δάχτυλα.

## Στο swipe-to-delete, η κάρτα πρέπει να διαγράφεται μόλις μετακινηθεί έστω και λίγο.
- [ ] Σωστό
- [x] Λάθος
> Βάζεις όριο (π.χ. πάνω από το 40% του πλάτους). Κάτω από αυτό η κάρτα γυρίζει πίσω με spring.

## Τι προσθέτουν τα haptics σε μια χειρονομία;
- [ ] Ήχο
- [x] Μια μικρή δόνηση που επιβεβαιώνει την ενέργεια, π.χ. όταν η κάρτα περάσει το όριο
- [ ] Κίνηση στην οθόνη
- [ ] Τίποτα σε Android
> Λίγη και στη σωστή στιγμή. Αν δονείται συνέχεια, ενοχλεί.

## Γιατί τα animations πρέπει να είναι σύντομα, συνήθως 150–300 ms;
- [ ] Γιατί η μπαταρία αδειάζει
- [x] Γιατί πιο μεγάλα animations κάνουν την app να μοιάζει αργή
- [ ] Γιατί το Reanimated δεν υποστηρίζει μεγαλύτερα
- [ ] Γιατί το απαιτεί το store
> Το animation βοηθάει τον χρήστη να καταλάβει τι άλλαξε. Δεν πρέπει να τον καθυστερεί.
