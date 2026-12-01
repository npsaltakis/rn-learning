# Εβδ. 7 – Μέρα 4: Expo Router: Tabs

Η μπάρα με τα εικονίδια στο κάτω μέρος, όπως στο Instagram ή στο YouTube.

## Θεωρία (20')

### 1. Groups: φάκελοι με παρενθέσεις
Ένας φάκελος με όνομα σε παρενθέσεις **δεν** μπαίνει στη διεύθυνση. Ομαδοποιεί οθόνες που μοιράζονται layout.
```
app/
├── _layout.tsx          ← Stack (για όλη την app)
├── (tabs)/
│   ├── _layout.tsx      ← Tabs
│   ├── index.tsx        ← "/"          tab «Ταινίες»
│   ├── favorites.tsx    ← "/favorites" tab «Αγαπημένα»
│   └── profile.tsx      ← "/profile"   tab «Προφίλ»
├── about.tsx            ← ανοίγει ΠΑΝΩ από τα tabs (χωρίς μπάρα)
└── add-movie.tsx        ← modal
```
Το `(tabs)/favorites.tsx` ανοίγει στο `/favorites` και **όχι** στο `/tabs/favorites`. Η παρένθεση λέει «αυτός ο φάκελος υπάρχει μόνο για να οργανώσω τα αρχεία και να τους δώσω κοινό layout».

Πώς «φωλιάζουν» τα layouts:
```
app/_layout.tsx  (Stack)
│
├── (tabs)  ← μία «οθόνη» του Stack, που μέσα της έχει…
│   └── (tabs)/_layout.tsx  (Tabs)
│        ├── index      ┐
│        ├── favorites  ├ εναλλάσσονται με τη μπάρα κάτω
│        └── profile    ┘
│
├── about      ← άλλη οθόνη του Stack: μπαίνει ΠΑΝΩ από όλα τα tabs
└── add-movie  ← modal του Stack
```
Κάθε `_layout.tsx` ελέγχει **μόνο** τα αρχεία του δικού του φακέλου.

### 2. Το layout των tabs: `app/(tabs)/_layout.tsx`
```tsx
import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: "#e50914" }}>
      <Tabs.Screen
        name="index"
        options={{
          title: "Ταινίες",
          tabBarIcon: ({ color, size }) => <Ionicons name="film" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: "Αγαπημένα",
          tabBarIcon: ({ color, size }) => <Ionicons name="heart" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Προφίλ",
          tabBarIcon: ({ color, size }) => <Ionicons name="person" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
```
- Τα tabs εμφανίζονται με τη **σειρά** που γράφεις τα `<Tabs.Screen>`.
- Το `tabBarIcon` είναι function που παίρνει `{ color, size, focused }`. Το `color` είναι ήδη το σωστό (ενεργό ή ανενεργό), οπότε απλώς το περνάς στο εικονίδιο.
- Το `tabBarActiveTintColor` (στο `screenOptions`) ισχύει για όλα τα tabs. Υπάρχει και το `tabBarInactiveTintColor`.

Με το `focused` αλλάζεις εικονίδιο ανάλογα με το αν είναι ενεργό:
```tsx
tabBarIcon: ({ color, size, focused }) => (
  <Ionicons name={focused ? "film" : "film-outline"} color={color} size={size} />
),
```

#### Τα tabs κρατάνε το state τους
Σε αντίθεση με το «πίσω» του Stack, όταν αλλάζεις tab, το προηγούμενο **δεν** κλείνει. Αν κάνεις scroll στη λίστα, πας στο Προφίλ και ξαναγυρίσεις, η λίστα είναι εκεί που την άφησες. Το ίδιο και ένα κείμενο σε input.

#### Χρήσιμες επιλογές για τη μπάρα

| Επιλογή (στο `screenOptions`) | Τι κάνει |
|---|---|
| `tabBarStyle: { backgroundColor: "#111" }` | φόντο της μπάρας |
| `tabBarActiveTintColor` / `tabBarInactiveTintColor` | χρώματα ενεργού / ανενεργού |
| `tabBarShowLabel: false` | μόνο εικονίδια, χωρίς κείμενο |
| `headerStyle`, `headerTintColor` | η κεφαλίδα κάθε tab (όπως στο Stack) |
| `headerShown: false` | χωρίς κεφαλίδα |

### 3. Το root layout: `app/_layout.tsx`
```tsx
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="about" options={{ title: "Σχετικά" }} />
      <Stack.Screen name="add-movie" options={{ presentation: "modal", title: "Νέα ταινία" }} />
    </Stack>
  );
}
```
Το `headerShown: false` γιατί τα tabs έχουν ήδη τη δική τους κεφαλίδα (αλλιώς θα δεις δύο).

```
χωρίς headerShown: false        με headerShown: false
┌──────────────────┐            ┌──────────────────┐
│ (tabs)           │ ← του Stack │ Ταινίες          │ ← μόνο του tab
├──────────────────┤            ├──────────────────┤
│ Ταινίες          │ ← του tab   │ …                │
├──────────────────┤            │                  │
│ …                │            │                  │
```
Το όνομα στο `<Stack.Screen name="(tabs)">` είναι το όνομα του **φακέλου**, μαζί με τις παρενθέσεις.

Η πλοήγηση από tab σε οθόνη του Stack γίνεται κανονικά, όπως χθες:
```tsx
// μέσα στο (tabs)/profile.tsx
<Link href="/about">Σχετικά</Link>   // το about ανοίγει πάνω από τα tabs, η μπάρα κρύβεται
```

### 4. Εικονίδια
Το `@expo/vector-icons` είναι ήδη εγκατεστημένο. Ψάξε εικονίδια στο [icons.expo.fyi](https://icons.expo.fyi). Το `Ionicons` είναι μια καλή αρχή.
```tsx
<Ionicons name="heart-outline" size={24} color="white" />
```
Τα εικονίδια χρησιμοποιούνται και **έξω** από τα tabs, όπου θέλεις, σαν κανονικό component:
```tsx
<Pressable onPress={toggleFav} hitSlop={8}>
  <Ionicons name={fav ? "heart" : "heart-outline"} size={24} color="#e50914" />
</Pressable>
```
Συνήθως κάθε εικονίδιο έχει δύο εκδοχές: γεμάτη (`heart`) και περίγραμμα (`heart-outline`). Η γεμάτη για «ενεργό/επιλεγμένο», το περίγραμμα για «ανενεργό».

Υπάρχουν κι άλλες οικογένειες (`MaterialIcons`, `FontAwesome`, `Feather`…). Στο icons.expo.fyi βλέπεις από ποια είναι κάθε εικονίδιο και πώς να το κάνεις import.

### 5. Badge σε tab
```tsx
options={{ tabBarBadge: 3 }}
```
Ο κόκκινος αριθμός πάνω στο εικονίδιο. Με `undefined` δεν εμφανίζεται, οπότε για «δείξε μόνο αν υπάρχουν»:
```tsx
options={{ tabBarBadge: count > 0 ? count : undefined }}
```
Το `count` θα έρχεται αργότερα από κοινό state (Zustand, εβδ. 8). Προς το παρόν μπορείς να βάλεις έναν σταθερό αριθμό.

### 6. Η δομή που θα χρησιμοποιείς σχεδόν πάντα
**Stack** για όλη την app → μέσα του **Tabs** → και οθόνες λεπτομερειών/modals στο Stack, πάνω από τα tabs.

Πού πάει κάθε οθόνη; Ρώτα: **«Θέλω να φαίνεται η μπάρα όσο είμαι εδώ;»**
- Ναι, είναι ένας από τους «κύριους χώρους» της app → μέσα στο `(tabs)/`.
- Όχι, είναι λεπτομέρεια ή εργασία που ανοίγει από κάπου → δίπλα στο `(tabs)/`, στο Stack.

| Οθόνη | Πού | Γιατί |
|---|---|---|
| Ταινίες, Αγαπημένα, Προφίλ | `(tabs)/` | κύριοι χώροι, πας εκεί όποτε θες |
| Λεπτομέρειες ταινίας | Stack | ανοίγει από τη λίστα, «πίσω» για επιστροφή |
| Νέα ταινία | Stack, modal | προσωρινή εργασία |
| Login | Stack (ή ξεχωριστό group) | πριν μπεις στην app δεν υπάρχει μπάρα |

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| δύο κεφαλίδες στα tabs | ξέχασες `headerShown: false` | στο `<Stack.Screen name="(tabs)">` |
| `/tabs/favorites` στο `href` | 404 | `/favorites` (οι παρενθέσεις δεν μετράνε) |
| `index.tsx` και έξω και μέσα στο `(tabs)/` | δύο οθόνες για το `/`, σύγχυση | ένα `index.tsx`, μέσα στο `(tabs)/` |
| `tabBarIcon: <Ionicons …/>` | σφάλμα | function: `({ color, size }) => <Ionicons …/>` |
| εικονίδιο με δικό σου σταθερό `color` | δεν αλλάζει όταν είναι ενεργό | χρησιμοποίησε το `color` που σου δίνει |

## Άσκηση (40')

1. Αναδιοργάνωσε το `rn-lab` με τη δομή της θεωρίας: μετέφερε το `index.tsx` μέσα στο `(tabs)/`.
2. Φτιάξε τα 3 tabs με εικονίδια: Ταινίες (η λίστα σου), Αγαπημένα (προς το παρόν «Κανένα αγαπημένο ακόμα»), Προφίλ (η οθόνη του Σαββατοκύριακου της εβδ. 6!).
3. Χρώμα ενεργού tab κόκκινο, σκούρο φόντο στη μπάρα (`tabBarStyle: { backgroundColor: "#111" }`).
4. Το «Σχετικά» να ανοίγει **πάνω** από τα tabs (η μπάρα κρύβεται). Βάλε `Link` προς αυτό από το Προφίλ.
5. Το modal «Νέα ταινία» να ανοίγει από κουμπί στην κεφαλίδα του tab «Ταινίες».
6. **Bonus:** πρόσθεσε `tabBarBadge` στα Αγαπημένα με έναν αριθμό, και άλλαξε το εικονίδιο σε `heart-outline` όταν το tab δεν είναι ενεργό. Υπόδειξη: το `tabBarIcon` παίρνει και `focused`.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 7 – Μέρα 4"`, `git push`.
