<?php
require 'db.php';

$session_id = $_GET['id'] ?? null;

if(!$session_id){
    echo json_encode(["status"=>"error"]);
    exit;
}

/* get computer id */
$stmt = $conn->prepare("
SELECT computer_id 
FROM sessions 
WHERE id = ?
");
$stmt->bind_param("i",$session_id);
$stmt->execute();
$result = $stmt->get_result();
$row = $result->fetch_assoc();

if(!$row){
    echo json_encode(["status"=>"not_found"]);
    exit;
}

$computer_id = $row['computer_id'];

/* end the session */
$conn->query("
UPDATE sessions
SET logout_time = NOW(),
duration_time = TIMEDIFF(NOW(), login_time)
WHERE id = '$session_id'
");

/* free the PC */
$conn->query("
UPDATE computer
SET status = 1,
remote_command = 'LOCK'
WHERE id = '$computer_id'
");

echo json_encode(["status"=>"ok"]);
?>