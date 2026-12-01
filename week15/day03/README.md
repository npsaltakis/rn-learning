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

Η διαφορά από τις προηγούμενες μέρες: εκεί **εσύ** έλεγχες ένα shared value. Εδώ δεν γράφεις κανένα: λες απλώς «**όταν** εμφανιστείς, κάνε fade in». Το πότε το αποφασίζει το React, όπως πάντα: με conditional rendering (εβδ. 3), με `map` σε λίστα, με αλλαγή οθόνης.

Το «περιμένει να τελειώσει» είναι αυτό που χωρίς Reanimated **δεν** γίνεται:
```
χωρίς exiting:  visible = false → το στοιχείο εξαφανίζεται ΑΜΕΣΩΣ (δεν προλαβαίνεις να το κάνεις fade)
με exiting:     visible = false → FadeOut παίζει (300ms) → μετά αφαιρείται ✅
```
Το React έχει ήδη «αφαιρέσει» το στοιχείο από το δέντρο του, αλλά η Reanimated κρατάει ένα «φάντασμα» στην οθόνη μέχρι να τελειώσει το animation.

Έτοιμα animations (μερικά):
- `FadeIn`, `FadeInUp`, `FadeInDown`, `FadeOut…`
- `SlideInRight`, `SlideInLeft`, `SlideOutLeft…`
- `ZoomIn`, `ZoomOut`, `BounceIn`, `FlipInXUp`…

### 2. Ρυθμίσεις
```tsx
entering={FadeInDown.duration(400).delay(100).springify().damping(14)}
```
Κάθε `.κάτι(…)` προσθέτει μια ρύθμιση, όπως στα queries του Supabase (εβδ. 9). Διαβάζεται: «fade in από κάτω, σε 400 ms, αφού περάσουν 100 ms, με ελατήριο, με damping 14».

| Ρύθμιση | Τι κάνει |
|---|---|
| `.duration(ms)` | διάρκεια |
| `.delay(ms)` | καθυστέρηση πριν ξεκινήσει |
| `.springify()` | ελατήριο αντί για timing (Μέρα 2) |
| `.damping(n)`, `.stiffness(n)` | ρυθμίσεις ελατηρίου |
| `.easing(Easing.out(…))` | easing (Μέρα 1) |

### 3. «Καταρράκτης» σε λίστα (stagger)
```tsx
{movies.map((m, index) => (
  <Animated.View key={m.id} entering={FadeInDown.delay(index * 60)}>
    <MovieCard movie={m} />
  </Animated.View>
))}
```
Κάθε κάρτα εμφανίζεται λίγο μετά την προηγούμενη.

```
κάρτα 0: delay   0ms  ▓▓▓▓▓▓
κάρτα 1: delay  60ms    ▓▓▓▓▓▓
κάρτα 2: delay 120ms      ▓▓▓▓▓▓
κάρτα 3: delay 180ms        ▓▓▓▓▓▓
```
Το μάτι το διαβάζει σαν «κύμα» που κατεβαίνει. Είναι μικρή λεπτομέρεια που κάνει μια λίστα να φαίνεται «φροντισμένη».

⚠️ Το `index` εδώ είναι μόνο για το **delay**, όχι για το `key`. Το `key` μένει `m.id` (εβδ. 3).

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
Τα τρία μαζί καλύπτουν **όλη** τη ζωή ενός στοιχείου σε λίστα:
```
πρόσθεσε «Ψωμί»:   [Γάλα] [Αυγά] [Ψωμί ← entering: fade in]
σβήσε «Γάλα»:      [Γάλα ← exiting: fade out]
                   [Αυγά ↑ layout: γλιστράει πάνω]
                   [Ψωμί ↑ layout: γλιστράει πάνω]
ταξινόμηση:        όλα ↕ layout: γλιστράνε στη νέα τους θέση
```
Για να καταλάβει η Reanimated ότι το «Αυγά» είναι **το ίδιο** στοιχείο σε νέα θέση (και όχι καινούριο), χρειάζεται σωστό `key`. Με `key={index}`, μετά από διαγραφή κάθε στοιχείο θα έπαιρνε το key του προηγούμενου, και τα animations θα έβγαιναν «τρελά».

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

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `entering` σε κανονικό `View` | δεν κάνει τίποτα | `Animated.View` |
| `key={index}` με `layout` | λάθος στοιχεία κινούνται | `key={item.id}` |
| stagger σε 500 στοιχεία | το τελευταίο εμφανίζεται μετά από 30 δευτ. | `Math.min(index, 10) * 50` |
| `exiting` που δεν παίζει | το στοιχείο δεν βγαίνει, αλλάζει ο γονιός ολόκληρος | το `exiting` στο στοιχείο που αφαιρείται |
| μακριά animations (>500ms) σε κάθε αλλαγή | η app «αργεί» | 200–300 ms |

## Άσκηση (40')

1. Στο `todo-app`: κάθε νέα εργασία μπαίνει με `FadeInDown`, κάθε διαγραμμένη φεύγει με `SlideOutLeft`, και οι υπόλοιπες γλιστράνε με `layout`.
2. Στο `movies-app`, στην αρχική: οι κάρτες εμφανίζονται με καταρράκτη (stagger), μόνο οι 10 πρώτες.
3. Στα αγαπημένα: όταν αφαιρείς μία, οι υπόλοιπες γλιστράνε στη θέση της.
4. Το μήνυμα λάθους στις φόρμες εμφανίζεται με `FadeIn` και φεύγει με `FadeOut`.
5. Το empty state («Κανένα αγαπημένο ακόμα») μπαίνει με `ZoomIn.springify()`.
6. **Bonus:** δοκίμασε το `sharedTransitionTag` στην αφίσα (λίστα → λεπτομέρειες) και δες αν δουλεύει στην έκδοσή σου.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 15 – Μέρα 3"`, `git push`.
