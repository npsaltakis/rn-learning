# Εβδ. 19 – Μέρα 4: Crash reporting με Sentry 🚨

Όταν η app κρασάρει στο κινητό ενός χρήστη, **εσύ δεν το βλέπεις**. Ο χρήστης απλώς τη σβήνει. Το **Sentry** καταγράφει κάθε σφάλμα με όλες τις λεπτομέρειες (ποια γραμμή, ποιο κινητό, τι έκανε ο χρήστης πριν) και σε ειδοποιεί.

## Θεωρία (20')

### 0. Το πρόβλημα
Στο development, όταν κάτι σκάει, βλέπεις την κόκκινη οθόνη, το μήνυμα, το αρχείο και τη γραμμή (εβδ. 10). Στους **χρήστες** σου όμως:
```
η app απλώς κλείνει 💥 → ο χρήστης ξανανοίγει, ή σβήνει την app, ή γράφει «χάλια app» στο store
                         εσύ: δεν ξέρεις ΤΙΠΟΤΑ (τι κινητό, ποια οθόνη, ποιο σφάλμα)
```
Το **Sentry** είναι ένα «μαύρο κουτί» σαν των αεροπλάνων: όταν κάτι πάει στραβά σε **οποιοδήποτε** κινητό, καταγράφει τι έγινε και σου το στέλνει, με όλες τις λεπτομέρειες που θα έβλεπες στην κόκκινη οθόνη (και περισσότερες).

### 1. Λογαριασμός
[sentry.io](https://sentry.io): δωρεάν πλάνο για μικρά projects. Φτιάξε project τύπου **React Native**.

### 2. Εγκατάσταση
Ο πιο εύκολος τρόπος είναι ο οδηγός του Sentry:
```
npx @sentry/wizard@latest -i reactNative
```
Ρυθμίζει τα πάντα (πακέτο, plugin στο `app.json`, μεταβλητές). Αλλιώς, ακολούθησε τον οδηγό «Using Sentry» στα docs του Expo.

⚠️ Θέλει **νέο build** (native κώδικας).

### 3. Αρχικοποίηση
```tsx
// app/_layout.tsx
import * as Sentry from "@sentry/react-native";

Sentry.init({
  dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
  enabled: !__DEV__,          // μόνο στα κανονικά builds
  tracesSampleRate: 0.2,      // 20% των «διαδρομών» για μετρήσεις απόδοσης
});

function RootLayout() { ... }

export default Sentry.wrap(RootLayout);
```
Το DSN **δεν** είναι μυστικό: επιτρέπεται να είναι στην app.

- **`dsn`**: η «διεύθυνση» του project σου στο Sentry: πού να στέλνει τα σφάλματα. Όπως το publishable key του Supabase (εβδ. 9), λέει μόνο «αυτή η app στέλνει εδώ».
- **`enabled: !__DEV__`**: το `__DEV__` είναι `true` στο development. Εκεί έχεις την κόκκινη οθόνη, και δεν θες να γεμίσει το Sentry με τα σφάλματα που κάνεις όσο γράφεις κώδικα.
- **`tracesSampleRate`**: πέρα από σφάλματα, το Sentry μπορεί να μετράει **πόσο αργεί** κάτι (άνοιγμα οθόνης, κλήση API). Το 0.2 = «μέτρα το 20% των περιπτώσεων», για να μη στέλνεις τεράστιο όγκο δεδομένων.
- **`Sentry.wrap(RootLayout)`**: «τυλίγει» όλη την app, ώστε να πιάνει σφάλματα παντού και να καταγράφει την πλοήγηση.

### 4. Τι καταγράφεται αυτόματα
- Κάθε σφάλμα JavaScript που δεν πιάστηκε
- Native crashes
- Ποιο κινητό, ποιο λειτουργικό, ποια έκδοση της app
- «Breadcrumbs»: τι έγινε λίγο πριν (πατήματα, πλοήγηση, κλήσεις δικτύου)

Ένα σφάλμα στο Sentry μοιάζει κάπως έτσι:
```
TypeError: Cannot read property 'map' of undefined
  at CastList (app/movie/[id].tsx:42)          ← το ΔΙΚΟ ΣΟΥ αρχείο και γραμμή (χάρη στα source maps, §7)

Breadcrumbs (τι έγινε πριν):
  10:42:01  navigation   /(tabs) → /movie/1366
  10:42:01  http         GET …/movie/1366 → 200
  10:42:02  ui.click     «Ηθοποιοί»
  10:42:02  💥 error

Συσκευή: Samsung Galaxy A52 · Android 14 · app 1.1.0 (update 3f2a…)
Χρήστες που επηρεάστηκαν: 23 · Πρώτη φορά: πριν 2 ώρες
```
Με αυτό μπορείς να αναπαραγάγεις το bug (εβδ. 10, «μέθοδος για κάθε bug»), ακόμα κι αν δεν έχεις ποτέ πιάσει Samsung στα χέρια σου. Και το «23 χρήστες» σου λέει τι να διορθώσεις **πρώτο**.

Το Sentry ομαδοποιεί τα ίδια σφάλματα σε ένα «issue», οπότε 500 crashes από το ίδιο bug είναι **ένα** θέμα στη λίστα σου, όχι 500.

### 5. Χειροκίνητα
```ts
try {
  await uploadAvatar(uri);
} catch (e) {
  Sentry.captureException(e);           // στείλε το σφάλμα
  Toast.show({ type: "error", text1: "Το ανέβασμα απέτυχε" });
}

Sentry.captureMessage("Ο χρήστης έφτασε στο όριο αγαπημένων");
```
Και στο `ErrorFallback` της εβδ. 13:
```tsx
<ErrorBoundary FallbackComponent={ErrorFallback} onError={(error) => Sentry.captureException(error)}>
```

### 6. Ποιος χρήστης;
```ts
Sentry.setUser({ id: session.user.id }); // μετά τη σύνδεση
Sentry.setUser(null);                    // στην αποσύνδεση
```
⚠️ **Προσωπικά δεδομένα:** στείλε μόνο το **id**, όχι email ή όνομα, εκτός αν το αναφέρεις στην πολιτική απορρήτου σου.

### 7. Source maps
Ο κώδικας στο build είναι «συμπιεσμένος». Για να δεις στο Sentry την **πραγματική** γραμμή του αρχείου σου, ανεβαίνουν τα «source maps». Ο wizard και το plugin το ρυθμίζουν μαζί με το EAS Build και το EAS Update.

### 8. Ειδοποιήσεις
Στο Sentry: **Alerts** → «Στείλε μου email όταν εμφανιστεί νέο σφάλμα». Έτσι μαθαίνεις για προβλήματα πριν σου γράψει κάποιος.

### 9. Πώς δένει με όσα έχεις
```
σφάλμα στο render   → ErrorBoundary (εβδ. 13) → φιλικό μήνυμα στον χρήστη + Sentry.captureException
σφάλμα σε onPress   → try/catch (εβδ. 11)     → toast στον χρήστη + Sentry.captureException
σφάλμα σε useQuery  → error στην οθόνη (εβδ. 8) → και (αν θες) Sentry στο onError του QueryClient
crash του native    → Sentry αυτόματα
       ↓
Sentry → email → διόρθωση → EAS Update (χθες) → οι χρήστες το έχουν σε λίγες ώρες
```

### 10. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `enabled: true` και στο development | το Sentry γεμίζει με τα δικά σου σφάλματα | `enabled: !__DEV__` |
| χωρίς source maps | γραμμές σαν `index.bundle:1:84213` | wizard / plugin με το EAS |
| email ή όνομα στο `setUser` | προσωπικά δεδομένα σε τρίτο | μόνο `id` |
| `captureException` χωρίς μήνυμα στον χρήστη | το σφάλμα καταγράφεται, ο χρήστης «κολλάει» | και toast / fallback |
| δεν κάνεις νέο build | το Sentry δεν πιάνει native crashes | νέο build |
| `tracesSampleRate: 1` σε πολλούς χρήστες | εξαντλείς το δωρεάν πλάνο | 0.1–0.2 |

## Άσκηση (40')

Στο `movies-app`:

1. Λογαριασμός στο Sentry και project React Native.
2. Εγκατάσταση με τον wizard, και νέο build (preview ή development).
3. `Sentry.init` + `Sentry.wrap`, και `enabled: !__DEV__`.
4. Ένα κρυφό κουμπί στην οθόνη `dev/ui`: «Προκάλεσε crash» (`throw new Error("Δοκιμή Sentry")`). Πάτα το στο preview build και δες το σφάλμα στο Sentry μέσα σε ένα λεπτό.
5. `Sentry.captureException` στα σημεία με `try/catch` που σε ενδιαφέρουν (ανέβασμα avatar, αποθήκευση κριτικής).
6. `onError` στο ErrorBoundary και `setUser` στη σύνδεση/αποσύνδεση.
7. Ρύθμισε email ειδοποίηση για νέα σφάλματα.
8. **Bonus:** στο σφάλμα του Sentry, δες τα breadcrumbs: φαίνονται οι οθόνες που πέρασες πριν το crash;

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 19 – Μέρα 4"`, `git push`.
