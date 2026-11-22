# Εβδ. 7 – Μέρα 3: Expo Router: Stack

Μέχρι τώρα είχες μία οθόνη. Οι πραγματικές apps έχουν πολλές: λίστα → λεπτομέρειες → ρυθμίσεις. Στο **Expo Router**, κάθε αρχείο στον φάκελο `app/` **είναι** μια οθόνη.

## Θεωρία (20')

### 1. Αρχεία = οθόνες
```
app/
├── _layout.tsx    ← ο «σκελετός»: τι είδους πλοήγηση έχουν οι οθόνες
├── index.tsx      ← διεύθυνση "/"         (αρχική)
├── about.tsx      ← διεύθυνση "/about"
└── settings.tsx   ← διεύθυνση "/settings"
```
Κάθε οθόνη είναι ένα component με **`export default`**.

### 2. Stack: οθόνες η μία πάνω στην άλλη
Όπως ανοίγεις μια σελίδα και πατάς «πίσω». `app/_layout.tsx`:
```tsx
import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack />;
}
```
Κάθε οθόνη αποκτά αυτόματα κεφαλίδα (header) και κουμπί «πίσω».

### 3. Πλοήγηση με `Link`
```tsx
import { Link } from "expo-router";

<Link href="/about">Σχετικά</Link>

// με δικό σου κουμπί:
<Link href="/about" asChild>
  <Pressable style={styles.button}>
    <Text>Σχετικά</Text>
  </Pressable>
</Link>
```

### 4. Πλοήγηση από κώδικα με `router`
```tsx
import { router } from "expo-router";

router.push("/about");   // ανοίγει νέα οθόνη από πάνω
router.back();           // πίσω
router.replace("/home"); // αντικαθιστά (χωρίς «πίσω»), π.χ. μετά το login
```

### 5. Τίτλοι και επιλογές
Στο `_layout.tsx`, για όλες τις οθόνες ή ανά οθόνη:
```tsx
<Stack
  screenOptions={{
    headerStyle: { backgroundColor: "#111" },
    headerTintColor: "white",
  }}
>
  <Stack.Screen name="index" options={{ title: "Ταινίες" }} />
  <Stack.Screen name="about" options={{ title: "Σχετικά" }} />
</Stack>
```
Ή μέσα στην ίδια την οθόνη:
```tsx
import { Stack } from "expo-router";

export default function About() {
  return (
    <>
      <Stack.Screen options={{ title: "Σχετικά" }} />
      <Text>...</Text>
    </>
  );
}
```

### 6. Modal
Οθόνη που ανεβαίνει από κάτω:
```tsx
<Stack.Screen name="add-movie" options={{ presentation: "modal", title: "Νέα ταινία" }} />
```

### 7. Οθόνη 404
Το αρχείο `app/+not-found.tsx` εμφανίζεται για διευθύνσεις που δεν υπάρχουν.

## Άσκηση (40')

1. Στο `app/_layout.tsx` βάλε `<Stack>` με σκούρα κεφαλίδα και άσπρα γράμματα.
2. Η αρχική (`index.tsx`) είναι η λίστα ταινιών. Τίτλος: «Ταινίες».
3. Φτιάξε `app/about.tsx` με λίγες πληροφορίες για την app. Από την αρχική, ένα `Link` «ℹ️ Σχετικά».
4. Φτιάξε `app/add-movie.tsx` ως **modal** με τη φόρμα «Νέα ταινία» της εβδ. 6. Το κουμπί «Αποθήκευση» κάνει `router.back()`.
   (Η ταινία ακόμα δεν μπαίνει στη λίστα, γιατί το state ζει σε άλλη οθόνη. Αυτό το λύνουμε με Zustand την εβδ. 8.)
5. Βάλε στην κεφαλίδα της αρχικής κουμπί «＋» που ανοίγει το modal. Υπόδειξη: `options={{ headerRight: () => <Link href="/add-movie">＋</Link> }}`.
6. **Bonus:** φτιάξε `app/+not-found.tsx` και δοκίμασέ το με `router.push("/xyz")`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 7 – Μέρα 3"`, `git push`.
