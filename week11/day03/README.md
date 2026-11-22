# Εβδ. 11 – Μέρα 3: Event loop, microtasks, timers

Η JavaScript τρέχει **σε ένα μόνο νήμα**: κάνει ένα πράγμα τη φορά. Πώς τότε περιμένει το `fetch` χωρίς να «παγώνει» η app; Η απάντηση είναι το **event loop**.

## Θεωρία (20')

### 1. Το κουίζ
Τι τυπώνει, και με ποια σειρά;
```ts
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");
```
Απάντηση: **1, 4, 3, 2**. Πάμε να δούμε γιατί.

### 2. Τα κομμάτια
- **Call stack:** ο κώδικας που τρέχει **τώρα**, γραμμή-γραμμή.
- **Web/Native APIs:** timers, δίκτυο, αρχεία. Δουλεύουν **έξω** από τη JavaScript και ειδοποιούν όταν τελειώσουν.
- **Microtask queue:** callbacks από Promises (`.then`, ό,τι ακολουθεί ένα `await`). **Προτεραιότητα!**
- **Task queue (macrotasks):** callbacks από `setTimeout`, `setInterval`, events.

### 3. Ο κανόνας του event loop
1. Τρέξε όλο τον κώδικα που είναι στο call stack.
2. Όταν αδειάσει, τρέξε **όλα** τα microtasks.
3. Μετά πάρε **ένα** task από την ουρά και ξεκίνα από την αρχή.

Στο κουίζ:
- `1` και `4` είναι στο stack, άρα πρώτα.
- Το `then` (3) είναι microtask, άρα αμέσως μετά.
- Το `setTimeout` (2) είναι task, άρα τελευταίο, **ακόμα και με 0 ms**.

### 4. `await` = «το υπόλοιπο γίνεται microtask»
```ts
const run = async () => {
  console.log("A");
  await null;
  console.log("B"); // τρέχει σαν microtask
};
run();
console.log("C");
// A, C, B
```

### 5. Γιατί σε ενδιαφέρει στο React Native
Αν κάνεις έναν **βαρύ υπολογισμό** (π.χ. ταξινόμηση 100.000 στοιχείων), το νήμα της JavaScript μπλοκάρει: τα πατήματα δεν απαντούν και τα animations κολλάνε.
```ts
// ❌ παγώνει την app για 2 δευτερόλεπτα
const heavy = () => {
  const end = Date.now() + 2000;
  while (Date.now() < end) {}
};
```
Λύσεις: σπάσε τη δουλειά σε κομμάτια, κάν' την στον server, ή χρησιμοποίησε animations που τρέχουν σε **άλλο νήμα** (Reanimated, εβδ. 15).

### 6. Χρήσιμα εργαλεία χρόνου
```ts
const id = setTimeout(fn, 1000);  clearTimeout(id);
const id2 = setInterval(fn, 1000); clearInterval(id2);
queueMicrotask(() => console.log("microtask"));
```

## Άσκηση (40')

Στο `week11/day03/index.ts`:

1. **Πρόβλεψε πριν τρέξεις.** Γράψε σε σχόλιο τη σειρά που νομίζεις, μετά τρέξε και σύγκρινε:
   ```ts
   console.log("start");
   setTimeout(() => console.log("timeout 1"), 0);
   Promise.resolve().then(() => console.log("promise 1"));
   setTimeout(() => console.log("timeout 2"), 0);
   Promise.resolve().then(() => {
     console.log("promise 2");
     setTimeout(() => console.log("timeout 3"), 0);
   });
   queueMicrotask(() => console.log("microtask"));
   console.log("end");
   ```
2. Το ίδιο με αυτό:
   ```ts
   const a = async () => { console.log("a1"); await null; console.log("a2"); };
   const b = async () => { console.log("b1"); await null; console.log("b2"); };
   a(); b(); console.log("sync");
   ```
3. Γράψε `sleep(ms)` και δείξε τη διαφορά ανάμεσα σε 3 `await sleep(1000)` στη σειρά (3 δευτερόλεπτα) και σε `Promise.all` με 3 `sleep(1000)` (1 δευτερόλεπτο). Μέτρα με `Date.now()`.
4. Γράψε τη `heavy()` και ένα `setInterval` που τυπώνει «tick» κάθε 200ms. Κάλεσε την `heavy()`: τι παθαίνουν τα ticks;
5. **Bonus:** γράψε `timeout(promise, ms)` που απορρίπτεται με σφάλμα «Timeout» αν το promise δεν τελειώσει σε `ms`. Υπόδειξη: `Promise.race`.

```
node week11/day03/index.ts
```

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 11 – Μέρα 3"`, `git push`.
