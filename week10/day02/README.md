# Εβδ. 10 – Μέρα 2: EAS Build για Android 🤖

Σήμερα φτιάχνεις ένα **πραγματικό αρχείο εγκατάστασης** (APK) και βάζεις την app σου στο κινητό σαν κανονική εφαρμογή, με το δικό σου εικονίδιο, χωρίς Expo Go.

## Τι είναι το EAS
**Expo Application Services**: οι servers του Expo κάνουν το build στο cloud. Δεν χρειάζεσαι Android Studio. Το δωρεάν πλάνο δίνει αρκετά builds τον μήνα για μάθηση (μπορεί να περιμένεις λίγα λεπτά στην ουρά).

## Θεωρία και βήματα (60', σήμερα είναι πρακτική)

### 1. Λογαριασμός και CLI
1. Κάνε λογαριασμό στο [expo.dev](https://expo.dev/signup) (δωρεάν).
2. Εγκατάστησε το εργαλείο:
```
npm install -g eas-cli
```
```
eas login
```

### 2. Ρύθμιση του project
Στον φάκελο `projects/movies-app`:
```
eas build:configure
```
Διάλεξε **All** (ή Android). Δημιουργεί το `eas.json`:
```json
{
  "build": {
    "development": { "developmentClient": true, "distribution": "internal" },
    "preview": { "distribution": "internal" },
    "production": {}
  }
}
```
Οι τρεις «profiles»:
- **development**: build με εργαλεία ανάπτυξης (για όταν χρειαστείς βιβλιοθήκες που δεν υπάρχουν στο Expo Go)
- **preview**: για να το εγκαταστήσεις στο κινητό σου ή να το δώσεις σε φίλους
- **production**: για το Play Store / App Store

Για να βγάζει το `preview` **APK** (αρχείο που εγκαθίσταται κατευθείαν), πρόσθεσε:
```json
"preview": {
  "distribution": "internal",
  "environment": "preview",
  "android": { "buildType": "apk" }
}
```

### 3. ⚠️ Οι μεταβλητές του `.env`
Το `.env` δεν ανεβαίνει στους servers του EAS, οπότε το build **δεν** θα έχει τα κλειδιά σου (TMDB, Supabase). Τα δηλώνεις στο EAS:
```
eas env:create --name EXPO_PUBLIC_TMDB_TOKEN --value "eyJ..." --environment preview --visibility plaintext
```
Το ίδιο για `EXPO_PUBLIC_SUPABASE_URL` και `EXPO_PUBLIC_SUPABASE_KEY`. (Ή από το site: expo.dev → το project σου → **Environment variables**.)

### 4. Build!
```
eas build -p android --profile preview
```
- Την πρώτη φορά ρωτάει αν θες να φτιάξει **keystore** (το «κλειδί» υπογραφής της app). Πες **ναι**. Το EAS το φυλάει για σένα.
- Περιμένεις 10–20 λεπτά. Μπορείς να βλέπεις την πρόοδο στο expo.dev.
- Στο τέλος σου δίνει **link και QR code**.

### 5. Εγκατάσταση
Άνοιξε το link από το κινητό → κατέβασε το APK → άνοιξέ το. Το Android θα ζητήσει άδεια «εγκατάσταση από άγνωστες πηγές» για τον browser. Δώσ' την.

🎉 **Η app σου είναι στο κινητό, με το δικό σου εικονίδιο και όνομα.**

### 6. Ενημερώσεις
Κάθε αλλαγή = νέο build. Πριν από αυτό, ανέβασε το `version` στο `app.json` (1.0.0 → 1.0.1).
💡 Για μικρές αλλαγές μόνο σε JavaScript υπάρχει και το **EAS Update** (`eas update`), που στέλνει την αλλαγή «στον αέρα» χωρίς νέο build. Αξίζει να το δεις μετά το πρόγραμμα.

## Αν κάτι πάει στραβά
- Διάβασε τα logs του build στο expo.dev (κόκκινες γραμμές).
- Τρέξε `npx expo-doctor`.
- Η app ανοίγει και κλείνει αμέσως; Συνήθως λείπουν οι μεταβλητές του βήματος 3.
- Στείλε μου το σφάλμα και το λύνουμε μαζί.

## Άσκηση
1. Κάνε όλα τα βήματα και εγκατάστησε την app στο κινητό.
2. Δοκίμασε **όλες** τις λειτουργίες της (σύνδεση, αγαπημένα, ειδοποιήσεις, κάμερα). Γράψε σε μια λίστα ό,τι δεν δουλεύει σωστά.
3. **Bonus:** στείλε το link σε έναν φίλο με Android να τη δοκιμάσει.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 10 – Πρώτο APK!"`, `git push`.
