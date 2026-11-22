# Εβδ. 19 – Μέρα 2: Push notifications 📲

Στην εβδ. 9 έκανες **τοπικές** ειδοποιήσεις. Τώρα, με development build, κάνεις **push**: ο server στέλνει ειδοποίηση σε έναν χρήστη, π.χ. «Ο Γιώργος απάντησε στην κριτική σου».

## Θεωρία (20')

### 1. Πώς δουλεύει
```
[ app ] ──1. «δώσε μου token»──► [ Expo Push Service ] ◄──► [ Apple APNs / Google FCM ]
   │                                       ▲
   └──2. σώζει το token στη βάση           │
                                           │
[ δικός σου server / Edge Function ] ──3. «στείλε στο token Χ»
```
1. Η app ζητάει άδεια και παίρνει ένα **Expo push token** (`ExponentPushToken[xxxx]`).
2. Το σώζει στη βάση σου, μαζί με το id του χρήστη.
3. Όταν θες να ειδοποιήσεις τον χρήστη, ο server στέλνει μήνυμα στο Expo Push Service με αυτό το token. Το Expo το προωθεί στην Apple ή στη Google.

### 2. Ρυθμίσεις (μία φορά)
- **Android:** χρειάζεται project στο **Firebase** και το αρχείο `google-services.json`, και ανέβασμα των στοιχείων FCM στο EAS. Ο οδηγός του Expo («Push notifications → FCM credentials») τα εξηγεί βήμα βήμα.
- **iOS:** λογαριασμός Apple Developer. Το EAS φτιάχνει μόνο του το κλειδί APNs στο πρώτο build.
- Στο `app.json`, το plugin `expo-notifications`.
- Νέο development build μετά από αυτές τις αλλαγές.

### 3. Το token στην app
```ts
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";

export async function registerForPush(): Promise<string | null> {
  if (!Device.isDevice) return null; // όχι σε emulator

  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== "granted") return null;

  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
  return token;
}
```
Και το σώζεις:
```sql
create table push_tokens (
  user_id uuid references profiles(id) on delete cascade default auth.uid(),
  token text not null,
  updated_at timestamptz default now(),
  primary key (user_id, token)
);
-- + RLS: κάθε χρήστης γράφει/σβήνει μόνο τα δικά του
```
```ts
await supabase.from("push_tokens").upsert({ token });
```

### 4. Δοκιμή χωρίς server
Το Expo έχει εργαλείο: [expo.dev/notifications](https://expo.dev/notifications). Βάζεις το token σου, τίτλο, κείμενο, και πατάς «Send».

### 5. Αποστολή από Edge Function
```ts
// supabase/functions/notify/index.ts
Deno.serve(async (req) => {
  const { tokens, title, body, data } = await req.json();
  const messages = tokens.map((to: string) => ({ to, title, body, data, sound: "default" }));

  const res = await fetch("https://exp.host/--/api/v2/push/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(messages),
  });
  return new Response(await res.text(), { headers: { "Content-Type": "application/json" } });
});
```
Και με ένα **Database Webhook** του Supabase (Database → Webhooks), μπορείς να καλείς αυτή τη function **αυτόματα** σε κάθε νέα γραμμή ενός πίνακα (π.χ. νέα απάντηση σε κριτική).

### 6. Καλοί τρόποι
- Ζήτα άδεια **όταν** ο χρήστης καταλαβαίνει γιατί (π.χ. αφού γράψει την πρώτη του κριτική: «Θες να σε ειδοποιούμε όταν κάποιος απαντήσει;»), όχι μόλις ανοίξει η app.
- Ρυθμίσεις στο Προφίλ για το **τι** ειδοποιήσεις θέλει.
- Στην αποσύνδεση, σβήσε το token από τη βάση.
- Μην στέλνεις spam: οι χρήστες απενεργοποιούν όλες τις ειδοποιήσεις (ή σβήνουν την app).

## Άσκηση (40')

Στο `movies-app`:

1. Κάνε τις ρυθμίσεις FCM (Android) ακολουθώντας τον οδηγό του Expo, και νέο development build.
2. Φτιάξε τον πίνακα `push_tokens` με RLS.
3. Μετά τη σύνδεση (και μόνο αν ο χρήστης το δεχτεί από μια δική σου οθόνη-εξήγηση), πάρε το token και σώσ' το.
4. Στείλε δοκιμαστική ειδοποίηση από το [expo.dev/notifications](https://expo.dev/notifications). Πάτημα στην ειδοποίηση → ανοίγει μια ταινία (με `data.url` και deep link της εβδ. 16).
5. Φτιάξε την Edge Function `notify` και κάλεσέ τη χειροκίνητα (π.χ. με ένα κρυφό κουμπί στην οθόνη `dev/ui`).
6. Στην αποσύνδεση, σβήσε το token.
7. **Bonus:** Database Webhook στον πίνακα `reviews`: όταν κάποιος γράφει κριτική σε ταινία που έχεις στα αγαπημένα, παίρνεις ειδοποίηση.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 19 – Μέρα 2"`, `git push`.
