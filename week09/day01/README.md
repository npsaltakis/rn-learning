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

### 4. Άδειες (permissions)
Για κάμερα, τοποθεσία, ειδοποιήσεις κ.λπ., το κινητό **ρωτάει** τον χρήστη. Πάντα:
1. Ζητάς την άδεια **τη στιγμή που τη χρειάζεσαι** (όχι μόλις ανοίξει η app).
2. Ελέγχεις το `granted`.
3. Αν ο χρήστης πει «όχι», η app **δεν** κρασάρει: εξηγείς και συνεχίζεις.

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
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 9 – Μέρα 1"`, `git push`.
