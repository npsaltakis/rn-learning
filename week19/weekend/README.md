# Εβδ. 19 – Σαββατοκύριακο: Movies App v1.1 🚀

Βγάζεις τη **νέα έκδοση** της app σου, με όλα όσα πρόσθεσες στο Μέρος 2, όπως θα το έκανε μια πραγματική ομάδα.

**Χρόνος:** 1 ώρα.

## 1. Πριν το build
- [ ] `npm run check` (typecheck + lint + tests): όλα πράσινα
- [ ] Maestro E2E: περνάνε
- [ ] `npx expo-doctor`: χωρίς προβλήματα
- [ ] Δοκιμή σε **λειτουργία πτήσης** και με **άρνηση όλων των αδειών**
- [ ] Δοκιμή με μεγάλα γράμματα και VoiceOver/TalkBack (γρήγορος έλεγχος)
- [ ] Κανένα μυστικό στον κώδικα ή στο `EXPO_PUBLIC_*` (το TMDB μέσω Edge Function)
- [ ] Sentry ενεργό στα builds

## 2. Έκδοση
- Στο `app.json`: `"version": "1.1.0"`
- Γράψε `CHANGELOG.md` στο `movies-app`:
  ```
  ## 1.1.0
  ### Νέα
  - Κριτικές ταινιών σε πραγματικό χρόνο
  - Σινεμά κοντά μου με χάρτη
  - Animations και χειρονομίες
  - Κλείδωμα με βιομετρικά
  - Ειδοποιήσεις
  ### Βελτιώσεις
  - Λειτουργεί και χωρίς internet
  - Γρηγορότερες λίστες (FlashList)
  ```

## 3. Build και έλεγχος
```
eas build -p android --profile preview
```
Εγκατάσταση, και ένα τελευταίο πέρασμα όλων των λειτουργιών.

## 4. Production
```
eas build -p android --profile production
```
Αν έχεις λογαριασμό στο Play Console (εβδ. 10): ανέβασμα στο **Internal testing** (ή στο **Closed testing** για να ξεκινήσουν οι 14 μέρες με τους 12 δοκιμαστές).

## 5. Μετά την κυκλοφορία
- Μια μικρή διόρθωση; `eas update --channel production`.
- Παρακολούθησε το **Sentry** τις επόμενες μέρες.

## Bonus
Δημιούργησε ένα **git tag** για την έκδοση:
```
git tag movies-app-v1.1.0
```
```
git push --tags
```

## Κλείσιμο
Τσέκαρε το Σ/Κ στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 19 – Movies App v1.1.0"`, `git push`.
