# Εβδ. 10 – Μέρα 3: EAS Build για iOS (cloud) και TestFlight 🍎

Για iOS **δεν χρειάζεσαι Mac**: το EAS κάνει το build στο cloud. Χρειάζεσαι όμως λογαριασμό developer της Apple.

## ⚠️ Πριν ξεκινήσεις: το κόστος
Για να εγκαταστήσεις δική σου app σε iPhone (εκτός Expo Go) χρειάζεσαι **Apple Developer Program**: **99 $ τον χρόνο**.

- **Αν δεν θες να πληρώσεις τώρα:** διάβασε τη θεωρία για να ξέρεις πώς γίνεται, και συνέχισε να δοκιμάζεις σε iPhone μέσω Expo Go. Είναι απολύτως εντάξει.
- **Αν έχεις ή θα κάνεις λογαριασμό:** ακολούθησε τα βήματα.

## Θεωρία (20')

### 1. Τι χρειάζεται η Apple
- **Apple Developer account** (στο [developer.apple.com](https://developer.apple.com/programs/), με το Apple ID σου)
- **Certificates και provisioning profiles**: «άδειες» υπογραφής. 😌 Το EAS τα φτιάχνει **όλα μόνο του** αν το αφήσεις.
- Το `bundleIdentifier` από το `app.json` (Μέρα 1).

### 2. Τρόποι να το βάλεις σε iPhone

| Τρόπος | Για | Πώς |
|---|---|---|
| **Internal distribution** | το δικό σου iPhone και λίγα ακόμα | καταχωρείς τις συσκευές (`eas device:create`) και κάνεις build με profile `preview` |
| **TestFlight** | έως 10.000 δοκιμαστές με email ή link | build `production` → αποστολή στην Apple → εφαρμογή TestFlight |
| **App Store** | όλους | όπως το TestFlight, και μετά υποβολή για έλεγχο |

Το **TestFlight** είναι ο πιο συνηθισμένος δρόμος.

### 3. Build για iOS
```
eas build -p ios --profile production
```
- Συνδέεσαι με το Apple ID σου όταν σου ζητηθεί.
- Πες **ναι** όταν ρωτάει αν θες να φτιάξει τα certificates.
- Μην ξεχάσεις τις μεταβλητές περιβάλλοντος για το `production` environment (όπως χθες: `eas env:create ... --environment production`) και πρόσθεσε `"environment": "production"` στο profile του `eas.json`.

### 4. Αποστολή στο TestFlight
```
eas submit -p ios --latest
```
Ανεβάζει το τελευταίο build στο **App Store Connect**. Μετά από λίγο (συνήθως 10–30 λεπτά επεξεργασίας):
1. Στο [appstoreconnect.apple.com](https://appstoreconnect.apple.com) → η app σου → **TestFlight**.
2. Πρόσθεσε τον εαυτό σου ως δοκιμαστή (Internal Testing).
3. Στο iPhone κατέβασε την εφαρμογή **TestFlight** από το App Store και εγκατάστησε την app σου από εκεί.

💡 Συντόμευση που τα κάνει όλα μαζί: `eas build -p ios --profile production --auto-submit`.

### 5. Αυτόματος αριθμός build
Η Apple θέλει κάθε ανέβασμα να έχει μεγαλύτερο **build number**. Αντί να το αλλάζεις με το χέρι, στο `eas.json`:
```json
{
  "cli": { "appVersionSource": "remote" },
  "build": {
    "production": { "autoIncrement": true }
  }
}
```

### 6. Το ίδιο για Android
Για το Play Store το production build είναι **AAB** (όχι APK):
```
eas build -p android --profile production
```
```
eas submit -p android --latest
```
Περισσότερα στη Μέρα 5.

## Άσκηση (40')

**Χωρίς λογαριασμό Apple:**
1. Πρόσθεσε στο `eas.json` το `appVersionSource` και το `autoIncrement` (ισχύουν και για Android).
2. Τρέξε `eas build -p android --profile production` για να έχεις έτοιμο το AAB για τη Μέρα 5.
3. Γράψε στο `week10/day03/notes.md`, με δικά σου λόγια, τα βήματα για TestFlight, για να τα έχεις όταν τα χρειαστείς.

**Με λογαριασμό Apple:**
1. Τα παραπάνω (1–2).
2. Build για iOS, submit, και εγκατάσταση από το TestFlight στο iPhone σου. 🎉

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 10 – Μέρα 3"`, `git push`.
