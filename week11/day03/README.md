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

Μια εικόνα: η JavaScript είναι **ένας** μάγειρας σε μια κουζίνα (ένα νήμα). Μπορεί να κάνει **ένα** πράγμα τη φορά.
- **Call stack** = αυτό που μαγειρεύει τώρα. Δεν το αφήνει στη μέση.
- **APIs** = ο φούρνος και το πλυντήριο: δουλεύουν μόνα τους, ενώ ο μάγειρας κάνει άλλα. Όταν τελειώσουν, «χτυπάνε κουδούνι».
- **Microtasks** = τα **επείγοντα** χαρτάκια: «μόλις τελειώσεις αυτό που κάνεις, κάνε κι αυτό».
- **Tasks** = η κανονική **ουρά** παραγγελιών.

```
          ┌──────────────┐
          │  Call stack  │ ← τρέχει ΤΩΡΑ
          └──────┬───────┘
                 │ άδειασε;
                 ▼
   ┌──────────────────────────┐
   │ Microtasks (Promises)    │ ← ΟΛΑ, μέχρι να αδειάσει
   └──────────┬───────────────┘
              ▼
   ┌──────────────────────────┐
   │ Tasks (setTimeout, events)│ ← ΕΝΑ, και πάλι από πάνω
   └──────────────────────────┘
        ▲
   APIs (timers, δίκτυο) βάζουν εδώ callbacks όταν τελειώσουν
```

### 3. Ο κανόνας του event loop
1. Τρέξε όλο τον κώδικα που είναι στο call stack.
2. Όταν αδειάσει, τρέξε **όλα** τα microtasks.
3. Μετά πάρε **ένα** task από την ουρά και ξεκίνα από την αρχή.

Στο κουίζ:
- `1` και `4` είναι στο stack, άρα πρώτα.
- Το `then` (3) είναι microtask, άρα αμέσως μετά.
- Το `setTimeout` (2) είναι task, άρα τελευταίο, **ακόμα και με 0 ms**.

Βήμα-βήμα:

| Βήμα | Stack | Microtasks | Tasks | Τυπώθηκε |
|---|---|---|---|---|
| `console.log("1")` | τρέχει | — | — | 1 |
| `setTimeout(…, 0)` | ο timer πάει στα APIs | — | (σε 0 ms) `log 2` | 1 |
| `Promise…then(…)` | — | `log 3` | `log 2` | 1 |
| `console.log("4")` | τρέχει | `log 3` | `log 2` | 1 4 |
| το stack άδειασε → microtasks | — | ~~`log 3`~~ | `log 2` | 1 4 3 |
| ένα task | — | — | ~~`log 2`~~ | 1 4 3 2 |

Το «0 ms» του `setTimeout` σημαίνει «**τουλάχιστον** 0 ms»: δεν πηδάει την ουρά. Περιμένει να τελειώσουν όλα όσα είναι μπροστά του.

Ένα πιο δύσκολο, για εξάσκηση:
```ts
setTimeout(() => console.log("A"), 0);
Promise.resolve().then(() => {
  console.log("B");
  setTimeout(() => console.log("C"), 0);
  Promise.resolve().then(() => console.log("D"));
});
console.log("E");
```
<details>
<summary>Απάντηση</summary>

**E, B, D, A, C**. Το `E` είναι στο stack. Μετά τα microtasks: `B`, που προσθέτει το `D` (microtask: τρέχει πριν φύγουμε από τα microtasks) και το `C` (task: στο τέλος της ουράς, **μετά** το `A`).
</details>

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
Το `await` «χωρίζει» την async function στα δύο: ό,τι είναι **πριν** τρέχει αμέσως, ό,τι είναι **μετά** μπαίνει στην ουρά και περιμένει να αδειάσει το stack. Γι' αυτό το `C` προλαβαίνει το `B`.

Το ίδιο συμβαίνει με το fetch, μόνο που εκεί η αναμονή είναι πραγματική (δίκτυο):
```ts
const load = async () => {
  console.log("ξεκινάω");
  const res = await fetch(url);     // ← εδώ η load «παραμερίζει»
  console.log("ήρθε!");             // ← τρέχει όταν έρθει η απάντηση
};
load();
console.log("η app συνεχίζει");
// ξεκινάω → η app συνεχίζει → … (δίκτυο) … → ήρθε!
```
Όσο περιμένει το δίκτυο, ο «μάγειρας» είναι **ελεύθερος**: η app απαντάει σε πατήματα, κάνει scroll κ.λπ. Αυτό είναι όλο το νόημα του ασύγχρονου κώδικα.

Το ίδιο εξηγεί και ένα κλασικό λάθος:
```ts
let movies: Movie[] = [];
fetchMovies().then((data) => { movies = data; });
console.log(movies.length);   // 0! το then δεν έχει τρέξει ακόμα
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

Γιατί «παγώνει»: όσο ο μάγειρας είναι απασχολημένος με το `while`, **κανένα** task δεν τρέχει. Ούτε το πάτημα του κουμπιού, ούτε το scroll, ούτε το επόμενο καρέ ενός animation. Τα κινητά ζωγραφίζουν 60 καρέ το δευτερόλεπτο, δηλαδή ένα κάθε ~16 ms. Οτιδήποτε κρατάει το νήμα πάνω από 16 ms φαίνεται ως «κόλλημα».

Σπάσιμο σε κομμάτια, ώστε ανάμεσα να «αναπνέει» η app:
```ts
const processInChunks = async <T,>(items: T[], fn: (item: T) => void, size = 500) => {
  for (let i = 0; i < items.length; i += size) {
    items.slice(i, i + size).forEach(fn);
    await new Promise((r) => setTimeout(r, 0));   // δώσε σειρά στα tasks (πατήματα, ζωγραφική)
  }
};
```
Το `await new Promise((r) => setTimeout(r, 0))` σημαίνει «σταμάτα, μπες στο τέλος της ουράς, και συνέχισε όταν έρθει η σειρά σου». Στο μεταξύ τρέχουν όσα περίμεναν.

⚠️ Ένα `await` σε Promise που είναι **ήδη** έτοιμο (π.χ. `await null`) **δεν** αρκεί: γίνεται microtask, και τα microtasks τρέχουν **πριν** τα tasks. Γι' αυτό χρειάζεται `setTimeout`.

### 6. Χρήσιμα εργαλεία χρόνου
```ts
const id = setTimeout(fn, 1000);  clearTimeout(id);
const id2 = setInterval(fn, 1000); clearInterval(id2);
queueMicrotask(() => console.log("microtask"));
```
Ένα «sleep» που θα χρησιμοποιείς συχνά σε δοκιμές:
```ts
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

await sleep(1000);   // περίμενε 1 δευτερόλεπτο, χωρίς να μπλοκάρεις την app
```
Και ένα **debounce**: «τρέξε μόνο αφού σταματήσει ο χρήστης να γράφει για 300 ms». Είναι closure (Μέρα 1) + timers:
```ts
const debounce = <A extends unknown[]>(fn: (...args: A) => void, ms: number) => {
  let id: ReturnType<typeof setTimeout> | undefined;
  return (...args: A) => {
    clearTimeout(id);                          // ακύρωσε την προηγούμενη αναμονή
    id = setTimeout(() => fn(...args), ms);    // ξεκίνα καινούρια
  };
};

const search = debounce((q: string) => console.log("ψάχνω", q), 300);
search("r"); search("ro"); search("roc");      // τυπώνει ΜΟΝΟ «ψάχνω roc»
```
Χρήσιμο στη ζωντανή αναζήτηση: αντί για fetch σε κάθε πλήκτρο, ένα fetch όταν ο χρήστης κάνει παύση.

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| χρησιμοποιείς δεδομένα αμέσως μετά το `.then(…)` | δεν έχουν έρθει ακόμα | μέσα στο `.then` ή μετά από `await` |
| `setTimeout(fn, 0)` για «αμέσως» | τρέχει μετά από όλα τα microtasks και tasks που περιμένουν | αν θες «αμέσως», κάλεσέ τη |
| βαρύς υπολογισμός σε handler | η app παγώνει | κομμάτια, server, ή υπολογισμός μία φορά |
| ξεχνάς `clearInterval` | ο timer τρέχει για πάντα | cleanup στο `useEffect` |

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
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 11 – Μέρα 3"`, `git push`.
