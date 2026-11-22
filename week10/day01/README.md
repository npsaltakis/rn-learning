# Εβδ. 10 – Μέρα 1: `app.json`, εικονίδιο, splash screen

Η app σου δουλεύει. Τώρα της δίνεις **ταυτότητα**: όνομα, εικονίδιο, οθόνη εκκίνησης και μοναδικό αναγνωριστικό για τα stores.

## Θεωρία (20')

### 1. Το `app.json`
```json
{
  "expo": {
    "name": "CineList",
    "slug": "cinelist",
    "version": "1.0.0",
    "scheme": "cinelist",
    "orientation": "portrait",
    "icon": "./assets/images/icon.png",
    "userInterfaceStyle": "automatic",
    "ios": {
      "bundleIdentifier": "com.npsaltakis.cinelist",
      "supportsTablet": true
    },
    "android": {
      "package": "com.npsaltakis.cinelist",
      "adaptiveIcon": {
        "foregroundImage": "./assets/images/adaptive-icon.png",
        "backgroundColor": "#111111"
      }
    },
    "plugins": [
      "expo-router",
      [
        "expo-splash-screen",
        {
          "image": "./assets/images/splash-icon.png",
          "imageWidth": 200,
          "resizeMode": "contain",
          "backgroundColor": "#111111"
        }
      ]
    ]
  }
}
```

| Πεδίο | Τι είναι |
|---|---|
| `name` | το όνομα κάτω από το εικονίδιο στο κινητό |
| `slug` | το όνομα του project στους servers του Expo (μικρά, χωρίς κενά) |
| `version` | η έκδοση που βλέπει ο χρήστης (1.0.0, 1.0.1…) |
| `scheme` | για links που ανοίγουν την app (`cinelist://movie/42`) |
| `ios.bundleIdentifier` / `android.package` | **μοναδικό** αναγνωριστικό στα stores. ⚠️ Δεν αλλάζει **ποτέ** μετά την πρώτη δημοσίευση |

Η μορφή του αναγνωριστικού είναι «ανάποδο domain»: `com.τοονομασου.τοονοματηςapp`.

### 2. Εικονίδιο
- `icon.png`: **1024×1024**, PNG, χωρίς διαφάνεια (για iOS).
- `adaptive-icon.png` (Android): 1024×1024, με το σχέδιο **στο κέντρο** (περίπου στο μεσαίο 66%), γιατί το Android το κόβει σε κύκλο, τετράγωνο ή σταγόνα ανάλογα με το κινητό. Το φόντο δίνεται από το `backgroundColor`.

Εργαλεία: Figma, Canva, ή ακόμα και ένα απλό emoji 🎬 σε χρωματιστό φόντο. Για να δεις πώς θα κοπεί: το δωρεάν εργαλείο [Icon Kitchen](https://icon.kitchen) σε βοηθάει με τα adaptive icons.

### 3. Splash screen
Η οθόνη που φαίνεται για 1–2 δευτερόλεπτα όσο φορτώνει η app. Ρυθμίζεται από το plugin `expo-splash-screen` (όπως πάνω).

Αν θες να μένει μέχρι να φορτώσει κάτι (π.χ. η session του Supabase):
```tsx
import * as SplashScreen from "expo-splash-screen";

SplashScreen.preventAutoHideAsync(); // έξω από το component

export default function RootLayout() {
  const initialized = useAuth((s) => s.initialized);

  useEffect(() => {
    if (initialized) SplashScreen.hideAsync();
  }, [initialized]);
  ...
}
```
Έτσι αντικαθιστάς το `ActivityIndicator` της εβδ. 9 με κάτι πολύ πιο επαγγελματικό.

### 4. ⚠️ Στο Expo Go δεν τα βλέπεις
Το Expo Go έχει **το δικό του** εικονίδιο και όνομα. Τα δικά σου θα τα δεις στο build της Τρίτης. Το splash μπορεί να φαίνεται μερικώς.

## Άσκηση (40')

Στο `movies-app`:

1. Δώσε όνομα στην app σου (`name`, `slug`).
2. Βάλε `android.package` και `ios.bundleIdentifier` με τη μορφή `com.τοονομασου.τοονοματηςapp`. Σκέψου καλά πριν το αποφασίσεις: είναι μόνιμο.
3. Σχεδίασε εικονίδιο 1024×1024 και adaptive icon, και βάλ' τα στο `assets/images/`.
4. Σχεδίασε splash (το λογότυπο σε σκούρο φόντο) και ρύθμισε το plugin.
5. Κράτα το splash μέχρι να διαβαστεί η session (`preventAutoHideAsync` / `hideAsync`).
6. Τρέξε `npx expo-doctor` στον φάκελο του project. Ελέγχει για προβλήματα πριν το build. Διόρθωσε ό,τι βγάλει.
7. **Bonus:** βάλε `"userInterfaceStyle": "dark"` αν η app σου είναι μόνο σκούρα, ώστε τα συστημικά παράθυρα (`Alert`, πληκτρολόγιο) να είναι κι αυτά σκούρα.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 10 – Μέρα 1"`, `git push`.
