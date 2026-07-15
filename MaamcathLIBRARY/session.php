<?php
session_start();
require 'db.php';

/* ===========================
   GET PARAMETERS
=========================== */

$studentNo = $_GET['student'] ?? null;
$pcNumber  = $_SESSION['pc'] ?? null; 

if (!$studentNo || !$pcNumber) {
    die("Invalid session start.");
}

/* ===========================
   FETCH STUDENT
=========================== */

$studentStmt = $conn->prepare(
    "SELECT id, name FROM students WHERE student_number = ?"
);
$studentStmt->bind_param("s", $studentNo);
$studentStmt->execute();
$student = $studentStmt->get_result()->fetch_assoc();

if (!$student) {
    die("Student not found.");
}

$student_id = $student['id'];
$_SESSION['student_id'] = $student_id;


/* ===========================
   FETCH COMPUTER
=========================== */

$pcStmt = $conn->prepare(
    "SELECT id, computer_number FROM computer WHERE computer_number = ?"
);
$pcStmt->bind_param("s", $pcNumber);
$pcStmt->execute();
$computer = $pcStmt->get_result()->fetch_assoc();

if (!$computer) {
    die("Computer not found.");
}

$computer_id = $computer['id'];


/* ===========================
   CHECK EXISTING ACTIVE SESSION
=========================== */

$checkSession = $conn->prepare("
    SELECT s.id, c.computer_number
    FROM sessions s
    JOIN computer c ON c.id = s.computer_id
    WHERE s.student_id = ?
      AND s.logout_time IS NULL
    LIMIT 1
");

$checkSession->bind_param("i", $student_id);
$checkSession->execute();
$existing = $checkSession->get_result()->fetch_assoc();

if ($existing) {

    /* Student already logged in somewhere */

    if ($existing['computer_number'] != $pcNumber) {
        ?>
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
        </head>
        <body>
        <script>
          Swal.fire({
            icon: "info",
            title: "Session Already Active",
            text: "You are already logged in on PC <?= htmlspecialchars($existing['computer_number']) ?>. Redirecting you now.",
            confirmButtonText: "Go to Session",
            allowOutsideClick: false
          }).then(() => {

            window.location.href =
              "session.php?student=<?= urlencode($studentNo) ?>&pc=<?= urlencode($existing['computer_number']) ?>";

          });
        </script>
        </body>
        </html>
        <?php
        exit;
    }

    $session_id = $existing['id'];
    $pcNumber   = $existing['computer_number'];

} else {

    /* ===========================
       CREATE NEW SESSION
    =========================== */

    $login_time = date("Y-m-d H:i:s");

    $insertStmt = $conn->prepare("
        INSERT INTO sessions
        (student_id, computer_id, login_time, allowed_seconds, extension_request, extension_status)
        VALUES (?, ?, ?, 3600, 0, 'none')
    ");

    $insertStmt->bind_param("iis", $student_id, $computer_id, $login_time);
    $insertStmt->execute();

    $session_id = $conn->insert_id;

    /* update usage counter */

    $conn->query("
        UPDATE students
        SET uses_count = uses_count + 1
        WHERE id = $student_id
    ");

    /* mark PC as in use */

    $conn->query("
        UPDATE computer
        SET status = 0
        WHERE id = $computer_id
    ");
}


/* ===========================
   CHECK IF PC UNAVAILABLE
=========================== */

$check = $conn->query("
    SELECT pc_status 
    FROM computer 
    WHERE id='$computer_id'
")->fetch_assoc();

if($check['pc_status'] === 'UNAVAILABLE'){
    die("<script>
        Swal.fire({
          icon: 'error',
          title: 'PC Unavailable',
          text: 'This PC is currently unavailable for use.',
          allowOutsideClick: false
        }).then(() => window.location.href = 'record.php');
    </script>");
}

?>
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>UCC Library</title>
<link rel="stylesheet" href="user.css">
<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
</head>

<body>

<div class="header">
  <div class="header-content">
    <img src="ucc lib logo.png" alt="UCC Library Logo" class="header-logo">

    <div class="header-text">
      <h1>University of Caloocan City</h1>
      <h2>UCC LIBRARY</h2>
    </div>
  </div>
</div>


<div class="user-info">

  <div class="clock-icon">
    <div class="clock-face">

      <span class="clock-number clock-number-12">12</span>
      <span class="clock-number clock-number-1">1</span>
      <span class="clock-number clock-number-2">2</span>
      <span class="clock-number clock-number-3">3</span>
      <span class="clock-number clock-number-4">4</span>
      <span class="clock-number clock-number-5">5</span>
      <span class="clock-number clock-number-6">6</span>
      <span class="clock-number clock-number-7">7</span>
      <span class="clock-number clock-number-8">8</span>
      <span class="clock-number clock-number-9">9</span>
      <span class="clock-number clock-number-10">10</span>
      <span class="clock-number clock-number-11">11</span>

      <div class="clock-hand hour-hand" id="hourHand"></div>
      <div class="clock-hand minute-hand" id="minuteHand"></div>
      <div class="clock-hand second-hand" id="secondHand"></div>

    </div>
  </div>

  <div class="info-badges">

    <div class="info-badge">
      <div class="badge-label">Name:</div>
      <div class="badge-value"><?= htmlspecialchars($student['name']) ?></div>
    </div>

    <div class="info-badge">
      <div class="badge-label">Stud No.:</div>
      <div class="badge-value"><?= htmlspecialchars($studentNo) ?></div>
    </div>

  </div>
</div>


<div class="main-screen">

  <div class="timer-box">

    <div class="pc-label">PC<?= htmlspecialchars($pcNumber) ?></div>

    <div class="timer-title">Your computer time starts now</div>

    <div id="currentTime" class="time-display">12:30 PM</div>

    <div class="timer-subtitle">It will end at exactly</div>

    <div id="timerDisplay" class="countdown">01:00:00</div>

    <div class="progress">
      <div id="progressFill"></div>
    </div>

    <div id="extStatus" class="ext-status"></div>

    <div class="timer-buttons">

      <button class="timer-btn" onclick="showEndConfirmation()">End Session</button>

      <button class="timer-btn" onclick="requestExtend()">Extend Session</button>

    </div>

  </div>

</div>


<script>
const sessionId = <?= json_encode($session_id) ?>;
const pcNumber = <?= json_encode($pcNumber) ?>;
</script>

<script src="session.js"></script>

</body>
</html>