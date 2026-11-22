# Εβδ. 16 – Μέρα 2: Haptics, share, clipboard, linking

Μικρές δυνατότητες του κινητού που κάνουν μεγάλη διαφορά στην αίσθηση της app.

## Θεωρία (20')

### 1. Haptics (δονήσεις)
```
npx expo install expo-haptics
```
```tsx
import * as Haptics from "expo-haptics";

Haptics.selectionAsync();                                        // πολύ ελαφριά: αλλαγή επιλογής, tabs
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);          // πάτημα
Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);         // σύρσιμο που πέρασε όριο
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); // επιτυχία
Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);   // σφάλμα
```
**Με μέτρο:** δόνηση σε σημαντικές στιγμές (αγαπημένο, επιτυχία, σφάλμα), όχι σε κάθε πάτημα.

### 2. Κοινοποίηση
Το ενσωματωμένο `Share` (το είδες στην εβδ. 7):
```tsx
import { Share } from "react-native";

await Share.share({
  message: `Δες το «${movie.title}» 🎬 https://www.themoviedb.org/movie/${movie.id}`,
});
```
Για κοινοποίηση **αρχείων** (π.χ. εικόνας): `expo-sharing`.

### 3. Πρόχειρο (clipboard)
```
npx expo install expo-clipboard
```
```tsx
import * as Clipboard from "expo-clipboard";

await Clipboard.setStringAsync(movie.title);
Toast.show({ type: "success", text1: "Αντιγράφηκε!" });

const text = await Clipboard.getStringAsync();
```

### 4. Άνοιγμα άλλων apps και links: `Linking`
```tsx
import { Linking } from "react-native";

Linking.openURL("https://www.themoviedb.org/movie/1366");   // browser
Linking.openURL("mailto:hello@example.com?subject=Feedback");
Linking.openURL("tel:+302101234567");
Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`); // χάρτες
Linking.openSettings();                                     // ρυθμίσεις της app
```
Πριν ανοίξεις κάτι που μπορεί να μην υπάρχει: `await Linking.canOpenURL(url)`.

### 5. Browser μέσα στην app
Για links που θες να ανοίγουν **χωρίς** να φεύγει ο χρήστης από την app (όροι χρήσης, άρθρα):
```
npx expo install expo-web-browser
```
```tsx
import * as WebBrowser from "expo-web-browser";
await WebBrowser.openBrowserAsync("https://www.themoviedb.org/movie/1366");
```

### 6. Trailers στο YouTube
Το TMDB δίνει τα trailers στο `/movie/{id}/videos`. Βρίσκεις αυτό με `site === "YouTube"` και `type === "Trailer"`, και ανοίγεις:
```tsx
Linking.openURL(`https://www.youtube.com/watch?v=${video.key}`);
```
(Ανοίγει την app του YouTube αν είναι εγκατεστημένη.)

### 7. Ημερολόγιο
Το `expo-calendar` προσθέτει γεγονότα στο ημερολόγιο του κινητού (π.χ. «Πρεμιέρα: 12 Δεκεμβρίου»). Θέλει άδεια.

## Άσκηση (40')

Στο `movies-app`, στις λεπτομέρειες ταινίας:

1. Δόνηση `Success` όταν μπαίνει στα αγαπημένα και `selectionAsync` όταν αλλάζεις tab.
2. Το bottom sheet «Περισσότερα» της εβδ. 14 κάνει πλέον πραγματικά:
   - «Κοινοποίηση» (`Share`)
   - «Αντιγραφή τίτλου» (`expo-clipboard` + toast)
   - «Άνοιγμα στο TMDB» (`expo-web-browser`)
3. Κουμπί «▶ Trailer» που φέρνει τα videos της ταινίας από το TMDB και ανοίγει το YouTube. Αν δεν υπάρχει trailer, το κουμπί δεν εμφανίζεται.
4. Στην οθόνη σινεμά της Δευτέρας: πάτημα σε σινεμά → «Οδηγίες» που ανοίγει τους χάρτες του κινητού.
5. Στο Προφίλ: «Στείλε feedback» (mailto) και «Όροι χρήσης» (web browser).
6. **Bonus:** με `expo-calendar`, κουμπί «📅 Πρόσθεσε στο ημερολόγιο» για ταινίες που δεν έχουν βγει ακόμα (`release_date` στο μέλλον).

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 16 – Μέρα 2"`, `git push`.
