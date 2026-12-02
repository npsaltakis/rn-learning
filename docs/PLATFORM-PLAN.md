# Σχέδιο: learn.webtechsolutions.gr

Αυτόνομη πλατφόρμα μαθημάτων σε CodeIgniter 4 + Shield, στο `learn.webtechsolutions.gr`.
Χτίζεται με **έτοιμα κομμάτια από το CMS του blog** (webtechsolutions.gr) και στήνεται ως **προϊόν**:
το ίδιο σύστημα μπορεί αργότερα να δοθεί σε πελάτη που θέλει κάτι απλό για τα δικά του μαθήματα.

> **Κατάσταση:** προς έγκριση. Δεν έχει γραφτεί κώδικας.

---

## 1. Τι αποφασίστηκε

| Θέμα | Απόφαση |
|---|---|
| Πού | `https://learn.webtechsolutions.gr`, δικό του server block, δική του βάση. Το παλιό site του rn-learning κάνει redirect 301 εδώ |
| Κώδικας | **Νέο repo** (π.χ. `learning-platform`), CI4 + Shield. Από το blog **αντιγράφουμε** ό,τι είναι έτοιμο. Το blog δεν αγγίζεται |
| Προϊόν | Καμία σκληροκωδικοποιημένη αναφορά στο webtechsolutions: όνομα, logo, χρώματα, email αποστολέα, footer από τις ρυθμίσεις. Install wizard για νέο πελάτη. Μία εγκατάσταση ανά πελάτη |
| Αρχική σελίδα | Ο **κατάλογος με όλα τα courses** (κάρτες με τίτλο, περιγραφή, μαθήματα, «Διάβασε» / «Γράψου»). Συνδεδεμένος χρήστης βλέπει και την πρόοδό του σε κάθε κάρτα |
| Επισκέπτης | Βλέπει την αρχική και **διαβάζει** τα courses. Δεν σώζεται **τίποτα**, τα checkboxes είναι κλειδωμένα |
| Λογαριασμοί | Εγγραφή κλειστή. Αίτημα με captcha → έγκριση admin → πρόσκληση στο email |
| Κωδικός | Τον ορίζει ο ίδιος από την πρόσκληση. «Ξέχασα τον κωδικό» για όταν τον χάσει |
| Session | 30 λεπτά αδράνειας, cookie `HttpOnly; Secure; SameSite=Strict` |
| Ρόλοι | `admin` και `student` (Shield groups). Περισσότεροι admin επιτρέπονται |
| Πρόοδος | Στη βάση, ανά χρήστη **και** ανά course |
| Τοπικά | Κάθε course μένει στο repo του και δουλεύει όπως σήμερα: `npm run site` + WAMP/DDEV, **χωρίς** login και βάση |

---

## 2. Τι παίρνουμε από το blog

Αντιγραφή και προσαρμογή, όχι κοινός κώδικας. Τα δύο συστήματα εξελίσσονται χωριστά.

| Κομμάτι στο blog | Χρήση στο learn |
|---|---|
| `app/Config/Auth.php`, `AuthGroups.php`, `Session.php`, `Security.php` | Βάση για τις ρυθμίσεις του Shield (groups: admin, student) |
| `Filters/RateLimit`, `LogLoginAttempt`, `CheckBlockedIp` + migration `CreateLoginSecurityTables`, `CreateWhitelistedIpsTable` | Προστασία login και αιτημάτων |
| `Filters/CspHeaders`, `AdminCspHeaders`, `DebugToolbarNonce`, `helpers/csp_helper` | Security headers |
| `Libraries/OptionalEmail2FA` + `Views/auth/*` | Login και προαιρετικό 2FA για admin |
| `Traits/HandlesPasswordChange` | Αλλαγή / ορισμός κωδικού |
| `Config/Email.php`, `helpers/notification_helper` | Αποστολή emails (ειδοποίηση, πρόσκληση, reset) |
| `Models/SettingsModel`, `helpers/settings_helper`, `appcache_helper`, migrations `CreateSettingsTable` / `CreateAppSettingsTable` | Ρυθμίσεις: όνομα, logo, χρώματα, email, footer |
| `InstallController` + `Views/install/*`, `Filters/InstallCheck` | **Install wizard** για νέο πελάτη |
| `Filters/MaintenanceMode` + `Views/maintenance.php` | Κατάσταση συντήρησης |
| `Views/Admin/layouts/*`, `UsersController`, `GroupsController`, `ActivityController` + `activity_helper` | Admin panel, χρήστες, ιστορικό ενεργειών |
| `Libraries/DatabaseBackupService`, `S3BackupUploader`, `Commands/AutoBackup`, `BackupController` | Backup |
| `Libraries/UpdateManager`, `UpdateController`, `Config/AppVersion` | Ενημερώσεις εκδόσεων στους πελάτες (GitHub Releases) |
| `Filters/LocaleFilter`, `helpers/locale_helper`, `Language/el`, `Language/en` | Ελληνικά / αγγλικά |
| `Views/front/home/privacy.php` | Βάση για τη σελίδα απορρήτου |
| Tailwind build, `Views/errors/*`, `NotFoundController` | Εμφάνιση και σελίδες σφαλμάτων |

**Δεν παίρνουμε:** άρθρα, κατηγορίες, tags, media, SEO, newsletter, plugins marketplace, themes, link checker, analytics.

---

## 3. Αρχιτεκτονική

```
learning-platform/                     ← ΝΕΟ repo
├── app/
│   ├── Controllers/
│   │   ├── Home.php                   αρχική: όλα τα courses
│   │   ├── MyCourses.php              «Τα μαθήματά μου», εγγραφή σε course
│   │   ├── AccessRequest.php          αίτημα πρόσβασης (captcha)
│   │   ├── Invite.php · PasswordReset.php
│   │   ├── Api/Progress.php · Api/State.php      (filter: session)
│   │   ├── Admin/                     dashboard, αιτήματα, μαθητές, courses, πρόοδος, ρυθμίσεις, backup, ενημερώσεις
│   │   └── InstallController.php      από το blog
│   ├── Models/                        Course, Enrollment, LessonProgress, UserState, AccessRequest, CourseToken, Settings
│   ├── Filters/                       από το blog: RateLimit, LogLoginAttempt, CheckBlockedIp, CspHeaders, InstallCheck, MaintenanceMode
│   ├── Libraries/                     από το blog: OptionalEmail2FA, DatabaseBackupService, UpdateManager
│   ├── Commands/                      course:build, progress:import, admin:create
│   └── Database/Migrations/
├── public/
│   └── assets/platform.js             το script που φορτώνουν οι σελίδες των courses
└── env                                πρότυπο· το .env μόνο στον server

VPS
├── /var/www/learning-platform/        releases/, shared/ (.env, writable/), current
└── /var/www/learn-courses/            τα στατικά builds, ΕΞΩ από τα releases
    ├── rn-learning/current -> builds/2026…
    └── php-modern/current  -> builds/2026…
```

nginx:
```nginx
server {
    server_name learn.webtechsolutions.gr;
    root /var/www/learning-platform/current/public;
    location ^~ /courses/ {
        alias /var/www/learn-courses/;   # μόνο στατικά, καμία PHP εδώ, δικά του security headers
    }
    location / { try_files $uri /index.php$is_args$args; }
    # + PHP-FPM block όπως στο blog
}
```

### Πώς μπαίνει ένα course

1. Το course μένει στο δικό του repo.
2. `php spark course:build <slug>`: `git pull`, `npm ci`, build με `PLATFORM=1` σε νέο φάκελο, αλλαγή του symlink `current`.
3. Με `PLATFORM=1` το build δεν «ψήνει» πρόοδο, φορτώνει το `/assets/platform.js` και γράφει `course.json` (εβδομάδες, μαθήματα, διαδρομές).
4. Το `platform.js` ρωτά το API τι έχει κάνει ο χρήστης και τσεκάρει τα κουτάκια. Σε επισκέπτη τα κλειδώνει.
5. Χωρίς `PLATFORM=1` το build κάνει ό,τι και σήμερα.

**Συμβόλαιο για νέο course** (και για courses πελατών): `PROGRAM.md` στη γνωστή μορφή, `weekXX/dayYY/README.md`, build με `PLATFORM=1`.
Ταυτότητα μαθήματος = η διαδρομή του στο `PROGRAM.md`. **Μη μετονομάζεις** φακέλους μαθημάτων που έχουν πρόοδο.

---

## 4. Βάση

Από το blog: πίνακες Shield (`users`, `auth_*`), settings, login security, activity log.
Νέοι:

| Πίνακας | Στήλες (βασικές) |
|---|---|
| `courses` | id, slug, title, description, cover, is_free, is_published, sort_order |
| `course_enrollments` | user_id, course_id, enrolled_at |
| `course_progress` | user_id, course_id, lesson_path, done, updated_at |
| `course_user_state` | user_id, course_id, key, value, t |
| `course_access_requests` | id, email, name, message, course_id, status, ip_hash, created_at, decided_by, decided_at |
| `course_tokens` | id, user_id, type (invite/reset), token_hash, expires_at, used_at |

Tokens μόνο ως hash, μιας χρήσης: πρόσκληση 7 μέρες, reset 1 ώρα.

---

## 5. Ροές

**Αρχική:** όλα τα courses σε κάρτες. Επισκέπτης: «Διάβασε» και «Ζήτα πρόσβαση». Συνδεδεμένος: πρόοδος και «▶ Συνέχισε».
**Αίτημα:** φόρμα + captcha + honeypot + `RateLimit` → email στον admin → «Έγκριση» → χρήστης χωρίς κωδικό, group `student`, εγγραφή στο course → πρόσκληση.
**Πρόσκληση:** link → ορισμός κωδικού → αυτόματη σύνδεση → «Τα μαθήματά μου».
**Ξέχασα τον κωδικό:** ίδιο μήνυμα είτε υπάρχει το email είτε όχι → link 1 ώρας → νέος κωδικός → ακύρωση παλιών sessions.
**Μάθημα:** «▶ Συνέχισε» → `/courses/rn-learning/week04/day02/` → «Το ολοκλήρωσα» → POST στο API, χωρίς reload.

---

## 6. Φάσεις

| Φάση | Τι |
|---|---|
| **0** | DNS, SSL, server block, βάση, φάκελοι στο VPS, νέο repo |
| **1** | Σκελετός από τα κομμάτια του blog: auth, ασφάλεια, ρυθμίσεις, admin, αρχική με όλα τα courses |
| **2** | rn-learning με `PLATFORM=1`, `platform.js`, API, `course:build`, `progress:import` |
| **3** | Αίτημα με captcha, έγκριση, πρόσκληση, reset κωδικού, άνοιγμα στο κοινό + redirect |
| **4** | php-modern στην πλατφόρμα |
| **5** | Admin πρόοδος, διαγραφή λογαριασμού, backup, ενημερώσεις |
| **6** | Προϊόν: install wizard, branding από ρυθμίσεις, οδηγός εγκατάστασης για πελάτη |

---

## 7. Blast radius και rollback

Νέο domain, νέα βάση, νέος φάκελος: **το blog δεν αγγίζεται**. Το παλιό site του rn-learning μένει όπως είναι μέχρι το τέλος της φάσης 3.

| Αλλαγή | Rollback |
|---|---|
| Νέο server block | Αφαίρεση από `sites-enabled`, `nginx -t`, reload |
| Migrations | `mysqldump` πριν από κάθε migration σε παραγωγή |
| Build course | Το symlink `current` γυρνά στο προηγούμενο build |
| Redirect του παλιού rn-learning | Αφαίρεση του `return 301`, reload. Τα παλιά αρχεία προόδου μένουν |

---

## 8. Ανοιχτά

1. **Captcha:** ALTCHA (self-hosted, προτείνεται) ή Cloudflare Turnstile.
2. **Email:** ίδιος αποστολέας με το blog; Χρειάζεται SPF/DKIM για το `learn.webtechsolutions.gr` ή αποστολή από `@webtechsolutions.gr`.
3. **Όνομα repo:** `learning-platform`;
4. **Άδεια χρήσης για πελάτες:** με ποιους όρους δίνεται (χρειάζεται νομικό σύμβουλο πριν από την πρώτη πώληση).

---

© 2026 - 2027 Webtechsolutions.gr
