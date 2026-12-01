# Εβδ. 18 – Μέρα 5: E2E tests με Maestro 🤖

Τα **end-to-end** tests ελέγχουν **όλη** την app, όπως ένας πραγματικός χρήστης: ανοίγει, πατάει, γράφει, περιμένει, ελέγχει τι βλέπει. Το **Maestro** είναι το πιο απλό εργαλείο για αυτό: τα tests γράφονται σε YAML, σχεδόν σαν οδηγίες σε άνθρωπο.

## Θεωρία (20')

### 1. Ένα test (flow)
`projects/movies-app/.maestro/favorite.yaml`:
```yaml
appId: com.npsaltakis.cinelist
---
- launchApp
- tapOn: "Αναζήτηση"
- tapOn: "Αναζήτηση ταινίας…"
- inputText: "Rocky"
- tapOn: "Rocky, 1976.*"         # regex στο accessibilityLabel / κείμενο
- assertVisible: "Rocky"
- tapOn: "Προσθήκη στα αγαπημένα"
- tapOn: "Αγαπημένα"
- assertVisible: "Rocky"
```
Βρίσκει στοιχεία με βάση το **κείμενο** ή το **accessibilityLabel**. (Ξανά! Το accessibility αποδίδει.)

Τι είναι το E2E («end-to-end», από άκρη σε άκρη): ένα «ρομπότ» που ανοίγει την **πραγματική** app, σε πραγματικό (ή εικονικό) κινητό, και κάνει ό,τι θα έκανε ένας άνθρωπος: πατάει, γράφει, κάνει scroll, και ελέγχει τι βλέπει. **Κανένα** mock: πραγματικό δίκτυο, πραγματική βάση, πραγματικά animations.

Σύγκριση με τα component tests της Τρίτης:

| | Component test (RNTL) | E2E (Maestro) |
|---|---|---|
| Τι τρέχει | ένα component, σε ψεύτικη οθόνη | όλη την app, σε κινητό |
| Δίκτυο | mocks | πραγματικό |
| Ταχύτητα | δευτερόλεπτα | λεπτά |
| Πιάνει | λάθη λογικής σε ένα κομμάτι | «τα κομμάτια δεν δένουν» (navigation, auth, native) |

Το YAML διαβάζεται σαν **σενάριο** για τον χρήστη: κάθε `-` είναι ένα βήμα, από πάνω προς τα κάτω. Δεν χρειάζεται να ξέρεις πώς είναι γραμμένη η app για να το καταλάβεις. Το `appId` είναι το `package` του `app.json` (εβδ. 10): έτσι το Maestro ξέρει **ποια** app να ανοίξει.

### 2. Χρήσιμες εντολές
```yaml
- tapOn: { id: "login-button" }        # με testID
- scrollUntilVisible: { element: "Creed" }
- swipe: { direction: LEFT }
- assertNotVisible: "Σφάλμα"
- waitForAnimationToEnd
- back                                  # κουμπί πίσω (Android)
- takeScreenshot: favorites
- runFlow: login.yaml                   # ξαναχρησιμοποίηση ενός flow
```

### 3. Εγκατάσταση
Το Maestro τρέχει σε **emulator / simulator** ή σε συνδεδεμένο κινητό Android.

- **Windows:** το Maestro CLI τρέχει μέσω **WSL**. Ακολούθησε τις οδηγίες εγκατάστασης στο [maestro.dev](https://maestro.dev) για Windows.
- Χρειάζεται **Android emulator** (από το Android Studio) ή κινητό Android με USB debugging.
- Υπάρχει και το **Maestro Studio** (γραφικό εργαλείο), που σε βοηθάει να βρεις τα στοιχεία και να γράψεις τα βήματα.

⚠️ Το στήσιμο (WSL, emulator) είναι η πιο «δύσκολη» δουλειά της μέρας. Αν δεν ολοκληρωθεί σε 30', γράψε τα flows και τρέξ' τα αργότερα. Η αξία σήμερα είναι να μάθεις **τι** ελέγχεις και **πώς** το γράφεις.

### 4. Ποια flows αξίζουν E2E
Μόνο τα **κρίσιμα**, αυτά που αν σπάσουν η app είναι άχρηστη:
- Εγγραφή / σύνδεση / αποσύνδεση
- Η βασική λειτουργία (αναζήτηση → λεπτομέρειες → αγαπημένο)
- Πληρωμή (αν υπάρχει)

Όχι κάθε κουμπί: αυτά τα καλύπτουν τα component tests.

### 5. Στο cloud
Το **EAS Workflows** του Expo μπορεί να τρέχει Maestro tests αυτόματα σε κάθε build. Είναι για πιο προχωρημένη χρήση, αλλά αξίζει να ξέρεις ότι υπάρχει.

### 6. Λογαριασμός για tests
Φτιάξε έναν **ξεχωριστό** λογαριασμό στο Supabase για τα tests (π.χ. `test@…`), ώστε τα tests να μην πειράζουν τα δικά σου δεδομένα.

Ένα flow σύνδεσης που το ξαναχρησιμοποιείς παντού (`runFlow: login.yaml`):
```yaml
# .maestro/login.yaml
appId: com.npsaltakis.cinelist
---
- launchApp:
    clearState: true          # «καθαρή» app, σαν πρώτη εγκατάσταση
- tapOn: "Email"
- inputText: ${EMAIL}
- tapOn: "Κωδικός"
- inputText: ${PASSWORD}
- tapOn: "Σύνδεση"
- assertVisible: "Δημοφιλείς"
```
```
maestro test .maestro/login.yaml -e EMAIL=test@example.com -e PASSWORD=…
```
Τα `${EMAIL}` / `${PASSWORD}` έρχονται από την εντολή, ώστε ο κωδικός να **μη** γράφεται μέσα στο αρχείο (και στο git).

### 7. Γιατί «σπάνε» τα E2E (flaky tests)
Τα E2E είναι πιο «ευαίσθητα» από τα unit tests: μερικές φορές αποτυγχάνουν χωρίς να υπάρχει bug.

| Αιτία | Λύση |
|---|---|
| το δίκτυο άργησε | το Maestro περιμένει μόνο του λίγο· για μεγαλύτερες αναμονές `extendedWaitUntil` |
| animation στη μέση | `waitForAnimationToEnd` |
| δεδομένα από προηγούμενο test | `clearState: true`, ή καθάρισμα του λογαριασμού δοκιμών |
| το κείμενο άλλαξε («Σύνδεση» → «Είσοδος») | `testID` για στοιχεία που αλλάζουν κείμενο συχνά |
| «Rocky» υπάρχει δύο φορές στην οθόνη | πιο συγκεκριμένο κείμενο, ή `index` |

Ένα E2E που αποτυγχάνει «πότε-πότε» είναι χειρότερο από κανένα: σε μαθαίνει να αγνοείς τα ❌. Κράτα τα λίγα και σταθερά.

## Άσκηση (40')

1. Εγκατάστησε το Maestro (μέσω WSL) και ένα Android emulator, ή σύνδεσε το κινητό σου.
2. Κάνε ένα build της app για τον emulator (development build, εβδ. 19, ή το APK της εβδ. 10).
3. Γράψε `.maestro/login.yaml`: σύνδεση με τον λογαριασμό tests.
4. Γράψε `.maestro/favorite.yaml`: `runFlow: login.yaml` → αναζήτηση → λεπτομέρειες → ❤️ → έλεγχος στο tab Αγαπημένα.
5. Γράψε `.maestro/logout.yaml`.
6. Τρέξε: `maestro test .maestro/`
7. **Bonus:** πρόσθεσε `takeScreenshot` σε κάθε βασική οθόνη: έχεις αυτόματα screenshots για το Play Store!

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 18 – Μέρα 5"`, `git push`.
