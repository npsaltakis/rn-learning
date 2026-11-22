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
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 19 – Μέρα 1"`, `git push`.
