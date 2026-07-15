<?php
session_start();
require 'db.php';
header('Content-Type: application/json');

if (!isset($_SESSION['admin_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not authenticated.']);
    exit;
}

$stmt = $conn->prepare("SELECT id, name, username, gmail FROM admins WHERE id = ? LIMIT 1");
$stmt->bind_param("i", $_SESSION['admin_id']);
$stmt->execute();
$admin = $stmt->get_result()->fetch_assoc();

if (!$admin) {
    echo json_encode(['success' => false, 'message' => 'Admin not found.']);
    exit;
}

echo json_encode(['success' => true, 'admin' => $admin]);
?>
