# Εβδ. 8 – Μέρα 5: Φόρμες με React Hook Form + Zod

Για μια φόρμα με 2 πεδία αρκεί το `useState`. Για login, εγγραφή ή προφίλ με 6 πεδία, validation και μηνύματα λάθους, γίνεται χάος. Το **React Hook Form** κάνει τη διαχείριση και το **Zod** περιγράφει τους κανόνες.

## Θεωρία (20')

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

### 4. Ξαναχρησιμοποιήσιμο πεδίο
Για να μη γράφεις `Controller` + `TextInput` + error κάθε φορά, φτιάξε `components/FormInput.tsx` που τα ενώνει:
```tsx
<FormInput control={control} name="title" label="Τίτλος" error={errors.title?.message} />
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

## Άσκηση (40')

Στο `rn-lab`:

1. Ξαναγράψε το modal «Νέα ταινία» με React Hook Form + Zod: τίτλος (2+ χαρακτήρες), χρονιά (1900 έως σήμερα), σκηνοθέτης (προαιρετικό), είδος (`z.enum`, επιλογή με 3–4 κουμπιά-«χάπια»).
2. Κόκκινα μηνύματα κάτω από κάθε πεδίο με λάθος.
3. Με επιτυχία: `addMovie` στο Zustand store, `reset()`, `router.back()`.
4. Φτιάξε το `components/FormInput.tsx` και χρησιμοποίησέ το για τα πεδία κειμένου.
5. Φτιάξε μια οθόνη «Εγγραφή» (δεν συνδέεται ακόμα πουθενά): email, κωδικός (8+), επιβεβαίωση κωδικού (`refine`). Χρησιμοποίησε `secureTextEntry`, `autoCapitalize="none"` και `keyboardType="email-address"`. Την επόμενη εβδομάδα θα τη συνδέσουμε με το Supabase!
6. **Bonus:** με `showSchema.safeParse(data)` έλεγξε τα δεδομένα από το TVmaze. Αν το `success` είναι `false`, τύπωσε το `error` στο console.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 8 – Μέρα 5"`, `git push`.
