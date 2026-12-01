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

Είναι η ίδια ιδέα με ένα site: το αρχείο `about.html` ανοίγει στο `/about`. Δεν «δηλώνεις» πουθενά τις οθόνες: φτιάχνεις το αρχείο και υπάρχει.

```tsx
// app/about.tsx
import { Text, View } from "react-native";

export default function About() {
  return (
    <View style={{ flex: 1, padding: 16 }}>
      <Text>Η εφαρμογή μου για ταινίες 🎬</Text>
    </View>
  );
}
```
Κανόνες για τα ονόματα:
- Μικρά γράμματα και παύλες: `add-movie.tsx` → `/add-movie`.
- Φάκελοι = κομμάτια της διεύθυνσης: `app/settings/account.tsx` → `/settings/account`.
- `index.tsx` σε φάκελο = η «αρχική» του φακέλου: `app/settings/index.tsx` → `/settings`.
- Αρχεία που ξεκινάνε με `_` ή `+` είναι ειδικά (`_layout`, `+not-found`), **όχι** κανονικές οθόνες.

### 2. Stack: οθόνες η μία πάνω στην άλλη
Όπως ανοίγεις μια σελίδα και πατάς «πίσω». `app/_layout.tsx`:
```tsx
import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack />;
}
```
Κάθε οθόνη αποκτά αυτόματα κεφαλίδα (header) και κουμπί «πίσω».

Γιατί «Stack» (στοίβα); Σκέψου μια στοίβα από τραπουλόχαρτα:
```
push("/about")          push("/settings")         back()
┌──────────┐            ┌──────────┐              ┌──────────┐
│  about   │            │ settings │              │  about   │
├──────────┤            ├──────────┤              ├──────────┤
│  index   │            │  about   │              │  index   │
└──────────┘            ├──────────┤              └──────────┘
                        │  index   │
                        └──────────┘
```
- Κάθε νέα οθόνη μπαίνει **από πάνω**. Οι από κάτω δεν χάνονται: κρατάνε το state τους (scroll, κείμενο σε input).
- Το «πίσω» βγάζει την πάνω-πάνω και ξαναβλέπεις την προηγούμενη όπως ακριβώς την άφησες.
- Στο iPhone «πίσω» είναι και το swipe από την αριστερή άκρη, στο Android η χειρονομία ή το κουμπί του συστήματος. Τα παίρνεις όλα δωρεάν.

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
- Το σκέτο `<Link>` ζωγραφίζει **κείμενο** που πατιέται. Παίρνει και `style` σαν `Text`.
- Το `asChild` σημαίνει «μη φτιάξεις δικό σου στοιχείο, δώσε τη συμπεριφορά του link στο **παιδί** μου». Έτσι οποιοδήποτε `Pressable` (κουμπί, κάρτα, εικόνα) γίνεται link. Το παιδί πρέπει να είναι **ένα** και να πατιέται.

```tsx
<Link href="/about" style={{ color: "#e50914", fontSize: 16 }}>ℹ️ Σχετικά</Link>
```

### 4. Πλοήγηση από κώδικα με `router`
```tsx
import { router } from "expo-router";

router.push("/about");   // ανοίγει νέα οθόνη από πάνω
router.back();           // πίσω
router.replace("/home"); // αντικαθιστά (χωρίς «πίσω»), π.χ. μετά το login
```
`Link` ή `router`;
- **`Link`** όταν ο χρήστης πατάει κάτι που **είναι** σύνδεσμος («Σχετικά», μια κάρτα ταινίας).
- **`router`** όταν η πλοήγηση γίνεται **μετά από κάτι άλλο**: αφού σωθεί η φόρμα, αφού γίνει login, αφού φορτώσουν δεδομένα.

```tsx
const handleSave = () => {
  if (title.trim() === "") return;   // έλεγχος πρώτα
  saveMovie(title);                  // κάνε τη δουλειά
  router.back();                     // και μετά κλείσε την οθόνη
};
```

`push` ή `replace`;
```
push("/home")      → [login, home]   ← με «πίσω» ξαναβλέπεις το login ❌
replace("/home")   → [home]          ← το login εξαφανίστηκε, «πίσω» βγαίνει από την app ✅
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
- Το `screenOptions` (πληθυντικός, στο `<Stack>`) ισχύει για **όλες** τις οθόνες. Το `options` (στο `<Stack.Screen>`) για **μία**, και «πατάει» πάνω στο κοινό.
- Το `name` είναι το όνομα του αρχείου **χωρίς** `.tsx`: `"index"`, `"about"`, `"add-movie"`.
- Το `<Stack.Screen options={…} />` **μέσα** στην οθόνη βολεύει όταν ο τίτλος εξαρτάται από δεδομένα που έχει μόνο η οθόνη (π.χ. το όνομα της ταινίας, Μέρα 5).

Χρήσιμες επιλογές:

| Επιλογή | Τι κάνει |
|---|---|
| `title: "Ταινίες"` | ο τίτλος στην κεφαλίδα |
| `headerShown: false` | κρύβει την κεφαλίδα |
| `headerStyle: { backgroundColor }` | φόντο κεφαλίδας |
| `headerTintColor: "white"` | χρώμα τίτλου και βέλους «πίσω» |
| `headerRight: () => <…/>` | κάτι δεξιά στην κεφαλίδα (κουμπί, εικονίδιο) |
| `contentStyle: { backgroundColor }` | φόντο της οθόνης κάτω από την κεφαλίδα |
| `presentation: "modal"` | ανοίγει από κάτω (§6) |

Παράδειγμα με κουμπί στην κεφαλίδα:
```tsx
<Stack.Screen
  name="index"
  options={{
    title: "Ταινίες",
    headerRight: () => (
      <Link href="/about" style={{ color: "white", fontSize: 18 }}>ℹ️</Link>
    ),
  }}
/>
```
Το `headerRight` είναι **function** που επιστρέφει JSX, όχι σκέτο JSX.

### 6. Modal
Οθόνη που ανεβαίνει από κάτω:
```tsx
<Stack.Screen name="add-movie" options={{ presentation: "modal", title: "Νέα ταινία" }} />
```
Το modal είναι για **προσωρινές** εργασίες που «διακόπτουν» τη ροή: νέα ταινία, φίλτρα, γράψε σχόλιο. Ο χρήστης το κλείνει σέρνοντάς το προς τα κάτω (iOS), με το «πίσω», ή με ένα κουμπί που καλεί `router.back()`.

Κανονική οθόνη ή modal;
- Λεπτομέρειες ταινίας, ρυθμίσεις, προφίλ → κανονική (`push`, μπαίνει από δεξιά).
- Φόρμα δημιουργίας, επιλογή, επιβεβαίωση → modal (ανεβαίνει από κάτω).

### 7. Οθόνη 404
Το αρχείο `app/+not-found.tsx` εμφανίζεται για διευθύνσεις που δεν υπάρχουν.

```tsx
// app/+not-found.tsx
import { Link, Stack } from "expo-router";
import { Text, View } from "react-native";

export default function NotFound() {
  return (
    <>
      <Stack.Screen options={{ title: "Ουπς!" }} />
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 12 }}>
        <Text>Αυτή η οθόνη δεν υπάρχει.</Text>
        <Link href="/">Πίσω στην αρχική</Link>
      </View>
    </>
  );
}
```
Στο κινητό μπορεί να φτάσεις σε τέτοια διεύθυνση από ένα λάθος link ή από μια ειδοποίηση με παλιό link (εβδ. 9).

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| οθόνη χωρίς `export default` | «missing default export» | `export default function …` |
| component (όχι οθόνη) μέσα στο `app/` | γίνεται «οθόνη» με δική του διεύθυνση | στο `components/` |
| `<Stack.Screen name="about.tsx">` | δεν βρίσκει την οθόνη | `name="about"` |
| `headerRight: <Button/>` | σφάλμα | `headerRight: () => <Button/>` |
| `push` μετά το login | με «πίσω» γυρνάς στο login | `replace` |
| `<Link asChild>` με δύο παιδιά | σφάλμα | ένα παιδί που πατιέται (`Pressable`) |

## Άσκηση (40')

1. Στο `app/_layout.tsx` βάλε `<Stack>` με σκούρα κεφαλίδα και άσπρα γράμματα.
2. Η αρχική (`index.tsx`) είναι η λίστα ταινιών. Τίτλος: «Ταινίες».
3. Φτιάξε `app/about.tsx` με λίγες πληροφορίες για την app. Από την αρχική, ένα `Link` «ℹ️ Σχετικά».
4. Φτιάξε `app/add-movie.tsx` ως **modal** με τη φόρμα «Νέα ταινία» της εβδ. 6. Το κουμπί «Αποθήκευση» κάνει `router.back()`.
   (Η ταινία ακόμα δεν μπαίνει στη λίστα, γιατί το state ζει σε άλλη οθόνη. Αυτό το λύνουμε με Zustand την εβδ. 8.)
5. Βάλε στην κεφαλίδα της αρχικής κουμπί «＋» που ανοίγει το modal. Υπόδειξη: `options={{ headerRight: () => <Link href="/add-movie">＋</Link> }}`.
6. **Bonus:** φτιάξε `app/+not-found.tsx` και δοκίμασέ το με `router.push("/xyz")`.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 7 – Μέρα 3"`, `git push`.
