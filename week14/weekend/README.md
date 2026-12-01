# Εβδ. 14 – Σαββατοκύριακο: UI kit για το Movies App 🎨

Μαζεύεις όλα τα «τουβλάκια» που έφτιαξες αυτή την εβδομάδα σε ένα οργανωμένο **UI kit**, και φτιάχνεις μια κρυφή οθόνη που τα δείχνει όλα μαζί, όπως κάνουν οι ομάδες σχεδίασης.

**Χρόνος:** 1 ώρα.

🧭 Κόλλησες; Δες τον [οδηγό βημάτων](guide.html), με hints χωρίς έτοιμο κώδικα.

## Βήματα

1. **Οργάνωση:** όλα τα γενικά components στο `src/components/ui/`, με ένα `index.ts`:
   ```ts
   export { AppText } from "./AppText";
   export { AppButton } from "./AppButton";
   export { Card } from "./Card";
   export { FormField } from "./FormField";
   export { Dialog } from "./Dialog";
   export { Skeleton } from "./Skeleton";
   export { IconButton } from "./IconButton";
   export { Chip } from "./Chip";
   ```
   Αν κάποιο από αυτά δεν υπάρχει ακόμα στο project σου (π.χ. `Card` ή `Chip`), φτιάξ' το τώρα σε απλή μορφή και βελτίωσέ το στα επόμενα βήματα.
2. **Συνέπεια:** κάθε component
   - παίρνει χρώματα, spacing και γραμματοσειρές **μόνο** από το θέμα
   - έχει σωστούς τύπους (επεκτείνει τα props του βασικού component του)
   - έχει `accessibilityRole` / `accessibilityLabel` όπου χρειάζεται
3. **Variants:** το `AppButton` να έχει `primary`, `secondary`, `ghost`, `danger`, και μεγέθη `s`, `m`, `l`, καθώς και `loading` (spinner αντί για κείμενο).
4. **Οθόνη επίδειξης** `app/dev/ui.tsx`: δείχνει όλα τα components σε όλες τις παραλλαγές τους, σε `ScrollView` με επικεφαλίδες. Βάλε ένα κρυφό link προς αυτήν (π.χ. παρατεταμένο πάτημα στην έκδοση της app στο Προφίλ).
5. Άλλαξε θέμα (ανοιχτό/σκούρο) και έλεγξε ότι όλα φαίνονται σωστά και στα δύο.
6. **Bonus:** άλλαξε το `accent` χρώμα σε ένα σημείο (στα tokens) και δες να αλλάζει σε όλη την app. Αυτή είναι η δύναμη ενός σωστού συστήματος θέματος.

## Κλείσιμο
Τσέκαρε «Το ολοκλήρωσα» στη σελίδα του Σ/Κ και κάνε `git add .`, `git commit -m "Εβδ. 14 – UI kit"`, `git push`.
