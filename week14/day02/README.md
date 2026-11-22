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

### 6. Blur
`expo-blur` (`<BlurView intensity={50} tint="dark" />`) για «θολά» φόντα, π.χ. σε tab bars ή modals.

## Άσκηση (40')

Στο `movies-app`:

1. Διάλεξε μια γραμματοσειρά με ελληνικά από το Google Fonts, εγκατάστησέ την, και κράτα το splash μέχρι να φορτώσει.
2. Φτιάξε `AppText` με 4 variants (`title`, `subtitle`, `body`, `caption`) που παίρνει χρώμα από το θέμα. Αντικατέστησε όλα τα `<Text>` στις 3 κύριες οθόνες.
3. Στις αφίσες: σωστό μέγεθος TMDB ανά σημείο, `transition`, `placeholder` χρώματος, και placeholder με εικονίδιο όταν λείπει η αφίσα.
4. Στις λεπτομέρειες: backdrop πλάτους οθόνης με `LinearGradient` και τον τίτλο πάνω του.
5. Έλεγξε ότι όλα τα εικονίδια είναι από την ίδια οικογένεια.
6. **Bonus:** δοκίμασε `BlurView` στο tab bar (`tabBarBackground` στα options των Tabs, και `tabBarStyle: { position: "absolute" }`).

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 14 – Μέρα 2"`, `git push`.
