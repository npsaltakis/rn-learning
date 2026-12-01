<?php
// Τσεκάρει / ξετσεκάρει μια μέρα στο PROGRAM.md και ξαναφτιάχνει τις σελίδες.
// Καλείται από τα checkboxes του dashboard και των μαθημάτων (tools/progress.js).
// Στο VPS θέλει κλειδί: δες παρακάτω «Προστασία» και το README (Κλειδί προόδου).
header('Content-Type: application/json; charset=utf-8');

$fail = function (int $code, string $msg) {
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $msg], JSON_UNESCAPED_UNICODE);
    exit;
};

if ($_SERVER['REQUEST_METHOD'] !== 'POST') $fail(405, 'Μόνο POST');

// ── Προστασία ──────────────────────────────────────────────────────────────
// 1) Μόνο JSON: ένα cross-site <form> δεν μπορεί να στείλει application/json,
//    και ένα cross-site fetch με JSON θέλει preflight, που εδώ δεν επιτρέπεται.
$type = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
if ($type !== 'application/json') $fail(415, 'Μόνο application/json');

// 2) Αν ο browser στέλνει Origin, πρέπει να είναι το ίδιο site (CSRF).
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== parse_url('//' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST)) {
    $fail(403, 'Άλλο site');
}

// 3) Κλειδί. Στο VPS (όταν υπάρχει RN_PROGRESS_FILE) είναι ΥΠΟΧΡΕΩΤΙΚΟ:
//    το hash του (password_hash) ζει στο αρχείο .rn-api-key δίπλα στο αρχείο προόδου,
//    έξω από τον κώδικα, ώστε να μένει σε κάθε release. Αν λείπει, το API κλειδώνει.
//    Τοπικά (WAMP / ddev, χωρίς RN_PROGRESS_FILE) δεν ζητείται κλειδί, εκτός αν οριστεί RN_API_KEY_FILE.
$progressEnv = $_SERVER['RN_PROGRESS_FILE'] ?? getenv('RN_PROGRESS_FILE') ?: '';
$keyFile = $_SERVER['RN_API_KEY_FILE'] ?? getenv('RN_API_KEY_FILE') ?: ($progressEnv !== '' ? dirname($progressEnv) . '/.rn-api-key' : '');
if ($keyFile !== '') {
    $hash = is_file($keyFile) ? trim((string) file_get_contents($keyFile)) : '';
    if ($hash === '') $fail(503, 'Το API είναι κλειδωμένο: δεν έχει οριστεί κλειδί στον server');
    $given = $_SERVER['HTTP_X_RN_KEY'] ?? '';
    if ($given === '' || !password_verify($given, $hash)) {
        usleep(random_int(300000, 600000)); // φρενάρει τις μαντεψιές
        $fail(401, 'Λάθος ή κενό κλειδί');
    }
}

$in = json_decode(file_get_contents('php://input'), true);
$path = $in['path'] ?? '';
$done = (bool) ($in['done'] ?? false);

// Μόνο διαδρομές μαθημάτων, τίποτα άλλο
if (!preg_match('#^week\d\d/((day\d\d|weekend)/README|QUIZ)\.md$#', $path)) $fail(400, 'Λάθος μάθημα');

$root = dirname(__DIR__);
$file = "$root/PROGRAM.md";
$text = file_get_contents($file);
if ($text === false) $fail(500, 'Δεν διαβάζεται το PROGRAM.md');

// Το μάθημα πρέπει να υπάρχει στο PROGRAM.md
$re = '#^- \[[ xX]\] (\[.+\]\(' . preg_quote($path, '#') . '\))\s*$#m';
if (!preg_match($re, $text)) $fail(404, 'Το μάθημα δεν βρέθηκε στο PROGRAM.md');

// Στο VPS η πρόοδος γράφεται σε JSON έξω από τον κώδικα (το ορίζει το nginx με fastcgi_param),
// αλλιώς (τοπικά) τσεκάρεται απευθείας στο PROGRAM.md.
$progressFile = $_SERVER['RN_PROGRESS_FILE'] ?? getenv('RN_PROGRESS_FILE') ?: '';
if ($progressFile !== '') {
    $saved = is_file($progressFile) ? json_decode((string) file_get_contents($progressFile), true) : [];
    if (!is_array($saved)) $fail(500, 'Χαλασμένο αρχείο προόδου');
    $saved[$path] = $done;
    ksort($saved);
    $json = json_encode($saved, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . "\n";
    if (file_put_contents($progressFile, $json, LOCK_EX) === false) $fail(500, 'Δεν γράφεται το αρχείο προόδου');
    putenv("RN_PROGRESS_FILE=$progressFile"); // για το build που ακολουθεί
} else {
    $text = preg_replace_callback($re, fn($m) => '- [' . ($done ? 'x' : ' ') . '] ' . $m[1], $text, 1);
    if (file_put_contents($file, $text) === false) $fail(500, 'Δεν γράφεται το PROGRAM.md');
}

// Ξαναφτιάχνει dashboard + σελίδες.
// Ο Apache του WAMP συχνά δεν έχει το node στο PATH, γι' αυτό ψάχνουμε και στις συνηθισμένες θέσεις.
$node = 'node';
foreach ([getenv('NODE_BIN'), 'C:\\Program Files\\nodejs\\node.exe', 'C:\\Program Files (x86)\\nodejs\\node.exe'] as $candidate) {
    if ($candidate && is_file($candidate)) { $node = $candidate; break; }
}
exec('cd ' . escapeshellarg($root) . ' && ' . escapeshellarg($node) . ' tools/build-site.mjs 2>&1', $out, $rc);
if ($rc !== 0) $fail(500, "Το build απέτυχε:\n" . implode("\n", $out));

echo json_encode(['ok' => true, 'done' => $done, 'log' => end($out)], JSON_UNESCAPED_UNICODE);
