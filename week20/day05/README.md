# Εβδ. 20 – Μέρα 5: Tests και build 🧪📦

Η τελευταία μέρα δουλειάς: δίχτυ ασφαλείας και το πρώτο πραγματικό build της δεύτερης app σου.

## Λίστα ελέγχου (60')

### 1. Tests (εβδ. 18)
- [ ] Jest + Testing Library στημένα
- [ ] Unit tests για τη λογική σου (μορφοποιήσεις, υπολογισμοί, Zod schemas): τουλάχιστον 8
- [ ] Component tests για τα 3 πιο σημαντικά components
- [ ] Ένα screen test με mock του API (επιτυχία + σφάλμα)
- [ ] (Προαιρετικό) Ένα Maestro flow για την κύρια ροή
- [ ] `npm run check`: όλα πράσινα
- [ ] GitHub Actions για το νέο project

### 2. Production-ready (εβδ. 10, 19)
- [ ] `app.json`: όνομα, `version: "1.0.0"`, `package` / `bundleIdentifier`, εικονίδιο, splash, κείμενα αδειών
- [ ] Μεταβλητές στο EAS για κάθε environment
- [ ] Κανένα μυστικό στον κώδικα (Edge Function αν χρειάζεται, εβδ. 17)
- [ ] Sentry (εβδ. 19)
- [ ] EAS Update ρυθμισμένο (εβδ. 19)
- [ ] `npx expo-doctor`

### 3. Build
```
eas build -p android --profile preview
```
- [ ] Εγκατάσταση στο κινητό σου
- [ ] Πέρασμα όλων των λειτουργιών
- [ ] Δοκιμή χωρίς internet και με άρνηση αδειών

## Στο τέλος της μέρας
Η δεύτερη app σου είναι **εγκατεστημένη στο κινητό σου**, με tests, και έτοιμη για ενημερώσεις «στον αέρα». 🎉

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 20 – Tests και build"`, `git push`.
