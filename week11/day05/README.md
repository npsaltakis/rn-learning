# Εβδ. 11 – Μέρα 5: Σφάλματα: custom errors, `AbortController`, retries

Σε πραγματικές συνθήκες το δίκτυο είναι αργό, ασταθές ή πέφτει. Μια επαγγελματική app **χειρίζεται** τα σφάλματα: ακυρώνει ό,τι δεν χρειάζεται, ξαναδοκιμάζει έξυπνα, και λέει στον χρήστη τι έγινε.

## Θεωρία (20')

### 1. Είδη σφαλμάτων
| Είδος | Παράδειγμα | Τι κάνεις |
|---|---|---|
| Δικτύου | χωρίς internet, timeout | «Έλεγξε τη σύνδεσή σου» + κουμπί «Ξανά» |
| HTTP 4xx | 401, 404 | 401: ξανά login. 404: «Δεν βρέθηκε» |
| HTTP 5xx | 500, 503 | ο server έχει πρόβλημα, αξίζει retry |
| Δεδομένων | το API έστειλε κάτι απρόσμενο | Zod, και μήνυμα «κάτι πήγε στραβά» |
| Δικό σου bug | `undefined is not an object` | error boundary (εβδ. 13) |

Η βασική ερώτηση για κάθε σφάλμα: **«Αν ξαναδοκιμάσω, μπορεί να πετύχει;»**
- **Ναι** (προσωρινά): χωρίς σήμα, server που «ζορίζεται» (5xx), timeout. → retry, ή κουμπί «Ξανά».
- **Όχι** (μόνιμα): 404, 401, λάθος δεδομένα, δικό σου bug. → κατάλληλο μήνυμα, **χωρίς** retry.

Και η δεύτερη: **«Τι μπορεί να κάνει ο χρήστης;»** Το μήνυμα πρέπει να του λέει **τι να κάνει**, όχι τι έγινε τεχνικά:

| ❌ Τεχνικό | ✅ Για τον χρήστη |
|---|---|
| `TypeError: Network request failed` | «Δεν υπάρχει σύνδεση. Έλεγξε το internet και ξαναδοκίμασε.» |
| `HTTP 401` | «Η σύνδεσή σου έληξε. Συνδέσου ξανά.» |
| `HTTP 503` | «Ο server έχει πρόβλημα. Δοκίμασε σε λίγο.» |

Το τεχνικό μήνυμα το κρατάς για **σένα** (`console.error`, ή αργότερα στο Sentry, εβδ. 19).

### 2. Ιεραρχία δικών σου σφαλμάτων
```ts
class AppError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}
class NetworkError extends AppError {}
class HttpError extends AppError {
  status: number;
  constructor(status: number, message = `HTTP ${status}`) {
    super(message);
    this.status = status;
  }
}
```
Το «δέντρο» των σφαλμάτων:
```
Error                (της JavaScript)
 └─ AppError         (όλα τα δικά μας)
     ├─ NetworkError (δεν ήρθε απάντηση)
     └─ HttpError    (ήρθε απάντηση, αλλά όχι 2xx) + status
```
Με το `instanceof` ελέγχεις σε όποιο επίπεδο θες: `e instanceof AppError` πιάνει **και** τα δύο παιδιά. Το `new.target.name` δίνει το όνομα της class που έκανε το `new` (π.χ. `"HttpError"`), ώστε να μη γράφεις `this.name = …` σε κάθε παιδί.

Πού τα «πετάς»: σε **ένα** σημείο, ένα δικό σου `request` που τυλίγει το `fetch`:
```ts
export const request = async <T,>(url: string, init?: RequestInit): Promise<T> => {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new NetworkError("Δεν υπάρχει σύνδεση");   // το fetch απέτυχε εντελώς
  }
  if (!res.ok) throw new HttpError(res.status);       // ήρθε απάντηση, αλλά με σφάλμα
  return res.json();
};
```
Όλα τα `api/*.ts` χρησιμοποιούν το `request` αντί για σκέτο `fetch`, και όλη η app μιλάει την ίδια «γλώσσα σφαλμάτων».

### 3. Μήνυμα για τον χρήστη
```ts
const userMessage = (e: unknown): string => {
  if (e instanceof NetworkError) return "Δεν υπάρχει σύνδεση στο internet.";
  if (e instanceof HttpError && e.status === 404) return "Δεν βρέθηκε.";
  if (e instanceof HttpError && e.status >= 500) return "Πρόβλημα στον server. Δοκίμασε αργότερα.";
  return "Κάτι πήγε στραβά.";
};
```
Θυμήσου: στο `catch (e)` το `e` είναι `unknown`. Πρέπει να ελέγξεις τι είναι πριν το χρησιμοποιήσεις.

Γιατί `unknown`; Στη JavaScript μπορείς να κάνεις `throw` **οτιδήποτε**: `throw "ουπς"`, `throw 42`, `throw null`. Η TS δεν μπορεί να ξέρει τι θα έρθει, οπότε σε αναγκάζει να ελέγξεις:
```ts
catch (e) {
  e.message;                               // ❌ η TS: το e είναι unknown
  if (e instanceof Error) e.message;       // ✅ εδώ μέσα ξέρει ότι είναι Error
}
```
Με το TanStack Query, το `userMessage` μπαίνει κατευθείαν στην οθόνη:
```tsx
const { data, error, refetch } = useShows(query);

if (error)
  return (
    <View style={{ alignItems: "center", gap: 12 }}>
      <Text>{userMessage(error)}</Text>
      <AppButton title="Ξανά" onPress={() => refetch()} />
    </View>
  );
```

### 4. `AbortController`: ακύρωση
```ts
const controller = new AbortController();

fetch(url, { signal: controller.signal })
  .then((r) => r.json())
  .catch((e) => {
    if (e.name === "AbortError") return; // το ακυρώσαμε εμείς, δεν είναι σφάλμα
    throw e;
  });

controller.abort(); // ακύρωση
```
Το `AbortController` είναι ένα «τηλεκοντρόλ» με ένα κουμπί: «σταμάτα». Δίνεις το `signal` του στο fetch, και όποτε πατήσεις `abort()`, το fetch σταματάει και πετάει σφάλμα με `name === "AbortError"`.

Πότε το θες:
- Ο χρήστης έφυγε από την οθόνη πριν έρθει η απάντηση: δεν έχει νόημα να περιμένεις.
- Ζωντανή αναζήτηση: γράφει «ro», μετά «roc». Το fetch του «ro» δεν χρειάζεται πια.
- Timeout: ο server αργεί υπερβολικά.

Στο `useEffect` είναι η «σωστή» εκδοχή του `ignore` της εβδ. 4: αντί να αγνοείς την παλιά απάντηση, **ακυρώνεις** το request:
```tsx
useEffect(() => {
  const controller = new AbortController();
  fetch(`…?q=${query}`, { signal: controller.signal })
    .then((r) => r.json())
    .then(setShows)
    .catch((e) => { if (e.name !== "AbortError") setError("Σφάλμα"); });
  return () => controller.abort();   // cleanup: άλλαξε το query ή έφυγε η οθόνη
}, [query]);
```
Timeout σε μία γραμμή:
```ts
fetch(url, { signal: AbortSignal.timeout(5000) }); // ακύρωση μετά από 5 δευτερόλεπτα
```
💡 Το TanStack Query δίνει `signal` στο `queryFn` και ακυρώνει μόνο του όταν δεν χρειάζεται πια το query:
```ts
queryFn: ({ signal }) => fetch(url, { signal }).then((r) => r.json())
```

### 5. Retry με exponential backoff
Αντί να ξαναδοκιμάζεις αμέσως (και να «χτυπάς» έναν server που ήδη δυσκολεύεται), περιμένεις όλο και περισσότερο: 0.5s, 1s, 2s, 4s…
```ts
const retry = async <T,>(fn: () => Promise<T>, tries = 3, base = 500): Promise<T> => {
  for (let i = 0; ; i++) {
    try {
      return await fn();
    } catch (e) {
      const last = i >= tries - 1;
      const retriable = e instanceof NetworkError || (e instanceof HttpError && e.status >= 500);
      if (last || !retriable) throw e;
      await new Promise((r) => setTimeout(r, base * 2 ** i));
    }
  }
};
```
⚠️ **Μην** κάνεις retry σε 4xx: ένα 404 θα είναι 404 και την επόμενη φορά.

Τι γίνεται με `tries = 3`, `base = 500`:
```
προσπάθεια 1 (i=0) → αποτυχία (503) → retriable, όχι τελευταία → περίμενε 500 × 2⁰ = 500 ms
προσπάθεια 2 (i=1) → αποτυχία (503) →                          → περίμενε 500 × 2¹ = 1000 ms
προσπάθεια 3 (i=2) → αποτυχία       → τελευταία → throw (το βλέπει ο χρήστης)
```
Αν οποιαδήποτε προσπάθεια πετύχει, το `return await fn()` βγαίνει αμέσως με το αποτέλεσμα.

- Το `for (let i = 0; ; i++)` (χωρίς συνθήκη) τρέχει «για πάντα». Σταματάει μόνο με `return` (επιτυχία) ή `throw` (τέλος).
- Το `2 ** i` είναι «2 στη δύναμη i»: 1, 2, 4, 8…
- Το `await new Promise((r) => setTimeout(r, ms))` είναι το `sleep` της Μέρας 3.

💡 Το TanStack Query (εβδ. 8) κάνει **ήδη** retry με backoff. Μπορείς να του πεις πότε:
```ts
useQuery({
  …,
  retry: (failureCount, error) =>
    failureCount < 3 && !(error instanceof HttpError && error.status < 500),
});
```

### 6. `Promise.allSettled`
Όταν θες τα αποτελέσματα **όλων**, ακόμα κι αν κάποια αποτύχουν:
```ts
const results = await Promise.allSettled([getMovie(1), getMovie(2), getMovie(999)]);
results.forEach((r) => {
  if (r.status === "fulfilled") console.log(r.value.title);
  else console.log("Απέτυχε:", r.reason.message);
});
```
Σύγκριση με τα άλλα:

| | Τι επιστρέφει | Αν ένα αποτύχει |
|---|---|---|
| `Promise.all([…])` | πίνακα με τις τιμές | **όλο** αποτυγχάνει αμέσως (χάνεις και τα επιτυχημένα) |
| `Promise.allSettled([…])` | πίνακα από `{ status, value }` / `{ status, reason }` | τίποτα: παίρνεις για καθένα τι έγινε |
| `Promise.race([…])` | το **πρώτο** που τελειώνει (επιτυχία ή αποτυχία) | εξαρτάται ποιο τελείωσε πρώτο |
| `Promise.any([…])` | το πρώτο που **πετυχαίνει** | αποτυγχάνει μόνο αν αποτύχουν όλα |

Κανόνας: `all` όταν τα χρειάζεσαι **όλα** για να συνεχίσεις (π.χ. ταινία + ηθοποιοί για μια οθόνη). `allSettled` όταν κάθε ένα αξίζει μόνο του (π.χ. 10 αγαπημένα: δείξε τα 9 που ήρθαν).

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `catch (e) { e.message }` | σφάλμα TS: `unknown` | `if (e instanceof Error)` |
| retry σε 404 / 401 | χάσιμο χρόνου, ίδιο αποτέλεσμα | retry μόνο σε δίκτυο / 5xx |
| retry χωρίς αναμονή | «χτυπάς» έναν server που ήδη δυσκολεύεται | backoff |
| `AbortError` ως κανονικό σφάλμα | κόκκινο μήνυμα που δεν έπρεπε | αγνόησέ το |
| τεχνικό μήνυμα στον χρήστη | δεν καταλαβαίνει τι να κάνει | `userMessage(e)` |
| `Promise.all` όταν ένα αποτυχημένο δεν πειράζει | χάνονται όλα | `allSettled` |

## Άσκηση (40')

Στο `week11/day05/index.ts`:

1. Φτιάξε τις κλάσεις `AppError`, `NetworkError`, `HttpError`.
2. Γράψε `fetchJson<T>(url, { timeoutMs })` που:
   - χρησιμοποιεί `AbortSignal.timeout`
   - μετατρέπει σφάλματα δικτύου σε `NetworkError` (το `fetch` πετάει `TypeError` όταν δεν υπάρχει σύνδεση)
   - πετάει `HttpError` όταν `!res.ok`
3. Γράψε την `retry` και τύλιξε μια κλήση στο TVmaze. Βάλε `console.log` σε κάθε προσπάθεια.
4. Δοκίμασε: σωστό URL, URL με 404 (πρέπει να **μην** κάνει retry), και ένα domain που δεν υπάρχει (πρέπει να κάνει retry).
5. Με `Promise.allSettled`, φέρε τις σειρές `1`, `2` και `99999999` (`https://api.tvmaze.com/shows/ID`) και τύπωσε ποιες πέτυχαν.
6. **Bonus:** γράψε `userMessage(e)` και τύπωσε το φιλικό μήνυμα σε κάθε περίπτωση του βήματος 4.

```
node week11/day05/index.ts
```

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 11 – Μέρα 5"`, `git push`.
