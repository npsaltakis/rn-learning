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

Γιατί τόσο αυστηρό: στο Play Store και στο App Store, η app σου **είναι** το αναγνωριστικό της. Το όνομα (`name`) μπορεί να το αλλάξεις όποτε θες, ενώ το `package` αν το αλλάξεις μετά τη δημοσίευση γίνεται **άλλη app**: οι χρήστες δεν θα πάρουν ενημέρωση και θα χαθούν οι κριτικές. Γι' αυτό το διαλέγεις προσεκτικά **πριν** το πρώτο build.

| | ✅ | ❌ |
|---|---|---|
| `package` | `com.npsaltakis.cinelist` | `com.example.app`, `CineList` (κεφαλαία, χωρίς τελείες) |
| `slug` | `cinelist` | `Cine List` (κενά) |
| `version` | `1.0.0` → `1.0.1` → `1.1.0` | `1`, `v1` |

#### Το `version` (semantic versioning)
Τρεις αριθμοί, `ΜΕΓΑΛΗ.ΜΙΚΡΗ.ΔΙΟΡΘΩΣΗ`:
- **1.0.0 → 1.0.1**: διόρθωσες ένα bug
- **1.0.1 → 1.1.0**: πρόσθεσες κάτι καινούριο (π.χ. αγαπημένα)
- **1.1.0 → 2.0.0**: μεγάλη αλλαγή (νέος σχεδιασμός, αλλαγή λειτουργίας)

Αυτό το βλέπει ο χρήστης στο store. Υπάρχει και ένας «εσωτερικός» αριθμός build (`versionCode` / `buildNumber`) που ανεβαίνει σε **κάθε** ανέβασμα, ακόμα και για την ίδια έκδοση. Θα τον αφήσουμε στο EAS (Μέρα 3).

#### Το `scheme`
Με το `scheme: "cinelist"`, ένα link `cinelist://movie/42` (σε email, WhatsApp, ειδοποίηση) ανοίγει την app **κατευθείαν** στο `app/movie/[id].tsx` με `id = "42"`. Το Expo Router το κάνει μόνο του, αφού η διεύθυνση είναι ίδια με την οθόνη (εβδ. 7).

#### `app.json` ή `app.config.ts`;
Αν χρειαστείς τιμές που αλλάζουν (π.χ. άλλο όνομα για τη δοκιμαστική έκδοση), υπάρχει και το `app.config.ts`, που είναι TypeScript και μπορεί να διαβάσει μεταβλητές. Για αρχή, το `app.json` αρκεί.

### 2. Εικονίδιο
- `icon.png`: **1024×1024**, PNG, χωρίς διαφάνεια (για iOS).
- `adaptive-icon.png` (Android): 1024×1024, με το σχέδιο **στο κέντρο** (περίπου στο μεσαίο 66%), γιατί το Android το κόβει σε κύκλο, τετράγωνο ή σταγόνα ανάλογα με το κινητό. Το φόντο δίνεται από το `backgroundColor`.

```
icon.png (iOS)               adaptive-icon.png (Android)
┌──────────────┐             ┌──────────────┐
│██████████████│             │              │  ← διαφανές: εδώ μπαίνει το backgroundColor
│████ 🎬 ██████│             │   ┌──────┐   │
│██████████████│             │   │  🎬  │   │  ← το σχέδιο στο μεσαίο ~66%
│██████████████│             │   └──────┘   │
└──────────────┘             └──────────────┘
γεμάτο, χωρίς διαφάνεια      το Android το κόβει σε ⬤ ▢ ή σταγόνα
(το iOS στρογγυλεύει μόνο του τις γωνίες)
```
Κανόνες για ένα καλό εικονίδιο:
- **Απλό**: φαίνεται σε μέγεθος νυχιού. Ένα σύμβολο, όχι λεπτομέρειες.
- **Χωρίς κείμενο**: σε τόσο μικρό μέγεθος δεν διαβάζεται, και το όνομα γράφεται ήδη από κάτω.
- **Αντίθεση**: να ξεχωρίζει και σε ανοιχτό και σε σκούρο φόντο οθόνης.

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

Η ροή:
```
πατάς το εικονίδιο → splash (το λειτουργικό το δείχνει αμέσως, πριν καν τρέξει JavaScript)
→ φορτώνει η JavaScript → preventAutoHideAsync: «μην το κρύψεις ακόμα»
→ RootLayout: initialized = false → return null (πίσω από το splash, δεν φαίνεται)
→ getSession() → initialized = true → useEffect → hideAsync()
→ το splash φεύγει και φαίνεται ΚΑΤΕΥΘΕΙΑΝ η σωστή οθόνη (login ή tabs)
```
- Το `preventAutoHideAsync()` μπαίνει **έξω** από το component, ώστε να τρέξει όσο πιο νωρίς γίνεται, πριν αποφασίσει το Expo να το κρύψει μόνο του.
- Το `hideAsync()` μπαίνει σε `useEffect` με `[initialized]`: συγχρονίζει κάτι «εξωτερικό» (το splash) με το state (εβδ. 4).
- ⚠️ Αν ξεχάσεις το `hideAsync()` (ή αν το `initialized` δεν γίνει ποτέ `true`), η app μένει **για πάντα** στο splash.

Για να ταιριάζει ομαλά, βάλε στο splash το **ίδιο** `backgroundColor` με το φόντο της πρώτης οθόνης. Έτσι η μετάβαση δεν «αναβοσβήνει».

### 4. ⚠️ Στο Expo Go δεν τα βλέπεις
Το Expo Go έχει **το δικό του** εικονίδιο και όνομα. Τα δικά σου θα τα δεις στο build της Τρίτης. Το splash μπορεί να φαίνεται μερικώς.

Γενικά, ό,τι είναι στο `app.json` αφορά το **«κέλυφος»** της app (εικονίδιο, όνομα, άδειες, splash), που φτιάχνεται στο build. Ό,τι είναι στον **κώδικά** σου (οθόνες, στυλ, λογική) το βλέπεις αμέσως με Fast Refresh. Γι' αυτό, μετά από αλλαγή στο `app.json`, χρειάζεται νέο build για να τη δεις στην πραγματική app.

### 5. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| εικονίδιο όχι 1024×1024 | σφάλμα στο build ή θολό | ακριβώς 1024×1024 PNG |
| διαφάνεια στο `icon.png` | το iOS τη γεμίζει με μαύρο | γεμάτο φόντο |
| σχέδιο ως την άκρη στο adaptive icon | κόβεται στον κύκλο | στο μεσαίο ~66% |
| αλλάζεις `package` μετά τη δημοσίευση | νέα, άσχετη app στο store | διάλεξέ το μία φορά |
| ξεχνάς το `hideAsync()` | κολλημένο splash | σε `useEffect` όταν είσαι έτοιμος |
| JSON με κόμμα στο τέλος | «Unexpected token» | το JSON δεν δέχεται τελικό κόμμα |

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
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 10 – Μέρα 1"`, `git push`.
