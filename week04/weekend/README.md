# Εβδ. 4 – Σαββατοκύριακο: Todo App ✅

Το κλασικό πρώτο project κάθε React developer. Θα το μεταφέρεις αργότερα σε React Native (εβδ. 7), οπότε φτιάξ' το καθαρά.

**Χρόνος:** 1 ώρα (και λίγο ακόμα την άλλη μέρα αν χρειαστεί).

🧭 Κόλλησες; Δες τον [οδηγό βημάτων](guide.html), με hints χωρίς έτοιμο κώδικα.

## Μία φορά: νέο project
Από τον φάκελο του repo:
```
npm create vite@latest projects/todo-web -- --template react-ts
```
```
cd projects/todo-web
```
```
npm install
```
```
npm run dev
```
Καθάρισε το `App.tsx`, το `App.css` και το `index.css` όπως στο react-lab.

## Λειτουργίες
1. Προσθήκη εργασίας (φόρμα, όχι κενά).
2. Σημείωση ως ολοκληρωμένη (checkbox, ~~διαγραμμένο κείμενο~~).
3. Διαγραφή.
4. Φίλτρα: **Όλες / Ενεργές / Ολοκληρωμένες** (3 κουμπιά, το ενεργό να ξεχωρίζει).
5. Μετρητής: «Απομένουν 3».
6. Κουμπί «Καθάρισε τις ολοκληρωμένες».
7. Αποθήκευση στο `localStorage` (με `useEffect`).
8. **Bonus:** διπλό κλικ σε μια εργασία για επεξεργασία του κειμένου.

## Προτεινόμενη δομή
```
src/
├── types.ts          ← type Todo = { id: string; text: string; done: boolean }
│                       type Filter = "all" | "active" | "done"
├── App.tsx           ← όλο το state εδώ (todos, filter)
└── components/
    ├── TodoForm.tsx  ← onAdd(text)
    ├── TodoItem.tsx  ← todo, onToggle, onDelete
    ├── TodoList.tsx
    └── FilterBar.tsx ← filter, onChange
```
Θυμήσου: τα δεδομένα κατεβαίνουν με props, τα events ανεβαίνουν με `on...` functions.

## Κλείσιμο
Τσέκαρε «Το ολοκλήρωσα» στη σελίδα του Σ/Κ και κάνε `git add .`, `git commit -m "Εβδ. 4 – Todo app"`, `git push`.
