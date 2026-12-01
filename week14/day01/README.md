# Εβδ. 14 – Μέρα 1: Σύστημα θέματος (design tokens, dark mode)

Χρώματα γραμμένα με το χέρι σε 40 αρχεία (`"#111"`, `"#1e1e1e"`, `"#222"`…) σημαίνουν ότι μια αλλαγή χρώματος θέλει μια μέρα. Ένα **σύστημα θέματος** συγκεντρώνει όλες τις αποφάσεις σχεδίασης σε ένα σημείο.

## Θεωρία (20')

### 1. Design tokens: ονόματα αντί για τιμές
Δεν γράφεις «#e50914». Γράφεις «accent». Δεν γράφεις «16». Γράφεις «spacing.m».

```ts
// src/theme/tokens.ts
const palette = {
  red500: "#e50914",
  gray50: "#f7f7f8",
  gray900: "#0f0f12",
  gray800: "#1b1b20",
  gray500: "#8a8a93",
  white: "#ffffff",
} as const;

export const spacing = { xs: 4, s: 8, m: 16, l: 24, xl: 32 } as const;
export const radius = { s: 6, m: 12, l: 20, full: 999 } as const;
export const font = {
  size: { s: 13, m: 16, l: 20, xl: 28 },
  weight: { regular: "400", bold: "700" },
} as const;
```
Γιατί ονόματα: φαντάσου ότι το κόκκινο `#e50914` είναι γραμμένο σε 40 αρχεία και αποφασίζεις να το κάνεις λίγο πιο σκούρο. Θα ψάχνεις και θα αλλάζεις 40 σημεία (και θα ξεχάσεις κάποιο). Με token, αλλάζεις **μία** γραμμή.

Και η **συνέπεια**: αν οι αποστάσεις είναι μόνο 4, 8, 16, 24, 32, η app φαίνεται «ταχτοποιημένη». Αν κάθε οθόνη έχει δικά της 13, 15, 17, 22, φαίνεται πρόχειρη, ακόμα κι αν δεν καταλαβαίνεις αμέσως γιατί.

```tsx
// ❌ «μαγικοί» αριθμοί και χρώματα
<View style={{ padding: 15, backgroundColor: "#1b1b20", borderRadius: 11 }} />

// ✅ tokens
<View style={{ padding: spacing.m, backgroundColor: colors.card, borderRadius: radius.m }} />
```
Οι αριθμοί ακολουθούν συνήθως πολλαπλάσια του 4 (ή του 8): 4, 8, 16, 24, 32. Οι περισσότεροι designers δουλεύουν έτσι.

### 2. Σημασιολογικά χρώματα (semantic)
Τα components δεν ξέρουν «κόκκινο 500». Ξέρουν «background», «text», «card». Κάθε θέμα τα αντιστοιχίζει αλλιώς:
```ts
export const light = {
  background: palette.gray50,
  card: palette.white,
  text: palette.gray900,
  textMuted: palette.gray500,
  accent: palette.red500,
  border: "#e4e4e7",
} as const;

export const dark = {
  background: palette.gray900,
  card: palette.gray800,
  text: palette.white,
  textMuted: palette.gray500,
  accent: palette.red500,
  border: "#2a2a31",
} as const satisfies Record<keyof typeof light, string>;
```
Το `satisfies` εξασφαλίζει ότι το `dark` έχει **ακριβώς** τα ίδια κλειδιά με το `light`.

Δύο επίπεδα:
```
palette (τι χρώματα ΥΠΑΡΧΟΥΝ)      semantic (τι ΣΗΜΑΙΝΕΙ το καθένα)      component
red500, gray900, white…      →     light.card = white                →   backgroundColor: colors.card
                                    dark.card  = gray800
```
Το component ζητάει «το χρώμα της κάρτας», όχι «άσπρο». Στο light θέμα παίρνει άσπρο, στο dark σκούρο γκρι, **χωρίς** να ξέρει τίποτα για θέματα.

Αν προσθέσεις `success` στο `light` και ξεχάσεις το `dark`, το `satisfies` (εβδ. 12) σου το λέει αμέσως, αντί να το ανακαλύψεις όταν κάποιος ανοίξει την app σε dark mode.

Ονόματα με βάση τον **ρόλο**, όχι το χρώμα: `accent`, `danger`, `textMuted`, όχι `red`, `lightGray`. Αλλιώς, όταν το «accent» γίνει μπλε, θα έχεις ένα token που λέγεται `red` και είναι μπλε.

### 3. Το hook
```ts
// src/theme/useTheme.ts
import { useColorScheme } from "react-native";
import { useSettings } from "@/src/features/settings";

export function useTheme() {
  const system = useColorScheme();                 // "light" | "dark"
  const pref = useSettings((s) => s.theme);        // "system" | "light" | "dark"
  const scheme = pref === "system" ? (system ?? "dark") : pref;
  const colors = scheme === "dark" ? dark : light;
  return { colors, spacing, radius, font, scheme };
}
```
Τρεις επιλογές για τον χρήστη: «όπως το σύστημα», «πάντα ανοιχτό», «πάντα σκούρο». Η επιλογή του χρήστη ζει στο Zustand με persist (εβδ. 8), και το hook συνδυάζει:

| `pref` (ρύθμιση χρήστη) | `system` (κινητό) | Αποτέλεσμα |
|---|---|---|
| `"system"` | `"light"` | light |
| `"system"` | `"dark"` | dark |
| `"light"` | οτιδήποτε | light |
| `"dark"` | οτιδήποτε | dark |

Όταν αλλάζει **οποιοδήποτε** από τα δύο (ο χρήστης πατάει τον διακόπτη, ή το κινητό γυρίζει σε dark το βράδυ), όλα τα components που καλούν το `useTheme` ξαναζωγραφίζονται με τα νέα χρώματα.

### 4. Στυλ που εξαρτώνται από το θέμα
Το `StyleSheet.create` έξω από το component δεν «βλέπει» το θέμα. Μοτίβο:
```tsx
const makeStyles = (c: typeof light) =>
  StyleSheet.create({
    card: { backgroundColor: c.card, borderColor: c.border, borderWidth: 1, borderRadius: radius.m, padding: spacing.m },
    title: { color: c.text, fontSize: font.size.l, fontWeight: font.weight.bold },
  });

function MovieCard() {
  const { colors } = useTheme();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  ...
}
```
Γιατί όχι σκέτο `StyleSheet.create` στην κορυφή του αρχείου (όπως την εβδ. 6); Αυτό τρέχει **μία** φορά, όταν φορτώνεται το αρχείο, πριν καν ξέρουμε το θέμα. Το `makeStyles` είναι μια function που φτιάχνει στυλ **για** ένα σετ χρωμάτων, και το `useMemo` (εβδ. 13) την ξανατρέχει **μόνο** όταν αλλάξει το θέμα, όχι σε κάθε render.

Για ένα-δύο χρώματα, αρκεί και ο πίνακας στυλ:
```tsx
<View style={[styles.card, { backgroundColor: colors.card }]} />
```

### 5. Θέμα και για την πλοήγηση
Το Expo Router (React Navigation) έχει δικό του θέμα για headers και tab bars:
```tsx
import { ThemeProvider, DarkTheme, DefaultTheme } from "@react-navigation/native";

<ThemeProvider value={scheme === "dark" ? DarkTheme : DefaultTheme}>
  <Stack />
</ThemeProvider>
```
Μπορείς να φτιάξεις δικό σου με τα χρώματά σου (`{ ...DarkTheme, colors: { ...DarkTheme.colors, primary: c.accent } }`).

### 6. Εναλλακτικά: NativeWind
Αν σου αρέσει το Tailwind, το **NativeWind** σε αφήνει να γράφεις `className="bg-card p-4 rounded-xl dark:bg-black"`. Είναι δημοφιλές. Αξίζει να το δοκιμάσεις αφού καταλάβεις το «χειροποίητο» σύστημα.

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `"#1b1b20"` μέσα σε components | αλλαγή = ψάξιμο σε όλη την app | `colors.card` |
| tokens με όνομα χρώματος (`red`) | το όνομα «λέει ψέματα» όταν αλλάξει | όνομα ρόλου (`accent`) |
| `StyleSheet.create` με χρώματα θέματος στην κορυφή | δεν αλλάζει με το θέμα | `makeStyles(colors)` + `useMemo` |
| ξεχνάς το θέμα της πλοήγησης | λευκά headers σε σκούρα app | `ThemeProvider` του React Navigation |
| `dark` με λιγότερα κλειδιά από `light` | `undefined` χρώματα στο dark | `satisfies Record<keyof typeof light, string>` |
| ελέγχεις μόνο σε ένα θέμα | κείμενο που δεν φαίνεται στο άλλο | δοκίμασε **και** τα δύο |

## Άσκηση (40')

Στο `movies-app`:

1. Φτιάξε `src/theme/tokens.ts` με palette, spacing, radius, font, και τα `light`/`dark`.
2. Φτιάξε το `useTheme()` και ένα μικρό settings store με `theme: "system" | "light" | "dark"` (Zustand + persist).
3. Στο Προφίλ: επιλογή θέματος με 3 κουμπιά-«χάπια» (Σύστημα / Ανοιχτό / Σκούρο).
4. Μετέτρεψε **τουλάχιστον 5** components (κάρτα, κουμπί, header, λίστα, οθόνη λεπτομερειών) να παίρνουν χρώματα από το θέμα. Κανένα `"#..."` μέσα σε component.
5. Βάλε το `ThemeProvider` της πλοήγησης με τα δικά σου χρώματα, ώστε headers και tab bar να αλλάζουν κι αυτά.
6. **Bonus:** ψάξε σε όλο το project (`Ctrl+Shift+F`, regex `#[0-9a-fA-F]{3,6}`) για χρώματα έξω από το `theme/` και μετέφερέ τα.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 14 – Μέρα 1"`, `git push`.
