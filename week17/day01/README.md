# Εβδ. 17 – Μέρα 1: Σχέσεις πινάκων και joins 🗄️

Μέχρι τώρα κάθε πίνακας στο Supabase ήταν «μόνος του». Οι πραγματικές βάσεις έχουν **σχέσεις**: ένας χρήστης έχει πολλές κριτικές, μια λίστα έχει πολλές ταινίες. Αυτή την εβδομάδα χτίζουμε ένα κοινωνικό κομμάτι: **κριτικές ταινιών**.

## Θεωρία (20')

### 1. Το μοντέλο
```
profiles                 reviews                     
─────────               ─────────────────           
id (uuid) ◄──────────── user_id (uuid)              
username                 movie_id (int8)             
avatar_url               rating (int2, 1–5)          
                         body (text)                 
                         created_at                  
```
- Ένα **profile** έχει **πολλές** reviews (one-to-many).
- Το `reviews.user_id` είναι **foreign key** προς το `profiles.id`.

Γιατί δύο πίνακες και όχι ένας; Αν σε κάθε κριτική έγραφες και το username και το avatar του συγγραφέα:
```
reviews (ΧΩΡΙΣ σχέση)
│ movie │ rating │ username │ avatar_url        │
│ Rocky │ 5      │ nikos    │ https://…/a1.jpg  │
│ Alien │ 4      │ nikos    │ https://…/a1.jpg  │   ← το ίδιο, ξανά και ξανά
│ Jaws  │ 3      │ nikos    │ https://…/a1.jpg  │
```
Αν ο Νίκος αλλάξει avatar, πρέπει να αλλάξεις **κάθε** κριτική του. Αν ξεχάσεις μία, τα δεδομένα «διαφωνούν». Με σχέση, το avatar υπάρχει σε **ένα** σημείο, και κάθε κριτική απλώς **δείχνει** στον συγγραφέα της με το `user_id`. Είναι ο κανόνας «μία πηγή αλήθειας» της εβδ. 4, για τη βάση.

Το **foreign key** είναι η «υπόσχεση» της βάσης: δεν σε αφήνει να γράψεις κριτική με `user_id` που δεν υπάρχει στο `profiles`.

Τα τρία είδη σχέσεων:

| Σχέση | Παράδειγμα | Πώς γίνεται |
|---|---|---|
| one-to-one | χρήστης ↔ profile | ίδιο `id` και στους δύο |
| one-to-many | profile → πολλές κριτικές | foreign key στο «πολλά» (`reviews.user_id`) |
| many-to-many | χρήστες ↔ ταινίες (αγαπημένα) | ενδιάμεσος πίνακας (`favorites` με `user_id` + `movie_id`) |

### 2. Πίνακας `profiles`
Το Supabase έχει τους χρήστες στο `auth.users`, που δεν το βλέπει η app. Γι' αυτό φτιάχνουμε δημόσιο πίνακα `profiles`, με το ίδιο `id`:
```sql
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  avatar_url text,
  created_at timestamptz default now()
);
alter table profiles enable row level security;

create policy "Όλοι βλέπουν τα προφίλ" on profiles for select using (true);
create policy "Αλλάζω το δικό μου" on profiles for update using (auth.uid() = id);
create policy "Φτιάχνω το δικό μου" on profiles for insert with check (auth.uid() = id);
```
Το `on delete cascade` σημαίνει: αν σβηστεί ο χρήστης, σβήνεται και το profile του.

### 3. Πίνακας `reviews`
```sql
create table reviews (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references profiles(id) on delete cascade,
  movie_id bigint not null,
  rating smallint not null check (rating between 1 and 5),
  body text check (char_length(body) <= 1000),
  created_at timestamptz default now(),
  unique (user_id, movie_id)          -- μία κριτική ανά χρήστη ανά ταινία
);
alter table reviews enable row level security;

create policy "Όλοι διαβάζουν" on reviews for select using (true);
create policy "Γράφω τις δικές μου" on reviews for insert with check (auth.uid() = user_id);
create policy "Αλλάζω τις δικές μου" on reviews for update using (auth.uid() = user_id);
create policy "Σβήνω τις δικές μου" on reviews for delete using (auth.uid() = user_id);
```
Τα `check` είναι κανόνες που επιβάλλει η **βάση**: ακόμα κι αν η app έχει bug, δεν μπαίνει rating 7.

Γραμμή-γραμμή:

| SQL | Σημαίνει |
|---|---|
| `bigint generated always as identity primary key` | αριθμός που ανεβαίνει μόνος του (1, 2, 3…), μοναδικός |
| `uuid not null default auth.uid()` | το id του συνδεδεμένου χρήστη, αν δεν το στείλεις |
| `references profiles(id) on delete cascade` | foreign key: σβήνεται ο χρήστης → σβήνονται και οι κριτικές του |
| `check (rating between 1 and 5)` | μόνο 1–5 |
| `check (char_length(body) <= 1000)` | έως 1000 χαρακτήρες |
| `unique (user_id, movie_id)` | ο **συνδυασμός** δεν επαναλαμβάνεται |

Είναι το Zod της εβδ. 8, αλλά μέσα στη βάση. Κάνεις τον έλεγχο **και** στη φόρμα (για να δει γρήγορα ο χρήστης τι φταίει) **και** στη βάση (για να είσαι σίγουρος, γιατί την app μπορεί να την παρακάμψει κάποιος).

### 4. Joins με το Supabase
Επειδή υπάρχει foreign key, το Supabase καταλαβαίνει τη σχέση μόνο του:
```ts
const { data } = await supabase
  .from("reviews")
  .select("id, rating, body, created_at, author:profiles(username, avatar_url)")
  .eq("movie_id", movieId)
  .order("created_at", { ascending: false });

// data[0].author.username ✅
```
Το `author:` είναι ψευδώνυμο: το πεδίο θα λέγεται `author` αντί για `profiles`.

Και αντίστροφα: ένα profile με όλες τις κριτικές του:
```ts
supabase.from("profiles").select("username, reviews(movie_id, rating)").eq("id", userId).single();
```
Τι επιστρέφει: όχι «επίπεδες» γραμμές, αλλά **φωλιασμένα objects**, έτοιμα για το UI:
```ts
[
  {
    id: 7, rating: 5, body: "Κλασική!", created_at: "…",
    author: { username: "nikos", avatar_url: "https://…" },   // ← από τον πίνακα profiles
  },
  …
]
```
```tsx
<Text>{review.author.username}</Text>
<Image source={{ uri: review.author.avatar_url }} />
```
Αυτό που στη SQL λέγεται **join** («ένωσε τις γραμμές δύο πινάκων εκεί που ταιριάζει το `user_id` με το `id`»), στο Supabase γράφεται απλώς με το όνομα του πίνακα μέσα στο `select`. Το Supabase καταλαβαίνει **από το foreign key** πώς ενώνονται.

Το `.single()` λέει «περιμένω **ένα** αποτέλεσμα, όχι πίνακα». Αν βρει 0 ή πολλά, επιστρέφει σφάλμα. Για «ίσως 0», υπάρχει το `.maybeSingle()`.

### 5. Μέτρηση και μέσος όρος
```ts
const { count } = await supabase
  .from("reviews")
  .select("*", { count: "exact", head: true })   // μόνο το πλήθος, χωρίς δεδομένα
  .eq("movie_id", movieId);
```
Για μέσο όρο, η καλύτερη λύση είναι μια SQL function (Πέμπτη).

### 6. Upsert: «φτιάξε ή ενημέρωσε»
```ts
await supabase.from("reviews").upsert(
  { movie_id: movieId, rating, body },
  { onConflict: "user_id,movie_id" }
);
```
Αν ο χρήστης έχει ήδη γράψει κριτική για αυτή την ταινία, την ενημερώνει αντί να βγάλει σφάλμα.

```
1η φορά: upsert({ movie_id: 1366, rating: 4 }) → δεν υπάρχει (nikos, 1366) → INSERT
2η φορά: upsert({ movie_id: 1366, rating: 5 }) → υπάρχει (nikos, 1366)    → UPDATE rating = 5
```
Δουλεύει **μόνο** χάρη στο `unique (user_id, movie_id)`: το `onConflict` λέει «αν συγκρουστείς σε **αυτόν** τον κανόνα, κάνε ενημέρωση». Η φόρμα «Η κριτική μου» γίνεται έτσι μία, για «νέα» και «αλλαγή».

⚠️ Το upsert θέλει policies και για `insert` **και** για `update`.

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| username σε κάθε κριτική | αλλάζει σε ένα σημείο, «διαφωνεί» στα άλλα | `user_id` + join |
| join χωρίς foreign key | «Could not find a relationship» | `references profiles(id)` |
| έλεγχοι μόνο στην app | λάθος δεδομένα από bug / άλλο client | `check` στη βάση **και** Zod στη φόρμα |
| `upsert` χωρίς `unique` | πάντα νέα γραμμή | `unique (user_id, movie_id)` |
| `.single()` όταν μπορεί να είναι 0 | σφάλμα | `.maybeSingle()` |
| ξεχνάς RLS σε νέο πίνακα | ή όλοι βλέπουν τα πάντα, ή κανείς τίποτα | `enable row level security` + policies |

## Άσκηση (40')

1. Τρέξε τα SQL στο **SQL Editor** του Supabase. Έλεγξε στο **Table Editor** ότι φαίνονται οι σχέσεις.
2. Μετά την εγγραφή στο `movies-app`, φτιάξε αυτόματα profile με `username` (π.χ. το κομμάτι του email πριν το @). Στην Πέμπτη θα το κάνουμε με trigger.
3. Στις λεπτομέρειες ταινίας, ενότητα «Κριτικές»: λίστα με avatar, username, ★, κείμενο, ημερομηνία (join).
4. Φόρμα «Γράψε κριτική» (React Hook Form + Zod: rating 1–5, κείμενο έως 1000) με `upsert`. Αν έχεις ήδη γράψει, η φόρμα ανοίγει με την κριτική σου για επεξεργασία.
5. Κουμπί διαγραφής **μόνο** στη δική σου κριτική. Δοκίμασε από τον δεύτερο λογαριασμό ότι δεν μπορείς να σβήσεις ξένη (ακόμα κι αν «ξεκλειδώσεις» το κουμπί, η RLS σε σταματάει).
6. Ξαναβγάλε τους τύπους (`supabase gen types`) για να έχεις τους νέους πίνακες.
7. **Bonus:** δείξε «Χ κριτικές» δίπλα στον τίτλο με `count: "exact", head: true`.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 17 – Μέρα 1"`, `git push`.
