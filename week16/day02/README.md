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

Οι δονήσεις είναι η «αφή» του UI: επιβεβαιώνουν μια ενέργεια χωρίς ο χρήστης να χρειάζεται να κοιτάξει. Σκέψου τες σαν **ήχους χωρίς ήχο**:

| Στιγμή | Δόνηση | Γιατί |
|---|---|---|
| αλλαγή tab, επιλογή σε picker | `selectionAsync` | «κλικ» στο δάχτυλο, σχεδόν ανεπαίσθητο |
| ❤️ στα αγαπημένα | `impactAsync(Light)` | επιβεβαίωση |
| swipe που πέρασε το όριο (εβδ. 15) | `impactAsync(Medium)` | «αν αφήσεις τώρα, θα γίνει» |
| αποθηκεύτηκε / στάλθηκε | `notificationAsync(Success)` | «όλα καλά» |
| λάθος κωδικός | `notificationAsync(Error)` | μαζί με το «κούνημα» της εβδ. 15 |

Αν δονείται **κάθε** κουμπί, ο χρήστης σταματάει να τις προσέχει, και η δόνηση που μετράει χάνεται. Και κάποιοι τις έχουν κλείσει από τις ρυθμίσεις: ποτέ μη βασίζεσαι **μόνο** σε δόνηση για να πεις κάτι σημαντικό.

Συνήθως φτιάχνεις ένα μικρό αρχείο, για να αλλάζει το «στυλ» σε ένα σημείο:
```ts
// lib/haptics.ts
export const haptic = {
  tap: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  success: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  error: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
};
```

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

Το πρώτο κομμάτι του URL (πριν το `:`) λέγεται **scheme** και λέει στο κινητό **ποια app** να ανοίξει:

| Scheme | Ανοίγει |
|---|---|
| `https:` | browser (ή την app, αν το link της ανήκει: YouTube, Instagram…) |
| `mailto:` | app email, με έτοιμο παραλήπτη/θέμα |
| `tel:` | τηλέφωνο, με έτοιμο αριθμό (ο χρήστης πατάει «κλήση») |
| `sms:` | μηνύματα |
| `cinelist:` | **η δική σου** app (deep links, αύριο) |

Οι τιμές στο URL πρέπει να είναι «ασφαλείς» (εβδ. 4): κενά και ελληνικά με `encodeURIComponent`:
```tsx
const subject = encodeURIComponent("Πρόταση ταινίας");
Linking.openURL(`mailto:hello@example.com?subject=${subject}`);
```
Το `openURL` επιστρέφει Promise που **αποτυγχάνει** αν δεν υπάρχει app για το scheme (π.χ. `tel:` σε tablet χωρίς τηλέφωνο). Τύλιξέ το σε `try/catch` και δείξε μήνυμα.

### 5. Browser μέσα στην app
Για links που θες να ανοίγουν **χωρίς** να φεύγει ο χρήστης από την app (όροι χρήσης, άρθρα):
```
npx expo install expo-web-browser
```
```tsx
import * as WebBrowser from "expo-web-browser";
await WebBrowser.openBrowserAsync("https://www.themoviedb.org/movie/1366");
```
`Linking.openURL` ή `WebBrowser`;
```
Linking.openURL(url)            → φεύγεις από την app, ανοίγει το Chrome/Safari
                                   (για να γυρίσεις, «πίσω» ή εναλλαγή εφαρμογών)
WebBrowser.openBrowserAsync(url) → ο browser ανοίγει ΠΑΝΩ από την app σου, με «Τέλος» πάνω αριστερά
                                   (κλείνεις και είσαι εκεί που ήσουν)
```
Για όρους χρήσης, πολιτική απορρήτου, ένα άρθρο: `WebBrowser`. Για «άνοιξε στο YouTube», «κάλεσε», «πλοήγηση στους Χάρτες»: `Linking`.

### 6. Trailers στο YouTube
Το TMDB δίνει τα trailers στο `/movie/{id}/videos`. Βρίσκεις αυτό με `site === "YouTube"` και `type === "Trailer"`, και ανοίγεις:
```tsx
Linking.openURL(`https://www.youtube.com/watch?v=${video.key}`);
```
(Ανοίγει την app του YouTube αν είναι εγκατεστημένη.)

### 7. Ημερολόγιο
Το `expo-calendar` προσθέτει γεγονότα στο ημερολόγιο του κινητού (π.χ. «Πρεμιέρα: 12 Δεκεμβρίου»). Θέλει άδεια.

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| δόνηση σε κάθε πάτημα | ενοχλητικό, χάνει το νόημα | μόνο σε σημαντικές στιγμές |
| `openURL` χωρίς `try/catch` | σφάλμα αν δεν υπάρχει app | `try/catch` ή `canOpenURL` |
| ελληνικά/κενά στο URL χωρίς encode | σπασμένο link | `encodeURIComponent` |
| `Linking` για όρους χρήσης | ο χρήστης φεύγει από την app | `WebBrowser` |
| αντιγραφή χωρίς επιβεβαίωση | ο χρήστης δεν ξέρει αν έγινε | toast «Αντιγράφηκε!» |
| `Share.share` χωρίς link | ο φίλος δεν βρίσκει την ταινία | πρόσθεσε URL (ή deep link, αύριο) |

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
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 16 – Μέρα 2"`, `git push`.
