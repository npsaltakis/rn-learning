# Εβδ. 15 – Μέρα 3: Layout animations (entering, exiting)

Τα πιο εύκολα animations με το μεγαλύτερο αποτέλεσμα: στοιχεία που **εμφανίζονται**, **εξαφανίζονται** ή **αλλάζουν θέση** ομαλά, με ένα μόνο prop.

## Θεωρία (20')

### 1. `entering` και `exiting`
```tsx
import Animated, { FadeIn, FadeOut, SlideInRight, ZoomIn } from "react-native-reanimated";

{visible && (
  <Animated.View entering={FadeIn} exiting={FadeOut}>
    <Text>Γεια!</Text>
  </Animated.View>
)}
```
Όταν το στοιχείο **μπαίνει** στο δέντρο, παίζει το `entering`. Όταν **βγαίνει** (π.χ. το `visible` γίνεται `false`), το React Native περιμένει να τελειώσει το `exiting` πριν το αφαιρέσει.

Έτοιμα animations (μερικά):
- `FadeIn`, `FadeInUp`, `FadeInDown`, `FadeOut…`
- `SlideInRight`, `SlideInLeft`, `SlideOutLeft…`
- `ZoomIn`, `ZoomOut`, `BounceIn`, `FlipInXUp`…

### 2. Ρυθμίσεις
```tsx
entering={FadeInDown.duration(400).delay(100).springify().damping(14)}
```

### 3. «Καταρράκτης» σε λίστα (stagger)
```tsx
{movies.map((m, index) => (
  <Animated.View key={m.id} entering={FadeInDown.delay(index * 60)}>
    <MovieCard movie={m} />
  </Animated.View>
))}
```
Κάθε κάρτα εμφανίζεται λίγο μετά την προηγούμενη.

### 4. Αλλαγή θέσης: `layout`
Όταν διαγράφεις ένα στοιχείο από τη μέση μιας λίστας, τα υπόλοιπα «πηδάνε» απότομα στη θέση του. Με `layout` γλιστράνε ομαλά:
```tsx
import { LinearTransition } from "react-native-reanimated";

<Animated.View
  key={todo.id}
  entering={FadeIn}
  exiting={FadeOut}
  layout={LinearTransition.springify()}
>
```

### 5. Σε `FlatList`
```tsx
<Animated.FlatList
  data={todos}
  keyExtractor={(t) => t.id}
  itemLayoutAnimation={LinearTransition}
  renderItem={({ item }) => (
    <Animated.View entering={FadeIn} exiting={FadeOut}>
      <TodoItem todo={item} />
    </Animated.View>
  )}
/>
```

### 6. Κάτι να προσέχεις
- Μην βάζεις entering σε λίστες με εκατοντάδες στοιχεία που φορτώνουν μαζί: κάνε stagger μόνο στα πρώτα (π.χ. `Math.min(index, 10) * 50`).
- Σεβάσου τη «μείωση κίνησης» του χρήστη: `.reduceMotion(ReduceMotion.System)` (προεπιλογή στις νεότερες εκδόσεις).

### 7. Shared element transitions
Η αφίσα «πετάει» από τη λίστα στη σελίδα λεπτομερειών. Η Reanimated έχει `sharedTransitionTag`, αλλά είναι ακόμα πειραματικό. Αξίζει να το δοκιμάσεις όταν γίνει σταθερό.

## Άσκηση (40')

1. Στο `todo-app`: κάθε νέα εργασία μπαίνει με `FadeInDown`, κάθε διαγραμμένη φεύγει με `SlideOutLeft`, και οι υπόλοιπες γλιστράνε με `layout`.
2. Στο `movies-app`, στην αρχική: οι κάρτες εμφανίζονται με καταρράκτη (stagger), μόνο οι 10 πρώτες.
3. Στα αγαπημένα: όταν αφαιρείς μία, οι υπόλοιπες γλιστράνε στη θέση της.
4. Το μήνυμα λάθους στις φόρμες εμφανίζεται με `FadeIn` και φεύγει με `FadeOut`.
5. Το empty state («Κανένα αγαπημένο ακόμα») μπαίνει με `ZoomIn.springify()`.
6. **Bonus:** δοκίμασε το `sharedTransitionTag` στην αφίσα (λίστα → λεπτομέρειες) και δες αν δουλεύει στην έκδοσή σου.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 15 – Μέρα 3"`, `git push`.
