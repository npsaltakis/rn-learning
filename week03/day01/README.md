# Εβδ. 3 – Μέρα 1: Setup React, components, JSX

Το React Native **είναι** React. Τα components, τα props, το state και τα hooks είναι ακριβώς τα ίδια. Αλλάζουν μόνο τα «τουβλάκια»: αντί για `<div>` γράφεις `<View>`. Μαθαίνουμε React στον browser γιατί είναι πιο γρήγορο να βλέπεις τις αλλαγές.

## Μία φορά: στήσιμο του `react-lab`

Από τον φάκελο του repo:
```
npm create vite@latest projects/react-lab -- --template react-ts
```
```
cd projects/react-lab
```
```
npm install
```
```
npm run dev
```
Άνοιξε το `http://localhost:5173` στον browser. Κάθε φορά που σώζεις ένα αρχείο, η σελίδα ανανεώνεται μόνη της. Για να σταματήσεις: `Ctrl+C` στο terminal.

**Καθάρισμα:** άνοιξε το `src/App.tsx`, σβήσε τα πάντα και γράψε:
```tsx
const App = () => {
  return <h1>Γεια σου React!</h1>;
};

export default App;
```
Σβήσε και όλο το περιεχόμενο του `src/App.css` και του `src/index.css`.

**Από εδώ και πέρα:** κάθε μέρα φτιάχνεις τα components της στον φάκελο `src/lessons/` και τα βάζεις στο `App.tsx` για να τα δεις.

## Θεωρία (20')

### 1. Τι είναι ένα component
Μια **function που επιστρέφει UI**. Το όνομα ξεκινάει **πάντα με κεφαλαίο**.

```tsx
const MovieCard = () => {
  return <div>Rocky (1976)</div>;
};
```
Το χρησιμοποιείς σαν HTML tag:
```tsx
const App = () => {
  return (
    <div>
      <MovieCard />
      <MovieCard />
    </div>
  );
};
```

### 2. JSX: HTML μέσα σε JavaScript
Μοιάζει με HTML, αλλά έχει μερικούς κανόνες:

| Κανόνας | Παράδειγμα |
|---|---|
| Ένα στοιχείο «γονιός» στην κορυφή | Τύλιξε τα πάντα σε `<div>` ή `<>...</>` |
| `className` αντί για `class` | `<div className="card">` |
| Κάθε tag κλείνει | `<img />`, `<br />` |
| Παρενθέσεις αν είναι πολλές γραμμές | `return ( ... );` |

### 3. JavaScript μέσα στο JSX με `{ }`
```tsx
const MovieCard = () => {
  const title = "Rocky";
  const year = 1976;
  return (
    <div>
      <h2>{title}</h2>
      <p>Βγήκε το {year}, πριν από {2026 - year} χρόνια</p>
    </div>
  );
};
```
Μέσα στα `{ }` βάζεις οποιαδήποτε **έκφραση** (μεταβλητή, πράξη, κλήση function). Όχι όμως `if` ή `for`. Αυτά τα βλέπουμε σε δύο μέρες.

### 4. Fragment `<>`
Όταν δεν θες επιπλέον `<div>`:
```tsx
return (
  <>
    <h2>Rocky</h2>
    <p>1976</p>
  </>
);
```

### 5. Στυλ
```tsx
<div style={{ padding: 16, backgroundColor: "#222", color: "white" }}>
```
Διπλά άγκιστρα: τα εξωτερικά λένε «JavaScript», τα εσωτερικά είναι το object. Οι ιδιότητες γράφονται camelCase (`backgroundColor`, όχι `background-color`). **Ακριβώς έτσι** γράφεται το στυλ και στο React Native.

### 6. Ένα component ανά αρχείο
`src/lessons/w03d01/MovieCard.tsx`:
```tsx
const MovieCard = () => {
  return <div>Rocky</div>;
};
export default MovieCard;
```
`src/App.tsx`:
```tsx
import MovieCard from "./lessons/w03d01/MovieCard";
```

## Άσκηση (40')

Στον φάκελο `projects/react-lab/src/lessons/w03d01/`:

1. Φτιάξε το `MovieCard.tsx` που δείχνει τίτλο, χρονιά και σκηνοθέτη μιας ταινίας, από μεταβλητές μέσα στο component.
2. Δείξε και «πριν από Χ χρόνια» με πράξη μέσα στα `{ }`.
3. Δώσε του στυλ με `style={{ }}`: padding, γκρι φόντο, στρογγυλεμένες γωνίες (`borderRadius`), κενό από κάτω (`marginBottom`).
4. Φτιάξε το `Header.tsx` με τον τίτλο της σελίδας «🎬 Οι ταινίες μου».
5. Στο `App.tsx` δείξε το `Header` και από κάτω 3 φορές το `MovieCard`. (Θα είναι ίδιες. Αύριο με τα props θα γίνουν διαφορετικές.)
6. **Bonus:** φτιάξε `Footer.tsx` που δείχνει `© ` και την τρέχουσα χρονιά με `new Date().getFullYear()`.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 3 – Μέρα 1"`, `git push`.
Το `node_modules` του react-lab δεν ανεβαίνει. Στη δουλειά, μετά το `git pull`, τρέξε μία φορά `npm install` μέσα στο `projects/react-lab`.
