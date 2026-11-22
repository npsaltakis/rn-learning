# 📝 Κουίζ · Εβδ. 7: Λίστες και πλοήγηση

## Γιατί για μεγάλες λίστες χρησιμοποιείς `FlatList` αντί για `map` μέσα σε `ScrollView`;
- [ ] Γιατί το `map` δεν δουλεύει στο React Native
- [x] Γιατί το `FlatList` ζωγραφίζει μόνο όσα στοιχεία φαίνονται στην οθόνη
- [ ] Γιατί το `FlatList` φέρνει μόνο του τα δεδομένα από το API
- [ ] Δεν υπάρχει διαφορά
> Με χιλιάδες στοιχεία, το `map` τα φτιάχνει όλα μαζί και η app κολλάει. Το `FlatList` είναι «virtualized».

## Ποια props είναι τα βασικά του `FlatList`;
- [ ] `items` και `render`
- [x] `data`, `renderItem` και `keyExtractor`
- [ ] `list` και `children`
- [ ] `source` και `map`
> `<FlatList data={movies} renderItem={({ item }) => <MovieCard movie={item} />} keyExtractor={(m) => String(m.id)} />`

## Σε τι χρησιμεύει το safe area;
- [ ] Στην ασφάλεια των δεδομένων
- [x] Στο να μην πέφτει το περιεχόμενο κάτω από την εγκοπή, τη status bar ή την μπάρα πλοήγησης
- [ ] Στο να μην κρασάρει η app
- [ ] Στα permissions
> Τα κινητά έχουν «νησιά», εγκοπές και στρογγυλές γωνίες. Το safe area σου δίνει τα περιθώρια που πρέπει να αφήσεις.

## Με `Platform.OS` μπορείς να δώσεις διαφορετικό κώδικα σε iOS και Android.
- [x] Σωστό
- [ ] Λάθος
> Π.χ. `Platform.OS === "ios" ? 20 : 0` ή `Platform.select({ ios: ..., android: ... })`. Υπάρχουν και αρχεία ανά πλατφόρμα: `Button.ios.tsx` / `Button.android.tsx`.

## Στο Expo Router, ποιο αρχείο αντιστοιχεί στη διαδρομή `/settings`;
- [ ] `routes/settings.js`
- [x] `app/settings.tsx`
- [ ] `screens/Settings.tsx`
- [ ] `app/_settings.tsx`
> Αρχεία = οθόνες. Ό,τι είναι μέσα στον φάκελο `app/` γίνεται route.

## Τι σημαίνουν οι παρενθέσεις στον φάκελο `app/(tabs)/`;
- [ ] Ότι ο φάκελος είναι κρυφός
- [x] Είναι group: οργανώνει τις οθόνες χωρίς να μπαίνει στο URL
- [ ] Ότι οι οθόνες είναι προαιρετικές
- [ ] Ότι ο φάκελος έχει παράμετρο
> Το `app/(tabs)/index.tsx` είναι η διαδρομή `/`, όχι `/(tabs)`.

## Ποιο αρχείο ορίζει τα tabs και τα εικονίδιά τους;
- [ ] `app/tabs.json`
- [ ] `app/(tabs)/index.tsx`
- [x] `app/(tabs)/_layout.tsx`
- [ ] `app.json`
> Τα αρχεία `_layout.tsx` ορίζουν πώς τυλίγονται οι οθόνες ενός φακέλου (Stack, Tabs).

## Πώς πας σε άλλη οθόνη από κώδικα, π.χ. μετά από αποθήκευση;
- [ ] `window.location = "/movie/5"`
- [x] `router.push("/movie/5")`
- [ ] `navigate.go("/movie/5")`
- [ ] `<Redirect>` μέσα σε `onPress`
> Το `router.back()` γυρίζει πίσω. Για πατήματα από τον χρήστη συνήθως αρκεί το `<Link href="...">`.

## Ποιο αρχείο φτιάχνει τη δυναμική διαδρομή `/movie/42`;
- [ ] `app/movie/42.tsx`
- [ ] `app/movie/:id.tsx`
- [x] `app/movie/[id].tsx`
- [ ] `app/movie/{id}.tsx`
> Με τις αγκύλες το κομμάτι του URL γίνεται παράμετρος. Τη διαβάζεις με `useLocalSearchParams()`.

## Η παράμετρος `id` που διαβάζεις με `useLocalSearchParams()` έρχεται ως `number` αν το URL είναι `/movie/42`.
- [ ] Σωστό
- [x] Λάθος
> Οι παράμετροι του URL είναι πάντα strings. Γι' αυτό περνάς το `id` και όχι ολόκληρο το object, και το μετατρέπεις με `Number(id)` όταν χρειάζεται.
