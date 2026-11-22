# Εβδ. 13 – Μέρα 1: Πώς ζωγραφίζει το React (render, re-render)

Πριν μάθεις να κάνεις την app **γρήγορη** (αύριο), πρέπει να καταλάβεις **πότε** και **γιατί** το React ξαναζωγραφίζει.

Ασκήσεις στο `projects/rn-lab` (ή στο `react-lab` αν θες να βλέπεις τα logs στον browser).

## Θεωρία (20')

### 1. Τρεις φάσεις
1. **Trigger:** κάτι ζήτησε αλλαγή (`setState`, νέα props, αλλαγή context).
2. **Render:** το React **καλεί ξανά τη function** του component και παίρνει το νέο JSX.
3. **Commit:** συγκρίνει με το προηγούμενο και αλλάζει στην οθόνη **μόνο ό,τι διαφέρει**.

«Render» **δεν** σημαίνει «ξαναζωγράφισε την οθόνη». Σημαίνει «ξανάτρεξε τη function». Αν το αποτέλεσμα είναι ίδιο, η οθόνη δεν αγγίζεται.

### 2. Πότε ξανατρέχει ένα component
- Άλλαξε **το δικό του state**.
- Ξανατρέχει **ο γονιός του** (ακόμα κι αν τα props του παιδιού δεν άλλαξαν!).
- Άλλαξε ένα **context** που χρησιμοποιεί.
- Άλλαξε η τιμή που διάλεξε από ένα store (Zustand selector).

```tsx
function Parent() {
  const [count, setCount] = useState(0);
  return (
    <>
      <Button title="+1" onPress={() => setCount(count + 1)} />
      <Child />   {/* ξανατρέχει σε κάθε κλικ, χωρίς λόγο */}
    </>
  );
}
```

### 3. Κάθε render είναι ένα «στιγμιότυπο»
```tsx
const [count, setCount] = useState(0);

const handle = () => {
  setCount(count + 1);
  console.log(count); // τυπώνει την ΠΑΛΙΑ τιμή!
};
```
Μέσα σε ένα render, το `count` είναι **σταθερό**. Το νέο υπάρχει μόνο στο επόμενο render. (Είναι το closure της εβδ. 11.)

### 4. Batching
```tsx
const handle = () => {
  setA(1);
  setB(2);
  setC(3);
}; // ΕΝΑ render, όχι τρία
```

### 5. Τα αντικείμενα είναι «καινούργια» σε κάθε render
```tsx
function Parent() {
  const style = { padding: 16 };        // νέο object κάθε φορά
  const onPress = () => console.log(1); // νέα function κάθε φορά
  return <Child style={style} onPress={onPress} />;
}
```
`{ padding: 16 } === { padding: 16 }` είναι `false`. Αύριο θα δεις γιατί αυτό μετράει.

### 6. Το `key` ξαναγεννάει ένα component
Αν αλλάξει το `key`, το React πετάει το παλιό component (και το state του) και φτιάχνει καινούργιο:
```tsx
<MovieForm key={movie.id} movie={movie} /> // καθαρή φόρμα για κάθε ταινία
```
Χρήσιμο κόλπο για να «μηδενίσεις» ένα component.

### 7. Βλέπεις τα renders
- `console.log("render Child")` μέσα στο component.
- React DevTools → Profiler → ⚙️ → **«Highlight updates when components render»**: τα components που ξανατρέχουν «αναβοσβήνουν».

## Άσκηση (40')

1. Φτιάξε `Parent` με μετρητή, και μέσα 3 παιδιά: `A` (παίρνει το `count`), `B` (χωρίς props), `C` (παίρνει ένα `style` object). Βάλε `console.log` σε όλα. Ποια ξανατρέχουν σε κάθε κλικ;
2. Γράψε έναν handler που κάνει `setCount(count + 1)` τρεις φορές και `console.log(count)`. Εξήγησε σε σχόλιο τι βλέπεις.
3. Μετακίνησε τον μετρητή σε **δικό του component** (`CounterBox`), ώστε τα `B` και `C` να μην ξανατρέχουν. Αυτή η τεχνική λέγεται «move state down» και είναι η πρώτη και πιο φθηνή βελτιστοποίηση.
4. Ενεργοποίησε το «Highlight updates» στα DevTools (`j` στο Expo) και πληκτρολόγησε σε ένα `TextInput` της app σου. Τι αναβοσβήνει;
5. Φτιάξε μια φόρμα επεξεργασίας ταινίας και δείξε το κόλπο του `key` για να καθαρίζει όταν αλλάζει ταινία.
6. **Bonus:** σε ένα component με Zustand, άλλαξε το `useFavorites()` (όλο το store) σε `useFavorites((s) => s.ids.length)` και μέτρα πόσα λιγότερα renders γίνονται.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 13 – Μέρα 1"`, `git push`.
