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

### 3. Άδεια
```tsx
const askPermission = async () => {
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
};
```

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

## Άσκηση (40')

Στο `movies-app`:

1. Ρύθμισε `setNotificationHandler`, κανάλι Android και ζήτα άδεια (με κουμπί, όχι αυτόματα).
2. Κουμπί «Δοκιμή» που στέλνει ειδοποίηση σε 5 δευτερόλεπτα. Βγες από την app και περίμενε.
3. Στις λεπτομέρειες ταινίας: κουμπί «⏰ Θύμισέ μου απόψε» που προγραμματίζει ειδοποίηση για τις 21:00 σήμερα (ή αύριο, αν πέρασε η ώρα), με το `movieId` στο `data`. Υπόδειξη: trigger `{ type: ...DATE, date: new Date(...) }`.
4. Πατώντας την ειδοποίηση, ανοίγουν οι λεπτομέρειες της ταινίας.
5. Στο Προφίλ: διακόπτης (`<Switch>` από το `react-native`) «Καθημερινή υπενθύμιση 21:00» που ενεργοποιεί/ακυρώνει μια ημερήσια ειδοποίηση. Κράτα το id στο Zustand.
6. **Bonus:** οθόνη «Υπενθυμίσεις» που δείχνει όλες τις προγραμματισμένες με `Notifications.getAllScheduledNotificationsAsync()`, με κουμπί ακύρωσης σε καθεμία.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 9 – Μέρα 2"`, `git push`.
