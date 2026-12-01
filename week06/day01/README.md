# Εβδ. 6 – Μέρα 1: Expo: η πρώτη σου app στο κινητό 📱

Σήμερα τρέχεις την πρώτη σου εφαρμογή **στο κινητό σου**.

## Τι είναι το Expo
Ένα σύνολο εργαλείων πάνω από το React Native που σου γλιτώνει τα δύσκολα (Android Studio, Xcode, ρυθμίσεις). Είναι ο τρόπος που προτείνει και η ίδια η ομάδα του React Native για νέα projects.

- **Expo Go**: η εφαρμογή στο κινητό που τρέχει τον κώδικά σου ζωντανά.
- **Expo Router**: πλοήγηση ανάμεσα σε οθόνες με βάση τα αρχεία (εβδ. 7).
- **EAS**: builds στο cloud για Play Store / App Store (εβδ. 10).

## Στήσιμο του `rn-lab` (μία φορά)

Από τον φάκελο του repo:
```
npx create-expo-app@latest projects/rn-lab
```
```
cd projects/rn-lab
```
Το πρότυπο έρχεται με παραδείγματα. Τα μεταφέρουμε σε άλλον φάκελο για να ξεκινήσουμε καθαρά:
```
npm run reset-project
```
(Αν ρωτήσει αν θες να κρατήσεις τα παραδείγματα, απάντησε `y`. Πάνε στο `app-example/` για να τα κοιτάς.)

Ξεκίνα τον server:
```
npx expo start
```

**Στο κινητό** (στο ίδιο Wi-Fi με το PC):
- **Android:** άνοιξε το Expo Go και σκάναρε το QR από το terminal.
- **iPhone:** σκάναρε το QR με την κάμερα και πάτα την ειδοποίηση.

Αν δεν συνδέεται (εταιρικό Wi-Fi, firewall):
```
npx expo start --tunnel
```

**Χρήσιμα πλήκτρα στο terminal του Expo:** `r` ξαναφορτώνει την app, `j` ανοίγει τα DevTools, `Ctrl+C` σταματάει.

## Θεωρία (20')

### 0. Πώς δουλεύει: τι τρέχει πού
```
   PC                                         Κινητό
┌──────────────────────┐   Wi-Fi / tunnel   ┌──────────────────────┐
│ ο κώδικάς σου (.tsx) │ ─────────────────▶ │ Expo Go              │
│ Metro bundler        │   «πακέτο» JS      │  τρέχει το JS        │
│ (npx expo start)     │ ◀───────────────── │  ζωγραφίζει ΑΛΗΘΙΝΑ  │
│                      │   σφάλματα, logs   │  native κουμπιά/κείμ.│
└──────────────────────┘                    └──────────────────────┘
```
- Το **Metro** (ξεκινάει με το `npx expo start`) μαζεύει όλα τα αρχεία σου σε ένα «πακέτο» JavaScript και το σερβίρει.
- Το **Expo Go** κατεβάζει το πακέτο και το τρέχει.
- Η μεγάλη διαφορά από το web: το `<View>` **δεν** γίνεται HTML. Γίνεται **πραγματικό** native στοιχείο του κινητού (`android.view.View` στο Android, `UIView` στο iPhone). Γι' αυτό η app μοιάζει και «πατιέται» σαν κανονική εφαρμογή.

Τα `console.log` σου εμφανίζονται στο **terminal** του PC, όχι στο κινητό.

### 1. Τι δημιουργήθηκε
```
rn-lab/
├── app/
│   ├── _layout.tsx   ← «σκελετός» για όλες τις οθόνες
│   └── index.tsx     ← η πρώτη οθόνη  ← εδώ δουλεύεις
├── assets/           ← εικόνες, γραμματοσειρές
├── app.json          ← ρυθμίσεις της app (όνομα, εικονίδιο)
└── package.json
```
- Ο φάκελος `app/` είναι ειδικός: **κάθε αρχείο εκεί μέσα είναι μια οθόνη** (Expo Router). Το `index.tsx` είναι η αρχική. Θα τον δούμε αναλυτικά την εβδ. 7.
- Το `_layout.tsx` (με κάτω παύλα) **δεν** είναι οθόνη: «τυλίγει» όλες τις οθόνες. Εκεί θα μπουν αργότερα οι Providers (θυμάσαι το Context;) και η πλοήγηση.
- Το `app.json` κρατάει όνομα, εικονίδιο, χρώματα, splash screen (εβδ. 10).

### 2. Η πρώτη οθόνη
Άνοιξε το `app/index.tsx`:
```tsx
import { Text, View } from "react-native";

export default function Index() {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Edit app/index.tsx to edit this screen.</Text>
    </View>
  );
}
```
Το αναγνωρίζεις; **Είναι React.** Component, JSX, `export default`, `style={{ }}`. Οι μόνες διαφορές:

| Web | React Native |
|---|---|
| `<div>` | `<View>` |
| `<p>`, `<span>`, `<h1>` | `<Text>` |
| `<img>` | `<Image>` |
| `<button>` | `<Pressable>` |
| `<input>` | `<TextInput>` |
| `onClick` | `onPress` |
| CSS αρχεία | `StyleSheet` / `style={{ }}` |

Λίγες ακόμα διαφορές που θα συναντήσεις:
- Τα στοιχεία τα κάνεις **import** από το `react-native` (`import { View, Text } from "react-native"`). Στο web τα `div`/`p` υπήρχαν «μόνα τους».
- Οι οθόνες στο `app/` χρειάζονται **`export default`**. Από αυτό ο router ξέρει ποιο component να δείξει.
- `function Index()` ή `const Index = () =>`: είναι το ίδιο, το πρότυπο απλώς προτιμάει το `function`.
- Τα στυλ είναι objects με **camelCase**: `backgroundColor`, όχι `background-color`.

Το ίδιο component σε web και σε RN:
```tsx
// Web (react-lab)
const Hello = () => (
  <div style={{ padding: 16 }}>
    <h1>Γεια!</h1>
    <button onClick={() => alert("Πατήθηκε")}>Πάτα με</button>
  </div>
);

// React Native (rn-lab)
import { Button, Text, View } from "react-native";

const Hello = () => (
  <View style={{ padding: 16 }}>
    <Text style={{ fontSize: 32, fontWeight: "bold" }}>Γεια!</Text>
    <Button title="Πάτα με" onPress={() => alert("Πατήθηκε")} />
  </View>
);
```
Η «σκέψη» είναι ακριβώς η ίδια. Αλλάζουν μόνο τα ονόματα των τουβλακίων.

### 3. Ο σημαντικότερος κανόνας
**Κάθε κείμενο πρέπει να είναι μέσα σε `<Text>`.**
```tsx
<View>Γεια</View>              // ❌ κρασάρει
<View><Text>Γεια</Text></View> // ✅
```
Στο web ο browser ξέρει να ζωγραφίζει κείμενο οπουδήποτε. Στο κινητό, το κείμενο είναι **ξεχωριστό** native στοιχείο, και το `View` δεν ξέρει να το δείξει.

Προσοχή και στα «κρυφά» κείμενα:
```tsx
<View>{count}</View>                    // ❌ ο αριθμός είναι κι αυτός κείμενο
<View><Text>{count}</Text></View>       // ✅

<View>{count && <Text>…</Text>}</View>  // ❌ αν count = 0, ζωγραφίζει «0» έξω από Text!
<View>{count > 0 && <Text>…</Text>}</View> // ✅ (θυμάσαι τον κανόνα της εβδ. 3;)
```

### 4. Fast Refresh
Σώζεις το αρχείο και η app στο κινητό αλλάζει σε 1 δευτερόλεπτο, χωρίς να χάνεται το state.

| Τι κάνεις | Τι γίνεται | State |
|---|---|---|
| σώζεις αρχείο | Fast Refresh: αλλάζει μόνο ό,τι άλλαξε | **μένει** |
| `r` στο terminal | ξαναφορτώνει όλη την app | **χάνεται** |
| διορθώνεις λάθος σύνταξης | η κόκκινη οθόνη φεύγει μόνη της | — |

Αν κάτι «κολλήσει» και δεν ενημερώνεται, το `r` είναι η πρώτη λύση.

#### Η κόκκινη οθόνη
Όταν κάτι σκάει, το κινητό δείχνει κόκκινη οθόνη με το μήνυμα και το **αρχείο:γραμμή**. Μην τρομάζεις. Διάβασε την πρώτη γραμμή (τι έγινε) και ψάξε το αρχείο που γράφει. Ένα συχνό είναι:
```
Text strings must be rendered within a <Text> component.
```
που σημαίνει ακριβώς τον κανόνα της §3.

### 5. Όλα όσα ξέρεις ισχύουν
`useState`, `useEffect`, props, `map`, custom hooks, context, TypeScript. Όλα ίδια.

```tsx
import { useState } from "react";
import { Button, Text, View } from "react-native";

export default function Index() {
  const [count, setCount] = useState(0);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 16 }}>
      <Text style={{ fontSize: 48 }}>{count}</Text>
      <Button title="+1" onPress={() => setCount((c) => c + 1)} />
    </View>
  );
}
```
Ο ίδιος μετρητής με την εβδ. 3, με 3 αλλαγές: `View` αντί για `div`, `Text` γύρω από τον αριθμό, `onPress` αντί για `onClick`.

## Άσκηση (40')

1. Στήσε το project και δες την app στο κινητό σου. 🎉
2. Άλλαξε το κείμενο σε «Γεια σου από το React Native!» και δες το να αλλάζει αμέσως.
3. Πρόσθεσε έναν μετρητή με `useState` και ένα κουμπί. Προς το παρόν χρησιμοποίησε `<Button title="+1" onPress={...} />` από το `react-native` (αύριο θα δούμε το `Pressable`).
4. Γράψε επίτηδες κείμενο έξω από `<Text>` και δες το κόκκινο σφάλμα στο κινητό. Διάβασέ το και διόρθωσέ το.
5. Πάτα `r` στο terminal: ο μετρητής μηδενίζει. Τώρα άλλαξε κάτι στον κώδικα και σώσε: ο μετρητής **κρατάει** την τιμή του (Fast Refresh).
6. **Bonus:** άνοιξε το `app.json` και άλλαξε το `"name"` σε κάτι δικό σου.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 6 – Μέρα 1: πρώτη app!"`, `git push`.
Στη δουλειά, μετά το `git pull`: `cd projects/rn-lab` και `npm install` μία φορά.
