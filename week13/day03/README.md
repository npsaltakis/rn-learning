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

### 4. Λύση 3: «slots» (props που είναι JSX)
```tsx
type ScreenHeaderProps = { title: string; left?: ReactNode; right?: ReactNode };

<ScreenHeader
  title="Αγαπημένα"
  right={<IconButton icon="trash" onPress={clearAll} />}
/>
```

### 5. Λύση 4: render props
Δίνεις μια **function** που επιστρέφει JSX, όταν το παιδί χρειάζεται δεδομένα από τον γονιό:
```tsx
<Fetcher url="/movie/1">
  {(movie) => <Text>{movie.title}</Text>}
</Fetcher>
```
Το `renderItem` του `FlatList` είναι ακριβώς αυτό. Σήμερα τα custom hooks έχουν αντικαταστήσει τα περισσότερα render props.

### 6. Container / presentational
- **Presentational:** μόνο εμφάνιση, όλα από props. Εύκολο να δοκιμαστεί και να ξαναχρησιμοποιηθεί.
- **Container (ή η οθόνη):** φέρνει δεδομένα (hooks, stores) και τα δίνει στα presentational.
```tsx
// app/movie/[id].tsx: container
const { data } = useMovie(id);
return <MovieDetailsView movie={data} onFavorite={toggle} />;
```

## Άσκηση (40')

1. Ξαναγράψε την κάρτα ταινίας σου ως composition: `Card`, `Card.Image`, `Card.Title`, `Card.Body`, `Card.Footer`. Φτιάξε 3 διαφορετικές κάρτες (μικρή, μεγάλη, με κουμπιά) χωρίς **κανένα** boolean prop.
2. Φτιάξε τα compound `Tabs` της θεωρίας και βάλ' τα στις λεπτομέρειες ταινίας: «Πληροφορίες / Ηθοποιοί / Παρόμοιες».
3. Αντί για `useContext(TabsCtx)!`, φτιάξε hook `useTabs()` που πετάει σφάλμα αν λείπει ο Provider.
4. Φτιάξε `ScreenHeader` με slots `left` και `right`.
5. Χώρισε την οθόνη λεπτομερειών σε container (hooks) και presentational (`MovieDetailsView`, μόνο props).
6. **Bonus:** φτιάξε ένα `Accordion` (ανοίγει/κλείνει ενότητες) ως compound component, με επιλογή «μόνο μία ανοιχτή τη φορά».

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 13 – Μέρα 3"`, `git push`.
