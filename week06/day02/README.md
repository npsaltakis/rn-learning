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

### 3. Μονάδες
Χωρίς `px`: σκέτοι αριθμοί (`padding: 16`). Είναι «ανεξάρτητα pixel» και φαίνονται ίδια σε όλες τις οθόνες. Ποσοστά ως string: `width: "50%"`.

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

### 6. Λίστα με `map` (για λίγα στοιχεία)
```tsx
{movies.map((m) => <MovieCard key={m.id} title={m.title} year={m.year} />)}
```
Για πολλά στοιχεία υπάρχει το `FlatList` (εβδ. 7).

## Άσκηση (40')

1. Φτιάξε το `components/MovieCard.tsx` που δείχνει: αφίσα (εικόνα από URL), τίτλο (μεγάλα, έντονα), χρονιά και σκηνοθέτη (με έντονο μόνο το όνομα).
2. Σκούρο φόντο στην κάρτα, στρογγυλεμένες γωνίες, padding, άσπρα γράμματα.
3. Στο `app/index.tsx` δείξε 3 κάρτες με `map`. Για αφίσες, πάρε URL εικόνων από το TVmaze API (πεδίο `image.medium`).
4. Βάλε περιγραφή με `numberOfLines={2}`.
5. Δοκίμασε να βγάλεις το `width` από την εικόνα: τι γίνεται;
6. **Bonus:** αν η 3η κάρτα δεν χωράει στην οθόνη, δεν μπορείς να κάνεις scroll. Τύλιξε τις κάρτες σε `<ScrollView>` (import από `react-native`) και δες τη διαφορά.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 6 – Μέρα 2"`, `git push`.
