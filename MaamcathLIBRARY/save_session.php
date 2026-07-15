<?php

include "db.php";

/* =========================
   GET STUDENT ID
========================= */

$student_id = $_GET['id'] ?? '';

if(!$student_id){
    exit;
}

/* =========================
   GET PC NUMBER
========================= */

$pcNumber = $_POST['pcNumber'] ?? $_GET['pc'] ?? '';

if(!$pcNumber){
    exit;
}

/* =========================
   FIND COMPUTER ID
========================= */

$stmt = $conn->prepare("
SELECT id 
FROM computer 
WHERE computer_number = ?
");

$stmt->bind_param("s", $pcNumber);
$stmt->execute();

$result = $stmt->get_result();
$row = $result->fetch_assoc();

if(!$row){
    exit;
}

$computer_id = $row['id'];

/* =========================
   SAVE SESSION
========================= */

$conn->query("
INSERT INTO sessions
(student_id, computer_id, login_time)
VALUES
('$student_id','$computer_id',NOW())
");

/* =========================
   UNLOCK PC
========================= */

$conn->query("
UPDATE computer
SET remote_command='UNLOCK'
WHERE id='$computer_id'
");

/* =========================
   OPTIONAL SESSION FILE
========================= */

file_put_contents("C:/ucc_session.txt", $student_id);

echo "SESSION_STARTED";

?>