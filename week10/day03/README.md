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

Γιατί η Apple είναι πιο αυστηρή από το Android: στο iPhone **δεν** μπορείς να εγκαταστήσεις ένα αρχείο από το internet, όπως το APK χθες. Κάθε app πρέπει να είναι υπογεγραμμένη από developer που η Apple ξέρει, και να επιτρέπεται για τη συγκεκριμένη συσκευή ή να έρχεται από το TestFlight / App Store.

| | Android | iOS |
|---|---|---|
| Λογαριασμός | 25 $, μία φορά | 99 $ **τον χρόνο** |
| Δοκιμή στο κινητό σου | APK, το ανοίγεις και εγκαθίσταται | καταχώρηση συσκευής ή TestFlight |
| Υπογραφή | keystore | certificate + provisioning profile |
| Έλεγχος πριν το store | συνήθως ώρες | συνήθως 1–2 μέρες |

Τα «certificates» και τα «provisioning profiles» σκέψου τα σαν **διαβατήριο** (ποιος είσαι, ως developer) και **βίζα** (ποια app, σε ποιες συσκευές). Παλιά ήταν ο εφιάλτης κάθε iOS developer. Το EAS τα φτιάχνει, τα φυλάει και τα ανανεώνει.

### 2. Τρόποι να το βάλεις σε iPhone

| Τρόπος | Για | Πώς |
|---|---|---|
| **Internal distribution** | το δικό σου iPhone και λίγα ακόμα | καταχωρείς τις συσκευές (`eas device:create`) και κάνεις build με profile `preview` |
| **TestFlight** | έως 10.000 δοκιμαστές με email ή link | build `production` → αποστολή στην Apple → εφαρμογή TestFlight |
| **App Store** | όλους | όπως το TestFlight, και μετά υποβολή για έλεγχο |

Το **TestFlight** είναι ο πιο συνηθισμένος δρόμος.

```
eas build -p ios --profile production    (≈ 15–30')
        │
eas submit -p ios --latest  ──▶ App Store Connect  (επεξεργασία 10–30')
                                     │
                     ┌───────────────┴───────────────┐
               TestFlight                        App Store
         (δοκιμαστές, σε λεπτά)        (υποβολή → έλεγχος Apple → όλοι)
```
Το ίδιο build πάει και στο TestFlight και (αργότερα) στο App Store. Το TestFlight είναι το «δοκιμαστικό» στάδιο, πριν το δουν όλοι.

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
Θυμήσου τη Μέρα 1: υπάρχουν **δύο** αριθμοί.

| | Ποιος τον βλέπει | Πότε ανεβαίνει | Πού |
|---|---|---|---|
| `version` (1.0.0) | ο χρήστης | όταν **εσύ** αποφασίσεις νέα έκδοση | `app.json` |
| build number (1, 2, 3…) | το store | σε **κάθε** ανέβασμα | το EAS, με `autoIncrement` |

Π.χ. ανεβάζεις το 1.0.0, βρίσκεις ένα λάθος στο TestFlight, το διορθώνεις και ξανανεβάζεις: η έκδοση μένει 1.0.0, αλλά το build γίνεται 2. Χωρίς νέο build number, η Apple **απορρίπτει** το ανέβασμα.

Με το `"appVersionSource": "remote"`, τον αριθμό τον κρατάει το EAS στους servers του (και όχι το `app.json`), οπότε δεν μπερδεύεται αν κάνεις build από δύο υπολογιστές.

### 6. Το ίδιο για Android
Για το Play Store το production build είναι **AAB** (όχι APK):
```
eas build -p android --profile production
```
```
eas submit -p android --latest
```
Περισσότερα στη Μέρα 5.

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| χωρίς ενεργό Apple Developer (99 $) | το build σταματάει στα certificates | ενεργός λογαριασμός πρώτα |
| ίδιο build number | η Apple απορρίπτει το ανέβασμα | `autoIncrement: true` |
| μεταβλητές μόνο στο `preview` | το production build κλείνει αμέσως | `eas env:create … --environment production` |
| λάθος `bundleIdentifier` | δεν ταιριάζει με το App Store Connect | ίδιο με το `app.json` |
| περιμένεις το build αμέσως στο TestFlight | «δεν το βλέπω» | περίμενε την επεξεργασία (10–30') |

## Άσκηση (40')

**Χωρίς λογαριασμό Apple:**
1. Πρόσθεσε στο `eas.json` το `appVersionSource` και το `autoIncrement` (ισχύουν και για Android).
2. Τρέξε `eas build -p android --profile production` για να έχεις έτοιμο το AAB για τη Μέρα 5.
3. Γράψε στο `week10/day03/notes.md`, με δικά σου λόγια, τα βήματα για TestFlight, για να τα έχεις όταν τα χρειαστείς.

**Με λογαριασμό Apple:**
1. Τα παραπάνω (1–2).
2. Build για iOS, submit, και εγκατάσταση από το TestFlight στο iPhone σου. 🎉

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 10 – Μέρα 3"`, `git push`.
