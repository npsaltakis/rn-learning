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

### 3. Ο σημαντικότερος κανόνας
**Κάθε κείμενο πρέπει να είναι μέσα σε `<Text>`.**
```tsx
<View>Γεια</View>              // ❌ κρασάρει
<View><Text>Γεια</Text></View> // ✅
```

### 4. Fast Refresh
Σώζεις το αρχείο και η app στο κινητό αλλάζει σε 1 δευτερόλεπτο, χωρίς να χάνεται το state.

### 5. Όλα όσα ξέρεις ισχύουν
`useState`, `useEffect`, props, `map`, custom hooks, context, TypeScript. Όλα ίδια.

## Άσκηση (40')

1. Στήσε το project και δες την app στο κινητό σου. 🎉
2. Άλλαξε το κείμενο σε «Γεια σου από το React Native!» και δες το να αλλάζει αμέσως.
3. Πρόσθεσε έναν μετρητή με `useState` και ένα κουμπί. Προς το παρόν χρησιμοποίησε `<Button title="+1" onPress={...} />` από το `react-native` (αύριο θα δούμε το `Pressable`).
4. Γράψε επίτηδες κείμενο έξω από `<Text>` και δες το κόκκινο σφάλμα στο κινητό. Διάβασέ το και διόρθωσέ το.
5. Πάτα `r` στο terminal: ο μετρητής μηδενίζει. Τώρα άλλαξε κάτι στον κώδικα και σώσε: ο μετρητής **κρατάει** την τιμή του (Fast Refresh).
6. **Bonus:** άνοιξε το `app.json` και άλλαξε το `"name"` σε κάτι δικό σου.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 6 – Μέρα 1: πρώτη app!"`, `git push`.
Στη δουλειά, μετά το `git pull`: `cd projects/rn-lab` και `npm install` μία φορά.
