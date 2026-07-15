<?php
require "db.php";
header("Content-Type: application/json");

$pc = $_POST["pcNo"] ?? '';
$cpu = $_POST["cpu"] ?? '';
$ram = $_POST["ram"] ?? '';
$storage = $_POST["storage"] ?? '';
$mouse = $_POST["mouse"] ?? '';
$keyboard = $_POST["keyboard"] ?? '';

/* Validate inputs */
if (!$pc || !$cpu || !$ram || !$storage) {
    echo json_encode([
        "status" => "error",
        "message" => "Missing required fields"
    ]);
    exit;
}

/* CHECK IF PC ALREADY EXISTS */
$check = $conn->prepare("SELECT id FROM computer WHERE computer_number = ?");
$check->bind_param("s", $pc);
$check->execute();
$result = $check->get_result();

if ($result->num_rows > 0) {
    echo json_encode([
        "status" => "error",
        "message" => "PC number already exists"
    ]);
    exit;
}

/* INSERT PC */
$stmt = $conn->prepare("
INSERT INTO computer (computer_number, cpu, ram, storage, mouse, keyboard, status)
VALUES (?, ?, ?, ?, ?, ?, 1)
");

$stmt->bind_param("ssssss", $pc, $cpu, $ram, $storage, $mouse, $keyboard);

if ($stmt->execute()) {
    echo json_encode([
        "status" => "ok",
        "message" => "PC added successfully"
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => "Failed to add PC"
    ]);
}

$stmt->close();
?>