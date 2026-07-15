<?php
require 'db.php';
header("Content-Type: application/json");

$session_id = $_GET['id'] ?? null;

if (!$session_id) {
    echo json_encode(["status" => "error", "message" => "Missing session ID"]);
    exit;
}

$stmt = $conn->prepare("
    UPDATE sessions
    SET extension_request = 1,
        extension_status = 'waiting'
    WHERE id = ?
");
$stmt->bind_param("i", $session_id);
$stmt->execute();

echo json_encode([
    "status" => "ok",
    "message" => "Extension requested"
]);
