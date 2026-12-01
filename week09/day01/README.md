# Εβδ. 9 – Μέρα 1: Image picker και κάμερα 📷

Οι δυνατότητες του **κινητού** που δεν έχει ο browser. Σήμερα: φωτογραφίες από τη συλλογή και την κάμερα.

## Θεωρία (20')

### 1. Εγκατάσταση
```
npx expo install expo-image-picker
```

### 2. Επιλογή από τη συλλογή
```tsx
import * as ImagePicker from "expo-image-picker";

const [image, setImage] = useState<string | null>(null);

const pickImage = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true, // περικοπή
    aspect: [1, 1],      // τετράγωνη
    quality: 0.8,
  });

  if (!result.canceled) {
    setImage(result.assets[0].uri);
  }
};

{image && <Image source={{ uri: image }} style={{ width: 200, height: 200, borderRadius: 100 }} />}
```
- Το `result.canceled` είναι `true` αν ο χρήστης πάτησε «Άκυρο».
- Το `uri` είναι ένα τοπικό αρχείο στο κινητό. Το δίνεις κατευθείαν στο `<Image>`.

Τι γίνεται όταν πατάς το κουμπί:
```
pickImage() → ανοίγει η συλλογή του κινητού (η app σου «περιμένει» στο await)
            ├─ ο χρήστης διαλέγει, περικόπτει, «Επιλογή» → canceled: false, assets: [{ uri, width, height… }]
            └─ ο χρήστης πατάει «Άκυρο»                 → canceled: true
→ setImage(uri) → render → η εικόνα εμφανίζεται
```

Οι επιλογές:

| Επιλογή | Τι κάνει |
|---|---|
| `mediaTypes: ["images"]` | μόνο φωτογραφίες (ή `["videos"]`, ή και τα δύο) |
| `allowsEditing: true` | οθόνη περικοπής πριν την επιλογή |
| `aspect: [1, 1]` | αναλογία περικοπής (εδώ τετράγωνο, για avatar) |
| `quality: 0.8` | συμπίεση 0–1: μικρότερο αρχείο, ελάχιστη διαφορά στο μάτι |
| `allowsMultipleSelection: true` | πολλές μαζί (τότε το `assets` έχει πολλά) |

Το `result.assets` είναι **πίνακας**, γιατί μπορεί να επιτρέψεις πολλαπλή επιλογή. Με μία εικόνα, παίρνεις την πρώτη (`[0]`).

Το `uri` μοιάζει κάπως έτσι: `file:///data/user/0/…/ImagePicker/3f2a….jpeg`. Δεν είναι URL στο internet, είναι διαδρομή σε αρχείο **μέσα** στο κινητό.

⚠️ Γιατί `if (!result.canceled)` και όχι απλώς `result.assets[0]`; Αν ο χρήστης πατήσει «Άκυρο», το `assets` είναι `null`, και το `[0]` θα έσκαγε. Και η TS σε αναγκάζει να το ελέγξεις.

Ένα avatar με placeholder:
```tsx
<Pressable onPress={pickImage}>
  {image ? (
    <Image source={{ uri: image }} style={{ width: 120, height: 120, borderRadius: 60 }} />
  ) : (
    <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: "#333", justifyContent: "center", alignItems: "center" }}>
      <Ionicons name="camera" size={32} color="#888" />
    </View>
  )}
</Pressable>
```

### 3. Φωτογραφία από την κάμερα
```tsx
const takePhoto = async () => {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    Alert.alert("Χρειάζεται άδεια", "Δώσε πρόσβαση στην κάμερα από τις ρυθμίσεις.");
    return;
  }

  const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.8 });
  if (!result.canceled) {
    setImage(result.assets[0].uri);
  }
};
```
Η διαφορά από τη συλλογή: πριν ανοίξεις την κάμερα, **ζητάς άδεια**. Η πρώτη φορά εμφανίζει το παράθυρο του συστήματος («Να επιτρέπεται στο … η πρόσβαση στην κάμερα;»). Τις επόμενες, το `requestCameraPermissionsAsync` επιστρέφει αμέσως την απάντηση που έδωσε τότε ο χρήστης, χωρίς να ξαναρωτήσει.

(Για τη συλλογή, στα νεότερα Android και iOS το σύστημα δείχνει δικό του «επιλογέα» και η app βλέπει μόνο ό,τι διαλέξει ο χρήστης, γι' αυτό συνήθως δεν χρειάζεται άδεια.)

Συνήθως δίνεις στον χρήστη και τις δύο επιλογές:
```tsx
const changePhoto = () => {
  Alert.alert("Φωτογραφία προφίλ", undefined, [
    { text: "📷 Κάμερα", onPress: takePhoto },
    { text: "🖼️ Συλλογή", onPress: pickImage },
    { text: "Άκυρο", style: "cancel" },
  ]);
};
```

💡 Στον emulator/simulator η κάμερα συνήθως δεν δουλεύει (ή δείχνει ψεύτικη εικόνα). Δοκίμασέ την στο κινητό σου με το Expo Go.

### 4. Άδειες (permissions)
Για κάμερα, τοποθεσία, ειδοποιήσεις κ.λπ., το κινητό **ρωτάει** τον χρήστη. Πάντα:
1. Ζητάς την άδεια **τη στιγμή που τη χρειάζεσαι** (όχι μόλις ανοίξει η app).
2. Ελέγχεις το `granted`.
3. Αν ο χρήστης πει «όχι», η app **δεν** κρασάρει: εξηγείς και συνεχίζεις.

Γιατί «τη στιγμή που τη χρειάζεσαι»: αν η app ζητάει κάμερα μόλις ανοίξει, ο χρήστης δεν καταλαβαίνει γιατί και λέει «όχι». Αν τη ζητάει όταν πατάει «📷 Βγάλε φωτογραφία», ο λόγος είναι προφανής και λέει «ναι».

Οι καταστάσεις μιας άδειας:

| `status` | Σημαίνει | Τι κάνεις |
|---|---|---|
| `"undetermined"` | δεν ρωτήθηκε ποτέ | ζήτα την (θα δει το παράθυρο) |
| `"granted"` | είπε ναι | προχώρα |
| `"denied"` | είπε όχι | εξήγησε· το σύστημα συνήθως **δεν** ξαναρωτάει |

Αν είπε όχι, το παράθυρο συνήθως δεν ξαναβγαίνει (το πεδίο `canAskAgain` σου λέει αν μπορείς να ξαναρωτήσεις). Ο χρήστης πρέπει να πάει στις ρυθμίσεις του κινητού. Μπορείς να τον βοηθήσεις:
```tsx
import { Linking } from "react-native";

if (!permission.granted) {
  Alert.alert("Χρειάζεται άδεια", "Δώσε πρόσβαση στην κάμερα από τις ρυθμίσεις.", [
    { text: "Άκυρο", style: "cancel" },
    { text: "Ρυθμίσεις", onPress: () => Linking.openSettings() },
  ]);
  return;
}
```

Για την τελική app, τα κείμενα που βλέπει ο χρήστης στο παράθυρο άδειας μπαίνουν στο `app.json`:
```json
"plugins": [
  ["expo-image-picker", { "cameraPermission": "Η εφαρμογή χρειάζεται την κάμερα για τη φωτογραφία προφίλ." }]
]
```

### 5. Ολόκληρη κάμερα μέσα στην app
Αν θες δική σου οθόνη κάμερας (σαν το Instagram), υπάρχει το `expo-camera` με το component `<CameraView>`. Για «βγάλε μια φωτογραφία», το image picker αρκεί.

### 6. Αποθήκευση της επιλογής
Το `uri` είναι string, οπότε μπαίνει κανονικά σε Zustand με persist. (Αν σβηστεί η φωτογραφία από το κινητό, το `uri` παύει να δουλεύει. Για πραγματική αποθήκευση, ανεβάζεις την εικόνα σε server, όπως στο Supabase Storage.)

```tsx
// stores/profile.ts
type ProfileState = { avatar: string | null; setAvatar: (uri: string | null) => void };

export const useProfile = create<ProfileState>()(
  persist(
    (set) => ({
      avatar: null,
      setAvatar: (uri) => set({ avatar: uri }),
    }),
    { name: "profile", storage: createJSONStorage(() => AsyncStorage) }
  )
);

// στο pickImage
if (!result.canceled) useProfile.getState().setAvatar(result.assets[0].uri);
```
Σώζεις **μόνο τη διαδρομή** (ένα μικρό string), όχι την ίδια την εικόνα. Το AsyncStorage δεν είναι για μεγάλα αρχεία.

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `result.assets[0]` χωρίς έλεγχο | σκάει στο «Άκυρο» | `if (!result.canceled)` |
| ξεχνάς το `await` | `result` είναι Promise | `const result = await …` |
| ζητάς άδειες μόλις ανοίξει η app | ο χρήστης λέει «όχι» | τη στιγμή που χρειάζεται |
| δεν χειρίζεσαι το «όχι» | το κουμπί «δεν κάνει τίποτα» | `Alert` με εξήγηση + ρυθμίσεις |
| `<Image>` χωρίς διαστάσεις | δεν φαίνεται (εβδ. 6) | `width`/`height` |
| `quality: 1` | τεράστια αρχεία για ανέβασμα | `0.7`–`0.8` |

## Άσκηση (40')

Στο `movies-app`:

1. Νέο tab «Προφίλ» (ή στο `rn-lab` αν προτιμάς).
2. Στρογγυλό avatar με placeholder εικονίδιο (`Ionicons name="person-circle"`) όταν δεν υπάρχει φωτογραφία.
3. Πατώντας το avatar ανοίγει επιλογή: `Alert.alert("Φωτογραφία προφίλ", "", [{ text: "Κάμερα", ... }, { text: "Συλλογή", ... }, { text: "Άκυρο", style: "cancel" }])`.
4. Υλοποίησε και τα δύο, με έλεγχο άδειας για την κάμερα.
5. Αποθήκευσε το `uri` σε ένα Zustand store `useProfile` με persist, ώστε να μένει μετά το κλείσιμο.
6. Αρνήσου την άδεια της κάμερας και έλεγξε ότι η app δείχνει μήνυμα και δεν κρασάρει. (Για να ξαναρωτηθείς: Ρυθμίσεις κινητού → Expo Go → Άδειες.)
7. **Bonus:** κουμπί «Αφαίρεση φωτογραφίας» που επιστρέφει στο placeholder.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 9 – Μέρα 1"`, `git push`.
