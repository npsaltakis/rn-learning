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

### 2. Τα 3 βήματα

**α. Δημιουργία** (`src/context/ThemeContext.tsx`):
```tsx
import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

type Theme = "light" | "dark";
type ThemeContextValue = { theme: Theme; toggle: () => void };

const ThemeContext = createContext<ThemeContextValue | null>(null);
```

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

### 4. Πότε **ναι**, πότε **όχι**
- ✅ Τιμές που χρειάζεται «όλη η app»: θέμα, χρήστης, γλώσσα, ρυθμίσεις.
- ❌ Για να αποφύγεις 1–2 επίπεδα props: απλώς πέρνα τα props.
- ❌ Για δεδομένα που αλλάζουν πολύ συχνά: κάθε αλλαγή ξαναζωγραφίζει όλα όσα το χρησιμοποιούν. Για global state στην εβδ. 8 θα δούμε το **Zustand**.

💡 Στο Expo Router θα βάζεις τους Providers στο `app/_layout.tsx`, που τυλίγει όλες τις οθόνες.

## Άσκηση (40')

1. Φτιάξε το `ThemeContext` όπως στη θεωρία και τύλιξε την app.
2. Φτιάξε `ThemeToggle.tsx` (κουμπί ☀️ / 🌙) και βάλ' το στην κορυφή.
3. Κάνε το `Card` της εβδ. 3 να αλλάζει χρώματα ανάλογα με το θέμα (σκούρο φόντο και ανοιχτά γράμματα στο dark).
4. Φτιάξε δεύτερο context, `UserContext`, με `user: { name: string } | null`, `login(name)` και `logout()`.
5. Φτιάξε `LoginBox.tsx`: αν δεν υπάρχει χρήστης, input και κουμπί «Σύνδεση». Αν υπάρχει: «Γεια σου, Νίκο!» και «Αποσύνδεση».
6. **Bonus:** κάνε το θέμα να θυμάται την επιλογή μετά από ανανέωση, με το `useLocalStorage` από χθες μέσα στον Provider.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 5 – Μέρα 3"`, `git push`.
