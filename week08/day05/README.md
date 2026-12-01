# Εβδ. 8 – Μέρα 5: Φόρμες με React Hook Form + Zod

Για μια φόρμα με 2 πεδία αρκεί το `useState`. Για login, εγγραφή ή προφίλ με 6 πεδία, validation και μηνύματα λάθους, γίνεται χάος. Το **React Hook Form** κάνει τη διαχείριση και το **Zod** περιγράφει τους κανόνες.

## Θεωρία (20')

### 0. Γιατί όχι `useState`;
Στην εβδ. 4 έφτιαξες φόρμα με `useState` για κάθε πεδίο και ένα `validate()` με το χέρι. Για 2 πεδία είναι μια χαρά. Σε μια φόρμα εγγραφής με 8 πεδία όμως θα είχες 8 `useState`, 8 μηνύματα λάθους, «πότε δείχνω το λάθος;», «το κουμπί disabled όσο στέλνει», «καθάρισμα μετά»…

Τα δύο εργαλεία μοιράζονται τη δουλειά:
- **Zod**: **τι** επιτρέπεται («ο τίτλος θέλει 2+ χαρακτήρες», «η χρονιά 1900 έως φέτος»). Είναι απλή JavaScript, δεν ξέρει τίποτα από React.
- **React Hook Form**: **πώς** δουλεύει η φόρμα (τιμές, λάθη, submit, reset).
- Το **`zodResolver`** είναι η «γέφυρα»: λέει στη φόρμα «για τον έλεγχο, ρώτα το Zod».

```
χρήστης γράφει → React Hook Form κρατάει τις τιμές
πατάει «Αποθήκευση» → handleSubmit → zodResolver → Zod ελέγχει
       ├─ λάθη → errors.title.message = "Τουλάχιστον 2 χαρακτήρες" → δείχνεις κόκκινο
       └─ όλα σωστά → onSubmit(data)   ← εδώ τα data είναι σίγουρα έγκυρα
```

### 1. Εγκατάσταση
```
npm install react-hook-form zod @hookform/resolvers
```

### 2. Κανόνες με Zod
```tsx
import { z } from "zod";

const movieSchema = z.object({
  title: z.string().min(2, "Τουλάχιστον 2 χαρακτήρες"),
  year: z.coerce
    .number({ message: "Γράψε αριθμό" })
    .int()
    .min(1900, "Από το 1900 και μετά")
    .max(new Date().getFullYear(), "Όχι στο μέλλον"),
  director: z.string().optional(),
});

type MovieForm = z.infer<typeof movieSchema>; // ο τύπος βγαίνει ΑΥΤΟΜΑΤΑ από τους κανόνες
```
- `z.coerce.number()`: μετατρέπει το κείμενο του `TextInput` σε αριθμό.
- `z.infer`: δεν γράφεις τον τύπο δύο φορές.

Ένα schema διαβάζεται σαν πρόταση, από αριστερά προς τα δεξιά: «το `year` είναι αριθμός, ακέραιος, τουλάχιστον 1900, το πολύ φέτος». Κάθε κανόνας παίρνει (προαιρετικά) το μήνυμα που θα δει ο χρήστης.

Μπορείς να δοκιμάσεις το Zod και μόνο του, χωρίς φόρμα:
```tsx
movieSchema.safeParse({ title: "Rocky", year: "1976" });
// { success: true, data: { title: "Rocky", year: 1976 } }   ← το "1976" έγινε 1976

movieSchema.safeParse({ title: "R", year: "abc" });
// { success: false, error: … }  με δύο λάθη: title ("Τουλάχιστον 2 χαρακτήρες"), year ("Γράψε αριθμό")
```

Τι δίνει το `z.infer`:
```ts
type MovieForm = z.infer<typeof movieSchema>;
// ίδιο με:
// type MovieForm = { title: string; year: number; director?: string };
```
Αν αύριο προσθέσεις ένα πεδίο στο schema, ο τύπος αλλάζει μόνος του. Ένα σημείο αλήθειας, όπως λέγαμε για το state.

### 3. Η φόρμα
```tsx
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

export default function AddMovie() {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(movieSchema),
    defaultValues: { title: "", year: new Date().getFullYear(), director: "" },
  });

  const onSubmit = (data: MovieForm) => {
    console.log(data); // ΜΟΝΟ αν περάσουν όλοι οι κανόνες
    reset();
  };

  return (
    <View>
      <Controller
        control={control}
        name="title"
        render={({ field: { value, onChange, onBlur } }) => (
          <TextInput value={value} onChangeText={onChange} onBlur={onBlur} style={styles.input} />
        )}
      />
      {errors.title && <Text style={styles.error}>{errors.title.message}</Text>}

      <AppButton title="Αποθήκευση" onPress={handleSubmit(onSubmit)} disabled={isSubmitting} />
    </View>
  );
}
```
- Στο React Native δεν υπάρχει `<input>`, γι' αυτό κάθε πεδίο μπαίνει σε `Controller`.
- Το `handleSubmit(onSubmit)` ελέγχει όλους τους κανόνες. Αν κάτι είναι λάθος, γεμίζει το `errors` και **δεν** καλεί το `onSubmit`.

Τι σου δίνει το `useForm`:

| | Τι είναι |
|---|---|
| `control` | ο «συνδετήρας»: τον δίνεις σε κάθε `Controller` για να ξέρει σε ποια φόρμα ανήκει |
| `handleSubmit(fn)` | φτιάχνει function για το κουμπί: ελέγχει, και αν όλα είναι σωστά καλεί το `fn` |
| `formState.errors` | τα λάθη ανά πεδίο: `errors.title?.message` |
| `formState.isSubmitting` | `true` όσο τρέχει ένα async `onSubmit` |
| `reset()` | επαναφορά στα `defaultValues` |

#### Το `Controller` εξηγημένο
Το `Controller` είναι η «πρίζα» ανάμεσα στη φόρμα και σε ένα πεδίο. Σου δίνει στο `render` ένα `field` με ό,τι χρειάζεται το input:
```tsx
<Controller
  control={control}
  name="title"                     // ποιο πεδίο του schema
  render={({ field: { value, onChange, onBlur } }) => (
    <TextInput
      value={value}                // η τρέχουσα τιμή (από τη φόρμα)
      onChangeText={onChange}      // «άλλαξε η τιμή» (προς τη φόρμα)
      onBlur={onBlur}              // «έφυγε ο χρήστης από το πεδίο»
    />
  )}
/>
```
Είναι το controlled input που ξέρεις (`value` + `onChangeText`), μόνο που το state το κρατάει η φόρμα αντί για ένα δικό σου `useState`.

Για αριθμούς, το `TextInput` θέλει string:
```tsx
render={({ field: { value, onChange } }) => (
  <TextInput value={String(value ?? "")} onChangeText={onChange} keyboardType="numeric" />
)}
```
Το κείμενο που γράφει ο χρήστης πηγαίνει στη φόρμα ως string, και το `z.coerce.number()` το κάνει αριθμό στον έλεγχο.

#### Πότε φαίνονται τα λάθη
Από προεπιλογή, ο έλεγχος γίνεται στο **πρώτο submit**, και μετά σε κάθε αλλαγή. Έτσι ο χρήστης δεν βλέπει κόκκινο πριν καν αρχίσει να γράφει. Αν θες έλεγχο όταν φεύγει από κάθε πεδίο:
```tsx
useForm({ resolver: zodResolver(movieSchema), mode: "onBlur", … });
```

#### Async submit
Αν το `onSubmit` στέλνει σε server, κάν' το `async`. Όσο τρέχει, το `isSubmitting` είναι `true`:
```tsx
const onSubmit = async (data: MovieForm) => {
  await saveMovie(data);   // π.χ. ένα mutateAsync του TanStack Query
  reset();
  router.back();
};

<AppButton
  title={isSubmitting ? "Αποθήκευση…" : "Αποθήκευση"}
  onPress={handleSubmit(onSubmit)}
  disabled={isSubmitting}
/>
```

### 4. Ξαναχρησιμοποιήσιμο πεδίο
Για να μη γράφεις `Controller` + `TextInput` + error κάθε φορά, φτιάξε `components/FormInput.tsx` που τα ενώνει:
```tsx
<FormInput control={control} name="title" label="Τίτλος" error={errors.title?.message} />
```
Τι κάνει μέσα του: ετικέτα από πάνω, `Controller` με `TextInput`, και το μήνυμα λάθους από κάτω με κόκκινο. Με τα props `control` και `name` ξέρει σε ποια φόρμα και ποιο πεδίο ανήκει. Μπορείς να του περνάς και ό,τι άλλο θέλει το `TextInput` (`keyboardType`, `secureTextEntry`, `placeholder`).

Πώς θα δείχνει μια ολόκληρη φόρμα με αυτό:
```tsx
<View style={{ gap: 12, padding: 16 }}>
  <FormInput control={control} name="title" label="Τίτλος" error={errors.title?.message} />
  <FormInput control={control} name="year" label="Χρονιά" keyboardType="numeric" error={errors.year?.message} />
  <FormInput control={control} name="director" label="Σκηνοθέτης" error={errors.director?.message} />
  <AppButton title="Αποθήκευση" onPress={handleSubmit(onSubmit)} />
</View>
```

### 5. Χρήσιμοι κανόνες Zod
```tsx
z.string().email("Μη έγκυρο email")
z.string().min(8, "Τουλάχιστον 8 χαρακτήρες")
z.enum(["drama", "action", "comedy"])
z.boolean()
// δύο πεδία που πρέπει να ταιριάζουν:
z.object({ password: z.string(), confirm: z.string() })
  .refine((d) => d.password === d.confirm, { message: "Δεν ταιριάζουν", path: ["confirm"] })
```
💡 Το Zod το χρησιμοποιείς και για έλεγχο δεδομένων από API: `showSchema.parse(await res.json())`. Θυμάσαι ότι η TS «σε εμπιστεύεται» στο `fetch`; Το Zod **ελέγχει** στ' αλήθεια.

Μερικά ακόμα:
```tsx
z.string().trim().min(1, "Υποχρεωτικό")       // κόβει κενά πριν ελέγξει (το "   " δεν περνάει)
z.string().max(200, "Έως 200 χαρακτήρες")
z.string().regex(/^\d{10}$/, "10 ψηφία")       // π.χ. τηλέφωνο
z.number().positive()
z.array(z.string()).min(1, "Διάλεξε τουλάχιστον ένα είδος")
z.string().optional()                          // μπορεί να λείπει (undefined)
z.string().nullable()                          // μπορεί να είναι null
```

Με το `refine` γράφεις **δικό σου** κανόνα, όταν δεν υπάρχει έτοιμος. Το `path` λέει σε ποιο πεδίο θα εμφανιστεί το λάθος (αλλιώς δεν θα ήξερε πού να το δείξει, αφού αφορά δύο πεδία).

Ο έλεγχος δεδομένων API στην πράξη:
```ts
const showSchema = z.object({
  id: z.number(),
  name: z.string(),
  rating: z.object({ average: z.number().nullable() }),
});
type Show = z.infer<typeof showSchema>;

export const getShow = async (id: string): Promise<Show> => {
  const res = await fetch(`https://api.tvmaze.com/shows/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return showSchema.parse(await res.json());   // αν το API στείλει κάτι άλλο → σφάλμα εδώ, με σαφές μήνυμα
};
```
Μέσα σε `queryFn`, ένα τέτοιο σφάλμα καταλήγει στο `error` του `useQuery`, όπως κάθε άλλο.

### 6. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `onPress={onSubmit}` | περνάει χωρίς κανέναν έλεγχο | `onPress={handleSubmit(onSubmit)}` |
| `onChange={field.onChange}` στο `TextInput` | λάθος τιμή (event αντί για κείμενο) | `onChangeText={field.onChange}` |
| `z.number()` για πεδίο `TextInput` | πάντα «Expected number» | `z.coerce.number()` |
| `name="titel"` | το πεδίο δεν συνδέεται | ίδιο όνομα με το schema (η TS σε βοηθάει) |
| γράφεις τον τύπο με το χέρι | ξεσυγχρονίζεται με το schema | `z.infer<typeof schema>` |
| χωρίς `defaultValues` | πεδία `undefined`, προειδοποιήσεις | δώσε αρχικές τιμές για όλα |

## Άσκηση (40')

Στο `rn-lab`:

1. Ξαναγράψε το modal «Νέα ταινία» με React Hook Form + Zod: τίτλος (2+ χαρακτήρες), χρονιά (1900 έως σήμερα), σκηνοθέτης (προαιρετικό), είδος (`z.enum`, επιλογή με 3–4 κουμπιά-«χάπια»).
2. Κόκκινα μηνύματα κάτω από κάθε πεδίο με λάθος.
3. Με επιτυχία: `addMovie` στο Zustand store, `reset()`, `router.back()`.
4. Φτιάξε το `components/FormInput.tsx` και χρησιμοποίησέ το για τα πεδία κειμένου.
5. Φτιάξε μια οθόνη «Εγγραφή» (δεν συνδέεται ακόμα πουθενά): email, κωδικός (8+), επιβεβαίωση κωδικού (`refine`). Χρησιμοποίησε `secureTextEntry`, `autoCapitalize="none"` και `keyboardType="email-address"`. Την επόμενη εβδομάδα θα τη συνδέσουμε με το Supabase!
6. **Bonus:** με `showSchema.safeParse(data)` έλεγξε τα δεδομένα από το TVmaze. Αν το `success` είναι `false`, τύπωσε το `error` στο console.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 8 – Μέρα 5"`, `git push`.
