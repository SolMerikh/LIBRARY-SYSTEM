<?php
header("Content-Type: application/json");
require "db.php";

$id = $_POST['id'] ?? null;

if (!$id) {
    echo json_encode(["status" => "error", "message" => "No ID"]);
    exit;
}

$stmt = $conn->prepare("DELETE FROM computer WHERE id = ?");
$stmt->bind_param("i", $id);

if ($stmt->execute()) {
    echo json_encode(["status" => "ok"]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => $stmt->error
    ]);
}