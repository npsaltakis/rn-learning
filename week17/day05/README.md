# Εβδ. 17 – Μέρα 5: Edge Functions ☁️

Θυμάσαι ότι το token του TMDB είναι μέσα στην app (`EXPO_PUBLIC_`), οπότε μπορεί να το βρει κάποιος; Η σωστή λύση είναι ένας **μικρός server** που κρατάει το μυστικό. Οι **Edge Functions** του Supabase είναι ακριβώς αυτό: functions σε TypeScript που τρέχουν στο cloud, χωρίς να στήσεις server.

## Θεωρία (20')

### 1. Πότε χρειάζεσαι server-side κώδικα
- **Μυστικά κλειδιά** (TMDB, πληρωμές, email, AI APIs) που δεν πρέπει να είναι στην app.
- Λογική που **δεν** εμπιστεύεσαι στο κινητό (π.χ. «δώσε πόντους στον χρήστη»).
- Αποστολή **push notifications** σε άλλους χρήστες (εβδ. 19).
- Webhooks από άλλες υπηρεσίες.

Θυμήσου την εβδ. 16: **ό,τι είναι μέσα στην app, το βρίσκει όποιος την έχει**. Μέχρι τώρα το TMDB token ήταν σε `EXPO_PUBLIC_TMDB_TOKEN`, άρα μέσα στην app. Κάποιος θα μπορούσε να το «βγάλει» και να το χρησιμοποιεί για δικούς του σκοπούς, με **δικό σου** λογαριασμό. Με ένα δωρεάν API δεν είναι τραγικό. Με ένα AI API ή πληρωμές, θα ήταν πολύ ακριβό.

Η Edge Function είναι ένας **μικρός server**, χωρίς να στήσεις server:
```
πριν:   app (με το token μέσα) ─────────────────────────────▶ TMDB
μετά:   app (χωρίς token) ──▶ Edge Function (token στον server) ──▶ TMDB
                               └─ ελέγχει ποιος ρωτάει, τι ρωτάει
```
Η app ζητάει από τη function «φέρε μου το /movie/1366», και η function, που έχει το μυστικό, το ζητάει από το TMDB και επιστρέφει το αποτέλεσμα. Λέγεται **proxy** («ενδιάμεσος»).

«Edge» σημαίνει ότι τρέχει σε servers σε πολλά σημεία του κόσμου, κοντά στον χρήστη, οπότε απαντάει γρήγορα.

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

Τι κάνει, βήμα-βήμα:
```
1. Deno.serve(async (req) => …)   «για κάθε αίτημα που έρχεται, τρέξε αυτό»
2. await req.json()               διάβασε το σώμα: { path: "/movie/1366" }
3. έλεγχος                        είναι string που ξεκινάει με «/»; αλλιώς 400 (Bad Request)
4. fetch στο TMDB                 με το token, που υπάρχει ΜΟΝΟ εδώ
5. new Response(…)                γύρνα στην app ό,τι απάντησε το TMDB, με το ίδιο status
```
Είναι σαν το `request` της εβδ. 11, αλλά από την **άλλη** πλευρά: τώρα **εσύ** είσαι ο server που απαντάει. Το `Request` (εισερχόμενο) και το `Response` (εξερχόμενο) είναι τα ίδια objects που ξέρεις από το `fetch`.

Ο έλεγχος του βήματος 3 είναι σημαντικός: η function είναι δημόσια διεύθυνση στο internet. **Ποτέ** μην εμπιστεύεσαι ό,τι σου στέλνουν (ίδια λογική με το RLS και το Zod). Για αυστηρότερο έλεγχο, μπορείς να επιτρέπεις μόνο συγκεκριμένα paths:
```ts
const allowed = /^\/(movie|search\/movie|tv)\b/;
if (!allowed.test(path)) return new Response(JSON.stringify({ error: "Δεν επιτρέπεται" }), { status: 403 });
```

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

### 9. Πώς αλλάζει η app
Οι functions του `api/` αλλάζουν **μόνο** εσωτερικά. Οι οθόνες και τα hooks μένουν ίδια (θυμάσαι τον χωρισμό `api/` και `hooks/` της εβδ. 8;):
```ts
// api/tmdb.ts, πριν
const res = await fetch(`https://api.themoviedb.org/3/movie/${id}`, {
  headers: { Authorization: `Bearer ${process.env.EXPO_PUBLIC_TMDB_TOKEN}` },
});

// api/tmdb.ts, μετά
const { data, error } = await supabase.functions.invoke("tmdb", { body: { path: `/movie/${id}` } });
if (error) throw error;
return data;
```
Και μην ξεχάσεις: **σβήσε** το `EXPO_PUBLIC_TMDB_TOKEN` από το `.env` και από τις μεταβλητές του EAS (εβδ. 10), και φτιάξε νέο token στο TMDB (το παλιό μπορεί να υπάρχει σε παλιά builds).

### 10. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `process.env…` μέσα στη function | `undefined` (είναι Deno) | `Deno.env.get("…")` |
| ξεχνάς `supabase secrets set` | η function δεν έχει το token | `npx supabase secrets set …` |
| function χωρίς έλεγχο εισόδου | γίνεται «ανοιχτό proxy» για οποιονδήποτε | έλεγξε `path`, επίτρεψε μόνο ό,τι χρειάζεται |
| άλλαξες τον κώδικα, ίδια συμπεριφορά | δεν έκανες deploy | `npx supabase functions deploy …` |
| το token μένει και στην app | το μυστικό είναι ακόμα «έξω» | σβήσ' το και ανανέωσέ το |
| `fetch` απευθείας στη function χωρίς token | 401 | `supabase.functions.invoke` |

## Άσκηση (40')

1. Στήσε το Supabase CLI και φτιάξε τη function `tmdb` της θεωρίας.
2. Βάλε το secret και κάνε deploy.
3. Στο `movies-app`, άλλαξε τη function `tmdb()` του `api/tmdb.ts` ώστε να καλεί την Edge Function αντί για το TMDB κατευθείαν. Τα hooks και οι οθόνες **δεν** χρειάζεται να αλλάξουν (αυτό είναι το όφελος της καλής οργάνωσης!).
4. Σβήσε το `EXPO_PUBLIC_TMDB_TOKEN` από το `.env` και από τις μεταβλητές του EAS. Η app πρέπει να δουλεύει κανονικά.
5. Δες τα logs της function στο dashboard ενώ χρησιμοποιείς την app.
6. Πρόσθεσε στη function έναν απλό έλεγχο: επιτρέπει μόνο paths που ξεκινάνε από `/movie`, `/search`, `/trending`. Τα υπόλοιπα παίρνουν 403.
7. **Bonus:** πρόσθεσε στην απάντηση header `Cache-Control: public, max-age=300` για να μην ξαναζητάει τα ίδια δεδομένα συνέχεια.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 17 – Μέρα 5"`, `git push`.
