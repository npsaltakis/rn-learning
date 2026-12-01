# Εβδ. 3 – Μέρα 3: Conditional rendering

Πώς δείχνεις κάτι **μόνο αν** ισχύει μια συνθήκη: «Φόρτωση…», «Δεν βρέθηκαν αποτελέσματα», ένα badge «Νέο» κ.λπ.

## Θεωρία (20')

Μέσα στο JSX **δεν** γράφεις `if`. Έχεις 3 εργαλεία:

### 1. `if` πριν το `return`
Για εντελώς διαφορετικό περιεχόμενο:
```tsx
type Props = { isLoading: boolean };

const MovieList = ({ isLoading }: Props) => {
  if (isLoading) {
    return <p>Φόρτωση…</p>;
  }
  return <p>Οι ταινίες σου</p>;
};
```

### 2. Ternary `? :` μέσα στο JSX
Για «ή αυτό ή εκείνο»:
```tsx
<p>{rating >= 8 ? "🏆 Αριστούργημα" : "👍 Καλή"}</p>

<div style={{ color: isFavorite ? "gold" : "gray" }}>★</div>
```

### 3. `&&`: «δείξε το μόνο αν…»
Για «ή αυτό ή τίποτα»:
```tsx
{isNew && <span>ΝΕΟ</span>}
{tagline && <p>"{tagline}"</p>}
```

⚠️ **Παγίδα με τους αριθμούς:**
```tsx
{count && <p>{count} ταινίες</p>}     // ❌ αν count = 0, εμφανίζει "0" στη σελίδα!
{count > 0 && <p>{count} ταινίες</p>} // ✅
```
Στο React Native αυτό το λάθος **κρασάρει** την app («Text strings must be rendered within a <Text>»). Γι' αυτό πάντα βάζεις καθαρή συνθήκη `true`/`false` αριστερά από το `&&`.

### 4. `null`: δείξε τίποτα
```tsx
const Badge = ({ label }: { label?: string }) => {
  if (!label) {
    return null;
  }
  return <span>{label}</span>;
};
```

### 5. Μεταβλητή με JSX
Όταν η λογική είναι μεγάλη:
```tsx
let content;
if (status === "loading") {
  content = <p>Φόρτωση…</p>;
} else if (status === "error") {
  content = <p>Σφάλμα!</p>;
} else {
  content = <p>Έτοιμο</p>;
}
return <div>{content}</div>;
```

## Άσκηση (40')

Στο `src/lessons/w03d03/`:

1. Πρόσθεσε στο `MovieCard` optional prop `isFavorite?: boolean`. Αν είναι `true`, δείξε ⭐ δίπλα στον τίτλο (με `&&`).
2. Με ternary: αν `rating >= 8` το rating δείχνεται πράσινο, αλλιώς πορτοκαλί.
3. Αν η ταινία είναι μετά το 2020, δείξε ένα badge «ΝΕΟ».
4. Φτιάξε `StatusMessage.tsx` με prop `status: "loading" | "error" | "empty" | "ready"` (θυμάσαι τα literal types;) που δείχνει διαφορετικό μήνυμα για καθένα, με `if` πριν το `return`.
5. Στο `App.tsx` δείξε το `StatusMessage` και με τις 4 τιμές.
6. **Bonus:** φτιάξε ένα component που παίρνει `count: number` και δείχνει «Καμία ταινία», «1 ταινία» ή «Χ ταινίες». Πρόσεξε την παγίδα με το 0!

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 3 – Μέρα 3"`, `git push`.
