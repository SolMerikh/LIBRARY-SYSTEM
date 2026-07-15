<?php
session_start();
if (isset($_SESSION['admin_id'])) {
    header('Location: dashboard.php');
    exit;
}
?>
<!DOCTYPE HTML>
<html lang="en">
<head>
  <title>Admin Login — UCC Library</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta charset="utf-8">
  <link rel="stylesheet" href="record.css">
  <link href="https://fonts.googleapis.com/css?family=Titillium+Web:400,300,600" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
</head>

<body class="body">

<div class="login-page">
  <div class="form">

    <div class="logo-container">
      <img src="ucc lib logo.png" alt="UCC Library Logo" class="logo">
    </div>

    <form id="loginForm">
      <input type="text"     id="username" placeholder="Username" required autocomplete="username" />
      <input type="password" id="password" placeholder="Password" required autocomplete="current-password" />
      <button type="submit">Login</button>

      <p style="margin-top:16px; margin-bottom:0;">
        <a href="#" id="forgotPasswordLink" style="
          color:#6b2424; font-size:14px; text-decoration:none;
          font-weight:500; opacity:0.75; transition:opacity 0.2s;
        "
        onmouseover="this.style.opacity=1"
        onmouseout="this.style.opacity=0.75"
        >Forgot Password?</a>
      </p>
    </form>

  </div>
</div>

<script>

// LOGIN
document.getElementById('loginForm').addEventListener('submit', async function(e) {
  e.preventDefault();

  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();

  const res  = await fetch('api_login.php', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ username, password })
  });
  const data = await res.json();

  if (data.success) {
    await Swal.fire({
      icon: 'success', title: 'Login Successful',
      text: 'Welcome Admin', timer: 1200, showConfirmButton: false
    });
    window.location.href = 'dashboard.php';
  } else {
    Swal.fire({ icon: 'error', title: 'Login Failed', text: data.message, confirmButtonColor: '#6b2424' });
  }
});


// FORGOT PASSWORD
document.getElementById('forgotPasswordLink').addEventListener('click', async function(e) {
  e.preventDefault();

  // Step 1 — ask for Gmail
  const { value: gmail, isConfirmed: step1ok } = await Swal.fire({
    title: '<span style="color:#6b2424;font-size:22px;">Forgot Password?</span>',
    html: `
      <div style="text-align:center;margin-bottom:16px;">
        <div style="width:56px;height:56px;border-radius:50%;background:#fdf0f0;display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px;">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#6b2424" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
          </svg>
        </div>
        <p style="font-size:14px;color:#666;margin:0;line-height:1.6;">Enter the Gmail address linked to your<br>admin account and we'll send you a reset code.</p>
      </div>
    `,
    input: 'email',
    inputPlaceholder: 'yourname@gmail.com',
    inputAttributes: { autocomplete: 'email' },
    showCancelButton: true,
    confirmButtonText: 'Send Code',
    confirmButtonColor: '#6b2424',
    cancelButtonText: 'Cancel',
    preConfirm: (val) => {
      if (!val) Swal.showValidationMessage('Please enter your Gmail address.');
      return val;
    }
  });

  if (!step1ok || !gmail) return;

  Swal.fire({
    title: '<span style="color:#6b2424;">Sending Code...</span>',
    html: '<p style="color:#999;font-size:14px;margin:0;">Sending the reset code to your Gmail.</p>',
    allowOutsideClick: false,
    showConfirmButton: false,
    didOpen: () => Swal.showLoading()
  });

  const sendRes  = await fetch('api_forgot_password.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gmail })
  });
  const sendData = await sendRes.json();
  Swal.close();

  if (!sendData.success) {
    Swal.fire({ icon: 'error', title: 'Failed to Send', text: sendData.message, confirmButtonColor: '#6b2424' });
    return;
  }

  // Mask email for display: ke**********@gmail.com
  const [localPart, domain] = gmail.split('@');
  const maskedEmail = localPart.slice(0, 2) + '*'.repeat(Math.max(localPart.length - 2, 4)) + '@' + domain;

  // Step 2 — enter OTP + new password
  const { value: formValues, isConfirmed: step2ok } = await Swal.fire({
    title: '<span style="color:#6b2424;font-size:22px;">Reset Password</span>',
    html: `
      <div style="text-align:center;margin-bottom:20px;">
        <div style="width:56px;height:56px;border-radius:50%;background:#fdf0f0;display:inline-flex;align-items:center;justify-content:center;margin-bottom:10px;">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#6b2424" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>
        <p style="font-size:13px;color:#999;margin:0;">A 6-digit code was sent to</p>
        <p style="font-size:14px;font-weight:700;color:#6b2424;margin:4px 0 0;">${maskedEmail}</p>
      </div>
      <div style="margin-bottom:14px;text-align:left;">
        <label style="font-size:11px;font-weight:700;color:#6b2424;display:block;margin-bottom:5px;letter-spacing:0.5px;">6-DIGIT CODE</label>
        <input id="swal-otp" class="swal2-input" maxlength="6" placeholder="_ _ _ _ _ _"
          style="letter-spacing:14px;font-size:24px;text-align:center;font-weight:700;margin:0;width:100%;box-sizing:border-box;border:2px solid #e0d0d0;border-radius:8px;">
      </div>
      <div style="margin-bottom:14px;text-align:left;">
        <label style="font-size:11px;font-weight:700;color:#6b2424;display:block;margin-bottom:5px;letter-spacing:0.5px;">NEW PASSWORD</label>
        <input id="swal-newpass" type="password" class="swal2-input" placeholder="Minimum 8 characters"
          style="margin:0;width:100%;box-sizing:border-box;border:2px solid #e0d0d0;border-radius:8px;">
      </div>
      <div style="text-align:left;">
        <label style="font-size:11px;font-weight:700;color:#6b2424;display:block;margin-bottom:5px;letter-spacing:0.5px;">CONFIRM PASSWORD</label>
        <input id="swal-confirmpass" type="password" class="swal2-input" placeholder="Re-enter new password"
          style="margin:0;width:100%;box-sizing:border-box;border:2px solid #e0d0d0;border-radius:8px;">
      </div>
    `,
    showCancelButton: true,
    confirmButtonText: 'Reset Password',
    confirmButtonColor: '#6b2424',
    cancelButtonText: 'Cancel',
    width: '460px',
    focusConfirm: false,
    preConfirm: () => {
      const otp         = document.getElementById('swal-otp').value.trim();
      const newPassword = document.getElementById('swal-newpass').value.trim();
      const confirm     = document.getElementById('swal-confirmpass').value.trim();
      if (!otp || otp.length !== 6)  { Swal.showValidationMessage('Please enter the 6-digit code.'); return false; }
      if (newPassword.length < 8)    { Swal.showValidationMessage('Password must be at least 8 characters.'); return false; }
      if (newPassword !== confirm)   { Swal.showValidationMessage('Passwords do not match.'); return false; }
      return { otp, newPassword };
    }
  });

  if (!step2ok || !formValues) return;

  Swal.fire({
    title: '<span style="color:#6b2424;">Updating...</span>',
    html: '<p style="color:#999;font-size:14px;margin:0;">Please wait while we update your password.</p>',
    allowOutsideClick: false,
    showConfirmButton: false,
    didOpen: () => Swal.showLoading()
  });

  const resetRes  = await fetch('api_reset_password.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ gmail, otp: formValues.otp, newPassword: formValues.newPassword })
  });
  const resetData = await resetRes.json();

  if (resetData.success) {
    Swal.fire({
      icon: 'success',
      title: 'Password Updated!',
      html: '<p style="color:#666;font-size:14px;">Your password has been changed successfully.<br>You can now log in with your new password.</p>',
      confirmButtonColor: '#6b2424',
      confirmButtonText: 'Back to Login'
    });
  } else {
    Swal.fire({ icon: 'error', title: 'Failed', text: resetData.message, confirmButtonColor: '#6b2424' });
  }
});</script>
</body>
</html>
