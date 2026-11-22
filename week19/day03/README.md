# Εβδ. 19 – Μέρα 3: EAS Update: ενημερώσεις «στον αέρα» 🛰️

Βρήκες ένα bug σε ένα κείμενο ή σε μια λογική. Αντί για νέο build, ανέβασμα στο Play Store και αναμονή για έλεγχο, στέλνεις τη διόρθωση **κατευθείαν** στα κινητά των χρηστών, σε λίγα λεπτά.

## Θεωρία (20')

### 1. Πώς γίνεται
Μια app React Native έχει δύο κομμάτια:
- **Native κομμάτι** (ο «κινητήρας»): αλλάζει **μόνο** με νέο build από το store.
- **JavaScript bundle** (ο κώδικάς σου, οι εικόνες): αυτό μπορεί να αντικατασταθεί «στον αέρα».

Το **EAS Update** ανεβάζει νέο JS bundle. Η app το κατεβάζει στο παρασκήνιο και το χρησιμοποιεί την **επόμενη** φορά που θα ανοίξει.

### 2. Τι μπορείς και τι δεν μπορείς να στείλεις
| ✅ Με EAS Update | ❌ Θέλει νέο build |
|---|---|
| διορθώσεις σε JS/TS | νέα βιβλιοθήκη με native κώδικα |
| αλλαγές σε UI, κείμενα, στυλ | αλλαγές στο `app.json` (permissions, plugins, εικονίδιο) |
| νέες εικόνες στο `assets/` | αναβάθμιση έκδοσης Expo SDK |

⚠️ Οι κανόνες των stores επιτρέπουν updates για **διορθώσεις και βελτιώσεις**, όχι για να αλλάξεις εντελώς τη φύση της app μετά τον έλεγχο.

### 3. Στήσιμο
```
npx expo install expo-updates
```
```
eas update:configure
```
Ρυθμίζει το `app.json` (`updates.url`, `runtimeVersion`) και τα **channels** στο `eas.json`:
```json
"preview": { "channel": "preview", ... },
"production": { "channel": "production", ... }
```
Χρειάζεται **νέο build** μετά το στήσιμο, ώστε η app να «ξέρει» να ψάχνει updates.

### 4. `runtimeVersion`: η «συμβατότητα»
Ένα update πηγαίνει **μόνο** σε builds με το ίδιο `runtimeVersion`. Με τη ρύθμιση:
```json
"runtimeVersion": { "policy": "appVersion" }
```
ισχύει: ίδια `version` στο `app.json` = συμβατά. Όταν κάνεις αλλαγή που θέλει νέο build, ανεβάζεις το `version`.

### 5. Αποστολή update
```
eas update --channel preview --message "Διόρθωση στη μορφή της διάρκειας"
```
Οι χρήστες του preview build το παίρνουν την επόμενη φορά που ανοίγουν την app (κατεβαίνει στην πρώτη, εφαρμόζεται στη δεύτερη).

### 6. Έλεγχος από κώδικα
Για άμεση εφαρμογή (π.χ. κουμπί «Υπάρχει νέα έκδοση, επανεκκίνηση»):
```ts
import * as Updates from "expo-updates";

const check = async () => {
  if (__DEV__) return; // δεν δουλεύει σε development
  const res = await Updates.checkForUpdateAsync();
  if (res.isAvailable) {
    await Updates.fetchUpdateAsync();
    await Updates.reloadAsync();
  }
};
```

### 7. Rollback
Αν ένα update έχει bug:
```
eas update:rollback
```
ή από το expo.dev → Updates. Γι' αυτό: στείλε πρώτα στο `preview`, δοκίμασε, και μετά στο `production`.

### 8. Ποια έκδοση τρέχει;
```ts
Updates.updateId;      // id του update (ή null αν τρέχει το αρχικό bundle)
Updates.createdAt;
```
Δείξ' το στο Προφίλ (μικρά γράμματα), για να ξέρεις τι έχει ο κάθε χρήστης όταν σου αναφέρει πρόβλημα.

## Άσκηση (40')

Στο `movies-app`:

1. Στήσε το `expo-updates` με `eas update:configure` και `runtimeVersion: { policy: "appVersion" }`.
2. Κάνε νέο **preview** build (APK) και εγκατάστησέ το.
3. Άλλαξε κάτι ορατό (π.χ. το κείμενο στην αρχική) και τρέξε `eas update --channel preview --message "..."`.
4. Κλείσε και άνοιξε την app **δύο φορές**: βλέπεις την αλλαγή;
5. Πρόσθεσε στο Προφίλ «Έκδοση 1.0.0 · update 3f2a…» με τα `Updates.updateId` / `Constants.expoConfig.version`.
6. Πρόσθεσε έλεγχο για update όταν η app ανοίγει, με toast «Νέα έκδοση διαθέσιμη, [Επανεκκίνηση]».
7. **Bonus:** στείλε ένα update με επίτηδες bug και κάνε rollback.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 19 – Μέρα 3"`, `git push`.
