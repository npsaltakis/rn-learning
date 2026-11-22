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

Πολλά στυλ μαζί (το τελευταίο κερδίζει):
```tsx
<View style={[styles.card, isFavorite && styles.favorite]} />
```

### 2. Flexbox: οι 4 ιδιότητες που χρειάζεσαι

**`flexDirection`**: προς τα πού μπαίνουν τα παιδιά
- `"column"` (**προεπιλογή στο RN**): το ένα κάτω από το άλλο
- `"row"`: το ένα δίπλα στο άλλο

⚠️ Στο web η προεπιλογή είναι `row`, στο RN είναι `column`.

**`justifyContent`**: στοίχιση στον **κύριο** άξονα (κάθετα αν column, οριζόντια αν row)
- `"flex-start"`, `"center"`, `"flex-end"`, `"space-between"`, `"space-around"`, `"space-evenly"`

**`alignItems`**: στοίχιση στον **άλλο** άξονα
- `"stretch"` (προεπιλογή), `"flex-start"`, `"center"`, `"flex-end"`

**`flex: 1`**: «πάρε όλο τον διαθέσιμο χώρο»
```tsx
<View style={{ flex: 1 }}>         {/* γεμίζει την οθόνη */}
<View style={{ flexDirection: "row" }}>
  <View style={{ flex: 1 }} />     {/* 1/3 */}
  <View style={{ flex: 2 }} />     {/* 2/3 */}
</View>
```

### 3. `gap`: κενό ανάμεσα στα παιδιά
```tsx
<View style={{ flexDirection: "row", gap: 12 }}>
```
Πολύ πιο εύκολο από margin σε κάθε παιδί.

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

### 5. Άλλα χρήσιμα
- `flexWrap: "wrap"`: αν δεν χωράνε σε μία γραμμή, πάνε στην επόμενη (π.χ. tags)
- `position: "absolute"` με `top`/`right`: ένα badge πάνω από μια εικόνα
- `alignSelf`: στοίχιση μόνο για ένα παιδί

🎮 **Παιχνίδι για εξάσκηση:** [flexboxfroggy.com](https://flexboxfroggy.com/#el), στα ελληνικά. Είναι για web (`row` προεπιλογή), αλλά οι ιδιότητες είναι οι ίδιες.

## Άσκηση (40')

1. Παίξε τα πρώτα 10 επίπεδα του Flexbox Froggy (15').
2. Ξαναγράψε το `MovieCard` με `StyleSheet.create`.
3. Κάνε την κάρτα **οριζόντια**: αφίσα αριστερά (80×120), και δεξιά, σε στήλη: τίτλος, χρονιά, σκηνοθέτης.
4. Βάλε ένα ❤️ στην **πάνω δεξιά** γωνία της κάρτας (`justifyContent: "space-between"` ή `position: "absolute"`).
5. Κάτω από τον τίτλο, μια γραμμή με «tags» ειδών (Δράμα, Αθλητικό…) σαν μικρά χάπια, με `flexDirection: "row"`, `flexWrap: "wrap"` και `gap`.
6. **Bonus:** όταν η ταινία είναι αγαπημένη (state), η κάρτα να παίρνει χρυσό περίγραμμα με `style={[styles.card, fav && styles.fav]}`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 6 – Μέρα 4"`, `git push`.
