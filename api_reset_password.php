<?php
require 'db.php';
header('Content-Type: application/json');

$data        = json_decode(file_get_contents('php://input'), true);
$gmail       = trim($data['gmail']       ?? '');
$otp         = trim($data['otp']         ?? '');
$newPassword = trim($data['newPassword'] ?? '');

if (!$gmail || !$otp || !$newPassword) {
    echo json_encode(['success' => false, 'message' => 'All fields are required.']);
    exit;
}

if (strlen($newPassword) < 8) {
    echo json_encode(['success' => false, 'message' => 'Password must be at least 8 characters.']);
    exit;
}

// Find admin by gmail
$stmt = $conn->prepare("SELECT id FROM admins WHERE gmail = ? LIMIT 1");
$stmt->bind_param("s", $gmail);
$stmt->execute();
$admin = $stmt->get_result()->fetch_assoc();

if (!$admin) {
    echo json_encode(['success' => false, 'message' => 'Invalid request.']);
    exit;
}

// Validate OTP
$stmt2 = $conn->prepare("
    SELECT id FROM password_resets
    WHERE admin_id = ? AND otp = ? AND used = 0 AND expires_at > NOW()
    LIMIT 1
");
$stmt2->bind_param("is", $admin['id'], $otp);
$stmt2->execute();
$reset = $stmt2->get_result()->fetch_assoc();

if (!$reset) {
    echo json_encode(['success' => false, 'message' => 'Invalid or expired code.']);
    exit;
}

// Mark OTP as used
$stmt3 = $conn->prepare("UPDATE password_resets SET used = 1 WHERE id = ?");
$stmt3->bind_param("i", $reset['id']);
$stmt3->execute();

// Update password
$hashed = password_hash($newPassword, PASSWORD_DEFAULT);
$stmt4  = $conn->prepare("UPDATE admins SET password = ? WHERE id = ?");
$stmt4->bind_param("si", $hashed, $admin['id']);
$stmt4->execute();

echo json_encode(['success' => true, 'message' => 'Password updated successfully.']);
?>
