<?php
require 'db.php';

$id = $_GET['id'] ?? null;
if (!$id) exit;

$conn->query("
    UPDATE sessions
    SET
        extension_request = 0,
        extension_status = 'denied'
    WHERE id = '$id'
");

echo json_encode(["status" => "denied"]);
