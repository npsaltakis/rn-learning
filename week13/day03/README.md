# Εβδ. 13 – Μέρα 3: Μοτίβα σύνθεσης components

Πώς φτιάχνεις components που **ξαναχρησιμοποιούνται** εύκολα, χωρίς να γεμίζουν με 20 props και `if`.

## Θεωρία (20')

### 1. Το πρόβλημα: «το component με τα 20 props»
```tsx
<Card
  title="Rocky"
  subtitle="1976"
  showImage
  imageUrl="..."
  showButton
  buttonText="Δες"
  onButtonPress={...}
  showBadge
  badgeText="ΝΕΟ"
  ...
/>
```
Κάθε νέα ανάγκη = νέο prop + νέο `if` μέσα. Δύσκολο να συντηρηθεί.

### 2. Λύση 1: `children` (composition)
```tsx
<Card>
  <Card.Image uri="..." />
  <Card.Title>Rocky</Card.Title>
  <Badge>ΝΕΟ</Badge>
  <AppButton title="Δες" onPress={...} />
</Card>
```
Το `Card` δίνει μόνο το «πλαίσιο». Τι μπαίνει μέσα, το αποφασίζει όποιος το χρησιμοποιεί.

Σκέψου τα LEGO: αντί για ένα «σπίτι» με 20 ρυθμίσεις (`hasWindow`, `windowColor`, `hasDoor`…), σου δίνουν **τουβλάκια** και τα βάζεις όπως θες. Για μια κάρτα χωρίς εικόνα, απλώς δεν βάζεις `Card.Image`. Για δύο κουμπιά, βάζεις δύο.

```tsx
function Card({ children }: PropsWithChildren) {
  return <View style={styles.card}>{children}</View>;
}
Card.Title = ({ children }: PropsWithChildren) => <Text style={styles.title}>{children}</Text>;
Card.Image = ({ uri }: { uri: string }) => <Image source={{ uri }} style={styles.image} />;
```
Το `Card.Title = …` απλώς «κρεμάει» ένα component πάνω στο `Card`, για να φαίνεται ότι πάνε μαζί (κανονικά είναι ανεξάρτητα components).

Η ερώτηση που κάνεις: **«Θα χρειαστεί κάποιος να βάλει εδώ κάτι που δεν φαντάζομαι σήμερα;»** Αν ναι, άφησε μια «τρύπα» (`children` ή slot) αντί για ένα ακόμα prop.

### 3. Λύση 2: compound components
Components που δουλεύουν **μαζί** και μοιράζονται state μέσω context:
```tsx
const TabsCtx = createContext<{ active: string; setActive: (v: string) => void } | null>(null);

function Tabs({ initial, children }: PropsWithChildren<{ initial: string }>) {
  const [active, setActive] = useState(initial);
  return <TabsCtx.Provider value={{ active, setActive }}>{children}</TabsCtx.Provider>;
}

function Tab({ value, label }: { value: string; label: string }) {
  const ctx = useContext(TabsCtx)!;
  const on = ctx.active === value;
  return (
    <Pressable onPress={() => ctx.setActive(value)}>
      <Text style={{ fontWeight: on ? "bold" : "normal" }}>{label}</Text>
    </Pressable>
  );
}

function Panel({ value, children }: PropsWithChildren<{ value: string }>) {
  const ctx = useContext(TabsCtx)!;
  return ctx.active === value ? <>{children}</> : null;
}

Tabs.Tab = Tab;
Tabs.Panel = Panel;
```
Χρήση:
```tsx
<Tabs initial="info">
  <View style={{ flexDirection: "row" }}>
    <Tabs.Tab value="info" label="Πληροφορίες" />
    <Tabs.Tab value="cast" label="Ηθοποιοί" />
  </View>
  <Tabs.Panel value="info"><MovieInfo /></Tabs.Panel>
  <Tabs.Panel value="cast"><CastList /></Tabs.Panel>
</Tabs>
```
Έτσι είναι φτιαγμένα πολλά UI libraries.

Πώς συνεργάζονται:
```
<Tabs initial="info">                 ← κρατάει το state (active) και το δίνει μέσω context
   ├─ <Tabs.Tab value="info">         ← διαβάζει: «είμαι ενεργό;» · γράφει: setActive("info")
   ├─ <Tabs.Tab value="cast">
   ├─ <Tabs.Panel value="info">       ← διαβάζει: «είμαι ενεργό; τότε δείξε τα children»
   └─ <Tabs.Panel value="cast">
```
Ο γονιός και τα παιδιά «μιλάνε» **κρυφά**, μέσα από το context (εβδ. 5), χωρίς να περνάς props με το χέρι. Αυτός που τα χρησιμοποιεί βλέπει μόνο ένα καθαρό «λεξιλόγιο»: `Tabs`, `Tab`, `Panel`. Και μπορεί να τα βάλει σε όποια διάταξη θέλει (tabs πάνω, κάτω, με εικονίδια…).

⚠️ Το `useContext(TabsCtx)!` με το `!` είναι για συντομία. Στην πράξη φτιάξε ένα `useTabs()` που πετάει καθαρό σφάλμα (εβδ. 12, Μέρα 5), ώστε ένα `Tab` έξω από `Tabs` να λέει τι φταίει.

### 4. Λύση 3: «slots» (props που είναι JSX)
```tsx
type ScreenHeaderProps = { title: string; left?: ReactNode; right?: ReactNode };

<ScreenHeader
  title="Αγαπημένα"
  right={<IconButton icon="trash" onPress={clearAll} />}
/>
```
Ένα slot είναι ένα prop τύπου `ReactNode`: σαν `children`, αλλά με **όνομα**, για όταν θες πολλές «τρύπες» σε συγκεκριμένα σημεία:
```tsx
function ScreenHeader({ title, left, right }: ScreenHeaderProps) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <View style={{ width: 40 }}>{left}</View>
      <Text style={{ flex: 1, textAlign: "center" }}>{title}</Text>
      <View style={{ width: 40 }}>{right}</View>
    </View>
  );
}
```
Η κεφαλίδα ελέγχει τη **διάταξη** (πού μπαίνει τι). Το **τι** το αποφασίζει η οθόνη. Το `headerRight` του Expo Router (εβδ. 7) είναι ακριβώς αυτό το μοτίβο.

### 5. Λύση 4: render props
Δίνεις μια **function** που επιστρέφει JSX, όταν το παιδί χρειάζεται δεδομένα από τον γονιό:
```tsx
<Fetcher url="/movie/1">
  {(movie) => <Text>{movie.title}</Text>}
</Fetcher>
```
Το `renderItem` του `FlatList` είναι ακριβώς αυτό. Σήμερα τα custom hooks έχουν αντικαταστήσει τα περισσότερα render props.

Η διαφορά από το slot: το slot είναι **έτοιμο** JSX. Το render prop είναι **συνταγή** για JSX, που το component την καλεί όταν έχει τα δεδομένα:
```tsx
right={<Text>OK</Text>}                     // slot: «βάλε αυτό»
renderItem={({ item }) => <Text>{item}</Text>}   // render prop: «για κάθε item, φτιάξε αυτό»
```
Το ίδιο με hook, που σήμερα προτιμάμε:
```tsx
const { data: movie } = useMovie("1");      // αντί για <Fetcher>{(movie) => …}</Fetcher>
return <Text>{movie?.title}</Text>;
```

### 6. Container / presentational
- **Presentational:** μόνο εμφάνιση, όλα από props. Εύκολο να δοκιμαστεί και να ξαναχρησιμοποιηθεί.
- **Container (ή η οθόνη):** φέρνει δεδομένα (hooks, stores) και τα δίνει στα presentational.
```tsx
// app/movie/[id].tsx: container
const { data } = useMovie(id);
return <MovieDetailsView movie={data} onFavorite={toggle} />;
```
Γιατί αξίζει ο χωρισμός:
- Το `MovieDetailsView` δεν ξέρει **από πού** ήρθε η ταινία (API, cache, ψεύτικα δεδομένα). Μπορείς να το δείξεις με ψεύτικα δεδομένα για να το σχεδιάσεις, ή να το δοκιμάσεις (εβδ. 18) χωρίς δίκτυο.
- Αν αλλάξεις το API, αλλάζει **μόνο** η οθόνη. Το UI μένει ίδιο.
- Το ίδιο `MovieDetailsView` μπορεί να μπει σε modal, σε tablet layout, σε preview.

### 7. Ποιο μοτίβο πότε

| Ανάγκη | Μοτίβο |
|---|---|
| «Πλαίσιο» με ελεύθερο περιεχόμενο | `children` |
| Λίγα σταθερά σημεία για περιεχόμενο (αριστερά / δεξιά) | slots |
| Κομμάτια που μοιράζονται state (tabs, accordion, menu) | compound components |
| Το παιδί χρειάζεται δεδομένα του γονιού για να ζωγραφίσει | render prop (ή hook) |
| Οθόνη με δεδομένα + UI που ξαναχρησιμοποιείται | container / presentational |
| Μία απλή παραλλαγή (μέγεθος, χρώμα) | κανονικό prop (`variant`) |

Δεν χρειάζεται να είναι όλα «έξυπνα». Ένα `variant="compact"` είναι μια χαρά. Τα μοτίβα αξίζουν όταν βλέπεις τα props να πολλαπλασιάζονται.

## Άσκηση (40')

1. Ξαναγράψε την κάρτα ταινίας σου ως composition: `Card`, `Card.Image`, `Card.Title`, `Card.Body`, `Card.Footer`. Φτιάξε 3 διαφορετικές κάρτες (μικρή, μεγάλη, με κουμπιά) χωρίς **κανένα** boolean prop.
2. Φτιάξε τα compound `Tabs` της θεωρίας και βάλ' τα στις λεπτομέρειες ταινίας: «Πληροφορίες / Ηθοποιοί / Παρόμοιες».
3. Αντί για `useContext(TabsCtx)!`, φτιάξε hook `useTabs()` που πετάει σφάλμα αν λείπει ο Provider.
4. Φτιάξε `ScreenHeader` με slots `left` και `right`.
5. Χώρισε την οθόνη λεπτομερειών σε container (hooks) και presentational (`MovieDetailsView`, μόνο props).
6. **Bonus:** φτιάξε ένα `Accordion` (ανοίγει/κλείνει ενότητες) ως compound component, με επιλογή «μόνο μία ανοιχτή τη φορά».

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 13 – Μέρα 3"`, `git push`.
