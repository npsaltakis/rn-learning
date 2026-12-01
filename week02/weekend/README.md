# Εβδ. 2 – Σαββατοκύριακο: Show Finder σε TypeScript

Παίρνεις το Show Finder της εβδομάδας 1 και το ξαναγράφεις **σε TypeScript και σε modules**. Θα δεις πόσο πιο εύκολο είναι όταν το VS Code ξέρει τι περιέχει κάθε μεταβλητή.

**Χρόνος:** 1 ώρα.

🧭 Κόλλησες; Δες τον [οδηγό βημάτων](guide.html), με hints χωρίς έτοιμο κώδικα.

## Δομή
```
week02/weekend/
├── types.ts    ← Show, SearchResult, ShowSummary
├── api.ts      ← searchShows()
├── stats.ts    ← average(), best()
├── format.ts   ← formatLine()
└── index.ts    ← τα ενώνει όλα
```

## Βήματα

1. **types.ts:**
   - `Show`: τα πεδία που σε ενδιαφέρουν από το TVmaze (`name`, `premiered: string | null`, `rating: { average: number | null }`, `genres: string[]`)
   - `SearchResult`: `{ score: number; show: Show }`
   - `ShowSummary`: το «καθαρό» object `{ name: string; year: string; rating: number; genres: string[] }`
2. **api.ts:** `searchShows(q: string): Promise<SearchResult[]>` με `try/catch` και `response.ok`.
3. **index.ts:** μετατροπή `SearchResult[]` σε `ShowSummary[]` με `map`, φίλτρο `rating > 0`, ταξινόμηση.
4. **stats.ts:** `average(items: ShowSummary[]): number` και `best(items: ShowSummary[]): ShowSummary | undefined`.
5. **format.ts:** default export `formatLine(show: ShowSummary, index: number): string`.
6. Η λέξη αναζήτησης από το terminal: `process.argv[2] ?? "rocky"`.
7. Τρέξε `npx tsc --noEmit` και φρόντισε να μην έχει **κανένα** σφάλμα.
8. **Bonus:** πρόσθεσε `--genre=Drama` στο terminal για φίλτρο ανά είδος. Υπόδειξη: ψάξε στο `process.argv` με `find` και `startsWith("--genre=")`.

```
node week02/weekend/index.ts "star trek"
```

## Κλείσιμο
Τσέκαρε «Το ολοκλήρωσα» στη σελίδα του Σ/Κ και κάνε `git add .`, `git commit -m "Εβδ. 2 – Show Finder TS"`, `git push`.

🎉 Τελείωσαν τα θεμέλια. Από τη Δευτέρα: **React**!
