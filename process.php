<?php
// process.php - accepts JSON or form POST. Returns JSON with sanitized values.
// NOTE: for production, also use CSRF protection, rate-limiting, and DB prepared statements.

header('Content-Type: application/json; charset=utf-8');

function sanitize($s) {
    // basic sanitization
    $s = trim($s);
    $s = stripslashes($s);
    $s = htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    return $s;
}

// read input
$input = file_get_contents('php://input');
$data = [];

// attempt to decode JSON first
if ($input) {
    $json = json_decode($input, true);
    if (json_last_error() === JSON_ERROR_NONE && is_array($json)) {
        $data = $json;
    }
}

// fallback to normal form POST
if (empty($data) && !empty($_POST)) {
    $data = $_POST;
}

// ensure we have expected keys
$fields = ['fullname','email','phone','dob','gender','address'];
$out = [];
$errors = [];

foreach ($fields as $f) {
    $val = isset($data[$f]) ? $data[$f] : '';
    $val = sanitize($val);
    if ($val === '') {
        $errors[] = "Missing $f";
    }
    $out[$f] = $val;
}

// basic validation
if (!filter_var($out['email'], FILTER_VALIDATE_EMAIL)) {
    $errors[] = "Invalid email";
}
if (!preg_match('/[0-9\+\-\s]{6,}/', $out['phone'])) {
    $errors[] = "Invalid phone";
}

// response
if (!empty($errors)) {
    http_response_code(422);
    echo json_encode([
        'success' => false,
        'message' => 'Validation failed',
        'errors' => $errors
    ]);
    exit;
}

// In a real system, you might store $out in a database here.
// For this exercise, return the sanitized data and a success flag.

echo json_encode([
    'success' => true,
    'message' => 'Registration received',
    'data' => $out
]);
exit;
?>
