# Εβδ. 9 – Μέρα 2: Notifications 🔔

Ειδοποιήσεις: «Η ταινία που ήθελες να δεις βγαίνει απόψε!»

## Δύο είδη
- **Τοπικές (local):** τις προγραμματίζει **η ίδια η app** στο κινητό. Δουλεύουν και χωρίς internet. ✅ Δουλεύουν στο Expo Go.
- **Push (remote):** τις στέλνει ένας **server**. Χρειάζονται development build και ρυθμίσεις (Firebase για Android, λογαριασμό Apple για iOS). ⚠️ **Δεν** δουλεύουν πια στο Expo Go στο Android.

Σήμερα κάνουμε **τοπικές**. Οι push βγαίνουν μετά την εβδ. 10, όταν θα έχεις δικά σου builds.

## Θεωρία (20')

### 1. Εγκατάσταση
```
npx expo install expo-notifications
```

#### Τοπικές ή push;
Υπάρχουν δύο είδη ειδοποιήσεων:

| | Τοπικές (local) | Push |
|---|---|---|
| Ποιος τις στέλνει | η ίδια η app, στο κινητό | ένας server, μέσω Google/Apple |
| Παράδειγμα | «κάθε μέρα στις 21:00: ώρα για ταινία» | «ο Γιώργος σχολίασε την κριτική σου» |
| Θέλει server; | όχι | ναι |

Σήμερα κάνουμε **τοπικές**: η app «κλείνει ραντεβού» με το λειτουργικό του κινητού, και το κινητό δείχνει την ειδοποίηση στην ώρα της, **ακόμα κι αν η app είναι κλειστή**.

### 2. Πώς εμφανίζονται όταν η app είναι ανοιχτή
Μία φορά, έξω από components (π.χ. στην κορυφή του `app/_layout.tsx`):
```tsx
import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});
```
Από προεπιλογή, αν η app είναι **ανοιχτή** στην οθόνη τη στιγμή που έρχεται μια ειδοποίηση, το κινητό **δεν** τη δείχνει (υποθέτει ότι η app θα την χειριστεί). Με αυτόν τον handler λες «δείξ' τη κανονικά»:
- `shouldShowBanner`: η «μπάρα» που κατεβαίνει από πάνω
- `shouldShowList`: να μπει και στη λίστα ειδοποιήσεων
- `shouldPlaySound`: ήχος
- `shouldSetBadge`: αριθμός πάνω στο εικονίδιο της app

Μπαίνει **έξω** από components, γιατί είναι ρύθμιση που γίνεται **μία** φορά για όλη την app, όχι σε κάθε render.

### 3. Άδεια
```tsx
const askPermission = async () => {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
};
```
Ισχύουν όσα είπαμε χθες για τις άδειες: τη ζητάς όταν ο χρήστης **θέλει** ειδοποιήσεις (π.χ. πατάει «🔔 Υπενθύμισέ μου»), όχι με το άνοιγμα της app.

```tsx
const remindMe = async () => {
  const ok = await askPermission();
  if (!ok) {
    Alert.alert("Οι ειδοποιήσεις είναι κλειστές", "Μπορείς να τις ανοίξεις από τις ρυθμίσεις.");
    return;
  }
  await Notifications.scheduleNotificationAsync({ … });   // §4
  Alert.alert("Έγινε!", "Θα σου θυμίσω στις 21:00 🍿");
};
```
⚠️ Στο Android 13+ οι ειδοποιήσεις θέλουν άδεια όπως και στο iPhone. Σε παλιότερα Android επιτρέπονται από προεπιλογή.

### 4. Προγραμματισμός
```tsx
// σε 5 δευτερόλεπτα
await Notifications.scheduleNotificationAsync({
  content: {
    title: "🎬 Ώρα για ταινία!",
    body: "Απόψε: Rocky (1976)",
    data: { movieId: 1366 }, // κρυφά δεδομένα για όταν πατηθεί
  },
  trigger: {
    type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
    seconds: 5,
  },
});

// κάθε μέρα στις 21:00
await Notifications.scheduleNotificationAsync({
  content: { title: "🍿 Movie night", body: "Τι θα δεις σήμερα;" },
  trigger: {
    type: Notifications.SchedulableTriggerInputTypes.DAILY,
    hour: 21,
    minute: 0,
  },
});
```
Το `scheduleNotificationAsync` επιστρέφει ένα **id**, με το οποίο την ακυρώνεις:
```tsx
await Notifications.cancelScheduledNotificationAsync(id);
await Notifications.cancelAllScheduledNotificationsAsync(); // όλες
```
Η ειδοποίηση έχει δύο κομμάτια:
- **`content`**: **τι** θα δείξει (`title`, `body`) και κρυφά δεδομένα (`data`) που δεν βλέπει ο χρήστης, αλλά τα διαβάζεις εσύ όταν την πατήσει (§5).
- **`trigger`**: **πότε**.

| `type` του trigger | Πότε | Πεδία |
|---|---|---|
| `TIME_INTERVAL` | σε Χ δευτερόλεπτα (και `repeats: true` για επανάληψη) | `seconds` |
| `DAILY` | κάθε μέρα την ίδια ώρα | `hour`, `minute` |
| `WEEKLY` | κάθε εβδομάδα | `weekday` (1 = Κυριακή), `hour`, `minute` |
| `DATE` | μία φορά, σε συγκεκριμένη ημερομηνία | `date` |

```tsx
// μία φορά, αύριο στις 20:00
const tomorrow = new Date();
tomorrow.setDate(tomorrow.getDate() + 1);
tomorrow.setHours(20, 0, 0, 0);

await Notifications.scheduleNotificationAsync({
  content: { title: "🎬 Μην ξεχάσεις!", body: "Απόψε κανονίσατε Rocky." },
  trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: tomorrow },
});
```

Για να μπορείς να την ακυρώσεις αργότερα (π.χ. ο χρήστης κλείνει τον διακόπτη «Υπενθύμιση»), **κράτα το id**, π.χ. σε Zustand με persist:
```tsx
const id = await Notifications.scheduleNotificationAsync({ … });
setReminderId(id);                          // το σώζεις

// αργότερα
if (reminderId) await Notifications.cancelScheduledNotificationAsync(reminderId);
```
Για debugging, δες τι είναι προγραμματισμένο:
```tsx
console.log(await Notifications.getAllScheduledNotificationsAsync());
```

### 5. Όταν ο χρήστης πατήσει την ειδοποίηση
```tsx
useEffect(() => {
  const sub = Notifications.addNotificationResponseReceivedListener((response) => {
    const movieId = response.notification.request.content.data.movieId;
    if (movieId) router.push(`/movie/${movieId}`);
  });
  return () => sub.remove(); // cleanup, θυμάσαι;
}, []);
```
Η ροή:
```
προγραμματίζεις με data: { movieId: 1366 }
   … η ειδοποίηση εμφανίζεται …
ο χρήστης την πατάει → ανοίγει η app → ο listener τρέχει
   → response.notification.request.content.data.movieId = 1366
   → router.push("/movie/1366") → οι λεπτομέρειες της ταινίας
```
Εδώ φαίνεται γιατί την εβδ. 7 λέγαμε «πέρνα στη διεύθυνση **μόνο το id**»: η ειδοποίηση ξέρει μόνο το id, και η οθόνη `[id].tsx` βρίσκει τα υπόλοιπα μόνη της.

Το `addNotificationResponseReceivedListener` είναι σαν το `addEventListener` της εβδ. 4: ό,τι ανοίγεις στο effect, το κλείνεις στο cleanup. Βάλ' το σε σημείο που είναι **πάντα** «ζωντανό», π.χ. στο root `_layout.tsx`.

💡 Αν η app ήταν **τελείως κλειστή** και ανοίγει επειδή πατήθηκε η ειδοποίηση, ο listener μπορεί να μην έχει στηθεί ακόμα. Για αυτή την περίπτωση υπάρχει το hook `Notifications.useLastNotificationResponse()`, που σου δίνει την τελευταία ειδοποίηση που πατήθηκε.

### 6. Android: κανάλι
Στο Android οι ειδοποιήσεις ανήκουν σε «κανάλια» (ο χρήστης τα ρυθμίζει χωριστά):
```tsx
if (Platform.OS === "android") {
  await Notifications.setNotificationChannelAsync("default", {
    name: "Γενικές",
    importance: Notifications.AndroidImportance.HIGH,
  });
}
```
Στις ρυθμίσεις ενός Android κινητού, κάθε app έχει λίστα «κατηγοριών ειδοποιήσεων» που ο χρήστης ανοίγει/κλείνει χωριστά (π.χ. «Υπενθυμίσεις» ναι, «Προσφορές» όχι). Αυτές είναι τα κανάλια.
- Το κανάλι πρέπει να υπάρχει **πριν** ζητήσεις άδεια ή στείλεις ειδοποίηση. Φτιάξ' το μία φορά, στην αρχή (π.χ. στο `askPermission`).
- Το `importance: HIGH` κάνει την ειδοποίηση να «πέφτει» από πάνω με ήχο. Με χαμηλότερη σημασία, μπαίνει αθόρυβα στη λίστα.
- Στο iPhone δεν υπάρχουν κανάλια, γι' αυτό ο έλεγχος `Platform.OS` (εβδ. 7).

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| χωρίς `setNotificationHandler` | με την app ανοιχτή, δεν φαίνεται τίποτα | ρύθμισέ το μία φορά, στο root |
| δεν ζητάς άδεια | δεν εμφανίζεται τίποτα, χωρίς σφάλμα | `requestPermissionsAsync` πρώτα |
| χάνεις το id | δεν μπορείς να την ακυρώσεις | σώσ' το (Zustand + persist) |
| προγραμματίζεις σε κάθε άνοιγμα | 5 ίδιες ειδοποιήσεις κάθε βράδυ | έλεγξε αν υπάρχει ήδη, ή ακύρωσε πρώτα |
| listener χωρίς cleanup | διπλές πλοηγήσεις | `return () => sub.remove()` |
| όλο το object στο `data` | βαριές ειδοποιήσεις, παλιά δεδομένα | μόνο το id |

## Άσκηση (40')

Στο `movies-app`:

1. Ρύθμισε `setNotificationHandler`, κανάλι Android και ζήτα άδεια (με κουμπί, όχι αυτόματα).
2. Κουμπί «Δοκιμή» που στέλνει ειδοποίηση σε 5 δευτερόλεπτα. Βγες από την app και περίμενε.
3. Στις λεπτομέρειες ταινίας: κουμπί «⏰ Θύμισέ μου απόψε» που προγραμματίζει ειδοποίηση για τις 21:00 σήμερα (ή αύριο, αν πέρασε η ώρα), με το `movieId` στο `data`. Υπόδειξη: trigger `{ type: ...DATE, date: new Date(...) }`.
4. Πατώντας την ειδοποίηση, ανοίγουν οι λεπτομέρειες της ταινίας.
5. Στο Προφίλ: διακόπτης (`<Switch>` από το `react-native`) «Καθημερινή υπενθύμιση 21:00» που ενεργοποιεί/ακυρώνει μια ημερήσια ειδοποίηση. Κράτα το id στο Zustand.
6. **Bonus:** οθόνη «Υπενθυμίσεις» που δείχνει όλες τις προγραμματισμένες με `Notifications.getAllScheduledNotificationsAsync()`, με κουμπί ακύρωσης σε καθεμία.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 9 – Μέρα 2"`, `git push`.
