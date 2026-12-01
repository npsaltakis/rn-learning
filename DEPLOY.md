# Deploy στο VPS

Οδηγίες για να ανεβάσεις νέα έκδοση του site στο VPS, και για το κλειδί που προστατεύει το `api/toggle.php`.

> **Υποθέσεις.** Οι οδηγίες γράφτηκαν για τη συνηθισμένη δομή με releases. Δεν έχουν δοκιμαστεί σε αυτόν τον server. Αν το στήσιμό σου διαφέρει, διόρθωσε αυτό το αρχείο ώστε να περιγράφει αυτό που κάνεις στ' αλήθεια.
>
> Τα παρακάτω είναι **placeholders**. Βάλε τις δικές σου τιμές:
>
> | Placeholder | Τι είναι |
> |---|---|
> | `user@vps` | ο χρήστης SSH και ο server |
> | `/var/www/rn-learning` | ο βασικός φάκελος του site στο VPS |
> | `/var/www/rn-learning/shared/progress.json` | το αρχείο προόδου (η τιμή του `RN_PROGRESS_FILE` στο nginx) |
> | `www-data` | ο χρήστης με τον οποίο τρέχει η PHP |
> | `php8.3-fpm` | η υπηρεσία PHP-FPM |
> | `rn-learning.example.gr` | το domain του site |

## Η δομή στο VPS

```
/var/www/rn-learning/
├── releases/
│   ├── 20261201103000/   ← ένα release ανά deploy
│   └── 20261205184500/
├── current -> releases/20261205184500   ← αυτό σερβίρει το nginx
└── shared/
    ├── progress.json     ← η πρόοδος (RN_PROGRESS_FILE), μένει σε κάθε deploy
    └── .rn-api-key       ← το hash του κλειδιού, μένει σε κάθε deploy
```

Ό,τι βρίσκεται στο `shared/` δεν ανήκει σε κάποιο release και δεν σβήνεται με νέο deploy.

Στο `shared/` μπαίνει αυτόματα και το `state.json`: ο συγχρονισμός ανάμεσα σε συσκευές (πόσο έχεις διαβάσει, πού σταμάτησες, τσεκ οδηγών, σκορ κουίζ, επανάληψη λαθών), από το `api/state.php`. Ο χρήστης της PHP πρέπει να μπορεί να **γράφει** στον φάκελο `shared/`:
```bash
chown root:www-data /var/www/rn-learning/shared && chmod 775 /var/www/rn-learning/shared
```

---

## 1. Μία φορά: το κλειδί του API

Στο VPS το `api/toggle.php` δέχεται αιτήματα μόνο με το σωστό κλειδί, που στέλνεται στο header `X-RN-Key`. Ο server κρατά μόνο το **hash** του κλειδιού, στο αρχείο `.rn-api-key` δίπλα στο `progress.json`. Χωρίς αυτό το αρχείο, το API απαντά 503 σε όλα: τα checkboxes δεν αποθηκεύουν, αλλά οι σελίδες ανοίγουν κανονικά.

Φτιάξ' το **πριν** από το πρώτο release που περιέχει το κλείδωμα (commit `08a801d`).

1. Βρες πού είναι το αρχείο προόδου:
   ```bash
   grep -rn RN_PROGRESS_FILE /etc/nginx/
   ```
2. Πήγαινε στον φάκελό του:
   ```bash
   cd /var/www/rn-learning/shared
   ```
3. Φτιάξε το κλειδί. Η εντολή το ζητά χωρίς να το εμφανίζει, δεν το αφήνει στο ιστορικό του shell και γράφει μόνο το hash:
   ```bash
   read -rs -p "New key: " K; echo; php -r 'echo password_hash($argv[1], PASSWORD_DEFAULT);' "$K" > .rn-api-key; unset K
   ```
4. Να το διαβάζει μόνο η PHP:
   ```bash
   chown root:www-data .rn-api-key && chmod 640 .rn-api-key
   ```

Κράτα το κλειδί στο password manager σου.

> ⚠️ **Ποτέ** το κλειδί ή το `.rn-api-key` στο git, σε script, σε chat ή σε email. Αν διαρρεύσει, μην αρκεστείς στο να σβήσεις το αρχείο: φτιάξε **νέο** κλειδί, ξανατρέχοντας τα βήματα 3 και 4.

**Αλλαγή κλειδιού:** ξανατρέχεις τα βήματα 3 και 4. Την επόμενη φορά που θα τσεκάρεις κουτάκι, κάθε browser θα σου ζητήσει το νέο κλειδί.

**Τοπικά (WAMP / DDEV)** δεν χρειάζεται κλειδί. Για να το ζητά και τοπικά, όρισε το `RN_API_KEY_FILE` να δείχνει σε ένα αρχείο κλειδιού.

---

## 2. Κάθε release

```bash
cd /var/www/rn-learning
R=releases/$(date +%Y%m%d%H%M%S)
git clone --depth 1 https://github.com/npsaltakis/rn-learning.git "$R"
rm -rf "$R/.git"
cd "$R"
npm ci
RN_PROGRESS_FILE=/var/www/rn-learning/shared/progress.json npm run site
cd /var/www/rn-learning
ln -sfn "$R" current
sudo systemctl reload php8.3-fpm
```

- Οι σελίδες HTML **δεν είναι στο git**: χωρίς το `npm run site` το release δεν έχει καμία σελίδα. Γι' αυτό το build είναι υποχρεωτικό βήμα, πριν από το `ln -sfn`.
- Το `npm run site` **πρέπει** να τρέξει με το `RN_PROGRESS_FILE`. Αλλιώς το dashboard θα δείξει όλα τα μαθήματα ξετσεκαρισμένα (το `PROGRAM.md` στο git δεν έχει πρόοδο).
- Το `rm -rf "$R/.git"` σβήνει το ιστορικό του git από το release, ώστε να μη σερβίρεται από τον web server.
- Το `ln -sfn` αλλάζει το ενεργό release με μία κίνηση, οπότε το site δεν μένει μισοανεβασμένο.
- Το reload του PHP-FPM χρειάζεται μόνο αν έχεις ενεργό opcache, για να φορτωθεί το νέο `toggle.php`.
- Ο χρήστης της PHP πρέπει να μπορεί να γράψει στον φάκελο του release, γιατί κάθε τσεκάρισμα ξαναφτιάχνει τις σελίδες με `node tools/build-site.mjs`.

### Καθάρισμα παλιών releases

Κράτα τα 3 πιο πρόσφατα:
```bash
cd /var/www/rn-learning/releases && ls -1d */ | sort | head -n -3 | xargs -r rm -rf
```
Πριν το τρέξεις, δες με `ls -1 releases` τι θα σβηστεί. Μην σβήσεις αυτό που δείχνει το `current`.

---

### nginx: PWA (μία φορά)

Για να εγκαθίσταται το site στο κινητό και να διαβάζεται offline:
- **https** (οι service workers δεν δουλεύουν σε απλό http, εκτός από localhost).
- Το `manifest.webmanifest` να σερβίρεται ως `application/manifest+json`. Στα νεότερα nginx υπάρχει ήδη στο `mime.types`. Έλεγξε με:
  ```bash
  curl -sI https://rn-learning.example.gr/manifest.webmanifest | grep -i content-type
  ```
- Το `sw.js` να μην κρατιέται σε cache, ώστε τα κινητά να βλέπουν αμέσως τη νέα έκδοση. Στο `server { … }` του site:
  ```nginx
  location = /sw.js { add_header Cache-Control "no-cache"; }
  ```
  Μετά: `sudo nginx -t && sudo systemctl reload nginx`. Επαναφορά: σβήνεις τη γραμμή και ξανακάνεις reload.

## 3. Έλεγχος μετά το release

Από τον υπολογιστή σου:
```bash
curl -s -X POST -H "Content-Type: application/json" -d "{}" https://rn-learning.example.gr/api/toggle.php
```
(Στο PowerShell γράψε `curl.exe` αντί για `curl`.)

| Απάντηση | Τι σημαίνει |
|---|---|
| `Λάθος ή κενό κλειδί` | ✅ Το κλείδωμα δουλεύει. |
| `Το API είναι κλειδωμένο` | Δεν βρίσκει το `.rn-api-key`. Έλεγξε τον φάκελο και τα δικαιώματα (βήμα 1). |
| `{"ok":true…}` ή `Λάθος μάθημα` | Τρέχει ακόμα ο παλιός κώδικας. Έλεγξε το symlink `current` και το reload. |

Μετά άνοιξε το site, τσέκαρε ένα κουτάκι, γράψε το κλειδί όταν σου το ζητήσει, και δες ότι μένει τσεκαρισμένο μετά από refresh.

---

## 4. Επαναφορά (rollback)

Αν κάτι πάει στραβά, γύρνα στο προηγούμενο release:
```bash
cd /var/www/rn-learning
ls -1 releases
ln -sfn releases/<προηγούμενο> current
sudo systemctl reload php8.3-fpm
```

- Η πρόοδος (`shared/progress.json`) δεν επηρεάζεται από deploy ή rollback.
- Το `.rn-api-key` μπορεί να μείνει. Ένα παλιό release χωρίς κλείδωμα απλώς το αγνοεί, άρα τότε το API είναι ξανά ανοιχτό.

## Επίπτωση των αλλαγών

Ένα deploy αλλάζει μόνο τα αρχεία του site. Ένα λάθος στο κλείδωμα επηρεάζει μόνο τα checkboxes προόδου. Το διάβασμα των μαθημάτων, οι οδηγοί και το λεξικό δουλεύουν ανεξάρτητα από το API.
