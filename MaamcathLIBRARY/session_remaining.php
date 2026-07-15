<?php
require 'db.php';

$session_id = $_GET['id'] ?? null;

if (!$session_id) {
    echo json_encode([
        "remaining" => 0,
        "extension_status" => "none",
        "kicked" => true
    ]);
    exit;
}

$row = $conn->query("
    SELECT 
        login_time,
        logout_time,
        allowed_seconds,
        extension_request,
        extension_status
    FROM sessions
    WHERE id = '$session_id'
")->fetch_assoc();

if (!$row) {
    echo json_encode([
        "remaining" => 0,
        "extension_status" => "none",
        "kicked" => true
    ]);
    exit;
}

// 🔴 force-kicked or ended
if ($row['logout_time'] !== null) {
    echo json_encode([
        "remaining" => 0,
        "extension_status" => $row['extension_status'],
        "kicked" => true
    ]);
    exit;
}

$login = strtotime($row['login_time']);
$now   = time();
$remaining = $row['allowed_seconds'] - ($now - $login);

if ($remaining < 0) $remaining = 0;

echo json_encode([
    "remaining" => $remaining,
    "extension_status" => $row['extension_status'],
    "kicked" => false
]);
