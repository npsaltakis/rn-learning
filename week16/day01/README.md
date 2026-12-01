# Εβδ. 16 – Μέρα 1: Τοποθεσία και χάρτες 🗺️

## Θεωρία (20')

### 1. Εγκατάσταση
```
npx expo install expo-location react-native-maps
```
Και τα δύο δουλεύουν στο Expo Go.

### 2. Η τοποθεσία του χρήστη
```tsx
import * as Location from "expo-location";

const getLocation = async () => {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") {
    Alert.alert("Χωρίς τοποθεσία", "Μπορείς να ψάξεις πόλη με το χέρι.");
    return null;
  }
  const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  return { lat: pos.coords.latitude, lng: pos.coords.longitude };
};
```
- **Foreground**: μόνο όσο η app είναι ανοιχτή (σχεδόν πάντα αρκεί).
- **Background**: και κλειστή. Θέλει ειδική άδεια και αυστηρό έλεγχο από τα stores. Απόφυγέ το αν δεν είναι απαραίτητο.
- `Accuracy.Balanced` είναι αρκετό και πιο γρήγορο/οικονομικό από το `High`.
- Πιο γρήγορα, αλλά λιγότερο φρέσκα: `Location.getLastKnownPositionAsync()`.

Τι είναι οι συντεταγμένες: δύο αριθμοί που ορίζουν ένα σημείο στη Γη.
- **latitude** (γεωγραφικό πλάτος): πόσο βόρεια/νότια. Αθήνα ≈ 37,98.
- **longitude** (γεωγραφικό μήκος): πόσο ανατολικά/δυτικά. Αθήνα ≈ 23,73.

⚠️ Η σειρά μπερδεύει: κάποια APIs θέλουν `lat, lng`, άλλα `lng, lat`, και τα ονόματα διαφέρουν (`lng`, `lon`, `longitude`). Αν ο χάρτης σου δείχνει τη θάλασσα της Σομαλίας αντί για την Αθήνα, μάλλον τα αντάλλαξες.

Η ακρίβεια έχει κόστος:

| `Accuracy` | Ακρίβεια περίπου | Χρόνος / μπαταρία |
|---|---|---|
| `Lowest` / `Low` | χιλιόμετρα | γρήγορο, φθηνό |
| `Balanced` | ~100 μ. | λογικό |
| `High` / `Highest` | λίγα μέτρα (GPS) | αργό, «τρώει» μπαταρία |

Για «σινεμά κοντά μου» αρκεί το `Balanced`. Το GPS χρειάζεται για πλοήγηση βήμα-βήμα.

Το `getCurrentPositionAsync` μπορεί να αργήσει μερικά δευτερόλεπτα (ειδικά σε κλειστό χώρο). Δείξε κάτι όσο περιμένεις, και θυμήσου ότι ο χρήστης μπορεί να πει «όχι» στην άδεια: η app πρέπει να δουλεύει **και χωρίς** τοποθεσία (π.χ. με αναζήτηση πόλης).

### 3. Διεύθυνση ↔ συντεταγμένες
```tsx
const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
place.city;   // "Αθήνα"
```

### 4. Χάρτης
```tsx
import MapView, { Marker } from "react-native-maps";

<MapView
  style={{ flex: 1 }}
  initialRegion={{
    latitude: 37.9838,
    longitude: 23.7275,
    latitudeDelta: 0.05,   // πόσο «ζουμ» (μικρότερο = πιο κοντά)
    longitudeDelta: 0.05,
  }}
  showsUserLocation
>
  {cinemas.map((c) => (
    <Marker
      key={c.id}
      coordinate={{ latitude: c.lat, longitude: c.lng }}
      title={c.name}
      description={c.address}
      onCalloutPress={() => router.push(`/cinema/${c.id}`)}
    />
  ))}
</MapView>
```
- Στο iOS χρησιμοποιεί τους χάρτες της Apple, στο Android τους Google Maps.
- ⚠️ Για το τελικό build στο Android χρειάζεσαι **Google Maps API key** (στο `app.json`, `android.config.googleMaps.apiKey`). Στο Expo Go δουλεύει χωρίς.

Τα `latitudeDelta` / `longitudeDelta` λένε **πόσο κομμάτι** της Γης χωράει στην οθόνη (σε μοίρες). Μικρότερο = πιο κοντά:

| `latitudeDelta` | Περίπου βλέπεις |
|---|---|
| `10` | μια χώρα |
| `0.5` | μια πόλη με τα περίχωρα |
| `0.05` | μια γειτονιά |
| `0.005` | ένα τετράγωνο |

`initialRegion` ή `region`;
- **`initialRegion`**: πού ξεκινάει. Μετά ο χρήστης κάνει ελεύθερα zoom και μετακίνηση.
- **`region`** (+ `onRegionChangeComplete`): «controlled» (εβδ. 4), το state αποφασίζει πού κοιτάει ο χάρτης. Χρειάζεται μόνο αν θες να ξέρεις πάντα πού κοιτάει.

Συνήθως αρκεί το `initialRegion` + `animateToRegion` (§5) όταν θες να τον μετακινήσεις.

Τα markers είναι κανονικά components μέσα στον χάρτη. Μπορείς να βάλεις και δικό σου σχέδιο:
```tsx
<Marker coordinate={…}>
  <View style={{ backgroundColor: "#e50914", padding: 6, borderRadius: 999 }}>
    <Text>🎬</Text>
  </View>
</Marker>
```

### 5. Κίνηση του χάρτη από κώδικα
```tsx
const mapRef = useRef<MapView>(null);
mapRef.current?.animateToRegion({ latitude, longitude, latitudeDelta: 0.02, longitudeDelta: 0.02 }, 500);
```

### 6. Δεδομένα «κοντινών μερών» δωρεάν
Το **OpenStreetMap** έχει δωρεάν API (Overpass). Π.χ. σινεμά σε ακτίνα 5 χλμ.:
```ts
const query = `[out:json];node["amenity"="cinema"](around:5000,${lat},${lng});out;`;
const res = await fetch("https://overpass-api.de/api/interpreter", { method: "POST", body: query });
const data = await res.json(); // data.elements: [{ id, lat, lon, tags: { name } }]
```
Είναι δωρεάν δημόσια υπηρεσία: μην τη «χτυπάς» συνέχεια. Κράτα τα αποτελέσματα στο cache του TanStack Query.

### 7. Απόσταση
```ts
const distanceKm = (a: LatLng, b: LatLng) => {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
```
Δεν χρειάζεται να καταλάβεις τα μαθηματικά (λέγεται «τύπος haversine»). Το σημαντικό: η Γη είναι **σφαίρα**, οπότε η απόσταση δεν είναι απλώς η «ευθεία γραμμή» ανάμεσα σε δύο ζεύγη αριθμών. Το `R = 6371` είναι η ακτίνα της Γης σε χιλιόμετρα. Χρήση:
```ts
const me = { lat: 37.9838, lng: 23.7275 };
const sorted = [...cinemas]
  .map((c) => ({ ...c, km: distanceKm(me, c) }))
  .sort((a, b) => a.km - b.km);          // πιο κοντινά πρώτα (spread + sort, εβδ. 4)

`${c.km.toFixed(1)} χλμ.`                // «1.4 χλμ.»
```
Είναι απόσταση **σε ευθεία γραμμή** («όπως πετάει το πουλί»). Η απόσταση με αυτοκίνητο είναι μεγαλύτερη· για αυτήν χρειάζεσαι υπηρεσία δρομολόγησης.

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| ανάποδα `lat`/`lng` | λάθος σημείο στον χάρτη | έλεγξε τι θέλει κάθε API |
| `MapView` χωρίς ύψος | κενή οθόνη | `style={{ flex: 1 }}` ή ύψος |
| η app σταματάει χωρίς άδεια τοποθεσίας | ο χρήστης «κολλάει» | εναλλακτική: αναζήτηση πόλης |
| `Accuracy.Highest` για «κοντά μου» | αργό, άδεια μπαταρία | `Balanced` |
| ζητάς background τοποθεσία χωρίς λόγο | απόρριψη από τα stores | μόνο foreground |
| χωρίς Google Maps key στο Android build | γκρι χάρτης | `android.config.googleMaps.apiKey` |
| Overpass σε κάθε render | «μπλοκάρισμα» από τη δωρεάν υπηρεσία | TanStack Query με `staleTime` |

## Άσκηση (40')

Στο `rn-lab`:

1. Οθόνη «Πού είμαι;»: κουμπί που ζητάει άδεια, παίρνει τη θέση και δείχνει συντεταγμένες και πόλη (reverse geocode).
2. Αν ο χρήστης αρνηθεί: φιλικό μήνυμα και κουμπί «Άνοιγμα ρυθμίσεων» (`Linking.openSettings()`).
3. Χάρτης γύρω από τη θέση σου με `showsUserLocation`.
4. Φέρε από το Overpass τα σινεμά σε ακτίνα 5 χλμ. και δείξ' τα ως markers.
5. Κάτω από τον χάρτη, λίστα με τα σινεμά ταξινομημένα κατά απόσταση. Πάτημα σε ένα: ο χάρτης πηγαίνει εκεί με `animateToRegion`.
6. **Bonus:** κουμπί «📍» πάνω στον χάρτη που τον επαναφέρει στη θέση σου.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 16 – Μέρα 1"`, `git push`.
