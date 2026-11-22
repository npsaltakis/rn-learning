# 📝 Κουίζ · Εβδ. 12: TypeScript σε βάθος

## Γιατί το `if (count)` είναι επικίνδυνος έλεγχος για ένα `number | undefined`;
- [ ] Γιατί η TS δεν το επιτρέπει
- [x] Γιατί το `0` είναι falsy, άρα αποκλείεται μαζί με το `undefined`
- [ ] Γιατί το `undefined` είναι truthy
- [ ] Δεν είναι επικίνδυνος
> Γράψε `if (count !== undefined)`. Το ίδιο ισχύει για το κενό string `""`.

## Τι κάνει ένα type guard όπως `function isMovie(x: unknown): x is Movie`;
- [ ] Μετατρέπει το `x` σε `Movie`
- [x] Αν επιστρέψει `true`, η TS ξέρει από εκεί και πέρα ότι το `x` είναι `Movie`
- [ ] Πετάει σφάλμα αν το `x` δεν είναι `Movie`
- [ ] Τίποτα, είναι σχόλιο
> Ο έλεγχος μέσα στη function είναι δική σου ευθύνη. Η TS εμπιστεύεται το `x is Movie`.

## Τι τύπο δίνει το `Partial<Movie>`;
- [ ] Μόνο τα πρώτα πεδία του `Movie`
- [x] Το `Movie` με όλα τα πεδία προαιρετικά
- [ ] Το `Movie` με όλα τα πεδία `readonly`
- [ ] Ένα `Movie` ή `null`
> Χρήσιμο για ενημερώσεις: `update(id, changes: Partial<Movie>)`. Αντίστοιχα υπάρχουν `Required`, `Pick`, `Omit`, `Readonly`.

## Τι είναι το `keyof Movie` για `type Movie = { id: number; title: string }`;
- [ ] `number | string`
- [x] `"id" | "title"`
- [ ] `["id", "title"]`
- [ ] `Movie`
> Τα ονόματα των κλειδιών ως union από literal types. Η βάση για το `K extends keyof T`.

## Τι κάνει το `as const` στο `const STATUSES = ["idle", "loading", "done"] as const`;
- [ ] Κάνει τον πίνακα κενό
- [x] Κρατάει τις ακριβείς τιμές ως literal types και κάνει τον πίνακα `readonly`
- [ ] Τον μετατρέπει σε `enum`
- [ ] Τίποτα, το `const` αρκεί
> Χωρίς αυτό ο τύπος είναι `string[]`. Με αυτό, `(typeof STATUSES)[number]` δίνει `"idle" | "loading" | "done"`.

## Το `satisfies` ελέγχει ότι μια τιμή ταιριάζει σε έναν τύπο, χωρίς να «χάσει» τον πιο ακριβή τύπο της.
- [x] Σωστό
- [ ] Λάθος
> Με `: Config` ο τύπος γίνεται σκέτο `Config`. Με `satisfies Config` η TS ελέγχει, αλλά κρατάει και τα ακριβή κλειδιά και τιμές.

## Τι κάνει ένα union «discriminated»;
- [ ] Ότι έχει τουλάχιστον τρεις τύπους
- [x] Ότι κάθε τύπος έχει ένα κοινό πεδίο με διαφορετική literal τιμή, π.χ. `status: "error"`
- [ ] Ότι χρησιμοποιεί `enum`
- [ ] Ότι όλα τα πεδία είναι προαιρετικά
> Ελέγχοντας το `status`, η TS ξέρει ποια πεδία υπάρχουν, π.χ. το `error` μόνο όταν `status === "error"`.

## Τι σημαίνει το `<T extends { id: number }>`;
- [ ] Το `T` πρέπει να είναι ακριβώς `{ id: number }`
- [x] Το `T` μπορεί να είναι οποιοσδήποτε τύπος, αρκεί να έχει πεδίο `id: number`
- [ ] Το `T` κληρονομεί από μια class
- [ ] Το `T` είναι πάντα `number`
> Constraint: μέσα στη function μπορείς να χρησιμοποιήσεις το `item.id`, και κρατάς τον πλήρη τύπο του αντικειμένου.

## Ποιος είναι ο σωστός τύπος για ένα `useState` που ξεκινάει `null` και αργότερα παίρνει `Movie`;
- [ ] `useState(null)`
- [ ] `useState<Movie>(null)`
- [x] `useState<Movie | null>(null)`
- [ ] `useState<any>(null)`
> Χωρίς τύπο, η TS καταλαβαίνει μόνο `null` και δεν σε αφήνει να βάλεις ταινία αργότερα.

## Η εξάντληση (exhaustiveness) με `never` σε ένα `switch` σε προειδοποιεί αν ξέχασες κάποια περίπτωση του union.
- [x] Σωστό
- [ ] Λάθος
> Στο `default` γράφεις `const _check: never = action;`. Αν προσθέσεις νέο τύπο action και δεν τον χειριστείς, η TS βγάζει σφάλμα.
