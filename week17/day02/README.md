# Εβδ. 17 – Μέρα 2: Storage: ανέβασμα εικόνων 🖼️

Στην εβδ. 9 η φωτογραφία προφίλ ήταν ένα `uri` **μόνο στο κινητό σου**. Σήμερα την ανεβάζεις στο **Supabase Storage**, ώστε να φαίνεται από παντού και στους άλλους χρήστες (δίπλα στις κριτικές σου).

## Θεωρία (20')

### 1. Buckets
Το Storage οργανώνεται σε **buckets** (σαν φακέλους). Στο Supabase: **Storage → New bucket**:
- Όνομα: `avatars`
- ✅ **Public bucket** (οι εικόνες προφίλ φαίνονται σε όλους μέσω URL)

Για ιδιωτικά αρχεία (π.χ. έγγραφα), bucket **όχι** public, και πρόσβαση με προσωρινά «υπογεγραμμένα» URLs (`createSignedUrl`).

### 2. Κανόνες (RLS) για το Storage
Κάθε χρήστης ανεβάζει **μόνο** στον δικό του φάκελο (`avatars/<user_id>/...`). Στο SQL Editor:
```sql
create policy "Ανεβάζω στον φάκελό μου"
on storage.objects for insert
with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Αλλάζω στον φάκελό μου"
on storage.objects for update
using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Σβήνω από τον φάκελό μου"
on storage.objects for delete
using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
```

### 3. Ανέβασμα από React Native
Στο κινητό, η εικόνα είναι αρχείο (`file://...`). Τη διαβάζεις ως **ArrayBuffer** και την ανεβάζεις:
```ts
const uploadAvatar = async (uri: string, userId: string) => {
  const arrayBuffer = await fetch(uri).then((r) => r.arrayBuffer());
  const ext = uri.split(".").pop()?.toLowerCase() ?? "jpg";
  const path = `${userId}/avatar-${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from("avatars")
    .upload(path, arrayBuffer, { contentType: `image/${ext === "jpg" ? "jpeg" : ext}`, upsert: true });
  if (error) throw error;

  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  return data.publicUrl;
};
```
Μετά σώζεις το `publicUrl` στο `profiles.avatar_url`.

💡 Γιατί `Date.now()` στο όνομα; Αν κρατούσες πάντα το ίδιο όνομα, το cache των εικόνων θα έδειχνε την παλιά φωτογραφία.

### 4. Μικρότερες εικόνες = γρηγορότερα
Μια φωτογραφία κινητού είναι 3–8 MB. Για avatar χρειάζεσαι 400×400:
```
npx expo install expo-image-manipulator
```
```ts
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";

const ctx = ImageManipulator.manipulate(uri);
ctx.resize({ width: 400 });
const image = await ctx.renderAsync();
const result = await image.saveAsync({ compress: 0.8, format: SaveFormat.JPEG });
// result.uri: η μικρή εικόνα
```
(Το API του image manipulator έχει αλλάξει ανάμεσα στις εκδόσεις. Αν δεν δουλεύει έτσι, δες την τεκμηρίωση της δικής σου έκδοσης.)

### 5. Πρόοδος, σφάλματα, UX
- Όσο ανεβαίνει: spinner πάνω στο avatar, κουμπί απενεργοποιημένο.
- Δείξε **αμέσως** την τοπική εικόνα (optimistic) και αντικατέστησέ την με το URL μόλις ανέβει.
- Σε σφάλμα: επέστρεψε στην παλιά εικόνα και δείξε toast.

### 6. Διαγραφή παλιών αρχείων
```ts
await supabase.storage.from("avatars").remove([oldPath]);
```

## Άσκηση (40')

Στο `movies-app`:

1. Φτιάξε το bucket `avatars` (public) και τις 3 policies.
2. Στο Προφίλ: επιλογή φωτογραφίας (εβδ. 9) → μείωση σε 400px → ανέβασμα → αποθήκευση του URL στο `profiles.avatar_url`.
3. Spinner όσο ανεβαίνει, optimistic προεπισκόπηση, toast σε επιτυχία/σφάλμα.
4. Το avatar φαίνεται δίπλα στις κριτικές σου (χθεσινό join) και στο Προφίλ, και από άλλο κινητό/λογαριασμό.
5. Όταν αλλάζεις φωτογραφία, σβήσε την παλιά από το Storage.
6. Δοκίμασε από τον δεύτερο λογαριασμό να ανεβάσεις στον φάκελο του πρώτου (άλλαξε προσωρινά το `path`): η RLS πρέπει να το αρνηθεί.
7. **Bonus:** επεξεργασία `username` στο Προφίλ, με έλεγχο ότι δεν υπάρχει ήδη (το `unique` της βάσης θα βγάλει σφάλμα, δείξε φιλικό μήνυμα).

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 17 – Μέρα 2"`, `git push`.
