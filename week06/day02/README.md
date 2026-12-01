# Εβδ. 6 – Μέρα 2: `View`, `Text`, `Image`

Τα τρία βασικά «τουβλάκια» κάθε οθόνης.

Ξεκίνα: `cd projects/rn-lab` και `npx expo start`.

## Θεωρία (20')

### 1. `View`: το «κουτί»
Σαν το `<div>`. Ομαδοποιεί και δίνει διάταξη.
```tsx
<View style={{ padding: 16, backgroundColor: "#1e1e1e", borderRadius: 12 }}>
  ...
</View>
```

Σχεδόν κάθε οθόνη είναι «κουτιά μέσα σε κουτιά»:
```tsx
<View style={{ flex: 1, padding: 16, backgroundColor: "#111" }}>      {/* όλη η οθόνη */}
  <View style={{ padding: 16, backgroundColor: "#1e1e1e", borderRadius: 12 }}>  {/* κάρτα */}
    <View style={{ height: 4, backgroundColor: "#e50914" }} />         {/* διακοσμητική γραμμή */}
  </View>
</View>
```

Συνηθισμένα στυλ για `View`:

| Στυλ | Τι κάνει | Παράδειγμα |
|---|---|---|
| `padding`, `paddingHorizontal`, `paddingVertical` | εσωτερικό κενό | `padding: 16` |
| `margin`, `marginTop`… | εξωτερικό κενό | `marginBottom: 8` |
| `backgroundColor` | φόντο | `"#1e1e1e"`, `"tomato"` |
| `borderRadius` | στρογγυλεμένες γωνίες | `12` |
| `borderWidth`, `borderColor` | περίγραμμα | `1`, `"#444"` |
| `width`, `height` | διαστάσεις | `120`, `"50%"` |
| `opacity` | διαφάνεια (0–1) | `0.5` |

💡 Το `paddingHorizontal` (αριστερά + δεξιά) και το `paddingVertical` (πάνω + κάτω) δεν υπάρχουν στο CSS του web, αλλά στο RN τα χρησιμοποιείς συνέχεια.

### 2. `Text`: κάθε κείμενο
```tsx
<Text style={{ fontSize: 24, fontWeight: "bold", color: "white" }}>Rocky</Text>
<Text numberOfLines={2}>Μια πολύ μεγάλη περιγραφή που κόβεται μετά από 2 γραμμές…</Text>
```
- Το στυλ κειμένου (`fontSize`, `color`, `fontWeight`) μπαίνει **μόνο** σε `<Text>`, όχι σε `<View>`.
- Ένθετο `<Text>` μέσα σε `<Text>` για έντονα κομμάτια:
```tsx
<Text>Σκηνοθεσία: <Text style={{ fontWeight: "bold" }}>John G. Avildsen</Text></Text>
```

#### Το στυλ δεν «κληρονομείται» από το `View`
Στο web, αν βάλεις `color: white` σε ένα `div`, όλα τα κείμενα μέσα του γίνονται άσπρα. Στο RN **όχι**:
```tsx
<View style={{ color: "white" }}>   // ❌ το View δεν έχει color, δεν κάνει τίποτα
  <Text>Μαύρο κείμενο</Text>
</View>

<View>
  <Text style={{ color: "white" }}>Άσπρο κείμενο</Text>  // ✅
</View>
```
Η κληρονομιά υπάρχει **μόνο** από `Text` σε ένθετο `Text`:
```tsx
<Text style={{ color: "white", fontSize: 16 }}>
  Σκηνοθεσία: <Text style={{ fontWeight: "bold" }}>Avildsen</Text>   {/* κι αυτό άσπρο, 16 */}
</Text>
```

Συνηθισμένα στυλ για `Text`:

| Στυλ | Τιμές |
|---|---|
| `fontSize` | `14`, `24` |
| `fontWeight` | `"normal"`, `"bold"`, `"600"` (string!) |
| `color` | `"white"`, `"#aaa"` |
| `textAlign` | `"left"`, `"center"`, `"right"` |
| `lineHeight` | `22` (ύψος γραμμής) |
| `fontStyle` | `"italic"` |
| `textDecorationLine` | `"underline"`, `"line-through"` |

#### Κόψιμο κειμένου
```tsx
<Text numberOfLines={1}>Ένας πάρα πολύ μεγάλος τίτλος ταινίας που δεν χωράει</Text>
// → «Ένας πάρα πολύ μεγάλος τίτλος ταιν…»
```
Πολύ χρήσιμο σε λίστες, για να έχουν όλες οι γραμμές ίδιο ύψος.

### 3. Μονάδες
Χωρίς `px`: σκέτοι αριθμοί (`padding: 16`). Είναι «ανεξάρτητα pixel» και φαίνονται ίδια σε όλες τις οθόνες. Ποσοστά ως string: `width: "50%"`.

```tsx
{ padding: 16 }          // ✅
{ padding: "16px" }      // ❌ δεν υπάρχει px
{ width: "50%" }         // ✅ ποσοστό του γονιού
{ width: 50% }           // ❌ συντακτικό λάθος, θέλει string
```
Ένα κινητό με πολύ πυκνή οθόνη μπορεί να έχει 3 φυσικά pixel για κάθε «μονάδα». Εσύ δεν ασχολείσαι: το `16` φαίνεται περίπου ίδιο μέγεθος παντού.

### 4. `Image`
Στο Expo χρησιμοποιούμε το **`expo-image`** (πιο γρήγορο, με cache). Εγκατάσταση:
```
npx expo install expo-image
```
```tsx
import { Image } from "expo-image";

// από το internet: ΠΡΕΠΕΙ να δώσεις διαστάσεις
<Image
  source={{ uri: "https://static.tvmaze.com/uploads/images/medium_portrait/0/2400.jpg" }}
  style={{ width: 120, height: 180, borderRadius: 8 }}
  contentFit="cover"
/>

// τοπική εικόνα από το assets/
<Image source={require("@/assets/images/icon.png")} style={{ width: 64, height: 64 }} />
```
- Χωρίς `width`/`height` η εικόνα από internet **δεν φαίνεται**.
- `contentFit`: `"cover"` (γεμίζει και κόβει) ή `"contain"` (χωράει ολόκληρη).
- 💡 Το `npx expo install` (αντί για `npm install`) διαλέγει την έκδοση που ταιριάζει με το Expo σου. Χρησιμοποίησέ το **πάντα** για πακέτα React Native.

#### Γιατί χρειάζεται διαστάσεις;
Στο web ο browser κατεβάζει την εικόνα, βλέπει το μέγεθός της και κάνει χώρο. Στο RN η οθόνη στήνεται **πριν** κατέβει η εικόνα, οπότε χωρίς διαστάσεις το κουτί της έχει μέγεθος 0×0. Μπορείς να δώσεις:
```tsx
style={{ width: 120, height: 180 }}           // σταθερές διαστάσεις
style={{ width: "100%", aspectRatio: 2 / 3 }} // όλο το πλάτος, ύψος από την αναλογία (αφίσα)
style={{ width: "100%", height: 200 }}        // banner
```

#### `cover` ή `contain`;
```
εικόνα 16:9 σε κουτί 1:1

cover:    ┌─────┐       contain:  ┌─────┐
          │█████│                 │     │
          │█████│ γεμίζει,        │█████│ χωράει ολόκληρη,
          │█████│ κόβει πλάγια    │     │ μένουν κενά
          └─────┘                 └─────┘
```

#### `uri` ή `require`;
```tsx
source={{ uri: "https://…" }}                       // από το internet: object με uri
source={require("@/assets/images/poster.png")}      // από το project: require
```
Με το `require` το Expo ξέρει το μέγεθος της εικόνας, αλλά καλό είναι να δίνεις διαστάσεις κι εκεί.

Πρόσθετα χρήσιμα props του `expo-image`:
```tsx
<Image
  source={{ uri: poster }}
  style={{ width: 120, height: 180 }}
  placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4" }}  // θολή εικόνα μέχρι να φορτώσει
  transition={300}                                            // ομαλή εμφάνιση σε 300ms
/>
```

### 5. Components σε ξεχωριστά αρχεία
Φτιάξε φάκελο `components/` στη ρίζα του `rn-lab`:
```tsx
// components/MovieCard.tsx
import { Text, View } from "react-native";

type Props = { title: string; year: number };

export default function MovieCard({ title, year }: Props) {
  return (
    <View>
      <Text>{title} ({year})</Text>
    </View>
  );
}
```
```tsx
// app/index.tsx
import MovieCard from "@/components/MovieCard";
```
Το `@/` σημαίνει «από τη ρίζα του project». Είναι ρυθμισμένο στο `tsconfig.json`.

```tsx
import MovieCard from "../components/MovieCard";   // σχετική διαδρομή: εξαρτάται από το πού είσαι
import MovieCard from "@/components/MovieCard";    // από τη ρίζα: ίδιο από οποιοδήποτε αρχείο
```
⚠️ Μη βάζεις components μέσα στο `app/`. Ό,τι είναι εκεί ο router το θεωρεί **οθόνη**.

```
rn-lab/
├── app/            ← ΜΟΝΟ οθόνες
│   └── index.tsx
└── components/     ← κομμάτια που ξαναχρησιμοποιείς
    └── MovieCard.tsx
```

### 6. Λίστα με `map` (για λίγα στοιχεία)
```tsx
{movies.map((m) => <MovieCard key={m.id} title={m.title} year={m.year} />)}
```
Για πολλά στοιχεία υπάρχει το `FlatList` (εβδ. 7).

Ολόκληρη οθόνη:
```tsx
import { View } from "react-native";
import MovieCard from "@/components/MovieCard";

const movies = [
  { id: 1, title: "Rocky", year: 1976 },
  { id: 2, title: "Alien", year: 1979 },
  { id: 3, title: "Jaws", year: 1975 },
];

export default function Index() {
  return (
    <View style={{ flex: 1, padding: 16, gap: 12 }}>
      {movies.map((m) => (
        <MovieCard key={m.id} title={m.title} year={m.year} />
      ))}
    </View>
  );
}
```
- Τα δεδομένα (`movies`) είναι **έξω** από το component, αφού δεν αλλάζουν. Αν άλλαζαν, θα πήγαιναν σε `useState`.
- Το `gap: 12` αφήνει κενό ανάμεσα στις κάρτες (περισσότερα τη Μέρα 4).
- ⚠️ Το `View` **δεν** κάνει scroll. Αν το περιεχόμενο δεν χωράει, απλώς κόβεται (δες το bonus της άσκησης).

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `color` σε `View` | δεν κάνει τίποτα | `color` στο `Text` |
| εικόνα από URL χωρίς διαστάσεις | δεν φαίνεται | `width` + `height` (ή `aspectRatio`) |
| `source="https://…"` | σφάλμα | `source={{ uri: "https://…" }}` |
| `fontWeight: 700` | σφάλμα τύπου | `fontWeight: "700"` (string) |
| `"16px"` | σφάλμα | `16` |
| component μέσα στο `app/` | γίνεται «οθόνη» | στο `components/` |
| `npm install expo-image` | πιθανή λάθος έκδοση | `npx expo install expo-image` |

## Άσκηση (40')

1. Φτιάξε το `components/MovieCard.tsx` που δείχνει: αφίσα (εικόνα από URL), τίτλο (μεγάλα, έντονα), χρονιά και σκηνοθέτη (με έντονο μόνο το όνομα).
2. Σκούρο φόντο στην κάρτα, στρογγυλεμένες γωνίες, padding, άσπρα γράμματα.
3. Στο `app/index.tsx` δείξε 3 κάρτες με `map`. Για αφίσες, πάρε URL εικόνων από το TVmaze API (πεδίο `image.medium`).
4. Βάλε περιγραφή με `numberOfLines={2}`.
5. Δοκίμασε να βγάλεις το `width` από την εικόνα: τι γίνεται;
6. **Bonus:** αν η 3η κάρτα δεν χωράει στην οθόνη, δεν μπορείς να κάνεις scroll. Τύλιξε τις κάρτες σε `<ScrollView>` (import από `react-native`) και δες τη διαφορά.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 6 – Μέρα 2"`, `git push`.
