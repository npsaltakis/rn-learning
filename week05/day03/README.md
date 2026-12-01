# Εβδ. 5 – Μέρα 3: `useContext`

Όταν πολλά components σε διαφορετικά «βάθη» χρειάζονται την ίδια τιμή (θέμα light/dark, συνδεδεμένος χρήστης, γλώσσα), το να τη δίνεις με props από γονιό σε παιδί σε εγγόνι κουράζει. Το λένε **prop drilling**. Το Context το λύνει.

## Θεωρία (20')

### 1. Το πρόβλημα
```
App (theme)
 └─ Layout (theme)          ← δεν το χρειάζεται, απλώς το περνάει
     └─ Sidebar (theme)     ← ούτε αυτό
         └─ Button (theme)  ← μόνο αυτό το χρειάζεται
```

Σε κώδικα:
```tsx
const App = () => {
  const [theme, setTheme] = useState("light");
  return <Layout theme={theme} />;
};
const Layout = ({ theme }: { theme: string }) => <Sidebar theme={theme} />;   // απλώς το περνάει
const Sidebar = ({ theme }: { theme: string }) => <Button theme={theme} />;   // απλώς το περνάει
const Button = ({ theme }: { theme: string }) => <button>Θέμα: {theme}</button>;
```
Το `Layout` και το `Sidebar` έχουν ένα prop που δεν χρησιμοποιούν. Αν αύριο χρειαστεί το θέμα κι άλλο ένα component, θα πρέπει να ανοίξεις «τούνελ» από πάνω μέχρι κάτω.

#### Η ιδέα του Context με μια εικόνα
Αντί να περνάς το νερό από χέρι σε χέρι, βάζεις **σωλήνα** σε όλο το κτίριο. Όποιος διψάει, ανοίγει τη βρύση του, σε όποιον όροφο κι αν είναι.
- Ο **Provider** είναι ο σωλήνας: «παρέχει» την τιμή σε ό,τι βρίσκεται από κάτω του.
- Το **`useContext`** είναι η βρύση: κάθε component που το καλεί παίρνει την τιμή κατευθείαν.

```
App
 └─ <ThemeProvider>  ← εδώ «μπαίνει» η τιμή
     └─ Layout                 (δεν ξέρει τίποτα για θέμα)
         └─ Sidebar            (ούτε αυτό)
             └─ Button  ← useTheme() → παίρνει το θέμα κατευθείαν
```

### 2. Τα 3 βήματα

**α. Δημιουργία** (`src/context/ThemeContext.tsx`):
```tsx
import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

type Theme = "light" | "dark";
type ThemeContextValue = { theme: Theme; toggle: () => void };

const ThemeContext = createContext<ThemeContextValue | null>(null);
```
- Το `createContext` φτιάχνει το «κανάλι». Δεν κρατάει ακόμα τιμή.
- Ο τύπος `ThemeContextValue` περιγράφει **τι** θα κυκλοφορεί: το θέμα και μια function για αλλαγή.
- Το `null` είναι η τιμή που παίρνει όποιος το διαβάσει **χωρίς** Provider από πάνω (και θα το χρησιμοποιήσουμε για να πιάσουμε αυτό το λάθος).

**β. Provider: «παρέχει» την τιμή σε όλα τα παιδιά του**
```tsx
export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<Theme>("light");
  const toggle = () => setTheme((t) => (t === "light" ? "dark" : "light"));

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
};
```
- Ο Provider είναι **κανονικό component** με κανονικό `useState`. Το Context δεν κρατάει δεδομένα μόνο του: απλώς **μεταφέρει** ό,τι του δίνεις στο `value`.
- Το `children` είναι ό,τι βάλεις ανάμεσα στο `<ThemeProvider>` και το `</ThemeProvider>`. Ο τύπος `ReactNode` σημαίνει «οτιδήποτε μπορεί να ζωγραφιστεί».
- Όταν αλλάζει το `theme`, ο Provider ξαναζωγραφίζεται και **όλα** τα components που διαβάζουν το context παίρνουν τη νέα τιμή.

**γ. Ένα δικό σου hook για εύκολη χρήση**
```tsx
export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("Το useTheme θέλει <ThemeProvider> από πάνω");
  }
  return ctx;
};
```
Αυτό είναι custom hook (από χθες!). Κερδίζεις δύο πράγματα:
1. Τα components γράφουν `useTheme()` αντί για `useContext(ThemeContext)` και δεν χρειάζεται να κάνουν import το ίδιο το context.
2. Αν ξεχάσεις τον Provider, παίρνεις **καθαρό μήνυμα λάθους** αντί για ένα μυστήριο «Cannot read properties of null». Και μετά το `if`, η TS ξέρει ότι το `ctx` δεν είναι `null`.

### 3. Χρήση
`main.tsx` ή `App.tsx`: τυλίγεις όλη την app:
```tsx
<ThemeProvider>
  <App />
</ThemeProvider>
```
Οπουδήποτε από κάτω, όσο βαθιά κι αν είναι:
```tsx
const Button = () => {
  const { theme, toggle } = useTheme();
  return <button onClick={toggle}>Θέμα: {theme}</button>;
};
```

Και για να αλλάζουν τα χρώματα:
```tsx
const Card = ({ children }: { children: ReactNode }) => {
  const { theme } = useTheme();
  const dark = theme === "dark";

  return (
    <div
      style={{
        background: dark ? "#222" : "#fff",
        color: dark ? "#eee" : "#222",
        padding: 16,
        borderRadius: 8,
      }}
    >
      {children}
    </div>
  );
};
```
Το `Layout` και το `Sidebar` στη μέση δεν αλλάζουν καθόλου.

#### Πολλοί Providers
Μπορείς να έχεις όσα contexts θες. Τα «φωλιάζεις»:
```tsx
<ThemeProvider>
  <UserProvider>
    <App />
  </UserProvider>
</ThemeProvider>
```
Κάθε component διαβάζει όποιο χρειάζεται: `useTheme()`, `useUser()` ή και τα δύο.

#### Ένα ακόμα παράδειγμα: συνδεδεμένος χρήστης
```tsx
type User = { name: string };
type UserContextValue = {
  user: User | null;
  login: (name: string) => void;
  logout: () => void;
};

const UserContext = createContext<UserContextValue | null>(null);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = (name: string) => setUser({ name });
  const logout = () => setUser(null);

  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  );
};
```
Η λογική (`login`, `logout`) ζει **μέσα** στον Provider. Τα components απλώς καλούν `login("Νίκος")` και δεν ξέρουν πώς γίνεται.

### 4. Πότε **ναι**, πότε **όχι**
- ✅ Τιμές που χρειάζεται «όλη η app»: θέμα, χρήστης, γλώσσα, ρυθμίσεις.
- ❌ Για να αποφύγεις 1–2 επίπεδα props: απλώς πέρνα τα props.
- ❌ Για δεδομένα που αλλάζουν πολύ συχνά: κάθε αλλαγή ξαναζωγραφίζει όλα όσα το χρησιμοποιούν. Για global state στην εβδ. 8 θα δούμε το **Zustand**.

💡 Στο Expo Router θα βάζεις τους Providers στο `app/_layout.tsx`, που τυλίγει όλες τις οθόνες.

Σύγκριση με όσα ξέρεις:

| Τρόπος | Πότε |
|---|---|
| `useState` στο component | μόνο αυτό το component το χρειάζεται |
| Lifting state up + props | γονιός και λίγα παιδιά (1–2 επίπεδα) |
| Context | πολλά components, σε διάφορα σημεία και βάθη |

### 5. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| ξεχνάς τον Provider | `ctx` είναι `null` | τύλιξε την app (και το `useTheme` σου το λέει) |
| component **έξω** από τον Provider | δεν βλέπει την τιμή | ο Provider πρέπει να είναι **πάνω** από όποιον τη διαβάζει |
| `useContext` σε απλή function | σπάει τους κανόνες των hooks | μόνο σε component ή hook |
| όλη η app σε ένα τεράστιο context | κάθε αλλαγή ξαναζωγραφίζει τα πάντα | ένα context ανά «θέμα» (theme, user…) |

## Άσκηση (40')

1. Φτιάξε το `ThemeContext` όπως στη θεωρία και τύλιξε την app.
2. Φτιάξε `ThemeToggle.tsx` (κουμπί ☀️ / 🌙) και βάλ' το στην κορυφή.
3. Κάνε το `Card` της εβδ. 3 να αλλάζει χρώματα ανάλογα με το θέμα (σκούρο φόντο και ανοιχτά γράμματα στο dark).
4. Φτιάξε δεύτερο context, `UserContext`, με `user: { name: string } | null`, `login(name)` και `logout()`.
5. Φτιάξε `LoginBox.tsx`: αν δεν υπάρχει χρήστης, input και κουμπί «Σύνδεση». Αν υπάρχει: «Γεια σου, Νίκο!» και «Αποσύνδεση».
6. **Bonus:** κάνε το θέμα να θυμάται την επιλογή μετά από ανανέωση, με το `useLocalStorage` από χθες μέσα στον Provider.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 5 – Μέρα 3"`, `git push`.
