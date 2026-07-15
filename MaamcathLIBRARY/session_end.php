<?php
require 'db.php';

$session_id = $_GET['id'] ?? null;

if (!$session_id) {
    echo json_encode(["error" => "Missing ID"]);
    exit;
}

$logout_time = date("Y-m-d H:i:s");

$conn->query("
    UPDATE sessions
    SET logout_time = '$logout_time',
        duration_time = TIMEDIFF('$logout_time', login_time)
    WHERE id = '$session_id'
");


$conn->query("
    UPDATE computer
    SET status = 1
    WHERE id = (
        SELECT computer_id FROM sessions WHERE id='$session_id'
    )
");

if ($conn->affected_rows > 0) {
    echo json_encode(["status" => "ok"]);
} else {
    echo json_encode(["status" => "not_found", "id" => $session_id]);
}

$conn->query("
UPDATE computer
SET remote_command='LOCK'
WHERE id = (
    SELECT computer_id FROM sessions WHERE id='$session_id'
)
");
?>
