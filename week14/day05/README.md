# Εβδ. 14 – Μέρα 5: Accessibility (προσβασιμότητα) ♿

Εκατομμύρια άνθρωποι χρησιμοποιούν το κινητό με **αναγνώστη οθόνης** (VoiceOver στο iOS, TalkBack στο Android), μεγάλα γράμματα ή χωρίς να ξεχωρίζουν χρώματα. Μια προσβάσιμη app είναι καλύτερη **για όλους**, και τα stores το εκτιμούν.

## Θεωρία (20')

### 1. Ο αναγνώστης οθόνης
Διαβάζει δυνατά ό,τι υπάρχει στην οθόνη. Ο χρήστης σέρνει το δάχτυλο για να πάει στο επόμενο στοιχείο και πατάει δύο φορές για να το «πατήσει».

Ενεργοποίηση για δοκιμή:
- **iOS:** Ρυθμίσεις → Προσβασιμότητα → VoiceOver
- **Android:** Ρυθμίσεις → Προσβασιμότητα → TalkBack

💡 Ρύθμισε συντόμευση (τριπλό πάτημα στο πλαϊνό κουμπί) για να το ανοιγοκλείνεις γρήγορα.

### 2. Τα βασικά props
```tsx
<Pressable
  onPress={toggle}
  accessibilityRole="button"
  accessibilityLabel={isFav ? "Αφαίρεση από τα αγαπημένα" : "Προσθήκη στα αγαπημένα"}
  accessibilityHint="Αποθηκεύει την ταινία στη λίστα σου"
  accessibilityState={{ selected: isFav }}
>
  <Ionicons name={isFav ? "heart" : "heart-outline"} size={24} />
</Pressable>
```
| Prop | Τι κάνει |
|---|---|
| `accessibilityLabel` | τι **διαβάζει** (απαραίτητο για κουμπιά με μόνο εικονίδιο!) |
| `accessibilityRole` | τι **είναι**: `button`, `link`, `header`, `image`, `switch`, `tab`… |
| `accessibilityHint` | τι **θα γίνει** αν το πατήσεις (προαιρετικό) |
| `accessibilityState` | `{ disabled, selected, checked, expanded }` |
| `accessible` | ομαδοποιεί τα παιδιά σε **ένα** στοιχείο |

Χωρίς label, ένα κουμπί-καρδιά διαβάζεται ως «κουμπί». Ο χρήστης δεν ξέρει τι κάνει.

### 3. Ομαδοποίηση
Μια κάρτα ταινίας με 4 `Text` = 4 «στάσεις» για τον αναγνώστη. Καλύτερα μία:
```tsx
<Pressable
  accessible
  accessibilityRole="button"
  accessibilityLabel={`${movie.title}, ${movie.year}, βαθμολογία ${movie.rating.toFixed(1)}`}
  onPress={open}
>
  <Image ... />
  <Text>{movie.title}</Text>
  <Text>{movie.year}</Text>
</Pressable>
```

### 4. Εικόνες
- Διακοσμητικές: `accessibilityElementsHidden` (iOS) / `importantForAccessibility="no-hide-descendants"` (Android), ή μέσα σε ομάδα με label.
- Με νόημα (αφίσα χωρίς τίτλο δίπλα): `accessibilityLabel={\`Αφίσα της ταινίας ${title}\`}`.

### 5. Επικεφαλίδες
```tsx
<AppText variant="title" accessibilityRole="header">Δημοφιλείς</AppText>
```
Οι χρήστες αναγνώστη μπορούν να «πηδάνε» από επικεφαλίδα σε επικεφαλίδα.

### 6. Μεγάλα γράμματα
Ο χρήστης μπορεί να μεγαλώσει τη γραμματοσειρά του συστήματος. Το `Text` του React Native το ακολουθεί **αυτόματα**. Πρόσεξε:
- Μην βάζεις σταθερό `height` σε στοιχεία με κείμενο (θα κοπεί).
- Αν κάπου πραγματικά δεν χωράει: `maxFontSizeMultiplier={1.5}`, όχι `allowFontScaling={false}`.

### 7. Χρώμα και αντίθεση
- Αντίθεση κειμένου/φόντου τουλάχιστον **4.5:1** (έλεγχος: [webaim.org/resources/contrastchecker](https://webaim.org/resources/contrastchecker/)).
- Μην δείχνεις κάτι **μόνο** με χρώμα (π.χ. σφάλμα μόνο με κόκκινο περίγραμμα). Πρόσθεσε κείμενο ή εικονίδιο.

### 8. Μέγεθος αφής
Τουλάχιστον **44×44** σημεία. Για μικρά εικονίδια: `hitSlop={10}`.

### 9. Μείωση κίνησης
```tsx
import { AccessibilityInfo } from "react-native";
const reduce = await AccessibilityInfo.isReduceMotionEnabled();
```
Αν είναι ενεργό, κάνε τα animations πιο ήπια (η Reanimated έχει και `useReducedMotion()`).

## Άσκηση (40')

Στο `movies-app`:

1. Ενεργοποίησε VoiceOver ή TalkBack και προσπάθησε να προσθέσεις μια ταινία στα αγαπημένα **με κλειστά μάτια**. Σημείωσε τι σε δυσκόλεψε.
2. Βάλε `accessibilityLabel` και `accessibilityRole` σε **όλα** τα κουμπιά με εικονίδιο (καρδιά, κοινοποίηση, πίσω, ＋, φίλτρα).
3. Ομαδοποίησε τις κάρτες ταινιών σε ένα στοιχείο με περιγραφικό label.
4. `accessibilityRole="header"` στους τίτλους ενοτήτων.
5. Μεγάλωσε τη γραμματοσειρά του κινητού στο μέγιστο και έλεγξε ότι δεν κόβεται τίποτα σημαντικό.
6. Έλεγξε την αντίθεση των 3 βασικών χρωμάτων κειμένου του θέματός σου (σε ανοιχτό **και** σκούρο).
7. **Bonus:** επανέλαβε το βήμα 1 και δες πόσο πιο εύκολο έγινε.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 14 – Μέρα 5"`, `git push`.
