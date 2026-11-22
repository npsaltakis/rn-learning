<?php
// Τσεκάρει / ξετσεκάρει μια μέρα στο PROGRAM.md και ξαναφτιάχνει τις σελίδες.
// Καλείται από τα checkboxes του dashboard και των μαθημάτων (μόνο μέσω ddev).
header('Content-Type: application/json; charset=utf-8');

$fail = function (int $code, string $msg) {
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $msg], JSON_UNESCAPED_UNICODE);
    exit;
};

if ($_SERVER['REQUEST_METHOD'] !== 'POST') $fail(405, 'Μόνο POST');

$in = json_decode(file_get_contents('php://input'), true);
$path = $in['path'] ?? '';
$done = (bool) ($in['done'] ?? false);

// Μόνο διαδρομές μαθημάτων, τίποτα άλλο
if (!preg_match('#^week\d\d/(day\d\d|weekend)/README\.md$#', $path)) $fail(400, 'Λάθος μάθημα');

$root = dirname(__DIR__);
$file = "$root/PROGRAM.md";
$text = file_get_contents($file);
if ($text === false) $fail(500, 'Δεν διαβάζεται το PROGRAM.md');

$re = '#^- \[[ xX]\] (\[.+\]\(' . preg_quote($path, '#') . '\))\s*$#m';
$count = 0;
$text = preg_replace_callback($re, fn($m) => '- [' . ($done ? 'x' : ' ') . '] ' . $m[1], $text, 1, $count);
if ($count === 0) $fail(404, 'Το μάθημα δεν βρέθηκε στο PROGRAM.md');

if (file_put_contents($file, $text) === false) $fail(500, 'Δεν γράφεται το PROGRAM.md');

// Ξαναφτιάχνει dashboard + σελίδες
exec('cd ' . escapeshellarg($root) . ' && node tools/build-site.mjs 2>&1', $out, $rc);
if ($rc !== 0) $fail(500, "Το build απέτυχε:\n" . implode("\n", $out));

echo json_encode(['ok' => true, 'done' => $done, 'log' => end($out)], JSON_UNESCAPED_UNICODE);
