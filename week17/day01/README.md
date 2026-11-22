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

## Άσκηση (40')

1. Τρέξε τα SQL στο **SQL Editor** του Supabase. Έλεγξε στο **Table Editor** ότι φαίνονται οι σχέσεις.
2. Μετά την εγγραφή στο `movies-app`, φτιάξε αυτόματα profile με `username` (π.χ. το κομμάτι του email πριν το @). Στην Πέμπτη θα το κάνουμε με trigger.
3. Στις λεπτομέρειες ταινίας, ενότητα «Κριτικές»: λίστα με avatar, username, ★, κείμενο, ημερομηνία (join).
4. Φόρμα «Γράψε κριτική» (React Hook Form + Zod: rating 1–5, κείμενο έως 1000) με `upsert`. Αν έχεις ήδη γράψει, η φόρμα ανοίγει με την κριτική σου για επεξεργασία.
5. Κουμπί διαγραφής **μόνο** στη δική σου κριτική. Δοκίμασε από τον δεύτερο λογαριασμό ότι δεν μπορείς να σβήσεις ξένη (ακόμα κι αν «ξεκλειδώσεις» το κουμπί, η RLS σε σταματάει).
6. Ξαναβγάλε τους τύπους (`supabase gen types`) για να έχεις τους νέους πίνακες.
7. **Bonus:** δείξε «Χ κριτικές» δίπλα στον τίτλο με `count: "exact", head: true`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 17 – Μέρα 1"`, `git push`.
