# Εβδ. 17 – Μέρα 5: Edge Functions ☁️

Θυμάσαι ότι το token του TMDB είναι μέσα στην app (`EXPO_PUBLIC_`), οπότε μπορεί να το βρει κάποιος; Η σωστή λύση είναι ένας **μικρός server** που κρατάει το μυστικό. Οι **Edge Functions** του Supabase είναι ακριβώς αυτό: functions σε TypeScript που τρέχουν στο cloud, χωρίς να στήσεις server.

## Θεωρία (20')

### 1. Πότε χρειάζεσαι server-side κώδικα
- **Μυστικά κλειδιά** (TMDB, πληρωμές, email, AI APIs) που δεν πρέπει να είναι στην app.
- Λογική που **δεν** εμπιστεύεσαι στο κινητό (π.χ. «δώσε πόντους στον χρήστη»).
- Αποστολή **push notifications** σε άλλους χρήστες (εβδ. 19).
- Webhooks από άλλες υπηρεσίες.

### 2. Στήσιμο (μία φορά)
Χρειάζεσαι το **Supabase CLI**:
```
npx supabase login
```
Στον φάκελο `projects/movies-app`:
```
npx supabase init
```
```
npx supabase link --project-ref ΤΟ_PROJECT_ID
```
```
npx supabase functions new tmdb
```
Δημιουργεί το `supabase/functions/tmdb/index.ts`.

### 3. Η function: ένα «proxy» για το TMDB
```ts
// supabase/functions/tmdb/index.ts
const TMDB_TOKEN = Deno.env.get("TMDB_TOKEN")!;

Deno.serve(async (req) => {
  const { path } = await req.json();               // π.χ. "/movie/1366"

  if (typeof path !== "string" || !path.startsWith("/")) {
    return new Response(JSON.stringify({ error: "Λάθος path" }), { status: 400 });
  }

  const res = await fetch(`https://api.themoviedb.org/3${path}`, {
    headers: { Authorization: `Bearer ${TMDB_TOKEN}` },
  });

  return new Response(await res.text(), {
    status: res.status,
    headers: { "Content-Type": "application/json" },
  });
});
```
Οι Edge Functions τρέχουν σε **Deno** (όχι Node): το `fetch` υπάρχει, και οι μεταβλητές περιβάλλοντος διαβάζονται με `Deno.env.get`.

### 4. Το μυστικό στον server
```
npx supabase secrets set TMDB_TOKEN=eyJ...
```
Το token **δεν** υπάρχει πια πουθενά στην app ή στο repo.

### 5. Deploy
```
npx supabase functions deploy tmdb
```

### 6. Κλήση από την app
```ts
const { data, error } = await supabase.functions.invoke("tmdb", {
  body: { path: `/movie/${id}?language=el-GR` },
});
```
Το `supabase.functions.invoke` στέλνει αυτόματα και το token του συνδεδεμένου χρήστη. Από προεπιλογή, η function δέχεται μόνο αιτήματα με έγκυρο token (δηλαδή από την app σου).

### 7. Τοπική δοκιμή
```
npx supabase functions serve tmdb
```
(Χρειάζεται Docker. Αν δεν το έχεις, κάνε κατευθείαν deploy και δες τα logs στο dashboard: **Edge Functions → tmdb → Logs**.)

### 8. Κόστος
Το δωρεάν πλάνο του Supabase περιλαμβάνει αρκετές κλήσεις Edge Functions τον μήνα για μια app μάθησης.

## Άσκηση (40')

1. Στήσε το Supabase CLI και φτιάξε τη function `tmdb` της θεωρίας.
2. Βάλε το secret και κάνε deploy.
3. Στο `movies-app`, άλλαξε τη function `tmdb()` του `api/tmdb.ts` ώστε να καλεί την Edge Function αντί για το TMDB κατευθείαν. Τα hooks και οι οθόνες **δεν** χρειάζεται να αλλάξουν (αυτό είναι το όφελος της καλής οργάνωσης!).
4. Σβήσε το `EXPO_PUBLIC_TMDB_TOKEN` από το `.env` και από τις μεταβλητές του EAS. Η app πρέπει να δουλεύει κανονικά.
5. Δες τα logs της function στο dashboard ενώ χρησιμοποιείς την app.
6. Πρόσθεσε στη function έναν απλό έλεγχο: επιτρέπει μόνο paths που ξεκινάνε από `/movie`, `/search`, `/trending`. Τα υπόλοιπα παίρνουν 403.
7. **Bonus:** πρόσθεσε στην απάντηση header `Cache-Control: public, max-age=300` για να μην ξαναζητάει τα ίδια δεδομένα συνέχεια.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 17 – Μέρα 5"`, `git push`.
