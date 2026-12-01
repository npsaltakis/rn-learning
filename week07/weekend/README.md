# Εβδ. 7 – Σαββατοκύριακο: Todo σε React Native, με tabs ✅📱

Παίρνεις το Todo της εβδ. 4 (web) και το φτιάχνεις ως **κανονική app** για το κινητό. Θα δεις πόση από τη λογική μεταφέρεται αυτούσια: ο reducer, οι τύποι, τα hooks.

**Χρόνος:** 1 ώρα (και λίγο ακόμα την άλλη μέρα αν χρειαστεί).

🧭 Κόλλησες; Δες τον [οδηγό βημάτων](guide.html), με hints χωρίς έτοιμο κώδικα.

## Μία φορά: νέο project
Από τον φάκελο του repo:
```
npx create-expo-app@latest projects/todo-app
```
```
cd projects/todo-app
```
```
npm run reset-project
```
```
npx expo start
```

## Δομή
```
app/
├── _layout.tsx           ← Stack + TodosProvider (context με τον reducer)
├── (tabs)/
│   ├── _layout.tsx       ← Tabs: «Ενεργές», «Ολοκληρωμένες», «Όλες»
│   ├── index.tsx
│   ├── done.tsx
│   └── all.tsx
├── add.tsx               ← modal: νέα εργασία
└── todo/[id].tsx         ← επεξεργασία μίας εργασίας
src/
├── types.ts              ← ΑΝΤΙΓΡΑΦΗ από το todo-web
├── todosReducer.ts       ← ΑΝΤΙΓΡΑΦΗ από το todo-web (αυτούσιο!)
├── TodosContext.tsx      ← Provider + useTodos()
└── components/
    ├── TodoItem.tsx      ← Pressable γραμμή με checkbox (Ionicons)
    └── TodoList.tsx      ← FlatList
```

## Βήματα
1. Αντέγραψε τους τύπους και τον reducer από το `projects/todo-web`. (Αν το Todo της εβδ. 4 κρατά ακόμα τα todos σε `useState`, φτιάξε πρώτα εκεί το `todosReducer.ts`: είναι η άσκηση της Εβδ. 5 · Μ4.) Είναι απλή TypeScript, οπότε δουλεύουν όπως είναι. Μία εξαίρεση: αν χρησιμοποίησες `crypto.randomUUID()`, μπορεί να μην υπάρχει στο κινητό. Άλλαξέ το σε `Date.now().toString()` ή χρησιμοποίησε το `randomUUID` από το πακέτο `expo-crypto` (`npx expo install expo-crypto`).
2. Φτιάξε το `TodosContext` (reducer + context, όπως στην εβδ. 5) και τύλιξε την app στο `app/_layout.tsx`.
3. Τα 3 tabs δείχνουν την ίδια `TodoList` με διαφορετικό φίλτρο, και badge με το πλήθος.
4. Κουμπί «＋» στην κεφαλίδα ανοίγει το modal `add.tsx` (με `TextInput`, και `router.back()` μετά την προσθήκη).
5. Πάτημα σε εργασία: ολοκληρώνεται. Παρατεταμένο πάτημα: ανοίγει το `todo/[id].tsx` για επεξεργασία και διαγραφή.
6. SafeArea, σκούρο θέμα, `ListEmptyComponent` («Όλα έγιναν! 🎉»).
7. **Bonus:** επιβεβαίωση πριν τη διαγραφή με `Alert.alert("Διαγραφή;", "...", [{ text: "Άκυρο" }, { text: "Διαγραφή", style: "destructive", onPress: ... }])`.

(Η αποθήκευση έρχεται τη Δευτέρα με το AsyncStorage. Προς το παρόν, αν κλείσεις την app, χάνονται.)

## Κλείσιμο
Τσέκαρε «Το ολοκλήρωσα» στη σελίδα του Σ/Κ και κάνε `git add .`, `git commit -m "Εβδ. 7 – Todo app RN"`, `git push`.
