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

## Άσκηση (40')

1. Φτιάξε τη `movie_rating` και δείξε στις λεπτομέρειες «★ 4.2 (17 κριτικές) από την κοινότητα», δίπλα στη βαθμολογία του TMDB.
2. Φτιάξε τη `top_movies` και ένα νέο section στην αρχική: «🏆 Αγαπημένες της κοινότητας» (φέρνεις τα ids από τη βάση και τις λεπτομέρειες από το TMDB).
3. Φτιάξε τον trigger `handle_new_user` και **σβήσε** τον κώδικα της app που έφτιαχνε profile στην εγγραφή. Κάνε έναν νέο λογαριασμό και έλεγξε ότι το profile δημιουργήθηκε.
4. Πρόσθεσε `updated_at` με trigger, και δείξε «(επεξεργασμένη)» στις κριτικές που άλλαξαν.
5. Ξαναβγάλε τους τύπους: το `supabase.rpc("movie_rating", ...)` πρέπει να έχει πλέον τύπους.
6. **Bonus:** βάλε τα SQL της εβδομάδας σε ένα αρχείο `projects/movies-app/supabase/schema.sql` στο repo, για να μπορείς να ξαναστήσεις τη βάση από την αρχή.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 17 – Μέρα 4"`, `git push`.
