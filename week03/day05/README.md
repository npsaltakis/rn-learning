# Εβδ. 3 – Μέρα 5: `useState`, events

Μέχρι τώρα όλα ήταν στατικά. Το **state** είναι η «μνήμη» ενός component: τιμές που αλλάζουν (μετρητής, κείμενο σε input, αν είναι ανοιχτό ένα μενού). Όταν αλλάζει το state, το React **ξαναζωγραφίζει** το component μόνο του.

## Θεωρία (20')

### 1. Events
```tsx
const LikeButton = () => {
  const handleClick = () => {
    console.log("Πατήθηκε!");
  };

  return <button onClick={handleClick}>👍</button>;
};
```
⚠️ Δίνεις τη function, **δεν** την καλείς:
- ✅ `onClick={handleClick}`
- ❌ `onClick={handleClick()}`: τρέχει αμέσως, όχι στο κλικ
- ✅ `onClick={() => handleClick(5)}`: όταν θες να δώσεις όρισμα

Στο React Native το αντίστοιχο είναι `onPress`.

### 2. Γιατί δεν αρκεί μια μεταβλητή
```tsx
const Counter = () => {
  let count = 0;
  return <button onClick={() => { count = count + 1; }}>{count}</button>;
};
```
Πατάς και δεν αλλάζει τίποτα στην οθόνη: το React δεν ξέρει ότι άλλαξε η μεταβλητή.

### 3. `useState`
```tsx
import { useState } from "react";

const Counter = () => {
  const [count, setCount] = useState(0);
  //     ↑ τιμή   ↑ αλλάζει την τιμή    ↑ αρχική τιμή

  return (
    <div>
      <p>Πατήθηκε {count} φορές</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <button onClick={() => setCount(0)}>Μηδενισμός</button>
    </div>
  );
};
```
- Θυμάσαι το array destructuring; `useState` επιστρέφει `[τιμή, function]`.
- Ποτέ `count = 5`. **Πάντα** `setCount(5)`.
- Η TS μαντεύει τον τύπο από την αρχική τιμή (εδώ `number`).

### 4. Πολλά state
```tsx
const [liked, setLiked] = useState(false);
const [rating, setRating] = useState(0);

<button onClick={() => setLiked(!liked)}>{liked ? "❤️" : "🤍"}</button>
```
Το `!liked` αντιστρέφει το boolean (toggle).

### 5. Όταν η νέα τιμή εξαρτάται από την παλιά
```tsx
setCount((prev) => prev + 1);
```
Είναι ο ασφαλής τρόπος. Το `setCount(count + 1)` δύο φορές στη σειρά προσθέτει μόνο 1, ενώ με το `prev` προσθέτει 2.

### 6. Κάθε component έχει το δικό του state
Αν βάλεις 3 `<Counter />`, κάθε ένας μετράει ξεχωριστά.

## Άσκηση (40')

Στο `src/lessons/w03d05/`:

1. Φτιάξε `Counter.tsx` με κουμπιά `-1`, `+1` και `Μηδενισμός`. Να μην πηγαίνει κάτω από 0.
2. Φτιάξε `LikeButton.tsx` που εναλλάσσει ❤️ / 🤍 σε κάθε κλικ.
3. Φτιάξε `StarRating.tsx`: 5 αστέρια (με `map` πάνω σε `[1, 2, 3, 4, 5]`), και όταν πατάς το 3ο, γεμίζουν τα 3 πρώτα (★ / ☆).
4. Πρόσθεσε το `LikeButton` μέσα στο `MovieCard` σου. Βάλε 3 κάρτες και δες ότι κάθε μία έχει δικό της state.
5. Φτιάξε `ToggleDetails.tsx`: κουμπί «Περισσότερα / Λιγότερα» που δείχνει ή κρύβει μια παράγραφο (με `&&`).
6. **Bonus:** στο `Counter`, πρόσθεσε κουμπί «+3» που καλεί **τρεις φορές** το `setCount(count + 1)`. Τι γίνεται; Μετά άλλαξέ το σε `setCount((prev) => prev + 1)`. Τι αλλάζει;

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 3 – Μέρα 5"`, `git push`.
