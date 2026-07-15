<?php
require 'db.php';

$id = $_GET['id'] ?? null;
if (!$id) exit;

$conn->query("
    UPDATE sessions
    SET
        allowed_seconds = allowed_seconds + 1800,
        extension_request = 0,
        extension_status = 'approved'
    WHERE id = '$id'
");

echo json_encode(["status" => "approved"]);
