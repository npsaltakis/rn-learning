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

## Άσκηση (40')

Στο `rn-lab`:

1. Οθόνη «Πού είμαι;»: κουμπί που ζητάει άδεια, παίρνει τη θέση και δείχνει συντεταγμένες και πόλη (reverse geocode).
2. Αν ο χρήστης αρνηθεί: φιλικό μήνυμα και κουμπί «Άνοιγμα ρυθμίσεων» (`Linking.openSettings()`).
3. Χάρτης γύρω από τη θέση σου με `showsUserLocation`.
4. Φέρε από το Overpass τα σινεμά σε ακτίνα 5 χλμ. και δείξ' τα ως markers.
5. Κάτω από τον χάρτη, λίστα με τα σινεμά ταξινομημένα κατά απόσταση. Πάτημα σε ένα: ο χάρτης πηγαίνει εκεί με `animateToRegion`.
6. **Bonus:** κουμπί «📍» πάνω στον χάρτη που τον επαναφέρει στη θέση σου.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 16 – Μέρα 1"`, `git push`.
