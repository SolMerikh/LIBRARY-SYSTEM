<?php
require "db.php";
header("Content-Type: application/json");

$sql = "
SELECT 
    c.id,
    c.computer_number,
    c.cpu,
    c.ram,
    c.storage,
    c.mouse,
    c.keyboard,
    c.pc_status,
    c.reason_note,
    c.remote_command,

    s.id AS current_session_id,
    s.login_time,
    s.allowed_seconds,
    s.extension_request,
    s.extension_status,

    st.student_number AS pc_user,
    st.name AS pc_name

FROM computer c
LEFT JOIN sessions s
    ON c.id = s.computer_id
    AND s.logout_time IS NULL
LEFT JOIN students st
    ON st.id = s.student_id
ORDER BY c.computer_number ASC
";

$res = $conn->query($sql);
$data = [];

while ($row = $res->fetch_assoc()) {

    // determine availability
    $row["status"] = (
        $row["current_session_id"] ||
        (isset($row["pc_status"]) && $row["pc_status"] === "UNAVAILABLE")
    ) ? 0 : 1;

    // default command if null
    if(!$row["remote_command"]){
        $row["remote_command"] = "UNLOCK";
    }

    $data[] = $row;
}

echo json_encode($data);
?>