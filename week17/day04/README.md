# Εβδ. 17 – Μέρα 4: SQL functions (RPC) και triggers ⚙️

Κάποια πράγματα γίνονται καλύτερα **μέσα στη βάση**: υπολογισμοί σε χιλιάδες γραμμές, ενέργειες που πρέπει να γίνονται **πάντα** (όποια app κι αν αλλάξει τα δεδομένα), λογική που δεν θες να εμπιστευτείς στο κινητό.

## Θεωρία (20')

### 1. SQL function: υπολογισμός στον server
Μέσος όρος και πλήθος κριτικών για μια ταινία:
```sql
create or replace function movie_rating(p_movie_id bigint)
returns table (avg_rating numeric, review_count bigint)
language sql
stable
as $$
  select round(avg(rating)::numeric, 1), count(*)
  from reviews
  where movie_id = p_movie_id;
$$;
```
Από την app, με **RPC** (remote procedure call):
```ts
const { data, error } = await supabase.rpc("movie_rating", { p_movie_id: movieId });
// data: [{ avg_rating: 4.2, review_count: 17 }]
```
Αντί να φέρεις 1.000 κριτικές για να βγάλεις μέσο όρο στο κινητό, φέρνεις **έναν αριθμό**.

Είναι μια function, όπως αυτές που γράφεις σε TypeScript, αλλά ζει και τρέχει **μέσα στη βάση**:

| TypeScript | SQL |
|---|---|
| `const movieRating = (movieId: number) => …` | `create function movie_rating(p_movie_id bigint)` |
| `: { avg: number; count: number }[]` | `returns table (avg_rating numeric, review_count bigint)` |
| το σώμα της function | ό,τι είναι ανάμεσα στα `$$ … $$` |

- Το `p_` στο `p_movie_id` είναι απλή συνήθεια («parameter»), για να μη μπερδεύεται με τη στήλη `movie_id`.
- **`stable`** σημαίνει «μόνο διαβάζει, δεν αλλάζει τίποτα». Βοηθάει τη βάση να το βελτιστοποιήσει.
- `create or replace`: αν υπάρχει ήδη, την αντικαθιστά. Μπορείς να την ξανατρέξεις όσες φορές θες όσο τη διορθώνεις.

```
χωρίς RPC:  app ← 1.000 κριτικές (≈ 200 KB) ← βάση     → reduce στο κινητό
με RPC:     app ← { avg_rating: 4.2, review_count: 17 } ← βάση (υπολόγισε εκεί)
```
Η βάση είναι φτιαγμένη για τέτοιους υπολογισμούς (`avg`, `count`, `group by`) και τους κάνει πολύ πιο γρήγορα, χωρίς να στέλνει τα δεδομένα στο δίκτυο.

Στο TanStack Query, όπως κάθε άλλο query:
```ts
export const useMovieRating = (movieId: number) =>
  useQuery({
    queryKey: ["movieRating", movieId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("movie_rating", { p_movie_id: movieId });
      if (error) throw error;
      return data[0];   // returns table → πίνακας, εδώ μία γραμμή
    },
  });
```

### 2. Top ταινίες της κοινότητας
```sql
create or replace function top_movies(p_limit int default 10)
returns table (movie_id bigint, avg_rating numeric, review_count bigint)
language sql stable
as $$
  select movie_id, round(avg(rating)::numeric, 1), count(*)
  from reviews
  group by movie_id
  having count(*) >= 2
  order by avg(rating) desc, count(*) desc
  limit p_limit;
$$;
```
Διάβασέ το με τη σειρά που «σκέφτεται» η βάση:
```
from reviews                     πάρε όλες τις κριτικές
group by movie_id                μάζεψέ τες σε ομάδες, μία ανά ταινία   (σαν το groupBy της εβδ. 12)
select avg(rating), count(*)     για κάθε ομάδα: μέσος όρος, πλήθος
having count(*) >= 2             κράτα μόνο ομάδες με 2+ κριτικές        (σαν filter ΜΕΤΑ την ομαδοποίηση)
order by avg desc, count desc    ταξινόμηση: καλύτερη πρώτα, και σε ισοβαθμία, με περισσότερες κριτικές
limit p_limit                    μόνο τις πρώτες 10
```
Γιατί το `having count(*) >= 2`: μια ταινία με **μία** κριτική 5/5 θα ήταν πρώτη, πάνω από μια ταινία με 50 κριτικές και μέσο όρο 4,8. Το «ελάχιστο πλήθος» κάνει την κατάταξη πιο δίκαιη.

`where` ή `having`; Το `where` φιλτράρει **γραμμές πριν** την ομαδοποίηση, το `having` **ομάδες μετά**.

### 3. Triggers: «κάθε φορά που συμβαίνει Χ, κάνε Υ»
Το κλασικό: **αυτόματο profile** σε κάθε νέα εγγραφή (αντί να το φτιάχνει η app):
```sql
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, split_part(new.email, '@', 1));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
```
- `new`: η γραμμή που μόλις μπήκε.
- `security definer`: τρέχει με δικαιώματα του δημιουργού της function (χρειάζεται για να γράψει στο `profiles`).
- Τώρα το profile υπάρχει **πάντα**, ακόμα κι αν η app κρασάρει τη στιγμή της εγγραφής.

Ένας trigger είναι σαν το `useEffect` της βάσης: «**όταν** συμβεί αυτό (`after insert on auth.users`), τρέξε αυτό (`handle_new_user`)». Και σαν το `onSuccess` του TanStack Query, αλλά εγγυημένο:
```
χωρίς trigger:  app: signUp() ✅ → app: insert profile … 💥 (χάθηκε το σήμα)
                → υπάρχει χρήστης ΧΩΡΙΣ profile → τα joins με profiles «σπάνε»

με trigger:     app: signUp() → βάση: insert σε auth.users → trigger: insert σε profiles
                → ΣΤΗΝ ΙΔΙΑ ΣΥΝΑΛΛΑΓΗ: ή γίνονται και τα δύο, ή κανένα ✅
```
- `after insert`: **μετά** την εισαγωγή (το `new.id` υπάρχει ήδη).
- `for each row`: μία φορά για κάθε νέα γραμμή.
- `split_part(new.email, '@', 1)`: από το `nikos@example.com` κρατάει το `nikos`, ως αρχικό username (ο χρήστης το αλλάζει μετά).
- `set search_path = ''`: για ασφάλεια, η function γράφει τα πλήρη ονόματα (`public.profiles`) και δεν «ψάχνει» σε άλλα schemas.

⚠️ Αν ο trigger έχει λάθος, **η εγγραφή αποτυγχάνει** (ο χρήστης βλέπει «Database error saving new user»). Δοκίμασέ τον με μια νέα εγγραφή αμέσως μόλις τον φτιάξεις.

### 4. Trigger για `updated_at`
```sql
alter table reviews add column updated_at timestamptz default now();

create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger reviews_updated_at
  before update on reviews
  for each row execute function set_updated_at();
```

### 5. Views
Μια «αποθηκευμένη ερώτηση» που τη διαβάζεις σαν πίνακα:
```sql
create view movie_stats with (security_invoker = on) as
  select movie_id, round(avg(rating)::numeric, 1) as avg_rating, count(*) as review_count
  from reviews group by movie_id;
```
```ts
supabase.from("movie_stats").select("*").eq("movie_id", id).maybeSingle();
```
Το `security_invoker = on` κάνει τη view να σέβεται την RLS του χρήστη που τη διαβάζει.

### 6. Πού γράφεις SQL
Για μάθηση: SQL Editor του Supabase. Για σοβαρά projects: **migrations** (αρχεία SQL στο repo, με `supabase migration new` στο Supabase CLI), ώστε η βάση να έχει ιστορικό όπως ο κώδικας.

Πότε τι:

| Θέλω… | Εργαλείο |
|---|---|
| υπολογισμό από πολλές γραμμές (μέσος όρος, top 10) | **function** (RPC) ή **view** |
| κάτι να γίνεται **αυτόματα** σε κάθε insert/update | **trigger** |
| «αποθηκευμένο» select που διαβάζεται σαν πίνακας | **view** |
| μυστικό κλειδί ή κλήση σε άλλο API | Edge Function (αύριο) |

Function ή view για στατιστικά; Η **view** διαβάζεται σαν πίνακας, οπότε δουλεύουν όλα τα γνωστά: `.eq()`, `.order()`, `.limit()`, joins. Η **function** δέχεται παραμέτρους και κάνει πιο σύνθετη λογική. Για «στατιστικά ανά ταινία», η view είναι συνήθως πιο απλή.

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| φέρνεις όλες τις κριτικές για μέσο όρο | αργό, πολλά δεδομένα | `rpc` ή view |
| όνομα παραμέτρου ίδιο με στήλη | μπερδεύεται η βάση | `p_movie_id` |
| `rpc("movie_rating", { movie_id })` | «function not found» (λάθος όνομα παραμέτρου) | ίδιο όνομα με τη SQL: `p_movie_id` |
| profile από την app μετά το signUp | χρήστες χωρίς profile | trigger |
| trigger με λάθος | αποτυγχάνουν **όλες** οι εγγραφές | δοκίμασε αμέσως, δες τα logs |
| view χωρίς `security_invoker` | αγνοεί την RLS | `with (security_invoker = on)` |

## Άσκηση (40')

1. Φτιάξε τη `movie_rating` και δείξε στις λεπτομέρειες «★ 4.2 (17 κριτικές) από την κοινότητα», δίπλα στη βαθμολογία του TMDB.
2. Φτιάξε τη `top_movies` και ένα νέο section στην αρχική: «🏆 Αγαπημένες της κοινότητας» (φέρνεις τα ids από τη βάση και τις λεπτομέρειες από το TMDB).
3. Φτιάξε τον trigger `handle_new_user` και **σβήσε** τον κώδικα της app που έφτιαχνε profile στην εγγραφή. Κάνε έναν νέο λογαριασμό και έλεγξε ότι το profile δημιουργήθηκε.
4. Πρόσθεσε `updated_at` με trigger, και δείξε «(επεξεργασμένη)» στις κριτικές που άλλαξαν.
5. Ξαναβγάλε τους τύπους: το `supabase.rpc("movie_rating", ...)` πρέπει να έχει πλέον τύπους.
6. **Bonus:** βάλε τα SQL της εβδομάδας σε ένα αρχείο `projects/movies-app/supabase/schema.sql` στο repo, για να μπορείς να ξαναστήσεις τη βάση από την αρχή.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 17 – Μέρα 4"`, `git push`.
