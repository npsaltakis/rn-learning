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

## Άσκηση (40')

Στο `movies-app`:

1. Φτιάξε `src/theme/tokens.ts` με palette, spacing, radius, font, και τα `light`/`dark`.
2. Φτιάξε το `useTheme()` και ένα μικρό settings store με `theme: "system" | "light" | "dark"` (Zustand + persist).
3. Στο Προφίλ: επιλογή θέματος με 3 κουμπιά-«χάπια» (Σύστημα / Ανοιχτό / Σκούρο).
4. Μετέτρεψε **τουλάχιστον 5** components (κάρτα, κουμπί, header, λίστα, οθόνη λεπτομερειών) να παίρνουν χρώματα από το θέμα. Κανένα `"#..."` μέσα σε component.
5. Βάλε το `ThemeProvider` της πλοήγησης με τα δικά σου χρώματα, ώστε headers και tab bar να αλλάζουν κι αυτά.
6. **Bonus:** ψάξε σε όλο το project (`Ctrl+Shift+F`, regex `#[0-9a-fA-F]{3,6}`) για χρώματα έξω από το `theme/` και μετέφερέ τα.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 14 – Μέρα 1"`, `git push`.
