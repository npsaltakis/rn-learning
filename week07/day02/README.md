# Εβδ. 7 – Μέρα 2: SafeArea, Platform

Τα κινητά έχουν «εγκοπές» (notch), στρογγυλεμένες γωνίες, μπάρα κατάστασης και μπάρα πλοήγησης. Και το iOS με το Android δεν είναι ίδια. Σήμερα κάνεις την app να φαίνεται σωστά παντού.

## Θεωρία (20')

### 1. Safe area
Η «ασφαλής περιοχή» είναι το κομμάτι της οθόνης που **δεν** καλύπτεται από notch, μπάρες κ.λπ.

```tsx
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      ...
    </SafeAreaView>
  );
}
```
⚠️ Πάρ' το από το `react-native-safe-area-context` (είναι ήδη εγκατεστημένο στο Expo), **όχι** από το `react-native`.

```
χωρίς SafeAreaView                 με SafeAreaView
┌──────────────────┐               ┌──────────────────┐
│ 🎬 Οι ταιν[notch]│ ← ο τίτλος    │ 12:30 [notch]  🔋│ ← ελεύθερη ζώνη
│ Rocky            │   κρύβεται    │ 🎬 Οι ταινίες μου│ ← ο τίτλος φαίνεται
│ Alien            │               │ Rocky            │
│ Jaws ━━━━━━━━━━━ │ ← κάτω από το │ Alien            │
└──────────────────┘   «χερούλι»   │ ━━━━━━━━━━━━━━━━ │ ← ελεύθερη ζώνη
                                   └──────────────────┘
```
Το `SafeAreaView` προσθέτει αυτόματα το σωστό padding για **κάθε** κινητό: διαφορετικό σε iPhone με notch, σε iPhone χωρίς, σε Android με κάμερα-τρύπα κ.λπ. Εσύ δεν χρειάζεται να ξέρεις τα νούμερα.

Αν θες έλεγχο ανά πλευρά:
```tsx
<SafeAreaView edges={["top"]} style={{ flex: 1 }}>
```
Οι πλευρές είναι `"top"`, `"bottom"`, `"left"`, `"right"`. Π.χ. αν η οθόνη έχει δική της μπάρα στο κάτω μέρος που θες να «κάθεται» πάνω στο χερούλι, προστατεύεις μόνο το πάνω μέρος.

⚠️ Το φόντο: το `SafeAreaView` **κι αυτό** είναι κουτί. Αν βάλεις το σκούρο φόντο σε ένα `View` μέσα του, η ζώνη του notch θα μείνει άσπρη. Δώσε το φόντο στο ίδιο το `SafeAreaView`:
```tsx
<SafeAreaView style={{ flex: 1, backgroundColor: "#111" }}>
```
Ή τα νούμερα, για δικό σου padding:
```tsx
import { useSafeAreaInsets } from "react-native-safe-area-context";

const insets = useSafeAreaInsets();
<View style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
```
Τα `insets` είναι 4 αριθμοί (`top`, `bottom`, `left`, `right`), π.χ. σε ένα iPhone: `{ top: 59, bottom: 34, left: 0, right: 0 }`. Χρήσιμο όταν θες κάτι πιο ειδικό, π.χ. ένα κουμπί που «επιπλέει» λίγο πάνω από το χερούλι:
```tsx
<Pressable style={{ position: "absolute", right: 16, bottom: insets.bottom + 16 }}>
```
💡 Όταν από αύριο χρησιμοποιείς Stack και Tabs του Expo Router, οι κεφαλίδες και οι μπάρες φροντίζουν μόνες τους για το πάνω/κάτω μέρος.

### 2. Status bar
```tsx
import { StatusBar } from "expo-status-bar";

<StatusBar style="light" /> // άσπρα εικονίδια, για σκούρο φόντο
```
Η status bar είναι η μπάρα με ώρα, μπαταρία και σήμα. Αν η app σου έχει σκούρο φόντο και τα εικονίδια είναι μαύρα, δεν φαίνονται.

| `style` | Εικονίδια | Για φόντο |
|---|---|---|
| `"light"` | άσπρα | σκούρο |
| `"dark"` | μαύρα | ανοιχτό |
| `"auto"` | ανάλογα με το θέμα του κινητού | — |

Το βάζεις **μία** φορά, συνήθως στο `app/_layout.tsx`. Αν μια οθόνη θέλει διαφορετικό (π.χ. ένα modal με άσπρο φόντο), βάζεις κι εκεί ένα `<StatusBar style="dark" />`.

### 3. `Platform`: διαφορές iOS / Android
```tsx
import { Platform } from "react-native";

Platform.OS; // "ios" | "android" | "web"

const styles = StyleSheet.create({
  card: {
    padding: 16,
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
      android: { elevation: 6 },
    }),
  },
});
```
Το πιο συχνό παράδειγμα: **σκιές**. Το iOS θέλει `shadow*`, το Android `elevation`.

💡 Στις νεότερες εκδόσεις του React Native υπάρχει και το `boxShadow: "0 4px 8px rgba(0,0,0,0.3)"`, που δουλεύει και στα δύο.

Το `Platform.select` διαλέγει την τιμή για την πλατφόρμα που τρέχει. Δουλεύει για οτιδήποτε, όχι μόνο στυλ:
```tsx
const hint = Platform.select({
  ios: "Σύρε προς τα κάτω για ανανέωση",
  android: "Τράβα προς τα κάτω για ανανέωση",
  default: "Ανανέωση",        // για web ή οτιδήποτε άλλο
});
```
Και το `...` μπροστά «απλώνει» το αποτέλεσμα μέσα στο object του στυλ, όπως το spread της εβδ. 1.

Απλές συνθήκες γράφονται και με `Platform.OS`:
```tsx
<Text style={{ fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace" }}>κώδικας</Text>
```

Μερικές διαφορές που θα συναντήσεις:

| | iOS | Android |
|---|---|---|
| σκιά | `shadowColor`, `shadowOpacity`… | `elevation` |
| «πίσω» | swipe από αριστερά | κουμπί/χειρονομία συστήματος |
| πληκτρολόγιο | `KeyboardAvoidingView` με `"padding"` | συνήθως `"height"` |
| εφέ πατήματος | συνήθως αδιαφάνεια | `android_ripple` |

⚠️ Η σκιά στο iOS θέλει **φόντο** στο κουτί (`backgroundColor`), αλλιώς ρίχνουν σκιά τα παιδιά του ένα-ένα.

### 4. Αρχεία ανά πλατφόρμα
Αν ένα component είναι εντελώς διαφορετικό:
```
components/
├── DatePicker.ios.tsx
└── DatePicker.android.tsx
```
Κάνεις `import DatePicker from "@/components/DatePicker"` και διαλέγεται μόνο του το σωστό.

Πρόσεξε ότι στο import **δεν** γράφεις `.ios` ή `.android`: το Metro (που μαζεύει τα αρχεία, εβδ. 6) βλέπει σε ποια πλατφόρμα χτίζει και παίρνει το αντίστοιχο. Τα δύο αρχεία πρέπει να έχουν **ίδια** props, ώστε όποιος τα χρησιμοποιεί να μη χρειάζεται να ξέρει ποιο πήρε.

Τις περισσότερες φορές όμως αρκεί το `Platform.select` μέσα σε ένα αρχείο. Ξεχωριστά αρχεία αξίζουν μόνο όταν οι διαφορές είναι μεγάλες.

### 5. Σκούρο / ανοιχτό θέμα του κινητού
```tsx
import { useColorScheme } from "react-native";

const scheme = useColorScheme(); // "light" | "dark"
const bg = scheme === "dark" ? "#000" : "#fff";
```
Είναι hook: όταν ο χρήστης αλλάζει το θέμα από τις ρυθμίσεις του κινητού, το component ξαναζωγραφίζεται μόνο του με τη νέα τιμή.

Με πολλά χρώματα, αντί για `scheme === "dark" ? … : …` παντού, φτιάχνεις **παλέτες**:
```tsx
const palette = {
  light: { bg: "#fff", text: "#111", card: "#f2f2f2" },
  dark:  { bg: "#000", text: "#eee", card: "#1e1e1e" },
};

const scheme = useColorScheme() ?? "light";   // μπορεί να είναι null σε κάποιες περιπτώσεις
const c = palette[scheme];

<View style={{ flex: 1, backgroundColor: c.bg }}>
  <Text style={{ color: c.text }}>Γεια</Text>
</View>
```
⚠️ Για να ακολουθεί η app το θέμα του κινητού, στο `app.json` πρέπει να υπάρχει `"userInterfaceStyle": "automatic"` (το πρότυπο το έχει). Με `"light"`, το `useColorScheme` επιστρέφει πάντα `"light"`.

### 6. Μέγεθος οθόνης
```tsx
const { width, height } = useWindowDimensions();
```
Δίνει το τρέχον πλάτος και ύψος σε «μονάδες» (όχι pixel) και ενημερώνεται όταν γυρίζεις το κινητό.
```tsx
const { width, height } = useWindowDimensions();
const isLandscape = width > height;
const columns = width > 600 ? 4 : 2;              // tablet ή κινητό
const posterWidth = (width - 16 * 3) / 2;         // 2 αφίσες με 16 κενό γύρω-γύρω
```
Υπάρχει και το παλιότερο `Dimensions.get("window")`, αλλά **δεν** ενημερώνεται μόνο του. Προτίμα το hook.

## Άσκηση (40')

1. Τύλιξε την οθόνη της λίστας ταινιών σε `SafeAreaView`. Δες τη διαφορά στο πάνω μέρος.
2. Βάλε `<StatusBar style="light" />` και σκούρο φόντο σε όλη την οθόνη.
3. Δώσε στις κάρτες σκιά που δουλεύει και σε iOS και σε Android (με `Platform.select`).
4. Γράψε στον τίτλο: «Τρέχει σε Android 🤖» ή «Τρέχει σε iOS 🍎».
5. Κάνε την app να ακολουθεί το θέμα του κινητού (`useColorScheme`): ανοιχτό ή σκούρο φόντο και χρώματα. Άλλαξε το θέμα από τις ρυθμίσεις του κινητού και δες τη διαφορά.
6. **Bonus:** φτιάξε `constants/colors.ts` με δύο παλέτες (`light`, `dark`) και ένα hook `useColors()` που επιστρέφει τη σωστή. Χρησιμοποίησέ το παντού αντί για χρώματα γραμμένα με το χέρι.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 7 – Μέρα 2"`, `git push`.
