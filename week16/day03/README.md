# Εβδ. 16 – Μέρα 3: Deep links 🔗

Ένα link που ανοίγει την app σου **κατευθείαν σε συγκεκριμένη οθόνη**: ο φίλος σου στέλνει «δες αυτή την ταινία» και, πατώντας το, ανοίγει η σελίδα της μέσα στην app.

## Θεωρία (20')

### 1. Δύο είδη links
| Είδος | Μορφή | Πότε |
|---|---|---|
| **Custom scheme** | `cinelist://movie/1366` | εύκολο, δουλεύει αμέσως, αλλά μόνο αν η app είναι εγκατεστημένη |
| **Universal / App links** | `https://cinelist.app/movie/1366` | κανονικό link· ανοίγει την app αν υπάρχει, αλλιώς τη σελίδα στο web. Θέλει δικό σου domain |

### 2. Με το Expo Router είναι σχεδόν δωρεάν
Επειδή κάθε αρχείο στο `app/` είναι ήδη μια διεύθυνση, το `app/movie/[id].tsx` απαντάει **αυτόματα** στο `cinelist://movie/1366`. Χρειάζεται μόνο το `scheme` στο `app.json`:
```json
{ "expo": { "scheme": "cinelist" } }
```

### 3. Δοκιμή
Στο **Expo Go** το scheme είναι του Expo Go, οπότε το link έχει άλλη μορφή. Το βλέπεις στο terminal όταν τρέχει το `npx expo start` (κάτι σαν `exp://192.168.1.5:8081`). Δοκιμή:
```
npx uri-scheme open "exp://192.168.1.5:8081/--/movie/1366" --android
```
ή στείλε το link στον εαυτό σου (π.χ. σε σημειώσεις ή email) και πάτα το από το κινητό.

Σε **development/production build** (εβδ. 18–19) δουλεύει το κανονικό `cinelist://movie/1366`.

### 4. Φτιάχνεις links από κώδικα
```tsx
import * as Linking from "expo-linking";

const url = Linking.createURL(`/movie/${movie.id}`);
// στο Expo Go: exp://…/--/movie/1366
// στο build:   cinelist://movie/1366
```
Έτσι το «Κοινοποίηση» μπορεί να στέλνει link που ανοίγει την app.

### 5. Τι γίνεται με τις προστατευμένες οθόνες;
Αν το link ανοίξει την app και ο χρήστης δεν είναι συνδεδεμένος, το `Stack.Protected` (εβδ. 9) τον πηγαίνει στη σύνδεση. Για καλύτερη εμπειρία, θυμήσου πού ήθελε να πάει και στείλ' τον εκεί μετά τη σύνδεση.

### 6. Οθόνη που δεν υπάρχει
Λάθος link → `app/+not-found.tsx`. Φρόντισε να έχει κουμπί «Πήγαινε στην αρχική».

### 7. Universal links (για αργότερα)
Χρειάζονται:
- ένα domain δικό σου
- ένα αρχείο στο domain (`apple-app-site-association` για iOS, `assetlinks.json` για Android) που λέει «αυτό το domain ανήκει σε αυτή την app»
- ρυθμίσεις στο `app.json` (`ios.associatedDomains`, `android.intentFilters`)

Ο οδηγός του Expo («Linking → Universal links») τα εξηγεί βήμα βήμα.

### 8. Links από ειδοποιήσεις
Ήδη το έκανες στην εβδ. 9 με `router.push`. Με deep links, η ειδοποίηση μπορεί να κουβαλάει απλώς ένα `url` και να το ανοίγεις με `Linking.openURL`.

## Άσκηση (40')

Στο `movies-app`:

1. Βάλε `scheme` στο `app.json`.
2. Βρες το link του Expo Go στο terminal και άνοιξε από το κινητό σου απευθείας τις λεπτομέρειες μιας ταινίας.
3. Η «Κοινοποίηση» στέλνει πλέον **και** link της app (`Linking.createURL`) δίπλα στο link του TMDB.
4. Άνοιξε ένα link για ταινία με id που δεν υπάρχει (`/movie/0`) και φρόντισε η οθόνη να δείχνει «Δεν βρέθηκε» με κουμπί επιστροφής.
5. Άνοιξε ένα εντελώς λάθος link (`/xyz`) και έλεγξε το `+not-found`.
6. Αποσυνδέσου, άνοιξε link ταινίας, συνδέσου: σε πηγαίνει στην ταινία; Αν όχι, κράτα το «πού ήθελε να πάει» σε ένα store και κάνε `router.replace` μετά τη σύνδεση.
7. **Bonus:** διάβασε τον οδηγό του Expo για universal links και γράψε στο `week16/day03/notes.md` τι θα χρειαζόσουν για το `https://cinelist.app`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 16 – Μέρα 3"`, `git push`.
