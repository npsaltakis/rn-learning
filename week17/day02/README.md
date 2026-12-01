# Εβδ. 17 – Μέρα 2: Storage: ανέβασμα εικόνων 🖼️

Στην εβδ. 9 η φωτογραφία προφίλ ήταν ένα `uri` **μόνο στο κινητό σου**. Σήμερα την ανεβάζεις στο **Supabase Storage**, ώστε να φαίνεται από παντού και στους άλλους χρήστες (δίπλα στις κριτικές σου).

## Θεωρία (20')

### 1. Buckets
Το Storage οργανώνεται σε **buckets** (σαν φακέλους). Στο Supabase: **Storage → New bucket**:
- Όνομα: `avatars`
- ✅ **Public bucket** (οι εικόνες προφίλ φαίνονται σε όλους μέσω URL)

Για ιδιωτικά αρχεία (π.χ. έγγραφα), bucket **όχι** public, και πρόσβαση με προσωρινά «υπογεγραμμένα» URLs (`createSignedUrl`).

Γιατί όχι η εικόνα μέσα στη βάση; Μια φωτογραφία είναι εκατοντάδες KB. Αν τη βάζεις σε στήλη, κάθε `select` θα κουβαλούσε MB δεδομένων, και η βάση θα γέμιζε γρήγορα. Το Storage είναι φτιαγμένο για **αρχεία** (σαν ένα Google Drive), και η βάση κρατάει μόνο το **URL** τους (ένα μικρό κείμενο):
```
profiles                                 Storage: avatars/
│ id     │ avatar_url                          └─ 3b24…/avatar-1764500000000.jpg  (380 KB)
│ 3b24…  │ https://…/avatars/3b24…/avatar-…jpg ──┘
```
Η ίδια ιδέα με το `uri` της εβδ. 9, μόνο που τώρα το αρχείο είναι **στο cloud**, άρα φαίνεται από κάθε κινητό, και δεν χάνεται αν σβηστεί από τη συλλογή.

| | Public bucket | Private bucket |
|---|---|---|
| URL | μόνιμο, ίδιο για όλους | «υπογεγραμμένο», λήγει (π.χ. σε 1 ώρα) |
| Ποιος βλέπει | όποιος έχει το URL | μόνο όποιος πάρει signed URL (με RLS) |
| Για | avatars, αφίσες, δημόσιες εικόνες | έγγραφα, προσωπικές φωτογραφίες |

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
Πώς διαβάζεται ο κανόνας:
```
name = "3b24…/avatar-1764500000000.jpg"
storage.foldername(name)     → {"3b24…"}        (οι φάκελοι της διαδρομής)
(…)[1]                        → "3b24…"          (ο πρώτος· στη SQL οι πίνακες ξεκινάνε από το 1!)
auth.uid()::text              → "3b24…"          (ο συνδεδεμένος χρήστης, ως κείμενο)
ίσα; → ✅ επιτρέπεται
```
Αν ο Νίκος προσπαθήσει να ανεβάσει στο `maria-id/avatar.jpg`, ο πρώτος φάκελος δεν είναι το δικό του id, και η βάση αρνείται. Είναι το «μόνο τα δικά μου» της εβδ. 9, εφαρμοσμένο σε αρχεία.

Για **public** bucket δεν χρειάζεται policy `select`: οι εικόνες διαβάζονται από το public URL.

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

Η ροή όλη μαζί:
```
ImagePicker (εβδ. 9) → uri: file:///…/IMG_2041.jpg  (στο κινητό)
  → μικραίνεις (§4)   → uri: file:///…/small.jpg     (400×400, ~60 KB)
  → fetch(uri).arrayBuffer() → τα «ωμά» bytes του αρχείου
  → storage.upload(path, bytes) → στο cloud
  → getPublicUrl(path)          → https://…/avatars/3b24…/avatar-….jpg
  → profiles.update({ avatar_url }) → η βάση ξέρει πού είναι
  → invalidateQueries(["profile"]) → η οθόνη δείχνει τη νέα εικόνα
```
- Το `fetch(uri)` εδώ **δεν** πάει στο internet: διαβάζει ένα **τοπικό** αρχείο του κινητού. Το ArrayBuffer είναι τα bytes του αρχείου, όπως ακριβώς είναι.
- Το `contentType` λέει «αυτό είναι JPEG», ώστε ο browser/η app να το εμφανίζει σωστά.
- Το `getPublicUrl` **δεν** καλεί τον server: απλώς «συνθέτει» το URL από το όνομα του bucket και τη διαδρομή.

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
Αφού κάθε ανέβασμα έχει **νέο** όνομα (`Date.now()`), οι παλιές εικόνες μένουν στο Storage και πιάνουν χώρο. Σβήσ' τες **μετά** την επιτυχία του νέου ανεβάσματος (ποτέ πριν: αν αποτύχει το νέο, ο χρήστης μένει χωρίς εικόνα).

Το `oldPath` το βγάζεις από το παλιό URL (το κομμάτι μετά το `/avatars/`), ή, πιο απλά, σώζεις στη βάση **και** το path, όχι μόνο το URL.

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| εικόνα (base64) σε στήλη της βάσης | βαριά queries, γεμάτη βάση | Storage + URL στη βάση |
| ανέβασμα στη ρίζα του bucket | η policy απορρίπτει | `${userId}/…` |
| φωτογραφία 6 MB για avatar | αργό, ακριβό, χαλάει τα δεδομένα κινητής | `ImageManipulator` σε 400px |
| πάντα ίδιο όνομα αρχείου | η app δείχνει την παλιά (cache) | `Date.now()` στο όνομα |
| σβήνεις την παλιά πριν ανέβει η νέα | χωρίς εικόνα αν αποτύχει | σβήσε μετά την επιτυχία |
| private bucket με `getPublicUrl` | το URL δεν δουλεύει | `createSignedUrl` |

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
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 17 – Μέρα 2"`, `git push`.
