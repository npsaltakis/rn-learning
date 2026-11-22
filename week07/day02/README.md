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

Αν θες έλεγχο ανά πλευρά:
```tsx
<SafeAreaView edges={["top"]} style={{ flex: 1 }}>
```
Ή τα νούμερα, για δικό σου padding:
```tsx
import { useSafeAreaInsets } from "react-native-safe-area-context";

const insets = useSafeAreaInsets();
<View style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
```
💡 Όταν από αύριο χρησιμοποιείς Stack και Tabs του Expo Router, οι κεφαλίδες και οι μπάρες φροντίζουν μόνες τους για το πάνω/κάτω μέρος.

### 2. Status bar
```tsx
import { StatusBar } from "expo-status-bar";

<StatusBar style="light" /> // άσπρα εικονίδια, για σκούρο φόντο
```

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

### 4. Αρχεία ανά πλατφόρμα
Αν ένα component είναι εντελώς διαφορετικό:
```
components/
├── DatePicker.ios.tsx
└── DatePicker.android.tsx
```
Κάνεις `import DatePicker from "@/components/DatePicker"` και διαλέγεται μόνο του το σωστό.

### 5. Σκούρο / ανοιχτό θέμα του κινητού
```tsx
import { useColorScheme } from "react-native";

const scheme = useColorScheme(); // "light" | "dark"
const bg = scheme === "dark" ? "#000" : "#fff";
```

### 6. Μέγεθος οθόνης
```tsx
const { width, height } = useWindowDimensions();
```

## Άσκηση (40')

1. Τύλιξε την οθόνη της λίστας ταινιών σε `SafeAreaView`. Δες τη διαφορά στο πάνω μέρος.
2. Βάλε `<StatusBar style="light" />` και σκούρο φόντο σε όλη την οθόνη.
3. Δώσε στις κάρτες σκιά που δουλεύει και σε iOS και σε Android (με `Platform.select`).
4. Γράψε στον τίτλο: «Τρέχει σε Android 🤖» ή «Τρέχει σε iOS 🍎».
5. Κάνε την app να ακολουθεί το θέμα του κινητού (`useColorScheme`): ανοιχτό ή σκούρο φόντο και χρώματα. Άλλαξε το θέμα από τις ρυθμίσεις του κινητού και δες τη διαφορά.
6. **Bonus:** φτιάξε `constants/colors.ts` με δύο παλέτες (`light`, `dark`) και ένα hook `useColors()` που επιστρέφει τη σωστή. Χρησιμοποίησέ το παντού αντί για χρώματα γραμμένα με το χέρι.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 7 – Μέρα 2"`, `git push`.
