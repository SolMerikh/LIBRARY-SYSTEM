<?php
require 'db.php';
require 'mailer.php';
header('Content-Type: application/json');

$data  = json_decode(file_get_contents('php://input'), true);
$gmail = trim($data['gmail'] ?? '');

if (!$gmail) {
    echo json_encode(['success' => false, 'message' => 'Gmail address is required.']);
    exit;
}

$stmt = $conn->prepare("SELECT id, name FROM admins WHERE gmail = ? LIMIT 1");
$stmt->bind_param("s", $gmail);
$stmt->execute();
$admin = $stmt->get_result()->fetch_assoc();

if (!$admin) {
    // Generic — don't reveal if email exists
    echo json_encode(['success' => true]);
    exit;
}

$otp = str_pad(random_int(0, 999999), 6, '0', STR_PAD_LEFT);

$stmt2 = $conn->prepare("
    INSERT INTO password_resets (admin_id, otp, expires_at)
    VALUES (?, ?, NOW() + INTERVAL 15 MINUTE)
    ON DUPLICATE KEY UPDATE otp = VALUES(otp), expires_at = NOW() + INTERVAL 15 MINUTE, used = 0
");
$stmt2->bind_param("is", $admin['id'], $otp);
$stmt2->execute();

$subject  = "UCC Library - Your Password Reset Code";
$name     = htmlspecialchars($admin['name']);
$body     = '<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#f4f4f4;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f4;padding:40px 0;">
    <tr><td align="center">
      <table width="520" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">

        <!-- Header -->
        <tr>
          <td style="background:#6b2424;padding:32px 40px;text-align:center;">
            <p style="margin:0;font-size:11px;color:rgba(255,255,255,0.7);letter-spacing:2px;text-transform:uppercase;">UCC Library PC System</p>
            <h1 style="margin:8px 0 0;font-size:22px;color:#ffffff;font-weight:700;">Password Reset</h1>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:40px;">
            <p style="margin:0 0 8px;font-size:15px;color:#333;">Hello, <strong>' . $name . '</strong></p>
            <p style="margin:0 0 28px;font-size:14px;color:#666;line-height:1.6;">
              We received a request to reset the password for your admin account.<br>
              Use the code below to proceed. It expires in <strong>15 minutes</strong>.
            </p>

            <!-- OTP Box -->
            <div style="background:#fdf0f0;border:2px dashed #6b2424;border-radius:12px;padding:28px;text-align:center;margin-bottom:28px;">
              <p style="margin:0 0 8px;font-size:11px;color:#999;letter-spacing:2px;text-transform:uppercase;">Your Reset Code</p>
              <p style="margin:0;font-size:42px;font-weight:900;color:#6b2424;letter-spacing:14px;">' . $otp . '</p>
            </div>

            <p style="margin:0 0 6px;font-size:13px;color:#999;text-align:center;">This code is valid for 15 minutes only.</p>
            <p style="margin:0;font-size:13px;color:#999;text-align:center;">If you did not request this, you can safely ignore this email.</p>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f9f9f9;padding:20px 40px;border-top:1px solid #eee;text-align:center;">
            <p style="margin:0;font-size:12px;color:#bbb;">© UCC Library PC System &nbsp;|&nbsp; Do not reply to this email</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>';

$result = sendMail($gmail, $admin['name'], $subject, $body);

if (!$result['success']) {
    echo json_encode(['success' => false, 'message' => 'Failed to send email: ' . ($result['error'] ?? 'unknown error')]);
    exit;
}

echo json_encode(['success' => true]);
?>
