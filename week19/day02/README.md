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

Η διαφορά από τις τοπικές ειδοποιήσεις της εβδ. 9: εκεί η **ίδια** η app «έκλεινε ραντεβού» με το κινητό. Τώρα το μήνυμα έρχεται **απ' έξω**, από τον server, ακόμα κι αν η app είναι κλειστή εδώ και μέρες. Π.χ. «Η Μαρία απάντησε στην κριτική σου»: η app σου δεν ξέρει ότι συνέβη αυτό, ο server ξέρει.

Το **token** είναι σαν τη **διεύθυνση** του κινητού για ειδοποιήσεις. Χωρίς αυτήν, ο server δεν ξέρει πού να στείλει. Γι' αυτό η app το «δηλώνει» στη βάση, δίπλα στον χρήστη:
```
push_tokens
│ user_id (Νίκος) │ ExponentPushToken[abc…] │   ← κινητό
│ user_id (Νίκος) │ ExponentPushToken[xyz…] │   ← tablet (ένας χρήστης, πολλές συσκευές)
│ user_id (Μαρία) │ ExponentPushToken[def…] │
```
Όταν θες να ειδοποιήσεις τον Νίκο: «φέρε όλα τα tokens του Νίκου» → στείλε σε όλα.

Γιατί ο ενδιάμεσος (Expo Push Service); Η Apple και η Google έχουν **διαφορετικά** συστήματα (APNs / FCM), με διαφορετικούς κανόνες. Το Expo σού δίνει **ένα** API για τα δύο.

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
Πότε το καλείς: **μετά τη σύνδεση** (για να ξέρει η βάση σε ποιον χρήστη ανήκει, μέσω του `default auth.uid()`), και ξανά σε κάθε άνοιγμα της app, γιατί το token μπορεί να αλλάξει (π.χ. μετά από επαναφορά του κινητού). Το `upsert` (εβδ. 17) δεν φτιάχνει διπλά: αν υπάρχει ήδη το ζεύγος `(user_id, token)`, απλώς το ενημερώνει.

- `Device.isDevice`: στον emulator δεν υπάρχει πραγματικό push. Το `return null` σε προστατεύει από ένα μυστηριώδες σφάλμα.
- `projectId`: το Expo χρειάζεται να ξέρει **ποιο** project ζητάει token. Βρίσκεται στο `app.json` μετά το `eas build:configure`.
- Το `registerForPush` επιστρέφει `null` όταν «δεν γίνεται». Η app συνεχίζει κανονικά, απλώς χωρίς push.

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

Όλη η αλυσίδα, για «η Μαρία απάντησε στον Νίκο»:
```
Μαρία: insert σε replies
  → Database Webhook (σαν trigger, εβδ. 17): «νέα γραμμή στο replies»
  → Edge Function notify (εβδ. 17): βρίσκει τα tokens του Νίκου
  → Expo Push Service → APNs / FCM
  → 📱 κινητό του Νίκου: «Η Μαρία απάντησε στην κριτική σου»
  → πατάει → deep link (εβδ. 16) → η κριτική
```
Όλα όσα έμαθες στις εβδ. 16–17 δένουν εδώ.

Το `data` της ειδοποίησης είναι το ίδιο με την εβδ. 9: κρυφά δεδομένα για όταν την πατήσει (π.χ. `{ url: "/movie/1366" }`). Ο listener `addNotificationResponseReceivedListener` δουλεύει **ακριβώς ίδια** για τοπικές και για push.

### 6. Καλοί τρόποι
- Ζήτα άδεια **όταν** ο χρήστης καταλαβαίνει γιατί (π.χ. αφού γράψει την πρώτη του κριτική: «Θες να σε ειδοποιούμε όταν κάποιος απαντήσει;»), όχι μόλις ανοίξει η app.
- Ρυθμίσεις στο Προφίλ για το **τι** ειδοποιήσεις θέλει.
- Στην αποσύνδεση, σβήσε το token από τη βάση.
- Μην στέλνεις spam: οι χρήστες απενεργοποιούν όλες τις ειδοποιήσεις (ή σβήνουν την app).

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| δοκιμή σε emulator | δεν έρχεται τίποτα | πραγματικό κινητό |
| δοκιμή στο Expo Go | περιορισμένο/δεν δουλεύει | development build |
| σώζεις το token πριν τη σύνδεση | δεν ξέρει σε ποιον ανήκει | μετά τη σύνδεση |
| ένα token ανά χρήστη | το tablet δεν παίρνει ειδοποιήσεις | πολλά tokens ανά χρήστη |
| δεν σβήνεις το token στην αποσύνδεση | ο επόμενος χρήστης βλέπει τις ειδοποιήσεις του προηγούμενου | `delete` στην αποσύνδεση |
| το Expo access token στην app | όποιος το βρει στέλνει ειδοποιήσεις | μόνο στην Edge Function |
| ζητάς άδεια στην εκκίνηση | «Όχι» από τους περισσότερους | τη στιγμή που έχει νόημα |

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
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 19 – Μέρα 2"`, `git push`.
