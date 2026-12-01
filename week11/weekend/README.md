# Εβδ. 11 – Σαββατοκύριακο: Ένα μικρό cache με expiry 🗃️

Φτιάχνεις μόνος σου μια μικρή εκδοχή αυτού που κάνει το TanStack Query από κάτω: ένα cache για κλήσεις API. Ενώνει closures, `Map`, async, σφάλματα και retries.

**Χρόνος:** 1 ώρα.

🧭 Κόλλησες; Δες τον [οδηγό βημάτων](guide.html), με hints χωρίς έτοιμο κώδικα.

## Τι φτιάχνεις
```ts
const cache = createCache({ ttlMs: 30_000 });

await cache.get("show:1", () => fetchJson("https://api.tvmaze.com/shows/1")); // fetch
await cache.get("show:1", () => fetchJson("https://api.tvmaze.com/shows/1")); // από το cache, ακαριαία
cache.invalidate("show:1");                                                  // σβήσε το
cache.stats(); // { hits: 1, misses: 1, size: 0 }
```

## Βήματα

Στον φάκελο `week11/weekend/`:

1. **`cache.ts`:** `createCache({ ttlMs })` με closure. Μέσα, ένα `Map<string, { value: unknown; expires: number }>`.
2. **`get<T>(key, loader)`:**
   - αν υπάρχει και δεν έχει λήξει (`Date.now() < expires`): επιστρέφει την τιμή (**hit**)
   - αλλιώς: καλεί τον `loader`, αποθηκεύει το αποτέλεσμα με νέο `expires` και το επιστρέφει (**miss**)
3. **`invalidate(key)`** και **`clear()`**.
4. **`stats()`:** hits, misses, πόσα κλειδιά έχει.
5. **Χωρίς διπλές κλήσεις:** αν καλέσεις `get("show:1")` δύο φορές **ταυτόχρονα** (με `Promise.all`), πρέπει να γίνει **ένα** fetch. Υπόδειξη: αποθήκευσε στο Map το **Promise** αμέσως, όχι την τιμή όταν έρθει.
6. **Σφάλματα:** αν ο loader αποτύχει, **μην** κρατάς το σφάλμα στο cache. Σβήσε το κλειδί, ώστε η επόμενη κλήση να ξαναδοκιμάσει.
7. **`index.ts`:** δοκίμασε όλα τα παραπάνω με το `fetchJson` και το `retry` της Παρασκευής, και τύπωσε τα `stats()` στο τέλος.
8. **Bonus:** παράμετρος `maxSize`: όταν γεμίσει, σβήνει το **παλιότερο** κλειδί. Υπόδειξη: το `Map` θυμάται τη σειρά εισαγωγής, οπότε το `map.keys().next().value` είναι το πρώτο.

```
node week11/weekend/index.ts
```

## Κλείσιμο
Τσέκαρε «Το ολοκλήρωσα» στη σελίδα του Σ/Κ και κάνε `git add .`, `git commit -m "Εβδ. 11 – Cache"`, `git push`.
