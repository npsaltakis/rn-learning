<?php
// Συγχρονισμός ανάμεσα σε συσκευές: πόσο έχεις διαβάσει κάθε μάθημα, πού σταμάτησες,
// τα τσεκ των οδηγών, τα σκορ των κουίζ και η «Επανάληψη λαθών».
// Ο browser στέλνει ό,τι άλλαξε ({ changes: { κλειδί: { v, t } } }) και παίρνει πίσω όλη την κατάσταση.
// Για κάθε κλειδί κρατιέται η πιο πρόσφατη τιμή (μεγαλύτερο t). v = null σημαίνει «σβήστηκε».
// Αρχείο: στο VPS state.json δίπλα στο αρχείο προόδου, τοπικά state.local.json (στο .gitignore).
// Προστασία (JSON, ίδιο site, κλειδί στο VPS): api/_guard.php.
require __DIR__ . '/_guard.php';
rn_guard();

const MAX_KEYS = 3000;
const MAX_KEY_LEN = 200;
const MAX_VALUE_LEN = 20000;
const MAX_FILE_BYTES = 2_000_000;

$in = rn_json_body();
$changes = $in['changes'] ?? [];
if (!is_array($changes)) rn_fail(400, 'Λάθος μορφή');

$file = rn_progress_env() !== '' ? rn_data_dir() . '/state.json' : rn_data_dir() . '/state.local.json';

// Κλείδωμα ώστε δύο συσκευές μαζί να μη σβήνουν η μία τις αλλαγές της άλλης
$fh = fopen($file, 'c+');
if ($fh === false) rn_fail(500, 'Δεν ανοίγει το αρχείο κατάστασης');
flock($fh, LOCK_EX);
$current = json_decode((string) stream_get_contents($fh), true);
if (!is_array($current)) $current = [];

$now = (int) floor(microtime(true) * 1000);
$accepted = 0;
foreach ($changes as $key => $entry) {
    // Μόνο τα κλειδιά του site, όχι οτιδήποτε
    if (!is_string($key) || strlen($key) > MAX_KEY_LEN || !preg_match('#^(rn-learning/|quiz:)[\w\-./:|]+$#u', $key)) continue;
    if (in_array($key, ['rn-learning/api-key', 'rn-learning/sync-meta', 'rn-learning/sync-last'], true)) continue;
    if (!is_array($entry) || !array_key_exists('v', $entry) || !isset($entry['t'])) continue;
    $v = $entry['v'];
    $t = $entry['t'];
    if (!(is_string($v) && strlen($v) <= MAX_VALUE_LEN) && $v !== null) continue;
    if (!is_int($t) && !is_float($t)) continue;
    $t = (int) min($t, $now + 60_000); // όχι χρονοσφραγίδες από το μέλλον

    // Μέρες μελέτης: ΕΝΩΣΗ με όσες υπάρχουν ήδη (όχι «κερδίζει η πιο πρόσφατη»),
    // ώστε μια μέρα από μία συσκευή να μη σβήνεται από άλλη.
    if ($key === 'rn-learning/days') {
        $valid = fn($list) => is_array($list) ? array_filter($list, fn($d) => is_string($d) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $d)) : [];
        $old = $valid(json_decode((string) ($current[$key]['v'] ?? '[]'), true));
        $new = $valid(json_decode((string) ($v ?? '[]'), true));
        $union = array_values(array_unique(array_merge($old, $new)));
        sort($union);
        $union = array_slice($union, -800);
        if (count($union) !== count($old) || !isset($current[$key])) {
            $current[$key] = ['v' => json_encode($union), 't' => max($t, (int) ($current[$key]['t'] ?? 0))];
            $accepted++;
        }
        continue;
    }

    if (isset($current[$key]['t']) && $current[$key]['t'] >= $t) continue;
    if (!isset($current[$key]) && count($current) >= MAX_KEYS) continue;
    $current[$key] = ['v' => $v, 't' => $t];
    $accepted++;
}

if ($accepted > 0) {
    ksort($current);
    $json = json_encode($current, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    if (strlen($json) > MAX_FILE_BYTES) { flock($fh, LOCK_UN); fclose($fh); rn_fail(413, 'Το αρχείο κατάστασης γέμισε'); }
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, $json);
    fflush($fh);
}
flock($fh, LOCK_UN);
fclose($fh);

echo json_encode(['ok' => true, 'accepted' => $accepted, 'state' => (object) $current], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
