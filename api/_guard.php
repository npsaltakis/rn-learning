<?php
// Κοινή προστασία για τα endpoints του api/ (toggle.php, state.php).
// Δεν κάνει τίποτα μόνο του: το φορτώνουν τα endpoints με require.
if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === basename(__FILE__)) { http_response_code(404); exit; }

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function rn_fail(int $code, string $msg): void
{
    http_response_code($code);
    echo json_encode(['ok' => false, 'error' => $msg], JSON_UNESCAPED_UNICODE);
    exit;
}

// Η διαδρομή του αρχείου προόδου στο VPS (κενό τοπικά). Ορίζεται από το nginx με fastcgi_param.
function rn_progress_env(): string
{
    return (string) ($_SERVER['RN_PROGRESS_FILE'] ?? getenv('RN_PROGRESS_FILE') ?: '');
}

// Φάκελος για τα αρχεία δεδομένων: στο VPS δίπλα στο αρχείο προόδου (έξω από τα releases),
// τοπικά η ρίζα του repo (τα *.local.json είναι στο .gitignore).
function rn_data_dir(): string
{
    $env = rn_progress_env();
    return $env !== '' ? dirname($env) : dirname(__DIR__);
}

// Όλοι οι έλεγχοι πριν από οποιαδήποτε αλλαγή:
// 1) μόνο POST
// 2) μόνο JSON: ένα cross-site <form> δεν μπορεί να στείλει application/json,
//    και ένα cross-site fetch με JSON θέλει preflight, που εδώ δεν επιτρέπεται
// 3) αν ο browser στέλνει Origin, πρέπει να είναι το ίδιο site (CSRF)
// 4) κλειδί: στο VPS (όταν υπάρχει RN_PROGRESS_FILE) ΥΠΟΧΡΕΩΤΙΚΟ. Το hash του (password_hash)
//    ζει στο .rn-api-key δίπλα στο αρχείο προόδου. Αν λείπει, το API κλειδώνει (503).
//    Τοπικά δεν ζητείται κλειδί, εκτός αν οριστεί RN_API_KEY_FILE.
function rn_guard(): void
{
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') rn_fail(405, 'Μόνο POST');

    $type = strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0]));
    if ($type !== 'application/json') rn_fail(415, 'Μόνο application/json');

    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== parse_url('//' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST)) {
        rn_fail(403, 'Άλλο site');
    }

    $env = rn_progress_env();
    $keyFile = (string) ($_SERVER['RN_API_KEY_FILE'] ?? getenv('RN_API_KEY_FILE') ?: ($env !== '' ? dirname($env) . '/.rn-api-key' : ''));
    if ($keyFile !== '') {
        $hash = is_file($keyFile) ? trim((string) file_get_contents($keyFile)) : '';
        if ($hash === '') rn_fail(503, 'Το API είναι κλειδωμένο: δεν έχει οριστεί κλειδί στον server');
        $given = $_SERVER['HTTP_X_RN_KEY'] ?? '';
        if ($given === '' || !password_verify($given, $hash)) {
            usleep(random_int(300000, 600000)); // φρενάρει τις μαντεψιές
            rn_fail(401, 'Λάθος ή κενό κλειδί');
        }
    }
}

// Διαβάζει το σώμα του αιτήματος ως JSON object, με όριο μεγέθους.
function rn_json_body(int $maxBytes = 262144): array
{
    $raw = file_get_contents('php://input', false, null, 0, $maxBytes + 1);
    if ($raw === false || strlen($raw) > $maxBytes) rn_fail(413, 'Πολύ μεγάλο αίτημα');
    $in = json_decode($raw, true);
    if (!is_array($in)) rn_fail(400, 'Μη έγκυρο JSON');
    return $in;
}
