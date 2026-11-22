# Εβδ. 19 – Μέρα 4: Crash reporting με Sentry 🚨

Όταν η app κρασάρει στο κινητό ενός χρήστη, **εσύ δεν το βλέπεις**. Ο χρήστης απλώς τη σβήνει. Το **Sentry** καταγράφει κάθε σφάλμα με όλες τις λεπτομέρειες (ποια γραμμή, ποιο κινητό, τι έκανε ο χρήστης πριν) και σε ειδοποιεί.

## Θεωρία (20')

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

### 4. Τι καταγράφεται αυτόματα
- Κάθε σφάλμα JavaScript που δεν πιάστηκε
- Native crashes
- Ποιο κινητό, ποιο λειτουργικό, ποια έκδοση της app
- «Breadcrumbs»: τι έγινε λίγο πριν (πατήματα, πλοήγηση, κλήσεις δικτύου)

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
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 19 – Μέρα 4"`, `git push`.
