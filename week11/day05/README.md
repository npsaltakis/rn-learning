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

### 6. `Promise.allSettled`
Όταν θες τα αποτελέσματα **όλων**, ακόμα κι αν κάποια αποτύχουν:
```ts
const results = await Promise.allSettled([getMovie(1), getMovie(2), getMovie(999)]);
results.forEach((r) => {
  if (r.status === "fulfilled") console.log(r.value.title);
  else console.log("Απέτυχε:", r.reason.message);
});
```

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
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 11 – Μέρα 5"`, `git push`.
