<?php
// Τσεκάρει / ξετσεκάρει μια μέρα (στο αρχείο προόδου JSON) και ξαναφτιάχνει τις σελίδες.
// Καλείται από τα checkboxes του dashboard και των μαθημάτων (tools/progress.js).
// Προστασία (JSON, ίδιο site, κλειδί στο VPS): api/_guard.php.
require __DIR__ . '/_guard.php';
rn_guard();

$in = rn_json_body(4096);
$path = $in['path'] ?? '';
$done = (bool) ($in['done'] ?? false);

// Μόνο διαδρομές μαθημάτων, τίποτα άλλο
if (!is_string($path) || !preg_match('#^week\d\d/((day\d\d|weekend)/README|QUIZ)\.md$#', $path)) rn_fail(400, 'Λάθος μάθημα');

$root = dirname(__DIR__);
$text = file_get_contents("$root/PROGRAM.md");
if ($text === false) rn_fail(500, 'Δεν διαβάζεται το PROGRAM.md');

// Το μάθημα πρέπει να υπάρχει στο PROGRAM.md
$re = '#^- \[[ xX]\] (\[.+\]\(' . preg_quote($path, '#') . '\))\s*$#m';
if (!preg_match($re, $text)) rn_fail(404, 'Το μάθημα δεν βρέθηκε στο PROGRAM.md');

// Η πρόοδος δεν γράφεται ποτέ στο PROGRAM.md (ούτε στο git). Πάει σε JSON:
//   VPS:    RN_PROGRESS_FILE, έξω από τον κώδικα (το ορίζει το nginx με fastcgi_param)
//   τοπικά: progress.local.json στη ρίζα του repo (στο .gitignore)
$progressEnv = rn_progress_env();
$progressFile = $progressEnv !== '' ? $progressEnv : "$root/progress.local.json";
$saved = is_file($progressFile) ? json_decode((string) file_get_contents($progressFile), true) : [];
if (!is_array($saved)) rn_fail(500, 'Χαλασμένο αρχείο προόδου');
$saved[$path] = $done;
ksort($saved);
$json = json_encode($saved, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . "\n";
if (file_put_contents($progressFile, $json, LOCK_EX) === false) rn_fail(500, 'Δεν γράφεται το αρχείο προόδου');
if ($progressEnv !== '') putenv("RN_PROGRESS_FILE=$progressEnv"); // για το build που ακολουθεί

// Ξαναφτιάχνει dashboard + σελίδες.
// Ο Apache του WAMP συχνά δεν έχει το node στο PATH, γι' αυτό ψάχνουμε και στις συνηθισμένες θέσεις.
$node = 'node';
foreach ([getenv('NODE_BIN'), 'C:\\Program Files\\nodejs\\node.exe', 'C:\\Program Files (x86)\\nodejs\\node.exe'] as $candidate) {
    if ($candidate && is_file($candidate)) { $node = $candidate; break; }
}
exec('cd ' . escapeshellarg($root) . ' && ' . escapeshellarg($node) . ' tools/build-site.mjs 2>&1', $out, $rc);
if ($rc !== 0) rn_fail(500, "Το build απέτυχε:\n" . implode("\n", $out));

echo json_encode(['ok' => true, 'done' => $done, 'log' => end($out)], JSON_UNESCAPED_UNICODE);
