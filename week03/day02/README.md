# Εβδ. 3 – Μέρα 2: Props

Χθες οι 3 κάρτες ήταν ίδιες. Τα **props** είναι τα «ορίσματα» ενός component: του δίνεις δεδομένα από έξω, όπως δίνεις ορίσματα σε μια function.

Ξεκίνα τον server: `cd projects/react-lab` και `npm run dev`.

## Θεωρία (20')

### 1. Δίνεις props σαν attributes
```tsx
<MovieCard title="Rocky" year={1976} />
<MovieCard title="Creed" year={2015} />
```
- Strings: με εισαγωγικά `"..."`
- Οτιδήποτε άλλο (αριθμοί, boolean, arrays, objects, functions): με `{ }`

### 2. Τα παίρνεις με destructuring και τύπο
```tsx
type MovieCardProps = {
  title: string;
  year: number;
};

const MovieCard = ({ title, year }: MovieCardProps) => {
  return (
    <div>
      <h2>{title}</h2>
      <p>{year}</p>
    </div>
  );
};
```
Θυμάσαι το destructuring στα ορίσματα από την εβδομάδα 1; Εδώ το χρησιμοποιείς.
Αν ξεχάσεις ένα prop ή δώσεις λάθος τύπο, η TS σε σταματάει:
```tsx
<MovieCard title="Rocky" />            // ❌ λείπει το year
<MovieCard title="Rocky" year="1976" /> // ❌ string αντί για number
```

### 3. Προαιρετικά props και προεπιλογές
```tsx
type MovieCardProps = {
  title: string;
  year: number;
  rating?: number;
};

const MovieCard = ({ title, year, rating = 0 }: MovieCardProps) => { ... };
```

### 4. Object σαν prop
```tsx
type Movie = { title: string; year: number; director: string };

const MovieCard = ({ movie }: { movie: Movie }) => {
  return <h2>{movie.title}</h2>;
};

<MovieCard movie={rocky} />
```

### 5. `children`: ό,τι βάζεις ανάμεσα στα tags
```tsx
import type { ReactNode } from "react";

type CardProps = { children: ReactNode };

const Card = ({ children }: CardProps) => {
  return <div style={{ padding: 16, border: "1px solid #ccc" }}>{children}</div>;
};

<Card>
  <h2>Rocky</h2>
  <p>Οποιοδήποτε περιεχόμενο</p>
</Card>
```
Το `ReactNode` σημαίνει «οτιδήποτε μπορεί να εμφανιστεί»: κείμενο, JSX, λίστα, `null`.

### 6. Τα props είναι read-only
Ένα component **ποτέ** δεν αλλάζει τα props του. Αν χρειάζεται τιμή που αλλάζει, αυτό είναι **state** (σε 2 μέρες).

## Άσκηση (40')

Στο `src/lessons/w03d02/`:

1. Φτιάξε ξανά το `MovieCard.tsx` ώστε να παίρνει props `title`, `year`, `director` και optional `rating`.
2. Αν δεν δοθεί `rating`, να δείχνει `"—"`. Υπόδειξη: `rating ?? "—"`.
3. Στο `App.tsx` δείξε 3 **διαφορετικές** ταινίες.
4. Φτιάξε ένα `Card.tsx` με `children` που δίνει το στυλ της κάρτας. Μέσα στο `MovieCard` χρησιμοποίησε το `<Card>`.
5. Ξέχνα επίτηδες ένα prop και διάβασε το μήνυμα της TS.
6. **Bonus:** φτιάξε `Badge.tsx` με props `label: string` και `color: string` που δείχνει ένα μικρό χρωματιστό «χάπι» (π.χ. το είδος της ταινίας).

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 3 – Μέρα 2"`, `git push`.
