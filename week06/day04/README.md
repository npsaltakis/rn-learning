# Εβδ. 6 – Μέρα 4: `StyleSheet` και Flexbox

Στο React Native **όλη** η διάταξη γίνεται με Flexbox. Αν το μάθεις καλά, μπορείς να φτιάξεις οποιαδήποτε οθόνη.

## Θεωρία (20')

### 1. `StyleSheet.create`
Αντί για `style={{ }}` παντού, μαζεύεις τα στυλ στο τέλος του αρχείου:
```tsx
import { StyleSheet, Text, View } from "react-native";

export default function MovieCard() {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Rocky</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, backgroundColor: "#1e1e1e", borderRadius: 12 },
  title: { fontSize: 22, fontWeight: "bold", color: "white" },
});
```
Πιο καθαρό, με αυτόματη συμπλήρωση και έλεγχο λαθών.

Σύγκριση:
```tsx
// inline: το JSX γεμίζει στυλ και δύσκολα βλέπεις τη δομή
<View style={{ padding: 16, backgroundColor: "#1e1e1e", borderRadius: 12, marginBottom: 12 }}>
  <Text style={{ fontSize: 22, fontWeight: "bold", color: "white" }}>Rocky</Text>
  <Text style={{ fontSize: 14, color: "#aaa" }}>1976</Text>
</View>

// StyleSheet: το JSX δείχνει μόνο τη δομή, τα στυλ έχουν ονόματα
<View style={styles.card}>
  <Text style={styles.title}>Rocky</Text>
  <Text style={styles.year}>1976</Text>
</View>
```
Αν γράψεις λάθος ιδιότητα (`backgroundColour`) ή λάθος τιμή (`fontWeight: "fat"`), η TS σου το δείχνει αμέσως.

Πολλά στυλ μαζί (το τελευταίο κερδίζει):
```tsx
<View style={[styles.card, isFavorite && styles.favorite]} />
```
- Το `style` δέχεται **πίνακα** στυλ. Εφαρμόζονται με τη σειρά, και αν δύο ορίζουν το ίδιο πράγμα, κερδίζει το τελευταίο.
- Το `isFavorite && styles.favorite` δίνει `false` όταν δεν είναι αγαπημένη, και το RN απλώς αγνοεί το `false`.

```tsx
const styles = StyleSheet.create({
  card: { padding: 16, borderWidth: 1, borderColor: "#333" },
  favorite: { borderColor: "gold", borderWidth: 2 },   // «πατάει» πάνω στο card
});
```
Και μείξη με κάτι που υπολογίζεται τη στιγμή:
```tsx
<View style={[styles.bar, { width: `${progress}%` }]} />
```
Ό,τι εξαρτάται από state/props → inline. Ό,τι είναι σταθερό → `StyleSheet`.

### 2. Flexbox: οι 4 ιδιότητες που χρειάζεσαι

**`flexDirection`**: προς τα πού μπαίνουν τα παιδιά
- `"column"` (**προεπιλογή στο RN**): το ένα κάτω από το άλλο
- `"row"`: το ένα δίπλα στο άλλο

⚠️ Στο web η προεπιλογή είναι `row`, στο RN είναι `column`.

```
column (προεπιλογή)        row
┌──────────┐               ┌──────────────────────┐
│ [A]      │               │ [A] [B] [C]          │
│ [B]      │               │                      │
│ [C]      │               └──────────────────────┘
└──────────┘
```

**`justifyContent`**: στοίχιση στον **κύριο** άξονα (κάθετα αν column, οριζόντια αν row)
- `"flex-start"`, `"center"`, `"flex-end"`, `"space-between"`, `"space-around"`, `"space-evenly"`

**`alignItems`**: στοίχιση στον **άλλο** άξονα
- `"stretch"` (προεπιλογή), `"flex-start"`, `"center"`, `"flex-end"`

#### Οι δύο άξονες
Το πιο μπερδεμένο στο Flexbox είναι ότι το `justifyContent` και το `alignItems` **αλλάζουν κατεύθυνση** ανάλογα με το `flexDirection`:

| `flexDirection` | κύριος άξονας (`justifyContent`) | άλλος άξονας (`alignItems`) |
|---|---|---|
| `"column"` | ↕ κάθετα | ↔ οριζόντια |
| `"row"` | ↔ οριζόντια | ↕ κάθετα |

Κανόνας: **`justifyContent` = προς την κατεύθυνση που μπαίνουν τα παιδιά**. Το `alignItems` είναι η κάθετη σε αυτή.

#### Οι τιμές του `justifyContent` (με `row`)
```
flex-start     [A][B][C]·············
center         ······[A][B][C]·······
flex-end       ·············[A][B][C]
space-between  [A]·······[B]·······[C]   ← άκρα κολλητά, κενά ανάμεσα
space-around   ·[A]···[B]···[C]·         ← μισό κενό στα άκρα
space-evenly   ··[A]··[B]··[C]··         ← ίσα κενά παντού
```

#### Οι τιμές του `alignItems` (με `row`, ψηλός γονιός)
```
flex-start   ┌[A][B][C]──┐     center  ┌──────────┐     stretch  ┌[A][B][C]┐
             │           │             │ [A][B][C]│              │ █  █  █ │  ← τεντώνονται
             └───────────┘             └──────────┘              └[A][B][C]┘    σε όλο το ύψος
```
⚠️ Το `stretch` (η προεπιλογή) είναι ο λόγος που σε `column` τα παιδιά πιάνουν **όλο το πλάτος**. Αν θες ένα κουμπί να πιάνει μόνο όσο χρειάζεται, βάλε `alignItems: "flex-start"` στον γονιό (ή `alignSelf` στο κουμπί).

**`flex: 1`**: «πάρε όλο τον διαθέσιμο χώρο»
```tsx
<View style={{ flex: 1 }}>         {/* γεμίζει την οθόνη */}
<View style={{ flexDirection: "row" }}>
  <View style={{ flex: 1 }} />     {/* 1/3 */}
  <View style={{ flex: 2 }} />     {/* 2/3 */}
</View>
```
Ο αριθμός είναι «μερίδια». Με `flex: 1` και `flex: 2`, ο χώρος μοιράζεται σε 3 μερίδια: το πρώτο παίρνει 1, το δεύτερο 2. Παιδιά **χωρίς** `flex` παίρνουν μόνο όσο χρειάζονται, και τα υπόλοιπα μοιράζονται ό,τι περισσεύει:
```tsx
<View style={{ flexDirection: "row" }}>
  <Image style={{ width: 80, height: 80 }} />  {/* 80, σταθερό */}
  <View style={{ flex: 1 }} />                 {/* ό,τι περισσεύει */}
  <Text>12:30</Text>                           {/* όσο χρειάζεται το κείμενο */}
</View>
```
⚠️ Αν μια οθόνη φαίνεται **άδεια**, συνήθως λείπει το `flex: 1` από κάποιον γονιό: έχει ύψος 0 και δεν φαίνεται τίποτα μέσα του.

### 3. `gap`: κενό ανάμεσα στα παιδιά
```tsx
<View style={{ flexDirection: "row", gap: 12 }}>
```
Πολύ πιο εύκολο από margin σε κάθε παιδί.
```tsx
// χωρίς gap: margin σε όλα εκτός από το τελευταίο… κουραστικό
<View style={{ marginBottom: 12 }} /> <View style={{ marginBottom: 12 }} /> <View />

// με gap: μία γραμμή στον γονιό
<View style={{ gap: 12 }}>…</View>
```
Υπάρχουν και τα `rowGap` / `columnGap` αν θες διαφορετικό κενό κάθετα και οριζόντια (χρήσιμο σε πλέγματα).

### 4. Συχνά μοτίβα
```tsx
// στο κέντρο της οθόνης
{ flex: 1, justifyContent: "center", alignItems: "center" }

// γραμμή: εικόνα αριστερά, κείμενο δεξιά
{ flexDirection: "row", alignItems: "center", gap: 12 }

// τίτλος αριστερά, κουμπί δεξιά
{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }

// κείμενο που γεμίζει τον χώρο δίπλα σε εικόνα
<View style={{ flexDirection: "row" }}>
  <Image style={{ width: 80, height: 120 }} />
  <View style={{ flex: 1 }}>   {/* χωρίς αυτό το κείμενο βγαίνει έξω από την οθόνη */}
    <Text>Μεγάλος τίτλος…</Text>
  </View>
</View>
```

Δύο ακόμα που θα φτιάχνεις συνέχεια:
```tsx
// κουμπί κολλημένο στο κάτω μέρος της οθόνης
<View style={{ flex: 1 }}>
  <View style={{ flex: 1 }}>{/* περιεχόμενο */}</View>
  <AppButton title="Συνέχεια" onPress={next} />
</View>

// δύο κουμπιά ίσου πλάτους δίπλα-δίπλα
<View style={{ flexDirection: "row", gap: 8 }}>
  <View style={{ flex: 1 }}><AppButton title="Άκυρο" onPress={cancel} /></View>
  <View style={{ flex: 1 }}><AppButton title="ΟΚ" onPress={ok} /></View>
</View>
```

Ένα ολόκληρο παράδειγμα, οριζόντια κάρτα ταινίας:
```tsx
<View style={styles.card}>
  <Image source={{ uri: poster }} style={styles.poster} />
  <View style={styles.info}>
    <Text style={styles.title} numberOfLines={1}>Rocky</Text>
    <Text style={styles.meta}>1976 · John G. Avildsen</Text>
  </View>
  <Text>❤️</Text>
</View>

const styles = StyleSheet.create({
  card: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, backgroundColor: "#1e1e1e", borderRadius: 12 },
  poster: { width: 60, height: 90, borderRadius: 6 },
  info: { flex: 1, gap: 4 },          // γεμίζει τη μέση, σπρώχνει την ❤️ δεξιά
  title: { color: "white", fontSize: 18, fontWeight: "bold" },
  meta: { color: "#aaa" },
});
```
```
┌───────────────────────────────────────┐
│ ┌──┐  Rocky                        ❤️ │
│ │  │  1976 · John G. Avildsen         │
│ └──┘                                  │
└───────────────────────────────────────┘
 poster  info (flex: 1)                ❤️
```

### 5. Άλλα χρήσιμα
- `flexWrap: "wrap"`: αν δεν χωράνε σε μία γραμμή, πάνε στην επόμενη (π.χ. tags)
- `position: "absolute"` με `top`/`right`: ένα badge πάνω από μια εικόνα
- `alignSelf`: στοίχιση μόνο για ένα παιδί

```tsx
// tags που αναδιπλώνονται
<View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
  {["Δράμα", "Αθλητικό", "Κλασικό"].map((g) => (
    <Text key={g} style={{ backgroundColor: "#333", color: "white", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 }}>
      {g}
    </Text>
  ))}
</View>
```
Το `borderRadius: 999` (πολύ μεγάλο) κάνει τις άκρες τελείως στρογγυλές, σαν «χάπι».

```tsx
// badge πάνω δεξιά σε εικόνα
<View>                                         {/* ο γονιός: σημείο αναφοράς */}
  <Image source={{ uri: poster }} style={{ width: 120, height: 180 }} />
  <Text style={{ position: "absolute", top: 6, right: 6, backgroundColor: "gold", paddingHorizontal: 6, borderRadius: 4 }}>
    9.0
  </Text>
</View>
```
Με `position: "absolute"`, το στοιχείο **βγαίνει** από τη ροή του Flexbox και τοποθετείται με `top` / `right` / `bottom` / `left` σε σχέση με τον γονιό του. Τα αδέρφια του δεν το «βλέπουν» και δεν του κάνουν χώρο.

```tsx
// alignSelf: ένα παιδί στοιχίζεται αλλιώς από τα άλλα
<View style={{ alignItems: "flex-start" }}>
  <Text>Αριστερά</Text>
  <Text style={{ alignSelf: "flex-end" }}>Δεξιά</Text>
</View>
```

🎮 **Παιχνίδι για εξάσκηση:** [flexboxfroggy.com](https://flexboxfroggy.com/#el), στα ελληνικά. Είναι για web (`row` προεπιλογή), αλλά οι ιδιότητες είναι οι ίδιες.

### 6. Πώς βρίσκεις τι φταίει
Όταν μια διάταξη δεν βγαίνει, βάλε προσωρινά **χρωματιστό φόντο** σε κάθε κουτί:
```tsx
<View style={{ flex: 1, backgroundColor: "rgba(255,0,0,0.2)" }}>
  <View style={{ backgroundColor: "rgba(0,0,255,0.2)" }}>…</View>
</View>
```
Αμέσως βλέπεις πόσο χώρο πιάνει το καθένα: ποιο είναι πολύ στενό, ποιο έχει ύψος 0, ποιο βγαίνει έξω.

### 7. Συνηθισμένα λάθη

| Βλέπεις | Μάλλον φταίει | Λύση |
|---|---|---|
| οθόνη άδεια / μαύρη | γονιός χωρίς ύψος | `flex: 1` στον γονιό |
| κείμενο βγαίνει έξω δεξιά | `View` κειμένου χωρίς `flex: 1` σε `row` | `flex: 1` στο `View` του κειμένου |
| κουμπί πιάνει όλο το πλάτος | `alignItems: "stretch"` (προεπιλογή) | `alignSelf: "flex-start"` στο κουμπί |
| `justifyContent: "center"` δεν κεντράρει | ο γονιός δεν έχει χώρο | `flex: 1` ή ύψος στον γονιό |
| στοιχεία το ένα κάτω από το άλλο ενώ ήθελες δίπλα | ξέχασες `flexDirection: "row"` | `flexDirection: "row"` |

## Άσκηση (40')

1. Παίξε τα πρώτα 10 επίπεδα του Flexbox Froggy (15').
2. Ξαναγράψε το `MovieCard` με `StyleSheet.create`.
3. Κάνε την κάρτα **οριζόντια**: αφίσα αριστερά (80×120), και δεξιά, σε στήλη: τίτλος, χρονιά, σκηνοθέτης.
4. Βάλε ένα ❤️ στην **πάνω δεξιά** γωνία της κάρτας (`justifyContent: "space-between"` ή `position: "absolute"`).
5. Κάτω από τον τίτλο, μια γραμμή με «tags» ειδών (Δράμα, Αθλητικό…) σαν μικρά χάπια, με `flexDirection: "row"`, `flexWrap: "wrap"` και `gap`.
6. **Bonus:** όταν η ταινία είναι αγαπημένη (state), η κάρτα να παίρνει χρυσό περίγραμμα με `style={[styles.card, fav && styles.fav]}`.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 6 – Μέρα 4"`, `git push`.
