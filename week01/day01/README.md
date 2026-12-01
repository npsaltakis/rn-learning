# Μέρα 1: `let`/`const`, arrow functions, template strings

## Θεωρία (20')

### 1. `const` και `let`
Το `var` δεν το χρησιμοποιούμε πια.

```js
const name = "Nick";   // δεν ξαναπαίρνει τιμή (το 90% των περιπτώσεων)
let count = 0;         // όταν η τιμή αλλάζει
count = count + 1;     // ✅
// name = "Bob";       // ❌ σφάλμα
```

Ο κανόνας: βάζεις πάντα `const`, και `let` μόνο όταν πρέπει να αλλάξει η τιμή.

### 2. Arrow functions
Αυτές θα βλέπεις συνέχεια στο React.

```js
// κλασική function
function add(a, b) {
  return a + b;
}

// arrow function
const add2 = (a, b) => {
  return a + b;
};

// σύντομη μορφή: μία έκφραση, χωρίς {} και return
const add3 = (a, b) => a + b;

// με ένα όρισμα δεν χρειάζονται παρενθέσεις
const double = n => n * 2;
```

### 3. Template strings
Με backticks `` ` `` αντί για εισαγωγικά.

```js
const movie = "Rocky";
const year = 1976;
console.log(`Η ταινία ${movie} βγήκε το ${year}`);
console.log(`Πριν από ${2026 - year} χρόνια`);
```

## Άσκηση (40')

Φτιάξε το αρχείο `week01/day01/index.js` και γράψε μόνος σου, χωρίς copy-paste:

1. Μια `const` με τον τίτλο μιας ταινίας και μια `const` με τη χρονιά της.
2. Μια arrow function `movieAge(year)` που επιστρέφει πόσα χρόνια έχουν περάσει από το 2026.
3. Μια arrow function `describe(title, year)` που επιστρέφει string της μορφής:
   `"Rocky (1976) – 50 χρόνια πριν"`
4. Ένα `let views = 0` και μια function `addView()` που το αυξάνει κατά 1. Κάλεσέ την 3 φορές και τύπωσε το αποτέλεσμα.
5. **Bonus:** μια `rating(stars)` που επιστρέφει τόσα ⭐ όσα τα `stars`. Υπόδειξη: `"⭐".repeat(n)`.

Για να το τρέξεις, άνοιξε terminal στο VS Code (`` Ctrl+` ``) και γράψε:

```
node week01/day01/index.js
```

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 1 – Μέρα 1"`, `git push`.
