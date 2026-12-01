# Εβδ. 19 – Μέρα 1: Development builds 🛠️

Το Expo Go είναι υπέροχο για να ξεκινάς, αλλά έχει όρια: περιέχει **μόνο** τις βιβλιοθήκες που έβαλε μέσα του το Expo. Για push notifications, `react-native-keyboard-controller`, πληρωμές, ή οποιαδήποτε βιβλιοθήκη με δικό της native κώδικα, χρειάζεσαι **δική σου εκδοχή του Expo Go**: ένα **development build**.

## Θεωρία (20')

### 1. Expo Go ή development build;
| | Expo Go | Development build |
|---|---|---|
| Στήσιμο | κανένα | ένα build στο EAS (~15') |
| Βιβλιοθήκες | μόνο όσες έχει το Expo Go | **οποιαδήποτε** |
| Εικονίδιο / όνομα | του Expo Go | τα **δικά σου** |
| Deep links, push | περιορισμένα | πλήρως |
| Γρήγορες αλλαγές (Fast Refresh) | ✅ | ✅ (το ίδιο!) |

Ένα development build είναι η app σου + τα εργαλεία ανάπτυξης. Το φτιάχνεις **μία φορά**, και μετά δουλεύεις όπως πριν με `npx expo start`. Νέο build χρειάζεσαι μόνο όταν προσθέτεις βιβλιοθήκη με native κώδικα ή αλλάζεις ρυθμίσεις στο `app.json`.

Γιατί το Expo Go δεν φτάνει πια: θυμήσου την εβδ. 6. Το Expo Go είναι μια **έτοιμη** app, που έχει μέσα της ένα σταθερό σετ από native βιβλιοθήκες. Μπορεί να τρέξει **μόνο** JavaScript που χρησιμοποιεί αυτές. Μια βιβλιοθήκη με **δικό της** native κώδικα (π.χ. `react-native-keyboard-controller`, εβδ. 14, ή το Sentry) δεν υπάρχει μέσα στο Expo Go, και δεν μπορεί να «κατέβει» από το PC σου, γιατί ο native κώδικας μπαίνει μόνο με **build**.

```
Expo Go                                  Development build
┌──────────────────────────┐             ┌──────────────────────────┐
│ native: ό,τι έβαλε η Expo│             │ native: ό,τι χρειάζεται  │  ← το φτιάχνεις εσύ (EAS)
│ ─────────────────────────│             │ Η ΔΙΚΗ ΣΟΥ app           │
│ JS: από το PC (Metro) ◀──┼── Wi-Fi     │ JS: από το PC (Metro) ◀──┼── Wi-Fi  ← ίδια ροή με πριν
└──────────────────────────┘             └──────────────────────────┘
```
Σκέψου το development build σαν **δικό σου, «προσωπικό» Expo Go**, που έχει ακριβώς τις native βιβλιοθήκες που χρειάζεται η app σου.

| | Expo Go | Development build | Preview / Production build |
|---|---|---|---|
| JavaScript | από το PC (ζωντανά) | από το PC (ζωντανά) | **μέσα** στην app |
| Χρειάζεται PC για να τρέξει | ναι | ναι | όχι |
| Για | αρχή, μάθηση | καθημερινή ανάπτυξη | δοκιμαστές, store |

### 2. Στήσιμο
```
npx expo install expo-dev-client
```
Στο `eas.json` υπάρχει ήδη το profile `development` (από την εβδ. 10):
```json
"development": {
  "developmentClient": true,
  "distribution": "internal",
  "environment": "development"
}
```
Μην ξεχάσεις τις μεταβλητές για το environment `development` (`eas env:create ... --environment development`).

### 3. Build
```
eas build -p android --profile development
```
Εγκατέστησε το APK στο κινητό (όπως στην εβδ. 10). Η app έχει **το δικό σου εικονίδιο**.

Για iOS: `eas build -p ios --profile development` (χρειάζεται λογαριασμό Apple Developer και καταχώρηση της συσκευής με `eas device:create`).

### 4. Δουλεύεις όπως πριν
```
npx expo start
```
Πάτα `s` για να γυρίσει από «Expo Go» σε «development build» αν χρειαστεί, και άνοιξε τη **δική σου** app στο κινητό. Βρίσκει τον server (ή σκανάρεις το QR μέσα από την app).

### 5. Πότε χρειάζεται νέο build
- ✅ Αλλαγή σε JS/TS κώδικα: **όχι**, Fast Refresh όπως πάντα.
- ❌ Νέα βιβλιοθήκη με native κώδικα (συνήθως όσες εγκαθιστάς με `npx expo install` και αναφέρουν «config plugin» ή «native module»): **ναι**.
- ❌ Αλλαγή σε `app.json` (plugins, permissions, εικονίδιο, scheme): **ναι**.

### 6. Τοπικό build (προαιρετικό)
Αν έχεις Android Studio: `npx expo run:android` φτιάχνει το build στον υπολογιστή σου, χωρίς να περιμένεις ουρά στο EAS. Για iOS χρειάζεται Mac.

### 7. Continuous Native Generation (CNG)
Οι φάκελοι `android/` και `ios/` **δεν** υπάρχουν στο project σου, και αυτό είναι σωστό. Το Expo τους φτιάχνει κάθε φορά από το `app.json` και τα plugins (`npx expo prebuild`). Έτσι οι αναβαθμίσεις είναι πολύ πιο εύκολες.

```
app.json + plugins  ──prebuild──▶  android/ + ios/  ──build──▶  APK / IPA
   (το «σχέδιο»)                     (προσωρινά, δεν
                                      μπαίνουν στο git)
```
Είναι η ίδια λογική με το `npm run site` αυτού του repo: τα `README.md` είναι η πηγή, και τα `index.html` φτιάχνονται από αυτά. Δεν «διορθώνεις» το `index.html` με το χέρι, γιατί θα ξαναγραφτεί. Το ίδιο εδώ: δεν αλλάζεις τίποτα στο `android/`, αλλάζεις το `app.json` (ή ένα config plugin).

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| νέα native βιβλιοθήκη χωρίς νέο build | «Cannot find native module» / crash | νέο development build |
| ανοίγεις την app χωρίς `npx expo start` | «Could not connect to development server» | ξεκίνα το Metro πρώτα |
| ανοίγεις το Expo Go αντί για τη δική σου app | λείπουν οι native βιβλιοθήκες | άνοιξε τη **δική σου** app (ή `s` στο terminal) |
| μεταβλητές μόνο για `preview` | κενές τιμές στο development build | `eas env:create … --environment development` |
| αλλαγές με το χέρι στο `android/` | χάνονται στο επόμενο prebuild | `app.json` / config plugin |

## Άσκηση (40')

Στο `movies-app`:

1. Εγκατάστησε το `expo-dev-client`.
2. Ρύθμισε τις μεταβλητές για το environment `development` στο EAS.
3. Κάνε `eas build -p android --profile development` και εγκατάστησέ το.
4. `npx expo start` και άνοιξε τη δική σου app. Άλλαξε ένα κείμενο και δες το Fast Refresh.
5. Τώρα που έχεις development build, εγκατάστησε το `react-native-keyboard-controller` της εβδ. 14 (θέλει νέο build, κάν' το) και αντικατέστησε το `KeyboardAvoidingView` στη φόρμα σύνδεσης με το `KeyboardAwareScrollView` του.
6. Δοκίμασε το deep link `cinelist://movie/1366`: δουλεύει πλέον με το κανονικό scheme.
7. **Bonus:** με `eas build:list` δες όλα τα builds σου, και ρίξε μια ματιά στο expo.dev → Builds.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 19 – Μέρα 1"`, `git push`.
