<?php
session_start();
require 'db.php';
header('Content-Type: application/json');

if (!isset($_SESSION['admin_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not authenticated.']);
    exit;
}

$data        = json_decode(file_get_contents('php://input'), true);
$action      = $data['action'] ?? '';
$adminId     = $_SESSION['admin_id'];

if ($action === 'update_profile') {
    $name     = trim($data['name']     ?? '');
    $username = trim($data['username'] ?? '');
    $gmail    = trim($data['gmail']    ?? '');

    if (!$name || !$username || !$gmail) {
        echo json_encode(['success' => false, 'message' => 'All fields are required.']);
        exit;
    }

    // Check username not taken by someone else
    $check = $conn->prepare("SELECT id FROM admins WHERE username = ? AND id != ? LIMIT 1");
    $check->bind_param("si", $username, $adminId);
    $check->execute();
    if ($check->get_result()->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'That username is already taken.']);
        exit;
    }

    // Check gmail not taken by someone else
    $check2 = $conn->prepare("SELECT id FROM admins WHERE gmail = ? AND id != ? LIMIT 1");
    $check2->bind_param("si", $gmail, $adminId);
    $check2->execute();
    if ($check2->get_result()->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'That Gmail is already registered.']);
        exit;
    }

    $stmt = $conn->prepare("UPDATE admins SET name = ?, username = ?, gmail = ? WHERE id = ?");
    $stmt->bind_param("sssi", $name, $username, $gmail, $adminId);
    $stmt->execute();

    $_SESSION['admin_name'] = $name;
    echo json_encode(['success' => true, 'message' => 'Profile updated successfully.']);

} elseif ($action === 'change_password') {
    $currentPassword = trim($data['currentPassword'] ?? '');
    $newPassword     = trim($data['newPassword']     ?? '');

    if (!$currentPassword || !$newPassword) {
        echo json_encode(['success' => false, 'message' => 'Both fields are required.']);
        exit;
    }

    if (strlen($newPassword) < 8) {
        echo json_encode(['success' => false, 'message' => 'New password must be at least 8 characters.']);
        exit;
    }

    // Verify current password
    $stmt = $conn->prepare("SELECT password FROM admins WHERE id = ? LIMIT 1");
    $stmt->bind_param("i", $adminId);
    $stmt->execute();
    $admin = $stmt->get_result()->fetch_assoc();

    if (!$admin || !password_verify($currentPassword, $admin['password'])) {
        echo json_encode(['success' => false, 'message' => 'Current password is incorrect.']);
        exit;
    }

    $hashed = password_hash($newPassword, PASSWORD_DEFAULT);
    $stmt2  = $conn->prepare("UPDATE admins SET password = ? WHERE id = ?");
    $stmt2->bind_param("si", $hashed, $adminId);
    $stmt2->execute();

    echo json_encode(['success' => true, 'message' => 'Password changed successfully.']);

} else {
    echo json_encode(['success' => false, 'message' => 'Invalid action.']);
}
?>
