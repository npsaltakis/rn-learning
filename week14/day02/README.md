# Εβδ. 14 – Μέρα 2: Γραμματοσειρές, εικονίδια, εικόνες

Η γραμματοσειρά και οι εικόνες αλλάζουν το πώς «νιώθει» μια app περισσότερο από οτιδήποτε άλλο.

## Θεωρία (20')

### 1. Google Fonts
```
npx expo install expo-font @expo-google-fonts/inter
```
Στο `app/_layout.tsx`:
```tsx
import { useFonts, Inter_400Regular, Inter_700Bold } from "@expo-google-fonts/inter";
import * as SplashScreen from "expo-splash-screen";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_700Bold });

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;
  return <Stack />;
}
```
Χρήση:
```tsx
<Text style={{ fontFamily: "Inter_700Bold" }}>Rocky</Text>
```
⚠️ Στο React Native, το «bold» μιας custom γραμματοσειράς είναι **ξεχωριστή** γραμματοσειρά (`Inter_700Bold`), όχι `fontWeight: "bold"`.
⚠️ Έλεγξε ότι η γραμματοσειρά έχει **ελληνικούς** χαρακτήρες (στο Google Fonts: φίλτρο «Language → Greek»). Η Inter, η Roboto, η Noto Sans και η Manrope έχουν.

Τι γίνεται εδώ: οι γραμματοσειρές είναι **αρχεία** που πρέπει να φορτωθούν πριν τις χρησιμοποιήσεις. Αν η app ζωγραφίσει κείμενο πριν φορτωθούν, βλέπεις για μια στιγμή τη γραμματοσειρά του συστήματος και μετά «πηδάει» στη δική σου. Γι' αυτό:
```
splash (preventAutoHideAsync)
  → useFonts φορτώνει τα αρχεία… fontsLoaded = false → return null (πίσω από το splash)
  → fontsLoaded = true → hideAsync → η app εμφανίζεται ΗΔΗ με τις σωστές γραμματοσειρές
```
Είναι το ίδιο μοτίβο με το splash της εβδ. 10 (εκεί περιμέναμε τη session). Αν περιμένεις **και** τα δύο, ένωσέ τα: `if (fontsLoaded && initialized) SplashScreen.hideAsync()`.

Γιατί ξεχωριστό αρχείο για bold: στο web, ο browser μπορεί να «φτιάξει» bold από την κανονική γραμματοσειρά. Στο κινητό, μια custom γραμματοσειρά είναι **ένα** αρχείο ανά πάχος. Αν γράψεις `fontFamily: "Inter_400Regular", fontWeight: "bold"`, στο Android θα δεις συνήθως κανονικά γράμματα (ή τη γραμματοσειρά του συστήματος). Φόρτωσε όσα πάχη χρειάζεσαι (συνήθως 2–3: regular, semibold, bold) και όχι όλα: κάθε ένα είναι επιπλέον αρχείο στην app.

### 2. Ένα δικό σου `AppText`
Για να μη γράφεις `fontFamily` παντού:
```tsx
type Variant = "title" | "body" | "caption";

const variants = {
  title: { fontFamily: "Inter_700Bold", fontSize: 22 },
  body: { fontFamily: "Inter_400Regular", fontSize: 16 },
  caption: { fontFamily: "Inter_400Regular", fontSize: 13 },
} as const;

export function AppText({ variant = "body", style, ...rest }: TextProps & { variant?: Variant }) {
  const { colors } = useTheme();
  return <Text {...rest} style={[variants[variant], { color: colors.text }, style]} />;
}
```
Είναι το μοτίβο του `AppButton` (εβδ. 12, Μέρα 5): παίρνει **όλα** τα props του `Text` (`numberOfLines`, `onPress`, accessibility…) συν το δικό του `variant`. Η σειρά στον πίνακα στυλ μετράει: πρώτα το variant, μετά το χρώμα του θέματος, **τελευταίο** το `style` που έδωσε όποιος το χρησιμοποιεί, ώστε να μπορεί να αλλάξει οτιδήποτε:
```tsx
<AppText variant="title">Δημοφιλείς</AppText>
<AppText variant="caption" numberOfLines={2}>Μια μεγάλη περιγραφή…</AppText>
<AppText style={{ color: colors.accent }}>Δες όλες</AppText>   // το χρώμα «πατάει» πάνω στο θέμα
```
Από εδώ και πέρα, στην app σου **δεν** γράφεις σκέτο `<Text>`. Αν αλλάξεις γραμματοσειρά, αλλάζεις ένα αρχείο.

### 3. Εικονίδια
- `@expo/vector-icons` (το έχεις): Ionicons, MaterialIcons, Feather, FontAwesome… Αναζήτηση: [icons.expo.fyi](https://icons.expo.fyi).
- Μείνε σε **μία** οικογένεια εικονιδίων σε όλη την app, για συνέπεια.
- Για iOS, το Expo έχει και το `expo-symbols` για τα SF Symbols της Apple.

### 4. Εικόνες με `expo-image` σε βάθος
```tsx
import { Image } from "expo-image";

<Image
  source={{ uri: posterUrl(movie.poster_path, "w342") }}
  placeholder={{ blurhash: "L6PZfSi_.AyE_3t7t7R**0o#DgR4" }} // θολή προεπισκόπηση
  transition={300}                                           // ομαλό εμφάνισμα
  contentFit="cover"
  cachePolicy="memory-disk"
  recyclingKey={String(movie.id)}                            // για λίστες
  style={{ width: 120, aspectRatio: 2 / 3, borderRadius: 8 }}
/>
```
- **Σωστό μέγεθος:** για μικρή κάρτα ζήτα `w185`, όχι `original`. Γλιτώνεις δεδομένα και μνήμη.
- `placeholder`: χρώμα, blurhash ή μικρή εικόνα, όσο φορτώνει η κανονική.
- Όταν δεν υπάρχει εικόνα: δείξε ένα όμορφο placeholder (εικονίδιο σε γκρι φόντο), όχι κενό.

Πόσο μετράει το μέγεθος: μια αφίσα `original` μπορεί να είναι 2000×3000 pixel και 1 MB. Η κάρτα σου τη δείχνει σε 120×180. Σε μια λίστα 50 ταινιών, αυτό είναι 50 MB δεδομένων κινητής και πολλή μνήμη, για εικόνες που φαίνονται **ίδιες** με τις μικρές.

| Πού | Μέγεθος TMDB |
|---|---|
| μικρή κάρτα σε λίστα | `w185` |
| μεγάλη κάρτα / πλέγμα 2 στηλών | `w342` |
| αφίσα σε σελίδα λεπτομερειών | `w500` |
| backdrop σε όλο το πλάτος | `w780` |

- `cachePolicy="memory-disk"`: την κρατάει στη μνήμη **και** στον δίσκο, οπότε την επόμενη φορά (ακόμα και μετά από επανεκκίνηση) εμφανίζεται αμέσως.
- `recyclingKey`: στο `FlatList`, οι γραμμές «ανακυκλώνονται» (εβδ. 7). Χωρίς αυτό, για μια στιγμή μπορεί να δεις την αφίσα της **προηγούμενης** ταινίας που ήταν σε αυτή τη γραμμή.

Ένα placeholder για ταινίες χωρίς αφίσα:
```tsx
{movie.poster_path ? (
  <Image source={{ uri: posterUrl(movie.poster_path, "w185") }} style={styles.poster} />
) : (
  <View style={[styles.poster, { backgroundColor: colors.card, justifyContent: "center", alignItems: "center" }]}>
    <Ionicons name="film-outline" size={32} color={colors.textMuted} />
  </View>
)}
```

### 5. Διαβαθμίσεις (gradients)
```
npx expo install expo-linear-gradient
```
```tsx
import { LinearGradient } from "expo-linear-gradient";

<View>
  <Image source={...} style={StyleSheet.absoluteFill} />
  <LinearGradient colors={["transparent", "rgba(0,0,0,0.9)"]} style={StyleSheet.absoluteFill} />
  <Text style={{ color: "white" }}>Rocky</Text>
</View>
```
Το κλασικό εφέ «backdrop που σκουραίνει προς τα κάτω» στις σελίδες ταινιών.

Τα τρία στρώματα, το ένα πάνω στο άλλο:
```
┌──────────────────────┐
│  🖼️ εικόνα            │  ← 1. absoluteFill: γεμίζει τον γονιό
│  ░░ διαβάθμιση ░░░░  │  ← 2. από διάφανο (πάνω) σε σκούρο (κάτω)
│  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓  │
│  Rocky (άσπρο κείμενο)│  ← 3. διαβάζεται πάντα, όποια κι αν είναι η εικόνα
└──────────────────────┘
```
Το `StyleSheet.absoluteFill` είναι συντομία για `{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }` (εβδ. 6). Χωρίς τη διαβάθμιση, άσπρο κείμενο πάνω σε μια φωτεινή εικόνα (π.χ. χιόνι) δεν διαβάζεται.

Το `colors` δέχεται όσα χρώματα θες, και τα `start`/`end` αλλάζουν την κατεύθυνση:
```tsx
<LinearGradient colors={["#e50914", "#b00710"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} />  // οριζόντια
```

### 6. Blur
`expo-blur` (`<BlurView intensity={50} tint="dark" />`) για «θολά» φόντα, π.χ. σε tab bars ή modals.

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| ζωγραφίζεις πριν φορτώσουν οι γραμματοσειρές | «πήδημα» γραμματοσειράς | splash μέχρι `fontsLoaded` |
| `fontWeight: "bold"` σε custom γραμματοσειρά | κανονικά γράμματα στο Android | `fontFamily: "Inter_700Bold"` |
| γραμματοσειρά χωρίς ελληνικά | τετραγωνάκια ή άλλη γραμματοσειρά | φίλτρο «Greek» στο Google Fonts |
| `original` εικόνες σε λίστες | αργή λίστα, πολλά δεδομένα | `w185` / `w342` |
| εικονίδια από 3 οικογένειες | ασυνέπεια | μία οικογένεια |
| κενό όταν λείπει εικόνα | «σπασμένη» εμφάνιση | placeholder με εικονίδιο |

## Άσκηση (40')

Στο `movies-app`:

1. Διάλεξε μια γραμματοσειρά με ελληνικά από το Google Fonts, εγκατάστησέ την, και κράτα το splash μέχρι να φορτώσει.
2. Φτιάξε `AppText` με 4 variants (`title`, `subtitle`, `body`, `caption`) που παίρνει χρώμα από το θέμα. Αντικατέστησε όλα τα `<Text>` στις 3 κύριες οθόνες.
3. Στις αφίσες: σωστό μέγεθος TMDB ανά σημείο, `transition`, `placeholder` χρώματος, και placeholder με εικονίδιο όταν λείπει η αφίσα.
4. Στις λεπτομέρειες: backdrop πλάτους οθόνης με `LinearGradient` και τον τίτλο πάνω του.
5. Έλεγξε ότι όλα τα εικονίδια είναι από την ίδια οικογένεια.
6. **Bonus:** δοκίμασε `BlurView` στο tab bar (`tabBarBackground` στα options των Tabs, και `tabBarStyle: { position: "absolute" }`).

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 14 – Μέρα 2"`, `git push`.
