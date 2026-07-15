<?php
header('Content-Type: application/json');
require 'db.php';

$pc_id = isset($_GET['pc_id']) ? (int)$_GET['pc_id'] : 0;
$month = isset($_GET['month']) ? (int)$_GET['month'] : 0;
$year  = isset($_GET['year'])  ? (int)$_GET['year']  : 0;
$limit = isset($_GET['limit']) ? (int)$_GET['limit'] : 10;

if (!$pc_id) {
    echo json_encode([]);
    exit;
}

$where = "WHERE s.logout_time IS NOT NULL AND c.id = $pc_id";

if ($month > 0 && $year > 0) {
    $where .= " AND MONTH(s.login_time) = $month AND YEAR(s.login_time) = $year";
} elseif ($year > 0) {
    $where .= " AND YEAR(s.login_time) = $year";
}

$query = "
    SELECT
        st.name AS student_name,
        st.student_number,
        COUNT(s.id) AS session_count
    FROM sessions s
    JOIN computer c ON c.id = s.computer_id
    JOIN students st ON st.id = s.student_id
    $where
    GROUP BY st.id, st.name, st.student_number
    ORDER BY session_count DESC
    LIMIT $limit
";

$result = $conn->query($query);
$data = [];

while ($row = $result->fetch_assoc()) {
    $data[] = [
        'name'           => $row['student_name'],
        'student_number' => $row['student_number'],
        'sessions'       => (int)$row['session_count']
    ];
}

echo json_encode($data);
?>
