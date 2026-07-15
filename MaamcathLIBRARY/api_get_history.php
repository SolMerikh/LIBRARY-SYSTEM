<?php
require "db.php";

$sql = "
SELECT 
  c.computer_number,
  st.name,
  s.login_time,
  s.logout_time,
  s.duration_time
FROM sessions s
JOIN computer c ON c.id = s.computer_id
JOIN students st ON st.id = s.student_id
WHERE s.logout_time IS NOT NULL
ORDER BY s.id DESC
";

$res = $conn->query($sql);

$data = [];

while($row = $res->fetch_assoc()){
    $data[] = $row;
}

echo json_encode($data);
?>
